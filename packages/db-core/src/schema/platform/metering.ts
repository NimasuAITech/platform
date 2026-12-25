import { uuid, text, timestamp, numeric, jsonb, index } from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { tenants } from "./tenants";

export const meterUsageEvents = learnity.table("meter_usage_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  moduleId: text("module_id").notNull(),
  metric: text("metric").notNull(),
  value: numeric("value", { precision: 18, scale: 4 }).notNull().default("1"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("meter_usage_events_tenant_metric_created_idx").on(t.tenantId, t.metric, t.createdAt),
]);

