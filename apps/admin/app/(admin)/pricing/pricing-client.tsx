"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Check } from "lucide-react";
import type { ModulePricingItem } from "../../../lib/billing";
import { SUPPORTED_CURRENCIES, convertFromUsd, formatCurrency } from "../../../lib/currency";

export function PricingClient({ initialItems }: { initialItems: ModulePricingItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [previewCurrency, setPreviewCurrency] = useState("INR");
  const [error, setError] = useState<string | null>(null);

  function updatePrice(moduleId: string, priceMonthlyUsd: number) {
    setItems((prev) =>
      prev.map((it) => (it.moduleId === moduleId ? { ...it, priceMonthlyUsd } : it))
    );
  }

  async function saveModule(item: ModulePricingItem) {
    setSavingId(item.moduleId);
    setSavedId(null);
    setError(null);
    try {
      const res = await fetch("/api/pricing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleId: item.moduleId,
          priceMonthlyUsd: item.priceMonthlyUsd,
          currencyOverrides: item.currencyOverrides,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to save");
      setSavedId(item.moduleId);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Module Pricing</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Define monthly cost per module. Paid tenants are billed per active module in their configured geographical currency.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold text-foreground">
          Preview currency:
          <select
            value={previewCurrency}
            onChange={(e) => setPreviewCurrency(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs"
          >
            {Object.values(SUPPORTED_CURRENCIES).map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-border/50 bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 bg-muted/30">
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Module</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Category</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Monthly (USD)</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Converted ({previewCurrency})</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {items.map((item) => {
              const converted = convertFromUsd(item.priceMonthlyUsd, previewCurrency);
              const isSaving = savingId === item.moduleId;
              const isSaved = savedId === item.moduleId;
              return (
                <tr key={item.moduleId} className="hover:bg-accent/30 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">{item.name}</p>
                    <code className="text-xs text-muted-foreground font-mono">{item.moduleId}</code>
                  </td>
                  <td className="px-4 py-3 text-xs capitalize text-muted-foreground">
                    {item.category}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center border border-input rounded-lg bg-background px-2 h-8">
                      <span className="text-xs text-muted-foreground mr-1">$</span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.priceMonthlyUsd}
                        onChange={(e) => updatePrice(item.moduleId, Number(e.target.value))}
                        className="w-20 text-right text-xs bg-transparent outline-none tabular-nums"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-semibold tabular-nums text-foreground">
                    {formatCurrency(converted, previewCurrency)}/mo
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => saveModule(item)}
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 disabled:opacity-60"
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
