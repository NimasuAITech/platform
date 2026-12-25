import Link from "next/link";
import {
  Factory, ClipboardList, ShoppingCart, Boxes, GitBranch, CalendarClock,
  Hammer, ShieldCheck, Truck, Wrench, ArrowRight, Check,
} from "lucide-react";

const MODULES = [
  { icon: ClipboardList, name: "Enquiry & Quotation", desc: "Track enquiry status, manage follow-ups, professional quotes." },
  { icon: ShoppingCart, name: "Sales Order Management", desc: "Customer management, order tracking, fulfillment stages." },
  { icon: Boxes, name: "Inventory Management", desc: "Real-time stock, stock statements, movement reports." },
  { icon: GitBranch, name: "BoM & Process", desc: "BoM management, process configuration, machine & tool setup." },
  { icon: CalendarClock, name: "Production Planning", desc: "Resource planning, shift scheduling, real-time monitoring." },
  { icon: Hammer, name: "Job Work", desc: "Job work orders, material tracking, finished goods monitoring." },
  { icon: ShieldCheck, name: "Quality Assurance", desc: "Custom templates, multi-stage inspections, quality records." },
  { icon: Truck, name: "Billing & Dispatch", desc: "Delivery, billing documents, dispatch, E-invoice & E-way bill." },
  { icon: ShoppingCart, name: "Purchase Management", desc: "Supplier management, auto purchase requests, approvals." },
  { icon: Wrench, name: "Machine Management", desc: "Preventive maintenance, breakdown logging, timely resolution." },
];

const HIGHLIGHTS = [
  { title: "Manufacturing-First", points: ["Built for SME manufacturers", "Industry best-practice workflows", "Process-linked BOM with live updates", "Live production tracking & capacity planning"] },
  { title: "Smart Operations", points: ["Material overstocking & price-change tracking", "Material accounting for customer-supplied items", "Machine utilization & preventive maintenance", "Breakdown notifications to management"] },
  { title: "User-Friendly", points: ["Action-based console design", "No complex navigation", "Quick guided onboarding", "Mobile-responsive dashboards"] },
];

const PRICING = [
  { name: "MFG Starter", price: "₹3,999", period: "/mo", features: ["Enquiry & Quotation", "Sales Orders", "Inventory", "Up to 5 users"], cta: "Start free trial", highlighted: false },
  { name: "MFG Growth", price: "₹11,999", period: "/mo", features: ["Everything in Starter", "BoM & Process", "Purchase Management", "Analytics & reports", "Up to 25 users"], cta: "Start free trial", highlighted: true },
  { name: "Enterprise", price: "Custom", period: "", features: ["All modules", "GST e-invoice & e-way bill", "Custom domain", "Priority support", "Unlimited users"], cta: "Contact sales", highlighted: false },
];

export default function QuickitoMarketingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="border-b border-border/50 sticky top-0 bg-background/90 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Factory className="h-5 w-5 text-primary-foreground" />
            </div>
            Quickito
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#modules" className="hover:text-foreground transition-colors">Modules</a>
            <a href="#highlights" className="hover:text-foreground transition-colors">Why Quickito</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </nav>
          <Link href="/quickito-marketing/start" className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center hover:bg-primary/90 transition-colors">
            Start free trial
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <span className="inline-block rounded-full bg-primary/10 text-primary text-xs font-medium px-3 py-1 mb-5">
          Manufacturing Resource Planner
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl mx-auto">
          Digitise and streamline your manufacturing operations
        </h1>
        <p className="text-lg text-muted-foreground mt-5 max-w-2xl mx-auto">
          Streamline processes, boost productivity, and scale your business with a comprehensive,
          manufacturing-first solution built for SME manufacturers.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Link href="/quickito-marketing/start" className="h-11 px-7 rounded-xl bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors">
            Start free trial <ArrowRight className="h-4 w-4" />
          </Link>
          <a href="#modules" className="h-11 px-7 rounded-xl border border-input font-semibold text-sm flex items-center justify-center hover:bg-accent transition-colors">
            Explore modules
          </a>
        </div>
      </section>

      {/* Modules */}
      <section id="modules" className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-2">Everything your factory needs</h2>
        <p className="text-muted-foreground text-center mb-10">Ten integrated modules, one platform.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((m) => (
            <div key={m.name} className="rounded-2xl border border-border/50 bg-card p-5">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <m.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold">{m.name}</h3>
              <p className="text-sm text-muted-foreground mt-1">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Highlights */}
      <section id="highlights" className="bg-secondary/40 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-10">Why manufacturers choose Quickito</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HIGHLIGHTS.map((h) => (
              <div key={h.title} className="rounded-2xl border border-border/50 bg-card p-6">
                <h3 className="font-semibold text-lg mb-4">{h.title}</h3>
                <ul className="space-y-2">
                  {h.points.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-2">Simple, transparent pricing</h2>
        <p className="text-muted-foreground text-center mb-10">Start free. Upgrade as you grow.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {PRICING.map((p) => (
            <div key={p.name} className={`rounded-2xl border p-6 ${p.highlighted ? "border-primary shadow-soft-lg" : "border-border/50"} bg-card`}>
              {p.highlighted && <span className="inline-block rounded-full bg-primary text-primary-foreground text-xs font-medium px-3 py-0.5 mb-3">Most popular</span>}
              <h3 className="font-semibold text-lg">{p.name}</h3>
              <div className="mt-2 mb-4"><span className="text-3xl font-bold">{p.price}</span><span className="text-muted-foreground text-sm">{p.period}</span></div>
              <ul className="space-y-2 mb-6">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />{f}
                  </li>
                ))}
              </ul>
              <Link href="/quickito-marketing/start" className={`block text-center h-10 leading-10 rounded-xl text-sm font-semibold transition-colors ${p.highlighted ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-input hover:bg-accent"}`}>
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold">Ready to run a smarter factory?</h2>
          <p className="mt-3 opacity-90">Set up your workspace in under 2 minutes. No credit card required.</p>
          <Link href="/quickito-marketing/start" className="inline-flex items-center gap-2 mt-6 h-11 px-7 rounded-xl bg-white text-primary font-semibold text-sm hover:bg-white/90 transition-colors">
            Start free trial <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border/50 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Factory className="h-4 w-4" /> Quickito
          </div>
          <div className="flex gap-6">
            <a href="#modules" className="hover:text-foreground transition-colors">Modules</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="mailto:sales@quickito.app" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

