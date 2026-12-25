"use client";

import { useState } from "react";
import Link from "next/link";
import { GraduationCap, ArrowLeft, Check, ExternalLink } from "lucide-react";

const INSTITUTION_TYPES = [
  { value: "k12", label: "K-12 School" },
  { value: "higher_ed", label: "Higher Education" },
  { value: "tutoring", label: "Tutoring / Coaching" },
  { value: "corporate", label: "Corporate L&D" },
];

const STUDENT_RANGES = [
  { value: "1-50", label: "1–50" },
  { value: "51-200", label: "51–200" },
  { value: "201-1000", label: "201–1,000" },
  { value: "1000+", label: "1,000+" },
];

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);
}

export default function EduMarketingStartPage() {
  const [form, setForm] = useState({
    institutionName: "",
    contactName: "",
    ownerEmail: "",
    institutionType: "k12",
    expectedStudents: "1-50",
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
      const slug = slugify(form.institutionName);
      const res = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json", Referer: "/learnity-marketing" },
        body: JSON.stringify({
          name: form.institutionName,
          slug,
          institutionType: form.institutionType,
          ownerEmail: form.ownerEmail,
          contactName: form.contactName,
          expectedStudents: form.expectedStudents,
          modules: ["edu-people", "edu-courses"],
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
          <h1 className="text-2xl font-bold text-foreground mb-2">You're all set!</h1>
          <p className="text-muted-foreground mb-6">
            Your institution is live. Share this link with your team:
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
              href="/learnity-marketing"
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
      {/* Mini nav */}
      <header className="border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/learnity-marketing" className="flex items-center gap-2 font-bold text-foreground">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-primary-foreground" />
            </div>
            EduPlatform
          </Link>
          <Link
            href="/learnity-marketing"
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
            Your institution will be live in under 2 minutes. No credit card needed.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Institution name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              value={form.institutionName}
              onChange={(e) => update("institutionName", e.target.value)}
              placeholder="Springfield High School"
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {form.institutionName && (
              <p className="text-xs text-muted-foreground mt-1 font-mono">
                URL: {slugify(form.institutionName) || "…"}.platform.com
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Your name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              value={form.contactName}
              onChange={(e) => update("contactName", e.target.value)}
              placeholder="Dr. Sarah Johnson"
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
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
              placeholder="principal@school.edu"
              className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Institution type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {INSTITUTION_TYPES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => update("institutionType", value)}
                  className={`h-9 px-3 rounded-lg border text-sm font-medium transition-colors ${
                    form.institutionType === value
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-input bg-background text-foreground hover:bg-accent"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Expected number of students
            </label>
            <div className="grid grid-cols-4 gap-2">
              {STUDENT_RANGES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => update("expectedStudents", value)}
                  className={`h-9 px-2 rounded-lg border text-xs font-medium transition-colors ${
                    form.expectedStudents === value
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-input bg-background text-foreground hover:bg-accent"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading || !form.institutionName || !form.contactName || !form.ownerEmail}
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-60 mt-2"
          >
            {isLoading ? "Setting up your platform…" : "Create my institution →"}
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

