import * as React from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "../lib/utils";

export interface TrendBadgeProps {
  value: number;
  direction?: "up" | "down";
  suffix?: string;
  className?: string;
}

export function TrendBadge({ value, direction, suffix = "%", className }: TrendBadgeProps) {
  const dir = direction ?? (value >= 0 ? "up" : "down");
  const up = dir === "up";
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold",
        up
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
          : "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
        className
      )}
    >
      <Icon className="h-3 w-3" />
      {up ? "+" : ""}
      {value}
      {suffix}
    </span>
  );
}

