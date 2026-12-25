import { db } from "@nimasu/db-core";
import { tenants, tenantModules } from "@nimasu/db-core";
import { getRegisteredModules } from "@nimasu/core-registry";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, CheckCircle2, XCircle } from "lucide-react";
import { ModuleToggleButton } from "./module-toggle-button";

export default async function TenantModulesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, id),
    columns: { id: true, name: true, slug: true },
  });
  if (!tenant) notFound();

  const installed = await db.query.tenantModules.findMany({
    where: eq(tenantModules.tenantId, id),
  });

  const allManifests = await getRegisteredModules();
  const installedIds = new Set(
    installed.filter((m) => m.status === "active").map((m) => m.moduleId)
  );

  return (
    <div className="max-w-4xl">
      <Link
        href={`/tenants/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {tenant.name}
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <Package className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">Modules — {tenant.name}</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {allManifests.map((manifest) => {
          const isInstalled = installedIds.has(manifest.id);
          const installRecord = installed.find((m) => m.moduleId === manifest.id);

          return (
            <div
              key={manifest.id}
              className={`rounded-xl border p-4 transition-colors ${
                isInstalled
                  ? "border-primary/30 bg-primary/5"
                  : "border-border/50 bg-card"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {isInstalled ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                    )}
                    <p className="text-sm font-semibold text-foreground">{manifest.name}</p>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono">{manifest.id}</p>
                  {manifest.version && (
                    <p className="text-xs text-muted-foreground mt-1">v{manifest.version}</p>
                  )}
                  {installRecord?.status === "failed" && (
                    <p className="text-xs text-destructive mt-1">Install failed</p>
                  )}
                </div>
                <ModuleToggleButton
                  tenantId={id}
                  moduleId={manifest.id}
                  isInstalled={isInstalled}
                />
              </div>
            </div>
          );
        })}
      </div>

      {allManifests.length === 0 && (
        <div className="rounded-xl border border-border/50 bg-card p-12 text-center">
          <Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground/30" />
          <p className="text-muted-foreground">No modules registered</p>
        </div>
      )}
    </div>
  );
}

