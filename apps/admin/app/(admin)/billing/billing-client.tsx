"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Check } from "lucide-react";
import type { AdminTenantBillingRow } from "../../../lib/billing";
import { SUPPORTED_CURRENCIES, formatCurrency, convertFromUsd } from "../../../lib/currency";

export function BillingClient({
  initialTenants,
  plans = [],
  allModules,
}: {
  initialTenants: AdminTenantBillingRow[];
  plans?: { id: string; name: string; priceMonthly: string }[];
  allModules: {
    moduleId: string;
    name: string;
    priceMonthlyUsd: number;
    currencyOverrides: Record<string, number>;
  }[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState(initialTenants);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  function computeMonthlyLocal(moduleIds: string[], currency: string): number {
    let total = 0;
    for (const id of moduleIds) {
      const m = allModules.find((x) => x.moduleId === id);
      if (!m) continue;
      const override = m.currencyOverrides?.[currency];
      total += typeof override === "number" ? override : convertFromUsd(m.priceMonthlyUsd, currency);
    }
    return Math.round(total * 100) / 100;
  }

  function updateRow(id: string, patch: Partial<AdminTenantBillingRow>) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const next = { ...r, ...patch };
        next.monthlyTotalLocal = computeMonthlyLocal(next.activeModuleIds, next.currency);
        return next;
      })
    );
  }

  async function saveTenant(row: AdminTenantBillingRow, extendTrialDays?: number) {
    setSavingId(row.id);
    setSavedId(null);
    try {
      const res = await fetch(`/api/tenants/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: row.status,
          planId: row.planId,
          currency: row.currency,
          country: row.country,
          activeModules: row.activeModuleIds,
          ...(extendTrialDays ? { extendTrialDays } : {}),
        }),
      });
      if (res.ok) {
        setSavedId(row.id);
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Tenant Billing &amp; Subscriptions</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Configure 14-day trials, paid account status, geographical currency, and per-module subscriptions for each tenant.
        </p>
      </div>

      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 bg-muted/30">
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tenant</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status / 14d Trial</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Country &amp; Currency</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Active Modules</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Monthly Bill</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {rows.map((t) => {
              const isSaving = savingId === t.id;
              const isSaved = savedId === t.id;
              return (
                <tr key={t.id} className="align-top hover:bg-accent/20">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">{t.name}</p>
                    <code className="text-xs text-muted-foreground">{t.slug}</code>
                  </td>
                  <td className="px-4 py-3 space-y-1.5">
                    <select
                      value={t.status}
                      onChange={(e) => updateRow(t.id, { status: e.target.value })}
                      className="h-8 rounded-lg border border-input bg-background px-2 text-xs font-semibold block w-full"
                    >
                      <option value="trial">Trial (14d)</option>
                      <option value="active">Active (Paid)</option>
                      <option value="suspended">Suspended</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    {plans.length > 0 && (
                      <select
                        value={t.planId ?? ""}
                        onChange={(e) => updateRow(t.id, { planId: e.target.value || null })}
                        className="h-7 rounded-lg border border-input bg-background px-2 text-[11px] block w-full"
                      >
                        <option value="">— Plan —</option>
                        {plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (₹{Number(p.priceMonthly).toLocaleString("en-IN")})
                          </option>
                        ))}
                      </select>
                    )}
                    {t.status === "trial" && (
                      <div className="flex items-center gap-2">
                        <span className={`text-[11px] ${t.isTrialExpired ? "text-red-600 font-semibold" : "text-muted-foreground"}`}>
                          {t.isTrialExpired ? "Expired" : `${t.trialDaysLeft}d left`}
                        </span>
                        <button
                          type="button"
                          onClick={() => saveTenant(t, 14)}
                          className="text-[11px] text-primary hover:underline font-medium"
                        >
                          Reset 14d
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        maxLength={2}
                        value={t.country}
                        onChange={(e) => updateRow(t.id, { country: e.target.value.toUpperCase() })}
                        className="w-11 h-8 rounded-lg border border-input bg-background px-2 text-xs text-center uppercase"
                      />
                      <select
                        value={t.currency}
                        onChange={(e) => updateRow(t.id, { currency: e.target.value })}
                        className="h-8 rounded-lg border border-input bg-background px-2 text-xs"
                      >
                        {Object.values(SUPPORTED_CURRENCIES).map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {allModules.map((m) => {
                        const on = t.activeModuleIds.includes(m.moduleId);
                        return (
                          <button
                            key={m.moduleId}
                            type="button"
                            onClick={() =>
                              updateRow(t.id, {
                                activeModuleIds: on
                                  ? t.activeModuleIds.filter((x) => x !== m.moduleId)
                                  : [...t.activeModuleIds, m.moduleId],
                              })
                            }
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
                              on
                                ? "bg-primary/15 border-primary/40 text-primary"
                                : "bg-background border-border text-muted-foreground"
                            }`}
                          >
                            {m.moduleId}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-bold tabular-nums text-foreground">
                    {formatCurrency(t.monthlyTotalLocal, t.currency)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => saveTenant(t)}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-60"
                    >
                      {isSaving ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : isSaved ? (
                        <Check className="h-3 w-3" />
                      ) : null}
                      {isSaved ? "Saved" : "Save"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
