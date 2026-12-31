import { db } from "@nimasu/db-core";
import { tenants, memberships } from "@nimasu/db-core";
import type { TenantContext, InstitutionType } from "@nimasu/types";
import { getActiveModulesForTenant } from "@nimasu/core-registry";
import { Redis } from "@upstash/redis";
import { env } from "@nimasu/config";
import { eq } from "drizzle-orm";

const nullRedis = {
  get: async <T>(_k: string): Promise<T | null> => null,
  set: async (..._args: unknown[]): Promise<void> => {},
  del: async (..._args: unknown[]): Promise<void> => {},
} as unknown as Redis;

const redis = env.DISABLE_REDIS
  ? nullRedis
  : new Redis({ url: env.UPSTASH_REDIS_REST_URL, token: env.UPSTASH_REDIS_REST_TOKEN });

const TENANT_CONTEXT_CACHE_TTL = 600; // 10 minutes
const REDIS_READ_TIMEOUT_MS = 250;

async function fastRedisGet<T>(key: string): Promise<T | null> {
  if (env.DISABLE_REDIS) return null;
  try {
    return await Promise.race<T | null>([
      redis.get<T>(key),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), REDIS_READ_TIMEOUT_MS)),
    ]);
  } catch {
    return null;
  }
}

function buildMetadata(raw: unknown): TenantContext["metadata"] {
  const institutionType = (raw as Record<string, unknown>)
    ?.institutionType as InstitutionType | undefined;
  return institutionType !== undefined ? { institutionType } : {};
}

export async function resolveTenantBySlug(slug: string): Promise<TenantContext | null> {
  const cacheKey = `tenant:slug:${slug}`;
  const cached = await fastRedisGet<TenantContext>(cacheKey);
  if (cached) return cached;

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.slug, slug),
  });

  if (!tenant) return null;

  const activeModules = await getActiveModulesForTenant(tenant.id);

  const ctx: TenantContext = {
    id: tenant.id,
    slug: tenant.slug,
    name: tenant.name,
    status: tenant.status as TenantContext["status"],
    planId: tenant.planId ?? "",
    activeModules,
    metadata: buildMetadata(tenant.metadata),
  };

  if (!env.DISABLE_REDIS) {
    void redis.set(cacheKey, ctx, { ex: TENANT_CONTEXT_CACHE_TTL }).catch(() => {});
  }
  return ctx;
}

export async function resolveTenantByCustomDomain(
  domain: string
): Promise<TenantContext | null> {
  const cacheKey = `tenant:domain:${domain}`;
  const cached = await fastRedisGet<TenantContext>(cacheKey);
  if (cached) return cached;

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.customDomain, domain),
  });

  if (!tenant) return null;

  const activeModules = await getActiveModulesForTenant(tenant.id);

  const ctx: TenantContext = {
    id: tenant.id,
    slug: tenant.slug,
    name: tenant.name,
    status: tenant.status as TenantContext["status"],
    planId: tenant.planId ?? "",
    activeModules,
    metadata: buildMetadata(tenant.metadata),
  };

  if (!env.DISABLE_REDIS) {
    void redis.set(cacheKey, ctx, { ex: TENANT_CONTEXT_CACHE_TTL }).catch(() => {});
  }
  return ctx;
}

export async function invalidateTenantCache(tenantId: string, slug: string): Promise<void> {
  try {
    await Promise.all([
      redis.del(`tenant:slug:${slug}`),
      redis.del(`tenant:${tenantId}:modules`),
    ]);
  } catch { /* redis unavailable, ignore */ }
}

export async function createTenant(params: {
  slug: string;
  name: string;
  ownerUserId: string;
  planId?: string;
  institutionType?: InstitutionType;
}): Promise<TenantContext> {
  const [tenant] = await db.insert(tenants).values({
    slug: params.slug,
    name: params.name,
    ...(params.planId !== undefined ? { planId: params.planId } : {}),
    status: "trial",
    trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    metadata: params.institutionType ? { institutionType: params.institutionType } : {},
  }).returning();

  if (!tenant) throw new Error("Failed to create tenant");

  if (params.ownerUserId !== "system") {
    await db.insert(memberships).values({
      tenantId: tenant.id,
      userId: params.ownerUserId,
      role: "owner",
    });
  }

  const ctx: TenantContext = {
    id: tenant.id,
    slug: tenant.slug,
    name: tenant.name,
    status: "trial",
    planId: tenant.planId ?? "",
    activeModules: [],
    metadata: params.institutionType ? { institutionType: params.institutionType } : {},
  };

  return ctx;
}

export async function suspendTenant(tenantId: string): Promise<void> {
  const [tenant] = await db
    .update(tenants)
    .set({ status: "suspended" })
    .where(eq(tenants.id, tenantId))
    .returning({ slug: tenants.slug });

  if (tenant) {
    await invalidateTenantCache(tenantId, tenant.slug);
  }
}

export async function activateTenant(tenantId: string): Promise<void> {
  const [tenant] = await db
    .update(tenants)
    .set({ status: "active" })
    .where(eq(tenants.id, tenantId))
    .returning({ slug: tenants.slug });

  if (tenant) {
    await invalidateTenantCache(tenantId, tenant.slug);
  }
}

