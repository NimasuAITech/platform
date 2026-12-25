import { uuid, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { relations } from "drizzle-orm";
import { tenants } from "./tenants";

export const tenantLandingConfigs = learnity.table("tenant_landing_configs", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().unique().references(() => tenants.id, { onDelete: "cascade" }),
  headline: text("headline"),
  tagline: text("tagline"),
  bodyText: text("body_text"),
  ctaLabel: text("cta_label"),
  ctaHref: text("cta_href"),
  published: boolean("published").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tenantLandingConfigsRelations = relations(tenantLandingConfigs, ({ one }) => ({
  tenant: one(tenants, { fields: [tenantLandingConfigs.tenantId], references: [tenants.id] }),
}));

