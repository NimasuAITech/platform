import { db } from "@nimasu/db-core";
import { tenants } from "@nimasu/db-core";
import { getBranding } from "@nimasu/platform-branding";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Palette } from "lucide-react";
import { BrandingEditor } from "./branding-editor";

export default async function TenantBrandingPage({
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

  const branding = await getBranding(tenant.id);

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
        <Palette className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold text-foreground">Branding — {tenant.name}</h1>
      </div>

      <BrandingEditor tenantId={tenant.id} initialBranding={branding} />
    </div>
  );
}

