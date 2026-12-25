import { NextRequest, NextResponse } from "next/server";
import { db } from "@nimasu/db-core";
import { auditLogs } from "@nimasu/db-core";
import { eq, and, gte, sql, count, countDistinct } from "drizzle-orm";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../../lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenantId = id;
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  // Total telemetry events in last 30 days
  const [totalRow] = await db
    .select({ count: count() })
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.tenantId, tenantId),
        gte(auditLogs.createdAt, thirtyDaysAgo),
        sql`${auditLogs.action} LIKE 'telemetry:%'`
      )
    );

  // Distinct active users in last 7 days
  const [activeRow] = await db
    .select({ count: countDistinct(auditLogs.actorUserId) })
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.tenantId, tenantId),
        gte(auditLogs.createdAt, sevenDaysAgo),
        sql`${auditLogs.action} LIKE 'telemetry:%'`
      )
    );

  // Top 5 pages by page view events
  const topPages = await db
    .select({
      page: sql<string>`${auditLogs.metadata}->>'path'`,
      count: count(),
    })
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.tenantId, tenantId),
        gte(auditLogs.createdAt, thirtyDaysAgo),
        eq(auditLogs.action, "telemetry:page.view")
      )
    )
    .groupBy(sql`${auditLogs.metadata}->>'path'`)
    .orderBy(sql`count(*) DESC`)
    .limit(5);

  // Top 5 feature clicks
  const topFeatures = await db
    .select({
      feature: sql<string>`${auditLogs.metadata}->>'feature'`,
      count: count(),
    })
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.tenantId, tenantId),
        gte(auditLogs.createdAt, thirtyDaysAgo),
        eq(auditLogs.action, "telemetry:feature.click")
      )
    )
    .groupBy(sql`${auditLogs.metadata}->>'feature'`)
    .orderBy(sql`count(*) DESC`)
    .limit(5);

  // Average session duration in minutes from page.duration events
  const [avgRow] = await db
    .select({
      avg: sql<string>`AVG((${auditLogs.metadata}->>'durationSeconds')::numeric)`,
    })
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.tenantId, tenantId),
        gte(auditLogs.createdAt, thirtyDaysAgo),
        eq(auditLogs.action, "telemetry:page.duration")
      )
    );

  // Events per day for last 14 days
  const eventsByDay = await db
    .select({
      date: sql<string>`DATE(${auditLogs.createdAt})::text`,
      count: count(),
    })
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.tenantId, tenantId),
        gte(auditLogs.createdAt, fourteenDaysAgo),
        sql`${auditLogs.action} LIKE 'telemetry:%'`
      )
    )
    .groupBy(sql`DATE(${auditLogs.createdAt})`)
    .orderBy(sql`DATE(${auditLogs.createdAt}) ASC`);

  const avgSeconds = parseFloat(avgRow?.avg ?? "0") || 0;

  return NextResponse.json({
    totalEvents: totalRow?.count ?? 0,
    activeUsers: activeRow?.count ?? 0,
    topPages: topPages
      .filter((r) => r.page)
      .map((r) => ({ page: r.page, count: r.count })),
    topFeatures: topFeatures
      .filter((r) => r.feature)
      .map((r) => ({ feature: r.feature, count: r.count })),
    avgSessionMinutes: Math.round((avgSeconds / 60) * 10) / 10,
    eventsByDay: eventsByDay.map((r) => ({ date: r.date, count: r.count })),
  });
}

