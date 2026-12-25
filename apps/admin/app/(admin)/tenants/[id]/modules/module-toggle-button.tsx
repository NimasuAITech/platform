"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ModuleToggleButtonProps {
  tenantId: string;
  moduleId: string;
  isInstalled: boolean;
}

export function ModuleToggleButton({ tenantId, moduleId, isInstalled }: ModuleToggleButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      await fetch(`/api/tenants/${tenantId}/modules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: isInstalled ? "uninstall" : "install",
          moduleId,
        }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`h-7 px-3 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 shrink-0 ${
        isInstalled
          ? "border border-input bg-background text-foreground hover:bg-accent"
          : "bg-primary text-primary-foreground hover:bg-primary/90"
      }`}
    >
      {loading ? "..." : isInstalled ? "Uninstall" : "Install"}
    </button>
  );
}

