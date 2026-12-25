import { db } from "@nimasu/db-core";
import { tenants, featureFlagDefinitions, featureFlagOverrides } from "@nimasu/db-core";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Flag } from "lucide-react";
import { FlagToggleRow } from "./flag-toggle-row";

export default async function TenantFlagsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, id),
    columns: { id: true, name: true },
  });
  if (!tenant) notFound();

  const [definitions, overrides] = await Promise.all([
    db.query.featureFlagDefinitions.findMany(),
    db.query.featureFlagOverrides.findMany({
      where: eq(featureFlagOverrides.tenantId, id),
    }),
  ]);

  const overrideMap = new Map(overrides.map((o) => [o.flag, o]));

  return (
    <div className="max-w-3xl">
      <Link
        href={`/tenants/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {tenant.name}
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <Flag className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">Feature Flags — {tenant.name}</h1>
      </div>

      <p className="text-sm text-muted-foreground mb-5">
        Overrides take precedence over plan defaults. Clear an override to fall back to the plan value.
      </p>

      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        {definitions.length === 0 ? (
          <div className="p-12 text-center">
            <Flag className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-muted-foreground">No feature flags defined</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {definitions.map((def) => {
              const override = overrideMap.get(def.flag);
              const overrideValue = override
                  ? { value: override.value, ...(override.reason != null ? { reason: override.reason } : {}) }
                  : undefined;
              return (
                <FlagToggleRow
                  key={def.flag}
                  tenantId={id}
                  flag={def.flag}
                  description={def.description ?? ""}
                  defaultValue={def.defaultValue ?? false}
                  {...(overrideValue !== undefined ? { override: overrideValue } : {})}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

