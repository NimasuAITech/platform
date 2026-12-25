"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, PauseCircle, XCircle, PlayCircle } from "lucide-react";

interface TenantStatusActionsProps {
  tenantId: string;
  currentStatus: string;
  variant?: "default" | "danger";
}

export function TenantStatusActions({
  tenantId,
  currentStatus,
  variant = "default",
}: TenantStatusActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  async function doAction(action: "suspend" | "activate" | "cancel") {
    setLoading(action);
    try {
      const res = await fetch(`/api/tenants/${tenantId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Failed");
      router.refresh();
      setTimeout(() => setLoading(null), 500);
    } catch {
      setLoading(null);
    }
  }

  if (variant === "danger") {
    return (
      <div className="flex gap-2 flex-wrap">
        {currentStatus !== "cancelled" && (
          <button
            onClick={() => doAction("cancel")}
            disabled={!!loading}
            className="h-8 px-3 rounded-lg border border-destructive text-destructive text-xs font-medium hover:bg-destructive hover:text-white transition-colors disabled:opacity-50"
          >
            {loading === "cancel" ? "Cancelling..." : "Cancel tenant"}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {currentStatus === "active" && (
        <button
          onClick={() => doAction("suspend")}
          disabled={!!loading}
          className="h-8 px-3 rounded-lg border border-amber-400 text-amber-700 dark:text-amber-400 text-xs font-medium flex items-center gap-1.5 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors disabled:opacity-50"
        >
          <PauseCircle className="h-3.5 w-3.5" />
          {loading === "suspend" ? "Suspending..." : "Suspend"}
        </button>
      )}
      {(currentStatus === "suspended" || currentStatus === "trial") && (
        <button
          onClick={() => doAction("activate")}
          disabled={!!loading}
          className="h-8 px-3 rounded-lg border border-emerald-400 text-emerald-700 dark:text-emerald-400 text-xs font-medium flex items-center gap-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors disabled:opacity-50"
        >
          <PlayCircle className="h-3.5 w-3.5" />
          {loading === "activate" ? "Activating..." : "Activate"}
        </button>
      )}
    </div>
  );
}

