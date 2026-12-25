import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "./card";
import { TrendBadge } from "./trend-badge";
import { ACCENTS, type Accent } from "../lib/chart-colors";
import { cn } from "../lib/utils";

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  accent?: Accent;
  trend?: { value: number; direction?: "up" | "down"; suffix?: string };
  description?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "indigo",
  trend,
  description,
  className,
}: StatCardProps) {
  const a = ACCENTS[accent];
  return (
    <Card className={cn("p-5 shadow-soft hover:shadow-soft-md", className)}>
      <div className="flex items-start justify-between">
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl", a.bg)}>
          <Icon className={cn("h-5 w-5", a.fg)} />
        </div>
        {trend ? <TrendBadge {...trend} /> : null}
      </div>
      <div className="mt-4">
        <div className="text-3xl font-bold tracking-tight text-foreground">{value}</div>
        <div className="mt-1 text-sm font-medium text-muted-foreground">{label}</div>
        {description ? (
          <div className="mt-1 text-xs text-muted-foreground/70">{description}</div>
        ) : null}
      </div>
    </Card>
  );
}

