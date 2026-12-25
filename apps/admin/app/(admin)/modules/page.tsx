import { getRegisteredModules } from "@nimasu/core-registry";
import { Package, Boxes } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Modules" };

export default async function ModulesPage() {
  const manifests = await getRegisteredModules();

  const platform = manifests.filter((m) => m.category === "platform");
  const vertical = manifests.filter((m) => m.category === "vertical");

  function ManifestCard({ manifest }: { manifest: (typeof manifests)[number] }) {
    return (
      <div className="rounded-xl border border-border/50 bg-card p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <p className="text-sm font-semibold text-foreground">{manifest.name}</p>
            <code className="text-xs text-muted-foreground font-mono">{manifest.id}</code>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground shrink-0">
            v{manifest.version}
          </span>
        </div>
        {manifest.dependsOn && manifest.dependsOn.length > 0 && (
          <p className="text-xs text-muted-foreground mt-2">
            Depends on:{" "}
            {manifest.dependsOn.map((d, i) => (
              <span key={d}>
                <code className="font-mono">{d}</code>
                {i < (manifest.dependsOn?.length ?? 0) - 1 && ", "}
              </span>
            ))}
          </p>
        )}
        {manifest.navItems && manifest.navItems.length > 0 && (
          <p className="text-xs text-muted-foreground mt-1">
            Nav items: {manifest.navItems.map((n) => n.label).join(", ")}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Module Registry</h1>
        <p className="text-muted-foreground mt-1">{manifests.length} modules registered globally</p>
      </div>

      {platform.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Package className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Platform modules ({platform.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {platform.map((m) => (
              <ManifestCard key={m.id} manifest={m} />
            ))}
          </div>
        </div>
      )}

      {vertical.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Boxes className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">
              Vertical modules ({vertical.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {vertical.map((m) => (
              <ManifestCard key={m.id} manifest={m} />
            ))}
          </div>
        </div>
      )}

      {manifests.length === 0 && (
        <div className="rounded-xl border border-border/50 bg-card p-16 text-center">
          <Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground/30" />
          <p className="text-muted-foreground">No modules registered</p>
          <p className="text-xs text-muted-foreground mt-1">
            Modules are registered at app startup via instrumentation.ts
          </p>
        </div>
      )}
    </div>
  );
}

