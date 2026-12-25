"use client";

import { useState } from "react";
import Link from "next/link";
import { Factory, ArrowLeft, Check, ExternalLink } from "lucide-react";

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);
}

const QK_CORE_MODULES = ["qk-enquiry", "qk-inventory"];

export default function QuickitoMarketingStartPage() {
  const [form, setForm] = useState({
    legalName: "",
    contactName: "",
    ownerEmail: "",
    phone: "",
    gstin: "",
    city: "",
    state: "",
    stateCode: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ liveUrl: string; slug: string } | null>(null);

  function update(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const slug = slugify(form.legalName);
      const res = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json", Referer: "/quickito-marketing" },
        body: JSON.stringify({
          name: form.legalName,
          slug,
          ownerEmail: form.ownerEmail,
          contactName: form.contactName,
          modules: QK_CORE_MODULES,
          companyProfile: {
            legalName: form.legalName,
            gstin: form.gstin || undefined,
            city: form.city || undefined,
            state: form.state || undefined,
            stateCode: form.stateCode || undefined,
            phone: form.phone || undefined,
            email: form.ownerEmail || undefined,
          },
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Something went wrong");
      }
      const data = await res.json();
      setResult({ liveUrl: data.liveUrl, slug: data.slug });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  if (result) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-5">
            <Check className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Your factory is set up!</h1>
          <p className="text-muted-foreground mb-6">
            Quickito is live for your business. Share this link with your team:
          </p>
          <div className="rounded-xl bg-secondary px-4 py-3 mb-6 font-mono text-sm text-foreground break-all">
            {result.liveUrl}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={result.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-6 rounded-xl bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
            >
              Open your dashboard
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link
              href="/quickito-marketing"
              className="h-10 px-6 rounded-xl border border-input text-sm font-semibold flex items-center justify-center hover:bg-accent transition-colors"
            >
              Back to home
            </Link>
          </div>
          <p className="text-xs text-muted-foreground mt-6">
            A welcome email with setup instructions has been sent to {form.ownerEmail}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/quickito-marketing" className="flex items-center gap-2 font-bold text-foreground">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Factory className="h-4 w-4 text-primary-foreground" />
            </div>
            Quickito
          </Link>
          <Link
            href="/quickito-marketing"
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">Start your free trial</h1>
          <p className="text-muted-foreground mt-2">
            Your manufacturing workspace will be live in under 2 minutes. No credit card needed.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Company name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              value={form.legalName}
              onChange={(e) => update("legalName", e.target.value)}
              placeholder="Acme Manufacturing Pvt Ltd"
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {form.legalName && (
              <p className="text-xs text-muted-foreground mt-1 font-mono">
                URL: {slugify(form.legalName) || "…"}.platform.com
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Your name <span className="text-destructive">*</span>
              </label>
              <input
                type="text"
                required
                value={form.contactName}
                onChange={(e) => update("contactName", e.target.value)}
                placeholder="Ravi Kumar"
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Work email <span className="text-destructive">*</span>
            </label>
            <input
              type="email"
              required
              value={form.ownerEmail}
              onChange={(e) => update("ownerEmail", e.target.value)}
              placeholder="owner@acme.mfg"
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">GSTIN</label>
            <input
              type="text"
              value={form.gstin}
              onChange={(e) => update("gstin", e.target.value.toUpperCase())}
              placeholder="27ABCDE1234F1Z5"
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-xs text-muted-foreground mt-1">Used on your invoices &amp; POs. You can add it later in Settings.</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                placeholder="Pune"
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">State</label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                placeholder="Maharashtra"
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">State code</label>
              <input
                type="text"
                value={form.stateCode}
                onChange={(e) => update("stateCode", e.target.value)}
                placeholder="27"
                className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading || !form.legalName || !form.contactName || !form.ownerEmail}
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 mt-2"
          >
            {isLoading ? "Setting up your workspace…" : "Create my workspace →"}
          </button>

          <p className="text-xs text-muted-foreground text-center">
            By signing up, you agree to our{" "}
            <a href="#" className="underline hover:text-foreground">Terms of Service</a>
            {" "}and{" "}
            <a href="#" className="underline hover:text-foreground">Privacy Policy</a>.
          </p>
        </form>
      </div>
    </div>
  );
}

