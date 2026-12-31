import { unstable_noStore as noStore } from "next/cache";
import { db, tenants, moduleRegistry, tenantModules, subscriptions, plans, brandingConfigs } from "@nimasu/db-core";
import { eq } from "drizzle-orm";
import { SUPPORTED_CURRENCIES, convertFromUsd, formatCurrency } from "./currency";

export { SUPPORTED_CURRENCIES, convertFromUsd, formatCurrency };
export type { CurrencyInfo } from "./currency";

export const TRIAL_DAYS = 14;

export const DEFAULT_MODULE_PRICES_USD: Record<string, number> = {
  "qk-enquiry": 1,
  "qk-inventory": 1,
  "qk-bom": 1,
  "qk-sales": 1,
  "qk-purchase": 1,
  "qk-billing": 1,
  "qk-compliance": 1,
  branding: 1,
  "landing-page": 1,
  "file-service": 1,
  notifications: 1,
  "ai-gateway": 1,
  audit: 1,
  "feature-flags": 1,
  payments: 1,
  support: 1,
};

export interface ModulePricingItem {
  moduleId: string;
  name: string;
  category: string;
  isCore: boolean;
  priceMonthlyUsd: number;
  currencyOverrides: Record<string, number>;
}

export async function listModulePricing(): Promise<ModulePricingItem[]> {
  noStore();
  const rows = await db.select().from(moduleRegistry);
  return rows.map((r) => {
    const manifest = (r.manifest ?? {}) as Record<string, any>;
    const pricing = (manifest.pricing ?? {}) as {
      priceMonthlyUsd?: number;
      currencyOverrides?: Record<string, number>;
    };
    const defaultUsd = DEFAULT_MODULE_PRICES_USD[r.moduleId] ?? 0;
    return {
      moduleId: r.moduleId,
      name: String(manifest.name ?? r.moduleId),
      category: String(manifest.category ?? "vertical"),
      isCore: r.isCore === "true",
      priceMonthlyUsd:
        typeof pricing.priceMonthlyUsd === "number" ? pricing.priceMonthlyUsd : defaultUsd,
      currencyOverrides: pricing.currencyOverrides ?? {},
    };
  });
}

export interface AdminTenantBillingRow {
  id: string;
  name: string;
  slug: string;
  planId: string | null;
  status: string;
  trialEndsAt: string | null;
  trialDaysLeft: number;
  isTrialExpired: boolean;
  country: string;
  currency: string;
  activeModuleIds: string[];
  monthlyTotalLocal: number;
  monthlyTotalUsd: number;
  primaryColor: string;
  accentColor: string;
}

export async function listPlans() {
  noStore();
  return db.select().from(plans);
}

export async function listTenantBillingRows(): Promise<AdminTenantBillingRow[]> {
  noStore();
  const [allTenants, allInstalled, pricing, subs, allBrandings] = await Promise.all([
    db.select().from(tenants),
    db.select().from(tenantModules),
    listModulePricing(),
    db.select().from(subscriptions),
    db.select().from(brandingConfigs),
  ]);
  const brandingByTenant = new Map(allBrandings.map((b) => [b.tenantId, b]));

  const pricingMap = new Map(pricing.map((p) => [p.moduleId, p]));
  const subByTenant = new Map(subs.map((s) => [s.tenantId, s]));
  const modulesByTenant = new Map<string, string[]>();
  for (const m of allInstalled) {
    if (m.status !== "active") continue;
    const list = modulesByTenant.get(m.tenantId) ?? [];
    list.push(m.moduleId);
    modulesByTenant.set(m.tenantId, list);
  }

  return allTenants.map((t) => {
    const meta = (t.metadata ?? {}) as Record<string, unknown>;
    const country = typeof meta.country === "string" ? meta.country : "IN";
    const currency = typeof meta.currency === "string" ? meta.currency : "INR";
    const defaultTrialEnd = new Date(new Date(t.createdAt).getTime() + TRIAL_DAYS * 86_400_000);
    const trialEndsAt = t.trialEndsAt ? new Date(t.trialEndsAt) : defaultTrialEnd;
    const msLeft = trialEndsAt.getTime() - Date.now();
    const trialDaysLeft = Math.max(0, Math.ceil(msLeft / 86_400_000));
    const hasActiveSub = subByTenant.get(t.id)?.status === "active";
    const isTrialExpired = t.status === "trial" && !hasActiveSub && msLeft <= 0;

    const activeModuleIds = modulesByTenant.get(t.id) ?? [];
    let monthlyTotalUsd = 0;
    let monthlyTotalLocal = 0;
    for (const moduleId of activeModuleIds) {
      const p = pricingMap.get(moduleId);
      const usd = p?.priceMonthlyUsd ?? DEFAULT_MODULE_PRICES_USD[moduleId] ?? 0;
      const override = p?.currencyOverrides?.[currency];
      const local = typeof override === "number" ? override : convertFromUsd(usd, currency);
      monthlyTotalUsd += usd;
      monthlyTotalLocal += local;
    }

    const brand = brandingByTenant.get(t.id);
    return {
      id: t.id,
      name: t.name,
      slug: t.slug,
      planId: t.planId ?? null,
      status: t.status,
      trialEndsAt: trialEndsAt.toISOString(),
      trialDaysLeft,
      isTrialExpired,
      country,
      currency,
      activeModuleIds,
      monthlyTotalLocal: Math.round(monthlyTotalLocal * 100) / 100,
      monthlyTotalUsd: Math.round(monthlyTotalUsd * 100) / 100,
      primaryColor: brand?.primaryColor ?? "#08775b",
      accentColor: brand?.accentColor ?? "#0ca77d",
    };
  });
}
