import { uuid, text, timestamp, numeric, integer, jsonb, index, unique } from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { relations } from "drizzle-orm";
import { tenants } from "./tenants";

export const aiUsageEvents = learnity.table("ai_usage_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  moduleId: text("module_id").notNull(),
  model: text("model").notNull(),
  promptTokens: integer("prompt_tokens").notNull().default(0),
  completionTokens: integer("completion_tokens").notNull().default(0),
  costUsd: numeric("cost_usd", { precision: 10, scale: 6 }).notNull().default("0"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("ai_usage_events_tenant_created_idx").on(t.tenantId, t.createdAt),
]);

export const aiTenantConfigs = learnity.table("ai_tenant_configs", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().unique().references(() => tenants.id, { onDelete: "cascade" }),
  allowedModels: text("allowed_models").array().notNull().default([]),
  monthlyCostCapUsd: numeric("monthly_cost_cap_usd", { precision: 10, scale: 2 }),
  currentMonthCostUsd: numeric("current_month_cost_usd", { precision: 10, scale: 6 }).notNull().default("0"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const aiUsageEventsRelations = relations(aiUsageEvents, ({ one }) => ({
  tenant: one(tenants, { fields: [aiUsageEvents.tenantId], references: [tenants.id] }),
}));

