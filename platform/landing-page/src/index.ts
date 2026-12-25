import type { ModuleManifest } from "@nimasu/types";
import { db, withTenant } from "@nimasu/db-core";
import { tenantLandingConfigs } from "@nimasu/db-core";
import { eq } from "drizzle-orm";

export interface LandingConfig {
  tenantId: string;
  headline: string | null;
  tagline: string | null;
  bodyText: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  published: boolean;
}

export async function getLandingConfig(tenantId: string): Promise<LandingConfig | null> {
  const result = await withTenant(tenantId, async (tx) => {
    return tx.query.tenantLandingConfigs.findFirst({
      where: eq(tenantLandingConfigs.tenantId, tenantId),
    });
  });

  if (!result) return null;

  return {
    tenantId: result.tenantId,
    headline: result.headline,
    tagline: result.tagline,
    bodyText: result.bodyText,
    ctaLabel: result.ctaLabel,
    ctaHref: result.ctaHref,
    published: result.published,
  };
}

export async function updateLandingConfig(
  tenantId: string,
  updates: Partial<Omit<LandingConfig, "tenantId">>
): Promise<LandingConfig> {
  const result = await withTenant(tenantId, async (tx) => {
    const [row] = await tx
      .insert(tenantLandingConfigs)
      .values({ tenantId, ...updates })
      .onConflictDoUpdate({
        target: tenantLandingConfigs.tenantId,
        set: { ...updates, updatedAt: new Date() },
      })
      .returning();
    return row!;
  });

  return {
    tenantId: result.tenantId,
    headline: result.headline,
    tagline: result.tagline,
    bodyText: result.bodyText,
    ctaLabel: result.ctaLabel,
    ctaHref: result.ctaHref,
    published: result.published,
  };
}

export const landingPageManifest: ModuleManifest = {
  id: "landing-page",
  name: "Landing Page",
  version: "1.0.0",
  category: "platform",
  description: "Publish a branded public landing page at your tenant URL.",
  navItems: [],
  settingsTabs: [
    {
      id: "landing",
      label: "Landing Page",
      href: "/settings/landing",
      requiredRole: "admin",
    },
  ],
  dbTables: ["tenant_landing_configs"],
};

