import { uuid, text, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { learnity } from "../_schema";
import { tenants } from "./tenants";

export const auditLogs = learnity.table("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id").notNull().references(() => tenants.id, { onDelete: "cascade" }),
  actorUserId: uuid("actor_user_id"),
  actorIp: text("actor_ip"),
  actorUa: text("actor_ua"),
  moduleId: text("module_id"),
  action: text("action").notNull(),
  resourceType: text("resource_type"),
  resourceId: text("resource_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("audit_logs_tenant_created_idx").on(t.tenantId, t.createdAt),
]);

