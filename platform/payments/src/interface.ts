// The shared contract that all payment providers implement.
// All three providers (Stripe, Razorpay, Paddle) implement this interface.

export interface CreateSubscriptionParams {
  tenantId: string;
  customerId: string;
  planProductId: string;
  priceId: string;
  seatCount?: number;
  trialDays?: number;
}

export interface UpdateSubscriptionParams {
  subscriptionId: string;
  priceId?: string;
  seatCount?: number;
}

export interface CheckoutParams {
  tenantId: string;
  customerId: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  seatCount?: number;
}

export interface UsageParams {
  subscriptionItemId: string;
  quantity: number;
  eventName?: string;
  idempotencyKey?: string;
}

export interface Subscription {
  id: string;
  status: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  seatCount: number;
}

export interface ConnectAccount {
  id: string;
  onboardingUrl: string;
}

export interface NormalizedPaymentEvent {
  type:
    | "subscription.created"
    | "subscription.updated"
    | "subscription.canceled"
    | "invoice.paid"
    | "invoice.payment_failed"
    | "checkout.completed";
  provider: "stripe" | "razorpay" | "paddle";
  tenantId?: string;
  subscriptionId?: string;
  customerId?: string;
  amount?: number;
  currency?: string;
  metadata: Record<string, unknown>;
  raw: unknown;
}

export interface PaymentProvider {
  createCustomer(tenantId: string, email: string, name: string): Promise<string>;
  createSubscription(params: CreateSubscriptionParams): Promise<Subscription>;
  updateSubscription(params: UpdateSubscriptionParams): Promise<Subscription>;
  cancelSubscription(subscriptionId: string): Promise<void>;
  createCheckoutSession(params: CheckoutParams): Promise<{ url: string }>;
  reportUsage(params: UsageParams): Promise<void>;
  createConnectAccount(tenantId: string, email: string): Promise<ConnectAccount>;
  normalizeWebhookEvent(raw: unknown, signature: string): NormalizedPaymentEvent;
}

