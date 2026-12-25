import { uuid, text, timestamp } from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { relations } from "drizzle-orm";
import { tenants } from "./tenants";

export const brandingConfigs = learnity.table("branding_configs", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().unique().references(() => tenants.id, { onDelete: "cascade" }),
  logoUrl: text("logo_url"),
  faviconUrl: text("favicon_url"),
  primaryColor: text("primary_color"),
  secondaryColor: text("secondary_color"),
  accentColor: text("accent_color"),
  navigationColor: text("navigation_color"),
  fontFamily: text("font_family"),
  customCss: text("custom_css"),
  emailFromName: text("email_from_name"),
  emailReplyTo: text("email_reply_to"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const brandingConfigsRelations = relations(brandingConfigs, ({ one }) => ({
  tenant: one(tenants, { fields: [brandingConfigs.tenantId], references: [tenants.id] }),
}));

