"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Package,
  CreditCard,
  DollarSign,
  LifeBuoy,
  Flag,
  Settings,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@nimasu/ui";

const NAV = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { id: "tenants", label: "Tenants", href: "/tenants", icon: Building2 },
  { id: "billing", label: "Billing & Trials", href: "/billing", icon: CreditCard },
  { id: "pricing", label: "Module Pricing", href: "/pricing", icon: DollarSign },
  { id: "support", label: "Support Tickets", href: "/support", icon: LifeBuoy },
  { id: "modules", label: "Modules", href: "/modules", icon: Package },
  { id: "flags", label: "Feature Flags", href: "/flags", icon: Flag },
  { id: "settings", label: "Settings", href: "/settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col h-full shrink-0">
      <div className="px-4 py-4 border-b border-sidebar-border">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-brand-gradient flex items-center justify-center text-white shadow-sm">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-sm text-white leading-none">
              Admin Portal
            </p>
            <p className="text-[11px] text-sidebar-foreground/60 mt-0.5">
              Platform operator
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-3 py-3 overflow-y-auto">
        <ul className="space-y-0.5">
          {NAV.map(({ id, label, href, icon: Icon }) => {
            const isActive =
              pathname === href ||
              (href !== "/dashboard" && pathname.startsWith(href));

            return (
              <li key={id}>
                <Link
                  href={href}
                  className={cn(
                    "group flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all",
                    isActive
                      ? "bg-sidebar-active text-sidebar-active-foreground font-medium shadow-sm"
                      : "text-sidebar-foreground hover:bg-white/5 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight className="h-3 w-3 opacity-60" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-4 py-3 border-t border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <p className="text-xs text-sidebar-foreground/70">admin.platform.com</p>
        </div>
      </div>
    </aside>
  );
}

