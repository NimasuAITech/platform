"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Check, LifeBuoy } from "lucide-react";

export interface SupportTicketRow {
  id: string;
  tenantId: string;
  tenantName: string | null;
  tenantSlug: string | null;
  ticketNo: string;
  userName: string | null;
  userEmail: string | null;
  screen: string;
  subject: string;
  details: string;
  screenshotData: string | null;
  status: string;
  adminResponse: string | null;
  respondedAt: string | null;
  createdAt: string;
}

const STATUS_STYLE: Record<string, string> = {
  open: "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  in_progress: "bg-sky-50 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  resolved: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  closed: "bg-secondary text-muted-foreground",
};

export function SupportClient({ initialTickets }: { initialTickets: SupportTicketRow[] }) {
  const router = useRouter();
  const [tickets, setTickets] = useState(initialTickets);
  const [filterStatus, setFilterStatus] = useState("all");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const visible = tickets.filter((t) => filterStatus === "all" || t.status === filterStatus);

  function updateLocal(id: string, patch: Partial<SupportTicketRow>) {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  async function saveTicket(t: SupportTicketRow) {
    setSavingId(t.id);
    setSavedId(null);
    try {
      const res = await fetch("/api/support", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: t.id,
          status: t.status,
          adminResponse: t.adminResponse ?? "",
        }),
      });
      if (res.ok) {
        setSavedId(t.id);
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Collated incident tickets submitted by tenants. Respond and update status here.
          </p>
        </div>
        <div className="flex gap-1.5">
          {["all", "open", "in_progress", "resolved", "closed"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              className={`h-8 px-3 rounded-lg text-xs font-semibold capitalize transition-colors ${
                filterStatus === s
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-border/50 bg-card p-12 text-center text-muted-foreground">
          <LifeBuoy className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No support tickets found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((t) => {
            const isSaving = savingId === t.id;
            const isSaved = savedId === t.id;
            return (
              <div key={t.id} className="rounded-xl border border-border/60 bg-card p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-foreground">{t.ticketNo}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize ${STATUS_STYLE[t.status] ?? ""}`}>
                        {t.status.replace("_", " ")}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {t.tenantName ?? t.tenantSlug ?? "Tenant"}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-foreground mt-1">{t.subject}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Reported by {t.userName || t.userEmail || "User"} ({t.userEmail ?? "—"}) · Screen:{" "}
                      <code className="font-mono bg-secondary px-1.5 py-0.5 rounded">{t.screen}</code>
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(t.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>

                <p className="text-sm text-foreground/90 whitespace-pre-wrap bg-muted/30 rounded-lg p-3 border border-border/40">
                  {t.details}
                </p>

                {t.screenshotData && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Attached Screen:</p>
                    <img
                      src={t.screenshotData}
                      alt={`Screenshot for ${t.ticketNo}`}
                      className="max-h-56 rounded-lg border border-border"
                    />
                  </div>
                )}

                <div className="pt-2 border-t border-border/50 space-y-2.5">
                  <label className="block">
                    <span className="block text-xs font-semibold text-muted-foreground mb-1">
                      Platform Support Response / Answer
                    </span>
                    <textarea
                      rows={3}
                      value={t.adminResponse ?? ""}
                      onChange={(e) => updateLocal(t.id, { adminResponse: e.target.value })}
                      placeholder="Write your response or resolution steps for the tenant..."
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={t.status}
                      onChange={(e) => updateLocal(t.id, { status: e.target.value })}
                      className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-semibold"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => saveTicket(t)}
                      className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-60"
                    >
                      {isSaving ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : isSaved ? (
                        <Check className="h-3 w-3" />
                      ) : null}
                      {isSaved ? "Saved" : "Send response & update"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
