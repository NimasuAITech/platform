import * as React from "react";
import { cn } from "../lib/utils";

export interface ListWidgetItemProps {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  value?: React.ReactNode;
  valueClassName?: string;
  href?: string;
}

export function ListWidgetItem({
  leading,
  title,
  subtitle,
  value,
  valueClassName,
  href,
}: ListWidgetItemProps) {
  const inner = (
    <>
      {leading ? <div className="shrink-0">{leading}</div> : null}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-foreground">{title}</div>
        {subtitle ? (
          <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
        ) : null}
      </div>
      {value != null ? (
        <div className={cn("shrink-0 text-sm font-semibold text-foreground", valueClassName)}>
          {value}
        </div>
      ) : null}
    </>
  );

  const base = "flex items-center gap-3 rounded-xl px-2 py-2.5";
  if (href) {
    return (
      <a href={href} className={cn(base, "transition-colors hover:bg-muted/60")}>
        {inner}
      </a>
    );
  }
  return <div className={base}>{inner}</div>;
}

export interface ListWidgetProps {
  children: React.ReactNode;
  className?: string;
  empty?: React.ReactNode;
}

export function ListWidget({ children, className, empty }: ListWidgetProps) {
  const isEmpty = React.Children.count(children) === 0;
  if (isEmpty && empty != null) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">{empty}</div>
    );
  }
  return <div className={cn("space-y-0.5", className)}>{children}</div>;
}

