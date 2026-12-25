import type { ModuleManifest } from "@nimasu/types";
import { withTenant } from "@nimasu/db-core";
import { meterUsageEvents } from "@nimasu/db-core";
import { and, eq, gte, lte, sql } from "drizzle-orm";

export interface MeterEvent {
  moduleId: string;
  metric: string;
  value?: number;
  metadata?: Record<string, unknown>;
}

export async function recordMetric(tenantId: string, event: MeterEvent): Promise<void> {
  await withTenant(tenantId, async (tx) => {
    await tx.insert(meterUsageEvents).values({
      tenantId,
      moduleId: event.moduleId,
      metric: event.metric,
      value: String(event.value ?? 1),
      metadata: event.metadata ?? {},
    });
  });
}

export interface UsageSummary {
  metric: string;
  moduleId: string;
  totalValue: number;
  eventCount: number;
}

export async function getTenantUsage(
  tenantId: string,
  opts: { from: Date; to: Date; moduleId?: string }
): Promise<UsageSummary[]> {
  return withTenant(tenantId, async (tx) => {
    const conditions = [
      eq(meterUsageEvents.tenantId, tenantId),
      gte(meterUsageEvents.createdAt, opts.from),
      lte(meterUsageEvents.createdAt, opts.to),
    ];
    if (opts.moduleId) conditions.push(eq(meterUsageEvents.moduleId, opts.moduleId));

    const rows = await tx
      .select({
        metric: meterUsageEvents.metric,
        moduleId: meterUsageEvents.moduleId,
        totalValue: sql<number>`sum(${meterUsageEvents.value}::numeric)`,
        eventCount: sql<number>`count(*)`,
      })
      .from(meterUsageEvents)
      .where(and(...conditions))
      .groupBy(meterUsageEvents.metric, meterUsageEvents.moduleId);

    return rows.map((r) => ({
      metric: r.metric,
      moduleId: r.moduleId,
      totalValue: Number(r.totalValue),
      eventCount: Number(r.eventCount),
    }));
  });
}

export const meteringManifest: ModuleManifest = {
  id: "metering",
  name: "Usage Metering",
  version: "1.0.0",
  category: "platform",
  settingsTabs: [
    {
      id: "usage",
      label: "Usage",
      href: "/settings/usage",
      requiredRole: "admin",
    },
  ],
};

