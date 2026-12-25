import Link from "next/link";
import {
  Video,
  BookOpen,
  ClipboardList,
  BarChart3,
  MessageSquare,
  Users,
  GraduationCap,
  Building2,
  Briefcase,
  BookMarked,
  ChevronRight,
  Star,
  Check,
  ArrowRight,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Learnity — Education platform for every institution",
  description:
    "All-in-one learning platform for K-12, higher education, tutoring centers, and corporate L&D. Start your free trial today.",
};

const FEATURES = [
  {
    icon: Video,
    title: "Live Classes",
    description:
      "HD video rooms with screen sharing, attendance auto-marking, and automatic session recordings.",
    color: "text-violet-500",
    bg: "bg-violet-50 dark:bg-violet-900/20",
  },
  {
    icon: BookOpen,
    title: "Course Builder",
    description:
      "Rich text lessons, PDF attachments, and Mux-powered video — drag & drop section ordering.",
    color: "text-sky-500",
    bg: "bg-sky-50 dark:bg-sky-900/20",
  },
  {
    icon: ClipboardList,
    title: "Assignments & Grading",
    description:
      "Rubric-based grading, AI grading suggestions, weighted grade book, and late-submission policies.",
    color: "text-emerald-500",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
  },
  {
    icon: GraduationCap,
    title: "Exam Engine",
    description:
      "Question bank, randomized exams, countdown timer, auto-grade objective questions, proctoring flags.",
    color: "text-amber-500",
    bg: "bg-amber-50 dark:bg-amber-900/20",
  },
  {
    icon: Users,
    title: "Parent Portal",
    description:
      "Guardians get read-only access to announcements and weekly AI-generated progress summaries.",
    color: "text-rose-500",
    bg: "bg-rose-50 dark:bg-rose-900/20",
  },
  {
    icon: MessageSquare,
    title: "Messaging",
    description:
      "Real-time discussion boards, direct messages, and class announcements — backed by Ably WebSockets.",
    color: "text-indigo-500",
    bg: "bg-indigo-50 dark:bg-indigo-900/20",
  },
];

const INSTITUTION_TYPES = [
  {
    icon: BookMarked,
    label: "K-12 Schools",
    description:
      "Student enrollment, class rosters, guardian access, homework, live classes, and detailed progress reports.",
  },
  {
    icon: GraduationCap,
    label: "Higher Education",
    description:
      "Faculty portal, course sections, exam engine with proctoring, grade book, and campus announcements.",
  },
  {
    icon: Users,
    label: "Tutoring Centers",
    description:
      "One-on-one and group sessions, flexible scheduling, course packages, and parent-facing dashboards.",
  },
  {
    icon: Briefcase,
    label: "Corporate L&D",
    description:
      "Manager dashboards, team learning paths, SCORM-ready courses, compliance tracking, and certificates.",
  },
];

const PRICING = [
  {
    name: "Starter",
    price: "Free",
    period: "14-day trial",
    description: "Everything to get started",
    features: [
      "Up to 50 students",
      "Course builder",
      "Assignments & grading",
      "Email support",
    ],
    cta: "Start free trial",
    href: "/learnity-marketing/start",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$199",
    period: "per month",
    description: "For growing institutions",
    features: [
      "Unlimited students",
      "Live classes + recordings",
      "Exam engine & proctoring",
      "AI grading suggestions",
      "Parent portal",
      "Priority support",
    ],
    cta: "Start free trial",
    href: "/learnity-marketing/start",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "annual contract",
    description: "For large institutions",
    features: [
      "Everything in Pro",
      "SAML SSO",
      "Custom domain",
      "Custom branding + CSS",
      "SLA + dedicated CSM",
      "Data export & API access",
    ],
    cta: "Contact sales",
    href: "mailto:sales@platform.com",
    highlighted: false,
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Provision in 2 minutes",
    description:
      "Fill in your institution name and email — your dedicated subdomain is live instantly.",
  },
  {
    step: "2",
    title: "Invite your staff",
    description:
      "Admins get their invite email. Add teachers, create classes, and upload your first course.",
  },
  {
    step: "3",
    title: "Students start learning",
    description:
      "Send enrollment links. Students watch lessons, submit assignments, and join live classes.",
  },
];

export default function EduMarketingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-primary-foreground" />
            </div>
            EduPlatform
          </div>
          <nav className="hidden sm:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </nav>
          <Link
            href="/learnity-marketing/start"
            className="h-8 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center hover:bg-primary/90 transition-colors"
          >
            Start free →
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium text-primary mb-6">
          <Star className="h-3 w-3 fill-current" />
          Trusted by 500+ institutions worldwide
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground max-w-3xl mx-auto leading-tight">
          The education platform built for{" "}
          <span className="text-primary">every type</span> of institution
        </h1>
        <p className="text-lg text-muted-foreground mt-6 max-w-2xl mx-auto">
          Live classes, AI grading, parent portals, exam proctoring — everything your institution
          needs, live in 2 minutes. No IT setup required.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Link
            href="/learnity-marketing/start"
            className="h-11 px-7 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors"
          >
            Start your free trial
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="mailto:demo@platform.com"
            className="h-11 px-7 rounded-xl border border-input font-semibold flex items-center justify-center gap-2 hover:bg-accent transition-colors"
          >
            Book a demo
          </a>
        </div>
        <p className="text-xs text-muted-foreground mt-4">No credit card required. 14-day free trial.</p>

        {/* Social proof stats */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-2xl mx-auto">
          {[
            { value: "500+", label: "Institutions" },
            { value: "120K+", label: "Students" },
            { value: "99.9%", label: "Uptime SLA" },
            { value: "2 min", label: "Setup time" },
          ].map(({ value, label }) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-secondary/30 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">Everything in one platform</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              Stop stitching together 6 different tools. EduPlatform covers the full teaching
              and learning lifecycle.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, description, color, bg }) => (
              <div key={title} className="rounded-2xl border border-border/50 bg-card p-6">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${bg}`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">Up and running in minutes</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map(({ step, title, description }) => (
              <div key={step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center mx-auto mb-4">
                  {step}
                </div>
                <h3 className="font-semibold text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Institution types */}
      <section className="bg-secondary/30 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">Built for your institution type</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INSTITUTION_TYPES.map(({ icon: Icon, label, description }) => (
              <div key={label} className="rounded-2xl border border-border/50 bg-card p-5">
                <Icon className="h-6 w-6 text-primary mb-3" />
                <h3 className="font-semibold text-foreground mb-2">{label}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground">Simple, transparent pricing</h2>
            <p className="text-muted-foreground mt-3">Start free. No credit card required.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
            {PRICING.map(({ name, price, period, description, features, cta, href, highlighted }) => (
              <div
                key={name}
                className={`rounded-2xl border p-6 ${
                  highlighted
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border/50 bg-card"
                }`}
              >
                {highlighted && (
                  <div className="text-xs font-semibold text-primary mb-3 uppercase tracking-wide">
                    Most popular
                  </div>
                )}
                <h3 className="font-bold text-foreground text-lg">{name}</h3>
                <div className="mt-2 mb-1">
                  <span className="text-3xl font-extrabold text-foreground">{price}</span>
                  {price !== "Custom" && price !== "Free" && (
                    <span className="text-muted-foreground text-sm ml-1">{period}</span>
                  )}
                  {price === "Free" && (
                    <span className="text-muted-foreground text-sm ml-1">{period}</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-5">{description}</p>
                <ul className="space-y-2 mb-6">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  href={href}
                  className={`w-full h-10 rounded-xl font-semibold text-sm flex items-center justify-center transition-colors ${
                    highlighted
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border border-input hover:bg-accent"
                  }`}
                >
                  {cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="max-w-6xl mx-auto px-4 pb-20">
        <div className="rounded-2xl bg-primary p-10 text-center">
          <h2 className="text-2xl font-bold text-primary-foreground mb-3">
            Ready to transform learning at your institution?
          </h2>
          <p className="text-primary-foreground/80 mb-6 max-w-lg mx-auto">
            Join 500+ institutions already using EduPlatform. Set up in 2 minutes — no IT help needed.
          </p>
          <Link
            href="/learnity-marketing/start"
            className="inline-flex items-center gap-2 h-11 px-8 rounded-xl bg-white text-primary font-semibold hover:bg-white/90 transition-colors"
          >
            Start your free trial
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <div className="w-5 h-5 rounded bg-primary flex items-center justify-center">
              <GraduationCap className="h-3 w-3 text-primary-foreground" />
            </div>
            EduPlatform
          </div>
          <div className="flex gap-6">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="mailto:hello@platform.com" className="hover:text-foreground transition-colors">Contact</a>
          </div>
          <p>© {new Date().getFullYear()} EduPlatform</p>
        </div>
      </footer>
    </div>
  );
}

