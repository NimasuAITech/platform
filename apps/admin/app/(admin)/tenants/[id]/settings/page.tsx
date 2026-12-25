import { db } from "@nimasu/db-core";
import { tenants } from "@nimasu/db-core";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Settings } from "lucide-react";
import { TenantSettingsForm } from "./tenant-settings-form";

export default async function TenantSettingsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, id),
  });
  if (!tenant) notFound();

  return (
    <div className="max-w-2xl">
      <Link
        href={`/tenants/${id}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {tenant.name}
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <Settings className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">Settings — {tenant.name}</h1>
      </div>

      <TenantSettingsForm
        tenantId={tenant.id}
        tenantSlug={tenant.slug}
        initialName={tenant.name}
        initialCustomDomain={tenant.customDomain ?? ""}
      />
    </div>
  );
}

