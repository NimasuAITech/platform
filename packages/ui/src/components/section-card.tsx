import * as React from "react";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Card } from "./card";
import { cn } from "../lib/utils";

export interface SectionCardProps {
  title: string;
  action?: { label: string; href: string };
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  headerRight?: React.ReactNode;
}

export function SectionCard({
  title,
  action,
  icon: Icon,
  children,
  className,
  contentClassName,
  headerRight,
}: SectionCardProps) {
  return (
    <Card className={cn("shadow-soft", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border/50 px-5 py-4">
        <div className="flex items-center gap-2">
          {Icon ? <Icon className="h-4 w-4 text-muted-foreground" /> : null}
          <h3 className="font-semibold tracking-tight text-foreground">{title}</h3>
        </div>
        <div className="flex items-center gap-2">
          {headerRight}
          {action ? (
            <a
              href={action.href}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              {action.label}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>
      <div className={cn("p-5", contentClassName)}>{children}</div>
    </Card>
  );
}

