"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface FlagToggleRowProps {
  tenantId: string;
  flag: string;
  description: string;
  defaultValue: boolean;
  override?: { value: boolean; reason?: string };
}

export function FlagToggleRow({
  tenantId,
  flag,
  description,
  defaultValue,
  override,
}: FlagToggleRowProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const effectiveValue = override !== undefined ? override.value : defaultValue;
  const hasOverride = override !== undefined;

  async function setOverride(value: boolean) {
    setLoading(true);
    try {
      await fetch(`/api/tenants/${tenantId}/flags`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flag, value }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function clearOverride() {
    setLoading(true);
    try {
      await fetch(`/api/tenants/${tenantId}/flags?flag=${encodeURIComponent(flag)}`, {
        method: "DELETE",
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-between px-5 py-3.5 gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-mono font-medium text-foreground">{flag}</p>
          {hasOverride && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium uppercase tracking-wide">
              override
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Default: <span className={defaultValue ? "text-emerald-600" : "text-muted-foreground"}>{defaultValue ? "enabled" : "disabled"}</span>
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {hasOverride && (
          <button
            onClick={clearOverride}
            disabled={loading}
            className="h-7 px-2.5 rounded-lg border border-input text-xs text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-50"
          >
            Clear
          </button>
        )}
        <button
          onClick={() => setOverride(!effectiveValue)}
          disabled={loading}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-50 ${
            effectiveValue ? "bg-primary" : "bg-muted"
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
              effectiveValue ? "translate-x-4.5" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>
    </div>
  );
}

