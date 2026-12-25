import type { ModuleManifest } from "@nimasu/types";
import { withTenant } from "@nimasu/db-core";
import { auditLogs } from "@nimasu/db-core";
import { and, desc, eq, gte, ilike, lte } from "drizzle-orm";

export interface AuditEvent {
  tenantId: string;
  actorUserId?: string;
  actorIp?: string;
  actorUa?: string;
  moduleId?: string;
  action: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
}

export async function logAuditEvent(event: AuditEvent): Promise<void> {
  await withTenant(event.tenantId, async (tx) => {
    await tx.insert(auditLogs).values({
      tenantId: event.tenantId,
      action: event.action,
      metadata: event.metadata ?? {},
      ...(event.actorUserId !== undefined ? { actorUserId: event.actorUserId } : {}),
      ...(event.actorIp !== undefined ? { actorIp: event.actorIp } : {}),
      ...(event.actorUa !== undefined ? { actorUa: event.actorUa } : {}),
      ...(event.moduleId !== undefined ? { moduleId: event.moduleId } : {}),
      ...(event.resourceType !== undefined ? { resourceType: event.resourceType } : {}),
      ...(event.resourceId !== undefined ? { resourceId: event.resourceId } : {}),
    });
  });
}

export interface AuditLogFilters {
  limit?: number;
  offset?: number;
  moduleId?: string;
  action?: string;
  from?: Date;
  to?: Date;
}

export async function getAuditLogs(tenantId: string, opts: AuditLogFilters = {}) {
  const { limit = 50, offset = 0, moduleId, action, from, to } = opts;

  return withTenant(tenantId, async (tx) => {
    const conditions = [eq(auditLogs.tenantId, tenantId)];
    if (moduleId) conditions.push(eq(auditLogs.moduleId, moduleId));
    if (action) conditions.push(ilike(auditLogs.action, `%${action}%`));
    if (from) conditions.push(gte(auditLogs.createdAt, from));
    if (to) conditions.push(lte(auditLogs.createdAt, to));

    return tx
      .select()
      .from(auditLogs)
      .where(and(...conditions))
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit)
      .offset(offset);
  });
}

export const auditManifest: ModuleManifest = {
  id: "audit",
  name: "Audit Logs",
  version: "1.0.0",
  category: "platform",
  settingsTabs: [
    {
      id: "audit",
      label: "Audit Logs",
      href: "/settings/audit",
      requiredRole: "admin",
    },
  ],
  dbTables: ["audit_logs"],
};

