import type { Metadata } from "next";
import { listTenantBillingRows, listModulePricing, listPlans } from "../../../lib/billing";
import { BillingClient } from "./billing-client";

export const metadata: Metadata = { title: "Billing & Subscriptions" };
export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const [tenants, modules, planRows] = await Promise.all([
    listTenantBillingRows(),
    listModulePricing(),
    listPlans(),
  ]);

  return (
    <BillingClient
      initialTenants={tenants}
      plans={planRows.map((p) => ({
        id: p.id,
        name: p.name,
        priceMonthly: p.priceMonthly ?? "0",
      }))}
      allModules={modules.map((m) => ({
        moduleId: m.moduleId,
        name: m.name,
        priceMonthlyUsd: m.priceMonthlyUsd,
        currencyOverrides: m.currencyOverrides,
      }))}
    />
  );
}
