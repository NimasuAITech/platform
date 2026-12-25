"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, X, Check } from "lucide-react";

interface FlagActionsProps {
  flag: string;
  description: string | null;
  defaultValue: boolean;
  overrideCount: number;
}

export function FlagActions({ flag, description, defaultValue, overrideCount }: FlagActionsProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"idle" | "edit" | "confirmDelete">("idle");
  const [desc, setDesc] = useState(description ?? "");
  const [defVal, setDefVal] = useState(defaultValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function saveEdit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/flags/${encodeURIComponent(flag)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: desc.trim() || null, defaultValue: defVal }),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Failed to update");
        return;
      }
      setMode("idle");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function doDelete() {
    setLoading(true);
    try {
      await fetch(`/api/flags?flag=${encodeURIComponent(flag)}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (mode === "edit") {
    return (
      <td colSpan={3} className="px-4 py-2.5">
        <div className="flex items-center gap-2">
          <input
            autoFocus
            type="text"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Description"
            className="flex-1 border border-border bg-background text-foreground rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="button"
            onClick={() => setDefVal((v) => !v)}
            title={`Default: ${defVal ? "on" : "off"}`}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ${defVal ? "bg-primary" : "bg-muted"}`}
          >
            <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${defVal ? "translate-x-4.5" : "translate-x-0.5"}`} />
          </button>
          {error && <span className="text-[11px] text-destructive">{error}</span>}
          <button onClick={saveEdit} disabled={loading} className="text-emerald-600 hover:text-emerald-700 disabled:opacity-50">
            <Check className="h-4 w-4" />
          </button>
          <button onClick={() => { setMode("idle"); setError(null); setDesc(description ?? ""); setDefVal(defaultValue); }} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      </td>
    );
  }

  if (mode === "confirmDelete") {
    return (
      <td colSpan={3} className="px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-xs text-destructive">Delete <span className="font-mono">{flag}</span>? This removes all tenant overrides too.</span>
          <button onClick={doDelete} disabled={loading} className="text-xs font-medium text-destructive hover:underline disabled:opacity-50">
            {loading ? "Deleting…" : "Confirm"}
          </button>
          <button onClick={() => setMode("idle")} className="text-xs text-muted-foreground hover:text-foreground">
            Cancel
          </button>
        </div>
      </td>
    );
  }

  return (
    <>
      <td className="px-4 py-3 text-center">
        <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full ${defaultValue ? "bg-emerald-500/10 text-emerald-600" : "bg-muted text-muted-foreground/60"}`}>
          {defaultValue ? "on" : "off"}
        </span>
      </td>
      <td className="px-4 py-3 text-center text-xs font-medium text-foreground" data-overrides>
        {overrideCount > 0 ? overrideCount : <span className="text-muted-foreground/40">—</span>}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          <button onClick={() => setMode("edit")} className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => setMode("confirmDelete")} className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </>
  );
}

