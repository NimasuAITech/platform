"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export function DeleteTenantButton({
  tenantId,
  tenantSlug,
}: {
  tenantId: string;
  tenantSlug: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (input !== tenantSlug) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/tenants/${tenantId}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError((body as { error?: string }).error ?? "Failed to delete tenant");
        setLoading(false);
        return;
      }
      router.push("/tenants");
      router.refresh();
    } catch {
      setError("An unexpected error occurred");
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="h-8 px-3 rounded-lg border border-destructive text-destructive text-xs font-medium flex items-center gap-1.5 hover:bg-destructive hover:text-white transition-colors"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Delete tenant
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border border-border rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <h3 className="text-base font-semibold text-foreground mb-1">
              Delete tenant
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              This will permanently delete{" "}
              <span className="font-mono text-xs bg-muted px-1 py-0.5 rounded">
                {tenantSlug}
              </span>{" "}
              and all of its data — courses, users, progress, files, modules, and settings.
            </p>

            <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 mb-4 text-sm text-destructive">
              This action <strong>cannot be undone</strong>.
            </div>

            <label className="block text-sm font-medium text-foreground mb-1">
              Type{" "}
              <span className="font-mono text-xs bg-muted px-1 py-0.5 rounded">
                {tenantSlug}
              </span>{" "}
              to confirm
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tenantSlug}
              autoFocus
              className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-destructive mb-4 font-mono"
            />

            {error && (
              <p className="text-sm text-destructive mb-4">{error}</p>
            )}

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setOpen(false);
                  setInput("");
                  setError(null);
                }}
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-accent transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={input !== tenantSlug || loading}
                className="px-4 py-2 text-sm font-medium text-white bg-destructive rounded-lg hover:bg-destructive/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {loading ? "Deleting…" : "Delete tenant"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

