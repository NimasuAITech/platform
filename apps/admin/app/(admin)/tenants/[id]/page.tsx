import { db } from "@nimasu/db-core";
import { tenants, memberships, users } from "@nimasu/db-core";
import { eq, count } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Building2, Globe, Calendar, Users, AlertTriangle, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { TenantStatusActions } from "./tenant-status-actions";
import { DeleteTenantButton } from "./delete-tenant-button";

const STATUS_STYLE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
  trial: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400",
  suspended: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
  cancelled: "bg-secondary text-muted-foreground",
};

const TAB_ITEMS = [
  { label: "Overview", href: "" },
  { label: "Analytics", href: "/analytics" },
  { label: "Modules", href: "/modules" },
  { label: "Feature Flags", href: "/flags" },
  { label: "Branding", href: "/branding" },
  { label: "Landing Page", href: "/landing" },
  { label: "Settings", href: "/settings" },
];

export default async function TenantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, id),
  });

  if (!tenant) notFound();

  const [memberCount] = await db
    .select({ count: count() })
    .from(memberships)
    .where(eq(memberships.tenantId, id));

  return (
    <div className="max-w-4xl">
      {/* Back */}
      <Link
        href="/tenants"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All tenants
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
            {tenant.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{tenant.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <code className="text-xs text-muted-foreground bg-secondary px-1.5 py-0.5 rounded font-mono">
                {tenant.slug}
              </code>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLE[tenant.status] ?? ""}`}>
                {tenant.status}
              </span>
            </div>
          </div>
        </div>
        <TenantStatusActions tenantId={tenant.id} currentStatus={tenant.status} />
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-border/50">
        {TAB_ITEMS.map(({ label, href }) => {
          const fullHref = `/tenants/${id}${href}`;
          const isActive = href === ""; // overview is active here
          return (
            <Link
              key={label}
              href={fullHref}
              className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-border/50 bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Globe className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Live URL</span>
          </div>
          <a
            href={tenant.customDomain
              ? `https://${tenant.customDomain}`
              : `http://${tenant.slug}.${process.env.PLATFORM_DOMAIN ?? "platform.com"}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-mono text-primary hover:underline break-all"
          >
            {tenant.customDomain ?? `${tenant.slug}.${process.env.PLATFORM_DOMAIN ?? "platform.com"}`}
          </a>
        </div>

        <div className="rounded-xl border border-border/50 bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Users className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Members</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{memberCount?.count ?? 0}</p>
        </div>

        <div className="rounded-xl border border-border/50 bg-card p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Calendar className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wide">Created</span>
          </div>
          <p className="text-sm font-medium text-foreground">
            {new Date(tenant.createdAt).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          {tenant.trialEndsAt && (
            <p className="text-xs text-muted-foreground mt-1">
              Trial ends {new Date(tenant.trialEndsAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      {/* Metadata */}
      {tenant.metadata && Object.keys(tenant.metadata).length > 0 && (
        <div className="rounded-xl border border-border/50 bg-card p-5 mb-6">
          <h2 className="text-sm font-semibold text-foreground mb-3">Metadata</h2>
          <pre className="text-xs text-muted-foreground font-mono overflow-auto">
            {JSON.stringify(tenant.metadata, null, 2)}
          </pre>
        </div>
      )}

      {/* Danger zone */}
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
        <h2 className="text-sm font-semibold text-destructive mb-1">Danger zone</h2>
        <p className="text-xs text-muted-foreground mb-4">
          These actions are irreversible or have significant impact.
        </p>
        <div className="flex gap-2 flex-wrap">
          {tenant.status !== "cancelled" && (
            <TenantStatusActions tenantId={tenant.id} currentStatus={tenant.status} variant="danger" />
          )}
          <DeleteTenantButton tenantId={tenant.id} tenantSlug={tenant.slug} />
        </div>
      </div>
    </div>
  );
}

