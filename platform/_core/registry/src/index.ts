import type { ModuleManifest } from "@nimasu/types";
import { db, withTenant } from "@nimasu/db-core";
import { moduleRegistry, tenantModules } from "@nimasu/db-core";
import { eq, and, sql } from "drizzle-orm";
import { Redis } from "@upstash/redis";
import { env } from "@nimasu/config";

const nullRedis = {
  get: async <T>(_k: string): Promise<T | null> => null,
  set: async (..._args: unknown[]): Promise<void> => {},
  del: async (..._args: unknown[]): Promise<void> => {},
} as unknown as Redis;

const redis = env.DISABLE_REDIS
  ? nullRedis
  : new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN });

const TENANT_MODULES_CACHE_TTL = 300; // 5 minutes

// In-memory manifest registry — populated at app startup by calling registerManifest()
const manifestRegistry = new Map<string, ModuleManifest>();

export function registerManifest(manifest: ModuleManifest): void {
  manifestRegistry.set(manifest.id, manifest);
}

export function getManifest(moduleId: string): ModuleManifest | undefined {
  return manifestRegistry.get(moduleId);
}

// Resolve a manifest, falling back to the module_registry DB table when the
// in-memory registry is empty (e.g. in apps/admin, which doesn't run startup
// registration). Note: manifests loaded from the DB are plain JSON and won't
// carry runtime hooks like onInstall/onUninstall.
async function resolveManifest(moduleId: string): Promise<ModuleManifest | undefined> {
  const inMemory = manifestRegistry.get(moduleId);
  if (inMemory) return inMemory;

  const [row] = await db
    .select({ manifest: moduleRegistry.manifest })
    .from(moduleRegistry)
    .where(eq(moduleRegistry.moduleId, moduleId))
    .limit(1);
  return row ? (row.manifest as unknown as ModuleManifest) : undefined;
}

export function getAllManifests(): ModuleManifest[] {
  return Array.from(manifestRegistry.values());
}

// Read manifests from the module_registry DB table. Use this from processes
// that don't run module registration at startup (e.g. apps/admin), where the
// in-memory manifestRegistry is empty. Manifests are persisted by
// syncManifestsToDB() at web startup and by the seed script.
export async function getRegisteredModules(): Promise<ModuleManifest[]> {
  const rows = await db
    .select({ manifest: moduleRegistry.manifest })
    .from(moduleRegistry);
  return rows.map((r) => r.manifest as unknown as ModuleManifest);
}

// Sync in-memory manifests to DB at startup
export async function syncManifestsToDB(): Promise<void> {
  const entries = getAllManifests().map((m) => ({
    moduleId: m.id,
    manifest: m as unknown as Record<string, unknown>,
    isCore: m.category === "platform" ? "true" : "false",
  }));

  if (entries.length === 0) return;

  await db.insert(moduleRegistry).values(entries).onConflictDoUpdate({
    target: moduleRegistry.moduleId,
    set: {
      manifest: sql`excluded.manifest`,
      isCore: sql`excluded.is_core`,
    },
  });
}

export async function getActiveModulesForTenant(tenantId: string): Promise<string[]> {
  const cacheKey = `tenant:${tenantId}:modules`;
  try {
    const cached = await redis.get<string[]>(cacheKey);
    if (cached) return cached;
  } catch { /* redis unavailable, fall through to DB */ }

  const rows = await db
    .select({ moduleId: tenantModules.moduleId })
    .from(tenantModules)
    .where(
      and(
        eq(tenantModules.tenantId, tenantId),
        eq(tenantModules.status, "active")
      )
    );

  const moduleIds = rows.map((r) => r.moduleId);
  try { await redis.set(cacheKey, moduleIds, { ex: TENANT_MODULES_CACHE_TTL }); } catch { /* ignore */ }
  return moduleIds;
}

export async function invalidateTenantModulesCache(tenantId: string): Promise<void> {
  try { await redis.del(`tenant:${tenantId}:modules`); } catch { /* ignore */ }
}

export async function installModule(
  tenantId: string,
  moduleId: string,
  installedBy: string | null,
  config: Record<string, unknown> = {}
): Promise<void> {
  const manifest = await resolveManifest(moduleId);
  if (!manifest) throw new Error(`Module ${moduleId} not registered`);

  // Check dependencies are installed
  if (manifest.dependsOn?.length) {
    const activeModules = await getActiveModulesForTenant(tenantId);
    const missing = manifest.dependsOn.filter((dep) => !activeModules.includes(dep));
    if (missing.length > 0) {
      throw new Error(`Missing dependencies: ${missing.join(", ")}`);
    }
  }

  // Check for existing row — tenant_modules may not yet have the unique constraint
  // on (tenant_id, module_id) on all environments, so we do a manual check rather
  // than relying on onConflictDoUpdate which requires a DB constraint to exist.
  const existing = await db.query.tenantModules.findFirst({
    where: and(
      eq(tenantModules.tenantId, tenantId),
      eq(tenantModules.moduleId, moduleId)
    ),
  });

  if (existing) {
    await db
      .update(tenantModules)
      .set({ status: "installing", config })
      .where(
        and(
          eq(tenantModules.tenantId, tenantId),
          eq(tenantModules.moduleId, moduleId)
        )
      );
  } else {
    await db.insert(tenantModules).values({
      tenantId,
      moduleId,
      status: "installing",
      config,
      installedBy,
    });
  }

  try {
    if (manifest.onInstall) {
      await manifest.onInstall(tenantId);
    }

    await db
      .update(tenantModules)
      .set({ status: "active" })
      .where(
        and(
          eq(tenantModules.tenantId, tenantId),
          eq(tenantModules.moduleId, moduleId)
        )
      );

    await invalidateTenantModulesCache(tenantId);
  } catch (err) {
    await db
      .update(tenantModules)
      .set({ status: "failed" })
      .where(
        and(
          eq(tenantModules.tenantId, tenantId),
          eq(tenantModules.moduleId, moduleId)
        )
      );
    throw err;
  }
}

export async function uninstallModule(tenantId: string, moduleId: string): Promise<void> {
  const manifest = await resolveManifest(moduleId);

  if (manifest?.onUninstall) {
    await manifest.onUninstall(tenantId);
  }

  await db
    .delete(tenantModules)
    .where(
      and(
        eq(tenantModules.tenantId, tenantId),
        eq(tenantModules.moduleId, moduleId)
      )
    );

  await invalidateTenantModulesCache(tenantId);
}

