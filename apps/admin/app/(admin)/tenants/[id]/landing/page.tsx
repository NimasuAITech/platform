import { db } from "@nimasu/db-core";
import { tenants } from "@nimasu/db-core";
import { getLandingConfig } from "@nimasu/platform-landing-page";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Globe } from "lucide-react";
import { LandingEditor } from "./landing-editor";

export default async function TenantLandingPage({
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

  const config = await getLandingConfig(tenant.id);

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
        <Globe className="h-5 w-5 text-primary" />
        <div>
          <h1 className="text-xl font-bold text-foreground">Landing Page — {tenant.name}</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Served at{" "}
            <code className="font-mono">
              {tenant.slug}.{process.env.PLATFORM_DOMAIN ?? "platform.com"}/
            </code>
          </p>
        </div>
      </div>

      <LandingEditor tenantId={tenant.id} initialConfig={config} />
    </div>
  );
}

