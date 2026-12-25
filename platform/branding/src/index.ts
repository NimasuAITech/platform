import type { ModuleManifest } from "@nimasu/types";
import { db, withTenant } from "@nimasu/db-core";
import { brandingConfigs } from "@nimasu/db-core";
import { eq } from "drizzle-orm";
import { Redis } from "@upstash/redis";
import { env } from "@nimasu/config";

const redis = new Redis({
  url: env.UPSTASH_REDIS_REST_URL,
  token: env.UPSTASH_REDIS_REST_TOKEN,
});

const BRANDING_CACHE_TTL = 600; // 10 minutes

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
  try {
    const cached = await redis.get<BrandingConfig>(cacheKey);
    if (cached) return cached;
  } catch { /* redis unavailable, fall through to DB */ }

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

  try { await redis.set(cacheKey, config, { ex: BRANDING_CACHE_TTL }); } catch { /* ignore */ }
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

