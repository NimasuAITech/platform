import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../../lib/auth";
import { db } from "@nimasu/db-core";
import { featureFlagOverrides } from "@nimasu/db-core";
import { and, eq } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const overrides = await db.query.featureFlagOverrides.findMany({
    where: eq(featureFlagOverrides.tenantId, id),
  });

  return NextResponse.json(overrides);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { flag: string; value: boolean; reason?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { flag, value, reason } = body;
  if (!flag || typeof value !== "boolean") {
    return NextResponse.json({ error: "flag and value are required" }, { status: 400 });
  }

  await db
    .insert(featureFlagOverrides)
    .values({ tenantId: id, flag, value, reason: reason ?? null, setBy: null })
    .onConflictDoUpdate({
      target: [featureFlagOverrides.tenantId, featureFlagOverrides.flag],
      set: { value, reason: reason ?? null, setBy: null },
    });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const flag = searchParams.get("flag");
  if (!flag) {
    return NextResponse.json({ error: "flag query param required" }, { status: 400 });
  }

  await db
    .delete(featureFlagOverrides)
    .where(and(eq(featureFlagOverrides.tenantId, id), eq(featureFlagOverrides.flag, flag)));

  return NextResponse.json({ ok: true });
}

