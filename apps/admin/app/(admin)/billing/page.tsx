import type { Metadata } from "next";
import { listTenantBillingRows, listModulePricing } from "../../../lib/billing";
import { BillingClient } from "./billing-client";

export const metadata: Metadata = { title: "Billing & Subscriptions" };
export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const [tenants, modules] = await Promise.all([
    listTenantBillingRows(),
    listModulePricing(),
  ]);

  return (
    <BillingClient
      initialTenants={tenants}
      allModules={modules.map((m) => ({
        moduleId: m.moduleId,
        name: m.name,
        priceMonthlyUsd: m.priceMonthlyUsd,
        currencyOverrides: m.currencyOverrides,
      }))}
    />
  );
}
