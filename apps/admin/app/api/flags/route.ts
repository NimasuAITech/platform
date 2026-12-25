import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../lib/auth";
import { db } from "@nimasu/db-core";
import { featureFlagDefinitions } from "@nimasu/db-core";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const flags = await db.query.featureFlagDefinitions.findMany({
    orderBy: (t, { asc }) => asc(t.flag),
  });

  return NextResponse.json(flags);
}

export async function POST(req: NextRequest) {
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { flag: string; description?: string; defaultValue?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { flag, description, defaultValue = false } = body;
  if (!flag || typeof flag !== "string" || !/^[a-z0-9_:]+$/.test(flag)) {
    return NextResponse.json(
      { error: "flag is required and must match [a-z0-9_:]+" },
      { status: 400 }
    );
  }

  const existing = await db.query.featureFlagDefinitions.findFirst({
    where: eq(featureFlagDefinitions.flag, flag),
  });
  if (existing) {
    return NextResponse.json({ error: "Flag already exists" }, { status: 409 });
  }

  const [created] = await db
    .insert(featureFlagDefinitions)
    .values({ flag, description: description ?? null, defaultValue })
    .returning();

  return NextResponse.json(created, { status: 201 });
}

export async function DELETE(req: NextRequest) {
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
    .delete(featureFlagDefinitions)
    .where(eq(featureFlagDefinitions.flag, flag));

  return NextResponse.json({ ok: true });
}

