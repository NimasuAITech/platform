import { uuid, text, timestamp, boolean, unique } from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { tenants } from "./tenants";

export const featureFlagDefinitions = learnity.table("feature_flag_definitions", {
  id: uuid("id").primaryKey().defaultRandom(),
  flag: text("flag").notNull().unique(),
  description: text("description"),
  defaultValue: boolean("default_value").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const featureFlagOverrides = learnity.table("feature_flag_overrides", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  flag: text("flag").notNull().references(() => featureFlagDefinitions.flag, { onDelete: "cascade" }),
  value: boolean("value").notNull(),
  reason: text("reason"),
  setBy: uuid("set_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  unique("feature_flag_overrides_tenant_flag_unique").on(t.tenantId, t.flag),
]);

