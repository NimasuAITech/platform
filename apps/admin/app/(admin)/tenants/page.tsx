import { db } from "@nimasu/db-core";
import { tenants } from "@nimasu/db-core";
import { desc } from "drizzle-orm";
import Link from "next/link";
import { Building2, Plus } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tenants" };

const STATUS_STYLE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
  trial: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
  suspended: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
  cancelled: "bg-secondary text-muted-foreground",
};

export default async function TenantsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const allTenants = await db.query.tenants.findMany({
    orderBy: [desc(tenants.createdAt)],
    limit: 200,
  });

  const { status, q } = await searchParams;
  const filtered = allTenants.filter((t) => {
    if (status && status !== "all" && t.status !== status) return false;
    if (q) {
      const qLower = q.toLowerCase();
      return t.name.toLowerCase().includes(qLower) || t.slug.toLowerCase().includes(qLower);
    }
    return true;
  });

  const statusCounts = {
    all: allTenants.length,
    active: allTenants.filter((t) => t.status === "active").length,
    trial: allTenants.filter((t) => t.status === "trial").length,
    suspended: allTenants.filter((t) => t.status === "suspended").length,
  };

  const currentStatus = status ?? "all";

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tenants</h1>
          <p className="text-muted-foreground mt-1">{allTenants.length} total institutions</p>
        </div>
        <Link
          href="/tenants/new"
          className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New tenant
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <form className="flex-1 max-w-xs">
          <input
            name="q"
            defaultValue={q}
            placeholder="Search by name or slug…"
            className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </form>
        <div className="flex gap-1">
          {(["all", "active", "trial", "suspended"] as const).map((s) => (
            <Link
              key={s}
              href={`/tenants?status=${s}${q ? `&q=${q}` : ""}`}
              className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors ${
                currentStatus === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
              <span className="ml-1.5 opacity-60">{statusCounts[s as keyof typeof statusCounts]}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 bg-muted/30">
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tenant</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">Slug</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">Created</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                  <Building2 className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  No tenants found
                </td>
              </tr>
            ) : (
              filtered.map((tenant) => (
                <tr key={tenant.id} className="hover:bg-accent/30 transition-colors group">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs shrink-0">
                        {tenant.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-medium text-foreground">{tenant.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <code className="text-xs text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">
                      {tenant.slug}
                    </code>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLE[tenant.status] ?? ""}`}>
                      {tenant.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">
                    {new Date(tenant.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/tenants/${tenant.id}`}
                      className="text-xs text-primary hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Manage →
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

