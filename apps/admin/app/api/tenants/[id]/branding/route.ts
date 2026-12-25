import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../../lib/auth";
import { updateBranding } from "@nimasu/platform-branding";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  await updateBranding(id, body);
  return NextResponse.json({ ok: true });
}

