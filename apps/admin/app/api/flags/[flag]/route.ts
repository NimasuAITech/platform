import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../lib/auth";
import { db } from "@nimasu/db-core";
import { featureFlagDefinitions } from "@nimasu/db-core";
import { eq } from "drizzle-orm";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ flag: string }> }
) {
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { flag } = await params;

  let body: { description?: string | null; defaultValue?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const set: Record<string, unknown> = {};
  if ("description" in body) set.description = body.description ?? null;
  if ("defaultValue" in body && typeof body.defaultValue === "boolean") set.defaultValue = body.defaultValue;

  if (Object.keys(set).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const [updated] = await db
    .update(featureFlagDefinitions)
    .set(set)
    .where(eq(featureFlagDefinitions.flag, flag))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Flag not found" }, { status: 404 });
  }

  return NextResponse.json(updated);
}

