"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Package, Globe, Check, ChevronRight, GraduationCap, Factory } from "lucide-react";

type Vertical = "learnity" | "quickito";

const VERTICALS: { id: Vertical; label: string; desc: string; icon: typeof GraduationCap }[] = [
  { id: "learnity", label: "Learnity (Education)", desc: "Schools, courses, assignments, live classes", icon: GraduationCap },
  { id: "quickito", label: "Quickito (Manufacturing)", desc: "Enquiries, inventory, BoM, production, dispatch", icon: Factory },
];

const EDU_MODULES = [
  { id: "edu-people", label: "People", description: "Students, teachers, classes" },
  { id: "edu-courses", label: "Courses", description: "Course builder, lessons" },
  { id: "edu-assignments", label: "Assignments", description: "Homework, grade book" },
  { id: "edu-assessments", label: "Assessments", description: "Exams, question bank" },
  { id: "edu-live", label: "Live Classes", description: "Video rooms, recordings" },
  { id: "edu-messaging", label: "Messaging", description: "Threads, announcements" },
  { id: "edu-reports", label: "Reports", description: "Analytics, progress" },
];

const QK_MODULES = [
  { id: "qk-enquiry", label: "Enquiry & Quotation", description: "Enquiries, quotes, follow-ups" },
  { id: "qk-inventory", label: "Inventory", description: "Real-time stock, movements" },
  { id: "qk-bom", label: "BoM & Process", description: "BoM, routing, machines" },
  { id: "qk-sales", label: "Sales Orders", description: "Orders, fulfillment stages" },
];

const INSTITUTION_TYPES = [
  { value: "k12", label: "K-12 School" },
  { value: "higher_ed", label: "Higher Education" },
  { value: "tutoring", label: "Tutoring / Coaching" },
  { value: "corporate", label: "Corporate L&D" },
];

function slugify(str: string) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 40);
}

export default function NewTenantPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ tenantId: string; liveUrl: string } | null>(null);
  const [error, setError] = useState("");

  const [vertical, setVertical] = useState<Vertical>("learnity");
  const [form, setForm] = useState({
    name: "",
    slug: "",
    institutionType: "k12",
    modules: ["edu-people", "edu-courses"],
    ownerEmail: "",
    customDomain: "",
  });
  const [company, setCompany] = useState({
    gstin: "", pan: "", addressLine1: "", city: "", state: "", stateCode: "",
    phone: "", bankName: "", bankAccountNo: "", bankIfsc: "", defaultTerms: "",
  });

  const isQuickito = vertical === "quickito";
  const STEPS = isQuickito
    ? ["Vertical", "Basics", "Modules", "Company", "URL & Contact"]
    : ["Vertical", "Basics", "Modules", "URL & Contact"];
  const moduleCatalog = isQuickito ? QK_MODULES : EDU_MODULES;

  function update(key: string, value: string | string[]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "name") next.slug = slugify(value as string);
      return next;
    });
  }

  function pickVertical(v: Vertical) {
    setVertical(v);
    setForm((prev) => ({
      ...prev,
      modules: v === "quickito" ? ["qk-enquiry", "qk-inventory"] : ["edu-people", "edu-courses"],
    }));
  }

  function toggleModule(id: string) {
    setForm((prev) => ({
      ...prev,
      modules: prev.modules.includes(id) ? prev.modules.filter((m) => m !== id) : [...prev.modules, id],
    }));
  }

  async function handleSubmit() {
    setIsLoading(true);
    setError("");
    try {
      const payload: Record<string, unknown> = {
        name: form.name,
        slug: form.slug,
        modules: form.modules,
        ownerEmail: form.ownerEmail,
        customDomain: form.customDomain,
      };
      if (isQuickito) {
        payload.companyProfile = {
          legalName: form.name,
          gstin: company.gstin || undefined,
          pan: company.pan || undefined,
          addressLine1: company.addressLine1 || undefined,
          city: company.city || undefined,
          state: company.state || undefined,
          stateCode: company.stateCode || undefined,
          phone: company.phone || undefined,
          bankName: company.bankName || undefined,
          bankAccountNo: company.bankAccountNo || undefined,
          bankIfsc: company.bankIfsc || undefined,
          defaultTerms: company.defaultTerms || undefined,
        };
      } else {
        payload.institutionType = form.institutionType;
      }
      const res = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to create tenant");
      }
      setResult(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsLoading(false);
    }
  }

  if (result) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="rounded-2xl border border-border/50 bg-card p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">Tenant provisioned!</h2>
          <p className="text-muted-foreground mb-6">{form.name} is ready. Share this link:</p>
          <div className="rounded-lg bg-secondary px-4 py-3 mb-6 font-mono text-sm text-foreground break-all">{result.liveUrl}</div>
          <div className="flex gap-3 justify-center">
            <a href={result.liveUrl} target="_blank" rel="noopener noreferrer" className="h-9 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center hover:bg-primary/90 transition-colors">Open dashboard ↗</a>
            <button onClick={() => router.push(`/tenants/${result.tenantId}`)} className="h-9 px-5 rounded-lg border border-input text-sm font-medium flex items-center hover:bg-accent transition-colors">Manage tenant</button>
          </div>
        </div>
      </div>
    );
  }

  // Step index → content name (accounts for the extra Company step in quickito)
  const stepName = STEPS[step];

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">New Tenant</h1>
        <p className="text-muted-foreground mt-1">Provision a new {isQuickito ? "manufacturing business" : "institution"}</p>
      </div>

      <div className="flex items-center gap-2 mb-8 flex-wrap">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-colors ${i < step ? "bg-emerald-500 text-white" : i === step ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
              {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
            </div>
            <span className={`text-sm ${i === step ? "font-medium text-foreground" : "text-muted-foreground"}`}>{s}</span>
            {i < STEPS.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground mx-1" />}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border/50 bg-card p-6">
        {stepName === "Vertical" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <Package className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Choose a product vertical</h2>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {VERTICALS.map((v) => (
                <button key={v.id} type="button" onClick={() => pickVertical(v.id)}
                  className={`flex items-start gap-3 p-4 rounded-lg border text-left transition-colors ${vertical === v.id ? "border-primary bg-primary/5" : "border-input bg-background hover:bg-accent"}`}>
                  <v.icon className={`h-5 w-5 shrink-0 mt-0.5 ${vertical === v.id ? "text-primary" : "text-muted-foreground"}`} />
                  <div>
                    <p className="text-sm font-medium text-foreground">{v.label}</p>
                    <p className="text-xs text-muted-foreground">{v.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {stepName === "Basics" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <Building2 className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">{isQuickito ? "Company basics" : "Institution basics"}</h2>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">{isQuickito ? "Company name" : "Institution name"}</label>
              <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder={isQuickito ? "Acme Manufacturing Pvt Ltd" : "Springfield High School"} className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Slug (URL identifier)</label>
              <div className="flex items-center">
                <span className="h-10 px-3 border border-r-0 border-input rounded-l-lg bg-muted text-sm text-muted-foreground flex items-center">platform.com/</span>
                <input type="text" value={form.slug} onChange={(e) => update("slug", slugify(e.target.value))} placeholder="acme-mfg" className="flex-1 h-10 rounded-r-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <p className="text-xs text-muted-foreground mt-1">Live URL: <span className="font-mono">{form.slug || "slug"}.platform.com</span></p>
            </div>
            {!isQuickito && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Institution type</label>
                <div className="grid grid-cols-2 gap-2">
                  {INSTITUTION_TYPES.map(({ value, label }) => (
                    <button key={value} type="button" onClick={() => update("institutionType", value)} className={`h-10 px-4 rounded-lg border text-sm font-medium transition-colors ${form.institutionType === value ? "border-primary bg-primary/5 text-primary" : "border-input bg-background text-foreground hover:bg-accent"}`}>{label}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {stepName === "Modules" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <Package className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">{isQuickito ? "Manufacturing modules" : "Education modules"}</h2>
            </div>
            <p className="text-sm text-muted-foreground">Select which modules to auto-install.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {moduleCatalog.map(({ id, label, description }) => {
                const selected = form.modules.includes(id);
                return (
                  <button key={id} type="button" onClick={() => toggleModule(id)} className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-colors ${selected ? "border-primary bg-primary/5" : "border-input bg-background hover:bg-accent"}`}>
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 ${selected ? "bg-primary border-primary" : "border-muted-foreground/40"}`}>{selected && <Check className="h-2.5 w-2.5 text-white" />}</div>
                    <div><p className="text-sm font-medium text-foreground">{label}</p><p className="text-xs text-muted-foreground">{description}</p></div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">{form.modules.length} module{form.modules.length !== 1 ? "s" : ""} selected. Modules can be changed later.</p>
          </div>
        )}

        {stepName === "Company" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <Factory className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">Company / Manufacturer details</h2>
            </div>
            <p className="text-sm text-muted-foreground">Used as the seller block on every invoice &amp; PO. All optional — editable later in Settings.</p>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-medium text-foreground mb-1.5">GSTIN</label><input type="text" value={company.gstin} onChange={(e) => setCompany((p) => ({ ...p, gstin: e.target.value.toUpperCase() }))} placeholder="27ABCDE1234F1Z5" className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1.5">PAN</label><input type="text" value={company.pan} onChange={(e) => setCompany((p) => ({ ...p, pan: e.target.value.toUpperCase() }))} placeholder="ABCDE1234F" className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div className="col-span-2"><label className="block text-sm font-medium text-foreground mb-1.5">Address</label><input type="text" value={company.addressLine1} onChange={(e) => setCompany((p) => ({ ...p, addressLine1: e.target.value }))} placeholder="Plot 42, MIDC Industrial Area" className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1.5">City</label><input type="text" value={company.city} onChange={(e) => setCompany((p) => ({ ...p, city: e.target.value }))} placeholder="Pune" className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium text-foreground mb-1.5">State</label><input type="text" value={company.state} onChange={(e) => setCompany((p) => ({ ...p, state: e.target.value }))} placeholder="Maharashtra" className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
                <div><label className="block text-sm font-medium text-foreground mb-1.5">Code</label><input type="text" value={company.stateCode} onChange={(e) => setCompany((p) => ({ ...p, stateCode: e.target.value }))} placeholder="27" className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              </div>
              <div><label className="block text-sm font-medium text-foreground mb-1.5">Phone</label><input type="tel" value={company.phone} onChange={(e) => setCompany((p) => ({ ...p, phone: e.target.value }))} placeholder="+91 20 1234 5678" className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1.5">Bank name</label><input type="text" value={company.bankName} onChange={(e) => setCompany((p) => ({ ...p, bankName: e.target.value }))} className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1.5">Account no.</label><input type="text" value={company.bankAccountNo} onChange={(e) => setCompany((p) => ({ ...p, bankAccountNo: e.target.value }))} className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div><label className="block text-sm font-medium text-foreground mb-1.5">IFSC</label><input type="text" value={company.bankIfsc} onChange={(e) => setCompany((p) => ({ ...p, bankIfsc: e.target.value.toUpperCase() }))} className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" /></div>
              <div className="col-span-2"><label className="block text-sm font-medium text-foreground mb-1.5">Default terms &amp; conditions</label><textarea value={company.defaultTerms} onChange={(e) => setCompany((p) => ({ ...p, defaultTerms: e.target.value }))} rows={3} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" /></div>
            </div>
          </div>
        )}

        {stepName === "URL & Contact" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <Globe className="h-5 w-5 text-primary" />
              <h2 className="font-semibold text-foreground">URL & contact</h2>
            </div>
            <div className="rounded-lg bg-secondary/50 p-4">
              <p className="text-xs font-medium text-muted-foreground mb-1">Live URL</p>
              <p className="font-mono text-sm text-foreground font-medium">https://{form.slug || "slug"}.platform.com</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Owner email <span className="text-muted-foreground">(receives invite)</span></label>
              <input type="email" value={form.ownerEmail} onChange={(e) => update("ownerEmail", e.target.value)} placeholder={isQuickito ? "owner@acme.mfg" : "admin@school.edu"} className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Custom domain <span className="text-muted-foreground">(optional)</span></label>
              <input type="text" value={form.customDomain} onChange={(e) => update("customDomain", e.target.value)} placeholder={isQuickito ? "erp.acme.mfg" : "learn.school.edu"} className="w-full h-10 rounded-lg border border-input bg-background px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
            </div>
            {error && <p className="text-sm text-destructive rounded-lg bg-destructive/10 px-3 py-2">{error}</p>}
          </div>
        )}

        <div className="flex items-center justify-between mt-8 pt-5 border-t border-border/50">
          <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="h-9 px-4 rounded-lg border border-input text-sm font-medium hover:bg-accent transition-colors disabled:opacity-40">Back</button>
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} disabled={stepName === "Basics" && (!form.name || !form.slug)} className="h-9 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-40">Continue →</button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={isLoading || !form.ownerEmail} className="h-9 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-60">{isLoading ? "Provisioning..." : "Provision tenant →"}</button>
          )}
        </div>
      </div>
    </div>
  );
}

