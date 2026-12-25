import { uuid, text, timestamp, integer, bigint, jsonb, index } from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { relations } from "drizzle-orm";
import { tenants } from "./tenants";

export const fileProviderEnum = learnity.enum("file_provider", ["r2", "cloudflare_images", "mux"]);
export const fileAccessEnum = learnity.enum("file_access", ["private", "public"]);

export const fileAssets = learnity.table("file_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  moduleId: text("module_id").notNull(),
  provider: fileProviderEnum("provider").notNull(),
  key: text("key").notNull(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
  access: fileAccessEnum("access").notNull().default("private"),
  publicUrl: text("public_url"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("file_assets_tenant_idx").on(t.tenantId),
]);

export const storageUsage = learnity.table("storage_usage", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().unique().references(() => tenants.id, { onDelete: "cascade" }),
  totalBytes: bigint("total_bytes", { mode: "number" }).notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const fileAssetsRelations = relations(fileAssets, ({ one }) => ({
  tenant: one(tenants, { fields: [fileAssets.tenantId], references: [tenants.id] }),
}));

