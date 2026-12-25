import { db } from "@nimasu/db-core";
import { featureFlagDefinitions, featureFlagOverrides } from "@nimasu/db-core";
import { sql } from "drizzle-orm";
import { Flag } from "lucide-react";
import { CreateFlagButton } from "./create-flag-button";
import { FlagActions } from "./flag-actions";

export const metadata = { title: "Feature Flags" };

export default async function FlagsPage() {
  const [definitions, overrideCounts] = await Promise.all([
    db.query.featureFlagDefinitions.findMany({
      orderBy: (t, { asc }) => asc(t.flag),
    }),
    db
      .select({
        flag: featureFlagOverrides.flag,
        count: sql<number>`count(*)::int`,
      })
      .from(featureFlagOverrides)
      .groupBy(featureFlagOverrides.flag),
  ]);

  const countMap = new Map(overrideCounts.map((r) => [r.flag, r.count]));

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Flag className="h-5 w-5 text-primary" />
          <div>
            <h1 className="text-xl font-bold text-foreground">Feature Flags</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Runtime code switches — define flags here, then override per tenant on their flags page
            </p>
          </div>
        </div>
        <CreateFlagButton />
      </div>

      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        {definitions.length === 0 ? (
          <div className="p-16 text-center">
            <Flag className="h-10 w-10 mx-auto mb-3 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground mb-1">No feature flags defined yet</p>
            <p className="text-xs text-muted-foreground/70">
              Create a flag to start gating code sections per tenant
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Flag key</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">Description</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-muted-foreground">Default</th>
                <th className="text-center px-4 py-2.5 text-xs font-medium text-muted-foreground">Overrides</th>
                <th className="w-16" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {definitions.map((def) => {
                const overrides = countMap.get(def.flag) ?? 0;
                return (
                  <tr key={def.flag} className="hover:bg-muted/20 transition-colors group">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-foreground">{def.flag}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {def.description ?? <span className="opacity-40 italic">—</span>}
                    </td>
                    <FlagActions
                      flag={def.flag}
                      description={def.description ?? null}
                      defaultValue={def.defaultValue ?? false}
                      overrideCount={overrides}
                    />
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

