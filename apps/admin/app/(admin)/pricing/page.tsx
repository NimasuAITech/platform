import type { Metadata } from "next";
import { listModulePricing } from "../../../lib/billing";
import { PricingClient } from "./pricing-client";

export const metadata: Metadata = { title: "Module Pricing" };
export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const items = await listModulePricing();
  return <PricingClient initialItems={items} />;
}
