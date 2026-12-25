import type { PaymentProvider, NormalizedPaymentEvent } from "../interface";
import type {
  CreateSubscriptionParams,
  UpdateSubscriptionParams,
  CheckoutParams,
  UsageParams,
  Subscription,
  ConnectAccount,
} from "../interface";

// Stub implementation — Razorpay will be implemented in P2
export class RazorpayProvider implements PaymentProvider {
  async createCustomer(_tenantId: string, _email: string, _name: string): Promise<string> {
    throw new Error("Razorpay provider not yet implemented");
  }

  async createSubscription(_params: CreateSubscriptionParams): Promise<Subscription> {
    throw new Error("Razorpay provider not yet implemented");
  }

  async updateSubscription(_params: UpdateSubscriptionParams): Promise<Subscription> {
    throw new Error("Razorpay provider not yet implemented");
  }

  async cancelSubscription(_subscriptionId: string): Promise<void> {
    throw new Error("Razorpay provider not yet implemented");
  }

  async createCheckoutSession(_params: CheckoutParams): Promise<{ url: string }> {
    throw new Error("Razorpay provider not yet implemented");
  }

  async reportUsage(_params: UsageParams): Promise<void> {
    throw new Error("Razorpay provider not yet implemented");
  }

  async createConnectAccount(_tenantId: string, _email: string): Promise<ConnectAccount> {
    throw new Error("Razorpay provider not yet implemented");
  }

  normalizeWebhookEvent(_raw: unknown, _signature: string): NormalizedPaymentEvent {
    throw new Error("Razorpay provider not yet implemented");
  }
}

