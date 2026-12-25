import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../../../lib/auth";
import { suspendTenant, activateTenant } from "@nimasu/core-tenant";
import { db } from "@nimasu/db-core";
import { tenants } from "@nimasu/db-core";
import { eq } from "drizzle-orm";

type Action = "suspend" | "activate" | "cancel";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { action: Action };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { action } = body;
  if (!["suspend", "activate", "cancel"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.id, id),
    columns: { id: true, slug: true },
  });

  if (!tenant) {
    return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  }

  if (action === "suspend") {
    await suspendTenant(id);
  } else if (action === "activate") {
    await activateTenant(id);
  } else if (action === "cancel") {
    await db
      .update(tenants)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(tenants.id, id));
  }

  return NextResponse.json({ ok: true, action });
}

