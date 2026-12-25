import { uuid, text, timestamp, jsonb, unique } from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { relations } from "drizzle-orm";
import { tenants } from "./tenants";

export const moduleStatusEnum = learnity.enum("module_status", [
  "active",
  "disabled",
  "installing",
  "failed",
]);

export const moduleRegistry = learnity.table("module_registry", {
  id: uuid("id").primaryKey().defaultRandom(),
  moduleId: text("module_id").notNull().unique(),
  manifest: jsonb("manifest").notNull().$type<Record<string, unknown>>(),
  isCore: text("is_core").notNull().default("false"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tenantModules = learnity.table("tenant_modules", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  moduleId: text("module_id").notNull().references(() => moduleRegistry.moduleId, { onDelete: "cascade" }),
  status: moduleStatusEnum("status").notNull().default("active"),
  config: jsonb("config").$type<Record<string, unknown>>().default({}),
  installedAt: timestamp("installed_at", { withTimezone: true }).notNull().defaultNow(),
  installedBy: uuid("installed_by"),
}, (t) => [
  unique("tenant_modules_tenant_module_uidx").on(t.tenantId, t.moduleId),
]);

// Relations
export const tenantModulesRelations = relations(tenantModules, ({ one }) => ({
  tenant: one(tenants, { fields: [tenantModules.tenantId], references: [tenants.id] }),
  module: one(moduleRegistry, { fields: [tenantModules.moduleId], references: [moduleRegistry.moduleId] }),
}));

