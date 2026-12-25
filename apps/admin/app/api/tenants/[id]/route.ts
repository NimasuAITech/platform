import { NextRequest, NextResponse } from "next/server";
import { db } from "@nimasu/db-core";
import { tenants } from "@nimasu/db-core";
import { eq } from "drizzle-orm";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../lib/auth";
import { invalidateTenantCache } from "@nimasu/core-tenant";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, id),
    columns: { id: true, slug: true },
  });

  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Cascade deletes all tenant-scoped data via FK onDelete: "cascade"
  await db.delete(tenants).where(eq(tenants.id, id));

  await invalidateTenantCache(tenant.id, tenant.slug);

  return NextResponse.json({ ok: true });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, id),
  });

  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(tenant);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { name?: string; customDomain?: string; planId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (body.name) updates.name = body.name;
  if (body.customDomain !== undefined) updates.customDomain = body.customDomain || null;
  if (body.planId) updates.planId = body.planId;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No updates provided" }, { status: 400 });
  }

  const [updated] = await db
    .update(tenants)
    .set({ ...updates, updatedAt: new Date() } as Parameters<typeof db.update>[0] extends infer T ? any : never)
    .where(eq(tenants.id, id))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await invalidateTenantCache(updated.id, updated.slug);

  return NextResponse.json(updated);
}

