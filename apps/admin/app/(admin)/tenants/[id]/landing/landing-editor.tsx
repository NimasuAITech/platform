"use client";

import { useState } from "react";
import type { LandingConfig } from "@nimasu/platform-landing-page";

interface LandingEditorProps {
  tenantId: string;
  initialConfig: LandingConfig | null;
}

export function LandingEditor({ tenantId, initialConfig }: LandingEditorProps) {
  const [form, setForm] = useState({
    headline: initialConfig?.headline ?? "",
    tagline: initialConfig?.tagline ?? "",
    bodyText: initialConfig?.bodyText ?? "",
    ctaLabel: initialConfig?.ctaLabel ?? "",
    ctaHref: initialConfig?.ctaHref ?? "",
    published: initialConfig?.published ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/tenants/${tenantId}/landing`, {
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
      {/* Content */}
      <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Content</h2>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Headline</label>
          <input
            type="text"
            value={form.headline}
            onChange={(e) => update("headline", e.target.value)}
            placeholder="e.g. The smart factory for growing teams"
            className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => update("tagline", e.target.value)}
            placeholder="One-line description"
            className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">About / body text</label>
          <textarea
            value={form.bodyText}
            onChange={(e) => update("bodyText", e.target.value)}
            placeholder="Describe what your team does, what you offer, etc."
            rows={4}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-y"
          />
        </div>
      </div>

      {/* CTA */}
      <div className="rounded-xl border border-border/50 bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Call to action</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Button label</label>
            <input
              type="text"
              value={form.ctaLabel}
              onChange={(e) => update("ctaLabel", e.target.value)}
              placeholder="Sign in to your account"
              className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">Link URL</label>
            <input
              type="text"
              value={form.ctaHref}
              onChange={(e) => update("ctaHref", e.target.value)}
              placeholder="/sign-in"
              className="w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </div>

      {/* Visibility */}
      <div className="rounded-xl border border-border/50 bg-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Publish</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              When published, unauthenticated visitors hitting the tenant URL see this page instead of being redirected to sign-in.
            </p>
          </div>
          <button
            type="button"
            onClick={() => update("published", !form.published)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              form.published ? "bg-primary" : "bg-secondary"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                form.published ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
        {form.published && (
          <p className="mt-3 text-xs font-medium text-emerald-600">
            Landing page is live
          </p>
        )}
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
          {saving ? "Saving..." : "Save landing page"}
        </button>
        {saved && <span className="text-sm text-emerald-600">Saved!</span>}
      </div>
    </div>
  );
}

