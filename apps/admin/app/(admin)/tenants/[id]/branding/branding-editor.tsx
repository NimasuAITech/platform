"use client";

import { useState } from "react";
import type { BrandingConfig } from "@nimasu/platform-branding";

interface BrandingEditorProps {
  tenantId: string;
  initialBranding: BrandingConfig | null;
}

export function BrandingEditor({ tenantId, initialBranding }: BrandingEditorProps) {
  const [form, setForm] = useState({
    primaryColor: initialBranding?.primaryColor ?? "#6366f1",
    secondaryColor: initialBranding?.secondaryColor ?? "",
    accentColor: initialBranding?.accentColor ?? "",
    navigationColor: initialBranding?.navigationColor ?? "",
    fontFamily: initialBranding?.fontFamily ?? "",
    logoUrl: initialBranding?.logoUrl ?? "",
    faviconUrl: initialBranding?.faviconUrl ?? "",
    emailFromName: initialBranding?.emailFromName ?? "",
    emailReplyTo: initialBranding?.emailReplyTo ?? "",
    customCss: initialBranding?.customCss ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/tenants/${tenantId}/branding`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Failed to save");
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Colors */}
      <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Colors</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { key: "primaryColor" as const, label: "Primary" },
            { key: "secondaryColor" as const, label: "Secondary" },
            { key: "accentColor" as const, label: "Accent" },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form[key] || "#6366f1"}
                  onChange={(e) => update(key, e.target.value)}
                  className="h-8 w-8 rounded border border-input cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  value={form[key]}
                  onChange={(e) => update(key, e.target.value)}
                  placeholder="#6366f1"
                  className="flex-1 h-8 rounded-lg border border-input bg-background px-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-border/50 pt-4">
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Navigation</label>
          <div className="flex items-center gap-2 max-w-[16rem]">
            <input
              type="color"
              value={form.navigationColor || "#1e2338"}
              onChange={(e) => update("navigationColor", e.target.value)}
              className="h-8 w-8 rounded border border-input cursor-pointer shrink-0"
            />
            <input
              type="text"
              value={form.navigationColor}
              onChange={(e) => update("navigationColor", e.target.value)}
              placeholder="#1e2338"
              className="flex-1 h-8 rounded-lg border border-input bg-background px-2 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1.5">
            Sidebar background. Text and border shades are derived automatically; the active item uses the primary color. Leave blank for the default navy.
          </p>
        </div>
      </div>

      {/* Identity */}
      <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Identity</h2>
        {[
          { key: "logoUrl" as const, label: "Logo URL", placeholder: "https://..." },
          { key: "faviconUrl" as const, label: "Favicon URL", placeholder: "https://..." },
          { key: "fontFamily" as const, label: "Font family", placeholder: "Inter" },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
            <input
              type="text"
              value={form[key]}
              onChange={(e) => update(key, e.target.value)}
              placeholder={placeholder}
              className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        ))}
      </div>

      {/* Email */}
      <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Email</h2>
        {[
          { key: "emailFromName" as const, label: "From name", placeholder: "Springfield High" },
          { key: "emailReplyTo" as const, label: "Reply-to", placeholder: "admin@school.edu" },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
            <input
              type="text"
              value={form[key]}
              onChange={(e) => update(key, e.target.value)}
              placeholder={placeholder}
              className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        ))}
      </div>

      {/* Custom CSS (enterprise) */}
      <div className="rounded-xl border border-border/50 bg-card p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Custom CSS</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Enterprise only. Applies to the tenant dashboard.</p>
        </div>
        <textarea
          value={form.customCss}
          onChange={(e) => update("customCss", e.target.value)}
          placeholder=":root { --background: 220 30% 5%; }"
          rows={6}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring resize-y"
        />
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
          {saving ? "Saving..." : "Save branding"}
        </button>
        {saved && (
          <span className="text-sm text-emerald-600">Saved!</span>
        )}
      </div>
    </div>
  );
}

