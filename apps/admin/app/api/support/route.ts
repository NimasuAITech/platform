import { NextRequest, NextResponse } from "next/server";
import { db } from "@nimasu/db-core";
import { sql } from "drizzle-orm";
import { verifyAdminToken, getAdminTokenFromCookie } from "../../../lib/auth";

const VALID_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;

export async function GET(req: NextRequest) {
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db.execute(sql`
    SELECT
      t.id,
      t.tenant_id AS "tenantId",
      tn.name AS "tenantName",
      tn.slug AS "tenantSlug",
      t.ticket_no AS "ticketNo",
      t.user_name AS "userName",
      t.user_email AS "userEmail",
      t.screen,
      t.subject,
      t.details,
      t.screenshot_data AS "screenshotData",
      t.status,
      t.admin_response AS "adminResponse",
      t.responded_by AS "respondedBy",
      t.responded_at AS "respondedAt",
      t.created_at AS "createdAt"
    FROM quickito.qk_support_tickets t
    LEFT JOIN quickito.tenants tn ON tn.id = t.tenant_id
    ORDER BY t.created_at DESC
    LIMIT 200
  `);

  return NextResponse.json({ data: Array.from(rows) });
}

export async function PATCH(req: NextRequest) {
  const token = getAdminTokenFromCookie(req.headers.get("cookie") ?? "");
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    id?: string;
    status?: string;
    adminResponse?: string;
  };
  if (!body.id) {
    return NextResponse.json({ error: "Ticket id is required" }, { status: 400 });
  }
  if (body.status && !VALID_STATUSES.includes(body.status as any)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const status = body.status ?? "in_progress";
  const adminResponse = body.adminResponse?.trim() ?? null;

  await db.execute(sql`
    UPDATE quickito.qk_support_tickets
    SET
      status = ${status}::quickito.qk_support_status,
      admin_response = ${adminResponse},
      responded_by = 'platform-admin',
      responded_at = ${adminResponse ? new Date().toISOString() : null}::timestamptz,
      updated_at = now()
    WHERE id = ${body.id}::uuid
  `);

  return NextResponse.json({ ok: true });
}
