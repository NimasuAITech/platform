import { db } from "@nimasu/db-core";
import { auditLogs, tenants } from "@nimasu/db-core";
import { eq, and, gte, sql, count, countDistinct } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Activity, Users, Clock, Zap, ArrowLeft, BarChart3 } from "lucide-react";
import { StatCard, AreaTrendChart, CHART } from "@nimasu/ui";

async function getAnalytics(tenantId: string) {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  const [totalRow] = await db
    .select({ count: count() })
    .from(auditLogs)
    .where(and(eq(auditLogs.tenantId, tenantId), gte(auditLogs.createdAt, thirtyDaysAgo), sql`${auditLogs.action} LIKE 'telemetry:%'`));

  const [activeRow] = await db
    .select({ count: countDistinct(auditLogs.actorUserId) })
    .from(auditLogs)
    .where(and(eq(auditLogs.tenantId, tenantId), gte(auditLogs.createdAt, sevenDaysAgo), sql`${auditLogs.action} LIKE 'telemetry:%'`));

  const topPages = await db
    .select({ page: sql<string>`${auditLogs.metadata}->>'path'`, count: count() })
    .from(auditLogs)
    .where(and(eq(auditLogs.tenantId, tenantId), gte(auditLogs.createdAt, thirtyDaysAgo), eq(auditLogs.action, "telemetry:page.view")))
    .groupBy(sql`${auditLogs.metadata}->>'path'`)
    .orderBy(sql`count(*) DESC`)
    .limit(5);

  const topFeatures = await db
    .select({ feature: sql<string>`${auditLogs.metadata}->>'feature'`, count: count() })
    .from(auditLogs)
    .where(and(eq(auditLogs.tenantId, tenantId), gte(auditLogs.createdAt, thirtyDaysAgo), eq(auditLogs.action, "telemetry:feature.click")))
    .groupBy(sql`${auditLogs.metadata}->>'feature'`)
    .orderBy(sql`count(*) DESC`)
    .limit(5);

  const [avgRow] = await db
    .select({ avg: sql<string>`AVG((${auditLogs.metadata}->>'durationSeconds')::numeric)` })
    .from(auditLogs)
    .where(and(eq(auditLogs.tenantId, tenantId), gte(auditLogs.createdAt, thirtyDaysAgo), eq(auditLogs.action, "telemetry:page.duration")));

  const eventsByDay = await db
    .select({ date: sql<string>`DATE(${auditLogs.createdAt})::text`, count: count() })
    .from(auditLogs)
    .where(and(eq(auditLogs.tenantId, tenantId), gte(auditLogs.createdAt, fourteenDaysAgo), sql`${auditLogs.action} LIKE 'telemetry:%'`))
    .groupBy(sql`DATE(${auditLogs.createdAt})`)
    .orderBy(sql`DATE(${auditLogs.createdAt}) ASC`);

  const avgSeconds = parseFloat(avgRow?.avg ?? "0") || 0;
  const topFeature = topFeatures.filter(f => f.feature)[0];

  return {
    totalEvents: totalRow?.count ?? 0,
    activeUsers: activeRow?.count ?? 0,
    avgSessionMinutes: Math.round((avgSeconds / 60) * 10) / 10,
    topFeature: topFeature?.feature ?? "—",
    topPages: topPages.filter(r => r.page).map(r => ({ page: r.page, count: r.count })),
    topFeatures: topFeatures.filter(r => r.feature).map(r => ({ feature: r.feature, count: r.count })),
    eventsByDay: eventsByDay.map(r => ({ date: r.date, count: r.count })),
  };
}

export default async function AnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tenant = await db.query.tenants.findFirst({ where: eq(tenants.id, id) });
  if (!tenant) notFound();

  const data = await getAnalytics(id);

  const stats = [
    { label: "Total Events", sub: "Last 30 days", value: data.totalEvents.toLocaleString(), icon: Activity, accent: "indigo" as const },
    { label: "Active Users", sub: "Last 7 days", value: data.activeUsers.toLocaleString(), icon: Users, accent: "sky" as const },
    { label: "Avg Session", sub: "Minutes per visit", value: data.avgSessionMinutes > 0 ? `${data.avgSessionMinutes}m` : "—", icon: Clock, accent: "emerald" as const },
    { label: "Top Feature", sub: "Most clicked", value: data.topFeature, icon: Zap, accent: "amber" as const },
  ];

  const chartData = data.eventsByDay.map((d) => ({
    date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    events: d.count,
  }));

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        href={`/tenants/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {tenant.name}
      </Link>

      <div className="flex items-center gap-3">
        <BarChart3 className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">Analytics — {tenant.name}</h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, sub, value, icon, accent }) => (
          <StatCard key={label} label={label} value={value} icon={icon} accent={accent} description={sub} />
        ))}
      </div>

      {/* Activity chart */}
      <div className="rounded-2xl border border-border/50 bg-card p-5 shadow-soft">
        <h2 className="text-sm font-semibold text-foreground mb-1">Events — last 14 days</h2>
        <p className="text-xs text-muted-foreground mb-3">All telemetry events combined</p>
        {chartData.length > 0 ? (
          <AreaTrendChart
            data={chartData}
            xKey="date"
            series={[{ key: "events", color: CHART.indigo, label: "Events" }]}
            height={220}
          />
        ) : (
          <p className="text-sm text-muted-foreground">No events yet. Events appear after users interact with the platform.</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Pages */}
        <div className="rounded-2xl border border-border/50 bg-card p-5 shadow-soft">
          <h2 className="text-sm font-semibold text-foreground mb-4">Top Pages</h2>
          {data.topPages.length === 0 ? (
            <p className="text-sm text-muted-foreground">No page views recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {data.topPages.map(({ page, count: c }) => {
                const maxCount = data.topPages[0]?.count ?? 1;
                const pct = Math.round((c / maxCount) * 100);
                return (
                  <div key={page}>
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="font-mono text-muted-foreground truncate max-w-[200px]">{page}</span>
                      <span className="text-foreground font-medium shrink-0 ml-2">{c}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Feature Clicks */}
        <div className="rounded-2xl border border-border/50 bg-card p-5 shadow-soft">
          <h2 className="text-sm font-semibold text-foreground mb-4">Feature Clicks</h2>
          {data.topFeatures.length === 0 ? (
            <p className="text-sm text-muted-foreground">No feature clicks recorded yet. Add <code className="text-xs bg-muted px-1 rounded">data-track="feature-name"</code> to clickable elements.</p>
          ) : (
            <div className="space-y-2">
              {data.topFeatures.map(({ feature, count: c }) => {
                const maxCount = data.topFeatures[0]?.count ?? 1;
                const pct = Math.round((c / maxCount) * 100);
                return (
                  <div key={feature}>
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="text-muted-foreground truncate max-w-[200px]">{feature}</span>
                      <span className="text-foreground font-medium shrink-0 ml-2">{c}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Events by day table */}
      {data.eventsByDay.length > 0 && (
        <div className="rounded-2xl border border-border/50 bg-card p-5 shadow-soft">
          <h2 className="text-sm font-semibold text-foreground mb-4">Daily Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Date</th>
                  <th className="text-right pb-2 text-xs font-medium text-muted-foreground uppercase tracking-wide">Events</th>
                </tr>
              </thead>
              <tbody>
                {data.eventsByDay.map(({ date, count: c }) => (
                  <tr key={date} className="border-b border-border/30 last:border-0">
                    <td className="py-2 font-mono text-xs text-muted-foreground">{date}</td>
                    <td className="py-2 text-right font-medium text-foreground">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

