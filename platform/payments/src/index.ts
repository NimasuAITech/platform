import { db } from "@nimasu/db-core";
import { paymentProviders } from "@nimasu/db-core";
import { eq } from "drizzle-orm";
import type { PaymentProvider } from "./interface";
import type { ModuleManifest } from "@nimasu/types";
import { stripeProvider } from "./providers/stripe";
import { RazorpayProvider } from "./providers/razorpay";
import { PaddleProvider } from "./providers/paddle";

export * from "./interface";

const PROVIDERS: Record<string, PaymentProvider> = {
  stripe: stripeProvider,
  razorpay: new RazorpayProvider(),
  paddle: new PaddleProvider(),
};

export async function getProvider(tenantId: string): Promise<PaymentProvider> {
  const provider = await db.query.paymentProviders.findFirst({
    where: eq(paymentProviders.tenantId, tenantId),
  });

  const providerName = provider?.provider ?? "stripe";
  const impl = PROVIDERS[providerName];
  if (!impl) throw new Error(`No payment provider implementation for: ${providerName}`);
  return impl;
}

export function getProviderByName(name: "stripe" | "razorpay" | "paddle"): PaymentProvider {
  const impl = PROVIDERS[name];
  if (!impl) throw new Error(`Unknown payment provider: ${name}`);
  return impl;
}

export const paymentsManifest: ModuleManifest = {
  id: "payments",
  name: "Payments",
  version: "1.0.0",
  category: "platform",
  settingsTabs: [
    {
      id: "billing",
      label: "Billing",
      href: "/settings/billing",
      requiredRole: "owner",
    },
  ],
  webhookEvents: [
    "subscription.created",
    "subscription.updated",
    "subscription.canceled",
    "invoice.paid",
    "invoice.payment_failed",
  ],
  dbTables: ["plans", "payment_providers", "subscriptions", "payment_transactions", "usage_events"],
};

