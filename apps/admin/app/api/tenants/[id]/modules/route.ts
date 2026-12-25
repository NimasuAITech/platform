import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../../lib/auth";
import { installModule, uninstallModule } from "@nimasu/core-registry";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { action: "install" | "uninstall"; moduleId: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { action, moduleId } = body;
  if (!moduleId) {
    return NextResponse.json({ error: "moduleId is required" }, { status: 400 });
  }

  if (action === "install") {
    await installModule(id, moduleId, null);
  } else if (action === "uninstall") {
    await uninstallModule(id, moduleId);
  } else {
    return NextResponse.json({ error: "action must be install or uninstall" }, { status: 400 });
  }

  return NextResponse.json({ ok: true, action, moduleId });
}

