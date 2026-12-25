"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings } from "lucide-react";

interface TenantSettingsFormProps {
  tenantId: string;
  tenantSlug: string;
  initialName: string;
  initialCustomDomain: string;
}

export function TenantSettingsForm({
  tenantId,
  tenantSlug,
  initialName,
  initialCustomDomain,
}: TenantSettingsFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [customDomain, setCustomDomain] = useState(initialCustomDomain);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/tenants/${tenantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, customDomain }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to save");
      }
      setSaved(true);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function saveDomain() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/tenants/${tenantId}/domain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customDomain: customDomain || null }),
      });
      if (!res.ok) throw new Error("Failed to save domain");
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">General</h2>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Institution name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setSaved(false); }}
            className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Slug (read-only)</label>
          <div className="h-9 rounded-lg border border-border/50 bg-muted px-3 flex items-center">
            <code className="text-sm font-mono text-muted-foreground">{tenantSlug}</code>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Slug cannot be changed after creation.</p>
        </div>
      </div>

      <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Custom domain</h2>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">
            Domain <span className="text-muted-foreground/60">(optional)</span>
          </label>
          <input
            type="text"
            value={customDomain}
            onChange={(e) => { setCustomDomain(e.target.value); setSaved(false); }}
            placeholder="learn.school.edu"
            className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <p className="text-xs text-muted-foreground mt-1">
            CNAME: <span className="font-mono">{customDomain || "your-domain.com"} → cname.vercel-dns.com</span>
          </p>
        </div>
      </div>

      {error && (
        <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="h-9 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save settings"}
        </button>
        {saved && <span className="text-sm text-emerald-600">Saved!</span>}
      </div>
    </div>
  );
}

