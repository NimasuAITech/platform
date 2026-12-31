import type { FeatureFlag, ModuleManifest } from "@nimasu/types";
import { db, withTenant } from "@nimasu/db-core";
import { featureFlagDefinitions, featureFlagOverrides, plans, subscriptions } from "@nimasu/db-core";
import { eq, and } from "drizzle-orm";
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

const FLAG_CACHE_TTL = 300; // 5 minutes
const REDIS_READ_TIMEOUT_MS = 250;

interface CachedFlag {
  value: boolean | null;
}

async function fastRedisGet(key: string): Promise<CachedFlag | null> {
  if (env.DISABLE_REDIS) return null;
  try {
    return await Promise.race<CachedFlag | null>([
      redis.get<CachedFlag>(key),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), REDIS_READ_TIMEOUT_MS)),
    ]);
  } catch {
    return null;
  }
}

async function getOverride(tenantId: string, flag: FeatureFlag): Promise<boolean | null> {
  const cacheKey = `flag:override:${tenantId}:${flag}`;
  const cached = await fastRedisGet(cacheKey);
  if (cached && "value" in cached) return cached.value;

  const row = await withTenant(tenantId, async (tx) => {
    return tx.query.featureFlagOverrides.findFirst({
      where: and(
        eq(featureFlagOverrides.tenantId, tenantId),
        eq(featureFlagOverrides.flag, flag)
      ),
    });
  });

  const value = row?.value ?? null;
  if (!env.DISABLE_REDIS) {
    void redis.set(cacheKey, { value }, { ex: FLAG_CACHE_TTL }).catch(() => {});
  }
  return value;
}

async function getPlanFeature(tenantId: string, flag: FeatureFlag): Promise<boolean | null> {
  const cacheKey = `flag:plan:${tenantId}:${flag}`;
  const cached = await fastRedisGet(cacheKey);
  if (cached && "value" in cached) return cached.value;

  const sub = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.tenantId, tenantId),
    with: { plan: true },
  });

  const value = sub?.plan
    ? ((sub.plan.features as Record<string, boolean>)[flag] ?? null)
    : null;

  if (!env.DISABLE_REDIS) {
    void redis.set(cacheKey, { value }, { ex: FLAG_CACHE_TTL }).catch(() => {});
  }
  return value;
}

export async function hasFeature(tenantId: string, flag: FeatureFlag): Promise<boolean> {
  const override = await getOverride(tenantId, flag);
  if (override !== null) return override;

  const planValue = await getPlanFeature(tenantId, flag);
  if (planValue !== null) return planValue;

  // Fall back to default
  const def = await db.query.featureFlagDefinitions.findFirst({
    where: eq(featureFlagDefinitions.flag, flag),
  });
  return def?.defaultValue ?? false;
}

export async function setOverride(
  tenantId: string,
  flag: FeatureFlag,
  value: boolean,
  setBy: string | null,
  reason?: string
): Promise<void> {
  // Ensure the flag definition exists (FK target) before writing the override.
  await db.insert(featureFlagDefinitions)
    .values({ flag, defaultValue: false })
    .onConflictDoNothing();

  await db.insert(featureFlagOverrides)
    .values({ tenantId, flag, value, setBy, ...(reason !== undefined ? { reason } : {}) })
    .onConflictDoUpdate({
      target: [featureFlagOverrides.tenantId, featureFlagOverrides.flag],
      set: { value, setBy, ...(reason !== undefined ? { reason } : {}) },
    });

  if (!env.DISABLE_REDIS) {
    void redis.del(`flag:override:${tenantId}:${flag}`).catch(() => {});
  }
}

export const featureFlagsManifest: ModuleManifest = {
  id: "feature-flags",
  name: "Feature Flags",
  version: "1.0.0",
  category: "platform",
  adminTabs: [
    {
      id: "feature-flags",
      label: "Feature Flags",
      href: "/admin/feature-flags",
    },
  ],
  dbTables: ["feature_flag_definitions", "feature_flag_overrides"],
};

