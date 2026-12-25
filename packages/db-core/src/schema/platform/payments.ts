import {
  uuid, text, timestamp, numeric, integer, jsonb, index, unique
} from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { relations } from "drizzle-orm";
import { tenants } from "./tenants";

export const paymentProviderEnum = learnity.enum("payment_provider", ["stripe", "razorpay", "paddle"]);
export const billingModelEnum = learnity.enum("billing_model", ["flat", "per_seat", "usage", "marketplace"]);
export const subscriptionStatusEnum = learnity.enum("subscription_status", [
  "trialing", "active", "past_due", "canceled", "unpaid"
]);
export const paymentStatusEnum = learnity.enum("payment_status", [
  "pending", "succeeded", "failed", "refunded"
]);

export const plans = learnity.table("plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  billingModel: billingModelEnum("billing_model").notNull().default("flat"),
  providerProductIds: jsonb("provider_product_ids").$type<Record<string, string>>().default({}),
  priceMonthly: numeric("price_monthly", { precision: 10, scale: 2 }),
  pricePerUnit: numeric("price_per_unit", { precision: 10, scale: 4 }),
  providerMeterIds: jsonb("provider_meter_ids").$type<Record<string, string>>().default({}),
  features: jsonb("features").$type<Record<string, boolean>>().notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const paymentProviders = learnity.table("payment_providers", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  provider: paymentProviderEnum("provider").notNull(),
  accountId: text("account_id").notNull(),
  connectAccountId: text("connect_account_id"),
  status: text("status").notNull().default("active"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  unique("payment_providers_tenant_provider_unique").on(t.tenantId, t.provider),
]);

export const subscriptions = learnity.table("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  planId: uuid("plan_id").notNull().references(() => plans.id),
  provider: paymentProviderEnum("provider").notNull(),
  providerSubscriptionId: text("provider_subscription_id").notNull().unique(),
  status: subscriptionStatusEnum("status").notNull().default("active"),
  currentPeriodStart: timestamp("current_period_start", { withTimezone: true }).notNull(),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }).notNull(),
  seatCount: integer("seat_count").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  canceledAt: timestamp("canceled_at", { withTimezone: true }),
});

export const paymentTransactions = learnity.table("payment_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  provider: paymentProviderEnum("provider").notNull(),
  providerPaymentId: text("provider_payment_id").notNull(),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull().default("usd"),
  status: paymentStatusEnum("status").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("payment_transactions_tenant_idx").on(t.tenantId, t.createdAt),
]);

export const usageEvents = learnity.table("usage_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  moduleId: text("module_id").notNull(),
  eventType: text("event_type").notNull(),
  quantity: integer("quantity").notNull().default(1),
  providerMeterEventId: text("provider_meter_event_id"),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("usage_events_tenant_module_idx").on(t.tenantId, t.moduleId, t.eventType, t.occurredAt),
]);

// Relations
export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  tenant: one(tenants, { fields: [subscriptions.tenantId], references: [tenants.id] }),
  plan: one(plans, { fields: [subscriptions.planId], references: [plans.id] }),
}));

