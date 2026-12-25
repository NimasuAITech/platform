import Stripe from "stripe";
import { env } from "@nimasu/config";
import type {
  PaymentProvider,
  CreateSubscriptionParams,
  UpdateSubscriptionParams,
  CheckoutParams,
  UsageParams,
  Subscription,
  ConnectAccount,
  NormalizedPaymentEvent,
} from "../interface";

const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: "2024-06-20",
});

export class StripeProvider implements PaymentProvider {
  async createCustomer(tenantId: string, email: string, name: string): Promise<string> {
    const customer = await stripe.customers.create({
      email,
      name,
      metadata: { tenantId },
    });
    return customer.id;
  }

  async createSubscription(params: CreateSubscriptionParams): Promise<Subscription> {
    const sub = await stripe.subscriptions.create({
      customer: params.customerId,
      items: [{ price: params.priceId, quantity: params.seatCount ?? 1 }],
      ...(params.trialDays !== undefined ? { trial_period_days: params.trialDays } : {}),
      metadata: { tenantId: params.tenantId },
    });

    return {
      id: sub.id,
      status: sub.status,
      currentPeriodStart: new Date(sub.current_period_start * 1000),
      currentPeriodEnd: new Date(sub.current_period_end * 1000),
      seatCount: params.seatCount ?? 1,
    };
  }

  async updateSubscription(params: UpdateSubscriptionParams): Promise<Subscription> {
    const existing = await stripe.subscriptions.retrieve(params.subscriptionId);
    const itemId = existing.items.data[0]?.id;

    const sub = await stripe.subscriptions.update(params.subscriptionId, {
      ...(itemId
        ? {
            items: [
              {
                id: itemId,
                ...(params.priceId !== undefined ? { price: params.priceId } : {}),
                ...(params.seatCount !== undefined ? { quantity: params.seatCount } : {}),
              },
            ],
          }
        : {}),
    });

    return {
      id: sub.id,
      status: sub.status,
      currentPeriodStart: new Date(sub.current_period_start * 1000),
      currentPeriodEnd: new Date(sub.current_period_end * 1000),
      seatCount: params.seatCount ?? 1,
    };
  }

  async cancelSubscription(subscriptionId: string): Promise<void> {
    await stripe.subscriptions.cancel(subscriptionId);
  }

  async createCheckoutSession(params: CheckoutParams): Promise<{ url: string }> {
    const session = await stripe.checkout.sessions.create({
      customer: params.customerId,
      mode: "subscription",
      line_items: [{ price: params.priceId, quantity: params.seatCount ?? 1 }],
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: { tenantId: params.tenantId },
    });

    return { url: session.url! };
  }

  async reportUsage(params: UsageParams): Promise<void> {
    await stripe.billing.meterEvents.create({
      event_name: params.eventName ?? "usage",
      payload: {
        stripe_customer_id: params.subscriptionItemId,
        value: String(params.quantity),
      },
      ...(params.idempotencyKey !== undefined ? { identifier: params.idempotencyKey } : {}),
    });
  }

  async createConnectAccount(tenantId: string, email: string): Promise<ConnectAccount> {
    const account = await stripe.accounts.create({
      type: "express",
      email,
      metadata: { tenantId },
    });

    const link = await stripe.accountLinks.create({
      account: account.id,
      type: "account_onboarding",
      return_url: `${env.BETTER_AUTH_URL}/dashboard/settings/billing`,
      refresh_url: `${env.BETTER_AUTH_URL}/dashboard/settings/billing`,
    });

    return { id: account.id, onboardingUrl: link.url };
  }

  normalizeWebhookEvent(raw: unknown, signature: string): NormalizedPaymentEvent {
    const event = stripe.webhooks.constructEvent(
      raw as string | Buffer,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );

    const typeMap: Record<string, NormalizedPaymentEvent["type"]> = {
      "customer.subscription.created": "subscription.created",
      "customer.subscription.updated": "subscription.updated",
      "customer.subscription.deleted": "subscription.canceled",
      "invoice.paid": "invoice.paid",
      "invoice.payment_failed": "invoice.payment_failed",
      "checkout.session.completed": "checkout.completed",
    };

    const obj = (event.data.object as unknown) as Record<string, unknown>;
    const meta = obj?.["metadata"] as Record<string, string> | undefined;
    const tenantId = meta?.["tenantId"];

    return {
      type: typeMap[event.type] ?? "subscription.updated",
      provider: "stripe",
      ...(tenantId !== undefined ? { tenantId } : {}),
      raw: event,
      metadata: (event.data.object as unknown) as Record<string, unknown>,
    };
  }
}

export const stripeProvider = new StripeProvider();

