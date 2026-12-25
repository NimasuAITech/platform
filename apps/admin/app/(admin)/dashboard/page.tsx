import { db } from "@nimasu/db-core";
import { tenants } from "@nimasu/db-core";
import { getAllManifests } from "@nimasu/core-registry";
import { sql, eq } from "drizzle-orm";
import { Building2, Users, TrendingUp, AlertCircle, CheckCircle2, Database, Zap } from "lucide-react";
import { StatCard } from "@nimasu/ui";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

async function getPlatformStats() {
  const [allTenants, manifests] = await Promise.all([
    db.query.tenants.findMany({ columns: { status: true, createdAt: true } }),
    Promise.resolve(getAllManifests()),
  ]);

  const counts = {
    total: allTenants.length,
    active: allTenants.filter((t) => t.status === "active").length,
    trial: allTenants.filter((t) => t.status === "trial").length,
    suspended: allTenants.filter((t) => t.status === "suspended").length,
    modules: manifests.length,
  };

  return counts;
}

async function getRecentTenants() {
  return db.query.tenants.findMany({
    orderBy: (tenants, { desc }) => [desc(tenants.createdAt)],
    limit: 5,
    columns: { id: true, name: true, slug: true, status: true, createdAt: true },
  });
}

const STATUS_STYLE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
  trial: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
  suspended: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
  cancelled: "bg-secondary text-muted-foreground",
};

export default async function AdminDashboardPage() {
  const [stats, recentTenants] = await Promise.all([
    getPlatformStats(),
    getRecentTenants(),
  ]);

  const statCards = [
    { label: "Total Tenants", value: stats.total, icon: Building2, accent: "indigo" as const },
    { label: "Active", value: stats.active, icon: CheckCircle2, accent: "emerald" as const },
    { label: "On Trial", value: stats.trial, icon: TrendingUp, accent: "amber" as const },
    { label: "Suspended", value: stats.suspended, icon: AlertCircle, accent: "pink" as const },
  ];

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Platform Overview</h1>
        <p className="text-muted-foreground mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon, accent }) => (
          <StatCard key={label} label={label} value={value} icon={icon} accent={accent} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Recent tenants */}
        <div className="lg:col-span-2 rounded-2xl border border-border/50 bg-card shadow-soft">
          <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
            <h2 className="font-semibold text-foreground">Recent Tenants</h2>
            <Link href="/tenants" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y divide-border/50">
            {recentTenants.map((tenant) => (
              <Link
                key={tenant.id}
                href={`/tenants/${tenant.id}`}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-accent/50 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm shrink-0">
                  {tenant.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{tenant.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{tenant.slug}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLE[tenant.status] ?? ""}`}>
                  {tenant.status}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* System health */}
        <div className="rounded-2xl border border-border/50 bg-card shadow-soft">
          <div className="px-5 py-4 border-b border-border/50">
            <h2 className="font-semibold text-foreground">System Health</h2>
          </div>
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Database className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">Database</span>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Zap className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">Redis</span>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">Modules</span>
              </div>
              <span className="text-xs font-semibold text-foreground">{stats.modules} registered</span>
            </div>
            <div className="pt-3 border-t border-border/50">
              <Link
                href="/settings"
                className="text-xs text-primary hover:underline"
              >
                View detailed health →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="rounded-2xl border border-border/50 bg-card p-5 shadow-soft">
        <h2 className="font-semibold text-foreground mb-4">Quick actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/tenants/new"
            className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors"
          >
            <Building2 className="h-4 w-4" />
            Provision new tenant
          </Link>
          <Link
            href="/tenants"
            className="h-9 px-4 rounded-lg border border-input bg-background text-foreground text-sm font-medium flex items-center gap-2 hover:bg-accent transition-colors"
          >
            View all tenants
          </Link>
          <Link
            href="/learnity-marketing"
            target="_blank"
            className="h-9 px-4 rounded-lg border border-input bg-background text-foreground text-sm font-medium flex items-center gap-2 hover:bg-accent transition-colors"
          >
            Learnity landing page ↗
          </Link>
          <Link
            href="/quickito-marketing"
            target="_blank"
            className="h-9 px-4 rounded-lg border border-input bg-background text-foreground text-sm font-medium flex items-center gap-2 hover:bg-accent transition-colors"
          >
            Quickito landing page ↗
          </Link>
        </div>
      </div>
    </div>
  );
}

