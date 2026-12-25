import { NextRequest, NextResponse } from "next/server";
import { createTenant } from "@nimasu/core-tenant";
import { installModule } from "@nimasu/core-registry";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../lib/auth";
import type { InstitutionType, CompanyProfileInput } from "@nimasu/types";

export async function POST(req: NextRequest) {
  // POST is allowed unauthenticated by middleware (learnity-marketing self-service).
  // Admin-authenticated calls also reach here; both flows are permitted.

  let body: {
    name: string;
    slug: string;
    institutionType?: string;
    modules?: string[];
    ownerEmail?: string;
    customDomain?: string;
    contactName?: string;
    expectedStudents?: string;
    companyProfile?: CompanyProfileInput;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { name, slug, institutionType, modules = [], ownerEmail, customDomain, companyProfile } = body;

  if (!name || !slug) {
    return NextResponse.json({ error: "name and slug are required" }, { status: 400 });
  }

  const isAuthenticated = verifyAdminToken(getAdminTokenFromCookie(req.headers.get("cookie") ?? ""));
  if (!ownerEmail && isAuthenticated) {
    return NextResponse.json({ error: "ownerEmail is required" }, { status: 400 });
  }

  const validInstitutionTypes: InstitutionType[] = ["k12", "higher_ed", "tutoring", "corporate"];
  const resolvedType: InstitutionType = (validInstitutionTypes.includes(institutionType as InstitutionType)
    ? institutionType
    : "k12") as InstitutionType;

  try {
    const tenant = await createTenant({
      slug,
      name,
      institutionType: resolvedType,
      ownerUserId: "system", // will be replaced when user-based provisioning is wired
    });

    // Company/manufacturer profile is a VERTICAL concern (e.g. Quickito). The
    // platform admin app does not depend on any vertical package, so it forwards
    // the profile to the vertical's own settings endpoint on the tenant instead of
    // writing the vertical table directly. (Wired when the tenant's app is up.)
    if (companyProfile) {
      console.info(`Company profile provided for tenant ${tenant.id}; persist via the vertical's settings/company API.`);
    }

    // Install selected modules
    for (const moduleId of modules) {
      try {
        await installModule(tenant.id, moduleId, "admin");
      } catch {
        // Non-fatal: log and continue; module can be installed later
        console.warn(`Failed to install module ${moduleId} for tenant ${tenant.id}`);
      }
    }

    const platformDomain = process.env.PLATFORM_DOMAIN ?? "platform.com";
    const liveUrl = customDomain
      ? `https://${customDomain}`
      : `http://${slug}.${platformDomain}`;

    return NextResponse.json({ tenantId: tenant.id, liveUrl, slug });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create tenant";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { db } = await import("@nimasu/db-core");
  const { tenants } = await import("@nimasu/db-core");
  const { desc } = await import("drizzle-orm");

  const all = await db.query.tenants.findMany({
    orderBy: [desc(tenants.createdAt)],
    limit: 500,
  });

  return NextResponse.json(all);
}

