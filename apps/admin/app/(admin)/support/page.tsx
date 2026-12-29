import type { Metadata } from "next";
import { unstable_noStore as noStore } from "next/cache";
import { db } from "@nimasu/db-core";
import { sql } from "drizzle-orm";
import { SupportClient, type SupportTicketRow } from "./support-client";

export const metadata: Metadata = { title: "Support Tickets" };
export const dynamic = "force-dynamic";

export default async function SupportPage() {
  noStore();
  let rows: SupportTicketRow[] = [];
  try {
    const res = await db.execute(sql`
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
        t.responded_at AS "respondedAt",
        t.created_at AS "createdAt"
      FROM quickito.qk_support_tickets t
      LEFT JOIN quickito.tenants tn ON tn.id = t.tenant_id
      ORDER BY t.created_at DESC
      LIMIT 200
    `);
    rows = Array.from(res).map((r: any) => ({
      ...r,
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
      respondedAt: r.respondedAt ? new Date(r.respondedAt).toISOString() : null,
    }));
  } catch {
    rows = [];
  }

  return <SupportClient initialTickets={rows} />;
}
