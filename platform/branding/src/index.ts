import type { ModuleManifest } from "@nimasu/types";
import { db, withTenant } from "@nimasu/db-core";
import { brandingConfigs } from "@nimasu/db-core";
import { eq } from "drizzle-orm";
import { Redis } from "@upstash/redis";
import { env } from "@nimasu/config";

const nullRedis = {
  get: async <T>(_k: string): Promise<T | null> => null,
  set: async (..._args: unknown[]): Promise<void> => {},
  del: async (..._args: unknown[]): Promise<void> => {},
} as unknown as Redis;

const redis = env.DISABLE_REDIS
  ? nullRedis
  : new Redis({
      url: env.UPSTASH_REDIS_REST_URL,
      token: env.UPSTASH_REDIS_REST_TOKEN,
    });

const BRANDING_CACHE_TTL = 600; // 10 minutes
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

export interface BrandingConfig {
  tenantId: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string | null;
  secondaryColor: string | null;
  accentColor: string | null;
  navigationColor: string | null;
  fontFamily: string | null;
  customCss: string | null;
  emailFromName: string | null;
  emailReplyTo: string | null;
}

export async function getBranding(tenantId: string): Promise<BrandingConfig | null> {
  const cacheKey = `branding:${tenantId}`;
  const cached = await fastRedisGet<BrandingConfig>(cacheKey);
  if (cached) return cached;

  const result = await withTenant(tenantId, async (tx) => {
    return tx.query.brandingConfigs.findFirst({
      where: eq(brandingConfigs.tenantId, tenantId),
    });
  });

  if (!result) return null;

  const config: BrandingConfig = {
    tenantId: result.tenantId,
    logoUrl: result.logoUrl,
    faviconUrl: result.faviconUrl,
    primaryColor: result.primaryColor,
    secondaryColor: result.secondaryColor,
    accentColor: result.accentColor,
    navigationColor: result.navigationColor,
    fontFamily: result.fontFamily,
    customCss: result.customCss,
    emailFromName: result.emailFromName,
    emailReplyTo: result.emailReplyTo,
  };

  // Populate cache in the background so page rendering is never blocked by Redis writes.
  if (!env.DISABLE_REDIS) {
    void redis.set(cacheKey, config, { ex: BRANDING_CACHE_TTL }).catch(() => {});
  }
  return config;
}

export async function updateBranding(
  tenantId: string,
  updates: Partial<Omit<BrandingConfig, "tenantId">>
): Promise<BrandingConfig> {
  const result = await withTenant(tenantId, async (tx) => {
    const [row] = await tx
      .insert(brandingConfigs)
      .values({ tenantId, ...updates })
      .onConflictDoUpdate({
        target: brandingConfigs.tenantId,
        set: { ...updates, updatedAt: new Date() },
      })
      .returning();
    return row!;
  });

  try { await redis.del(`branding:${tenantId}`); } catch { /* ignore */ }

  return {
    tenantId: result.tenantId,
    logoUrl: result.logoUrl,
    faviconUrl: result.faviconUrl,
    primaryColor: result.primaryColor,
    secondaryColor: result.secondaryColor,
    accentColor: result.accentColor,
    navigationColor: result.navigationColor,
    fontFamily: result.fontFamily,
    customCss: result.customCss,
    emailFromName: result.emailFromName,
    emailReplyTo: result.emailReplyTo,
  };
}

export const brandingManifest: ModuleManifest = {
  id: "branding",
  name: "Branding",
  version: "1.0.0",
  category: "platform",
  navItems: [],
  settingsTabs: [
    {
      id: "branding",
      label: "Branding",
      href: "/settings/branding",
      requiredRole: "admin",
    },
  ],
  dbTables: ["branding_configs"],
};

