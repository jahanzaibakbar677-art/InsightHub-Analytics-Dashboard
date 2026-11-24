import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { DeltaBadge } from "./delta-badge";

interface MetricCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  /** Percentage change to display next to the comparison label. */
  delta?: number;
  deltaLabel?: string;
  invertDelta?: boolean;
  hint?: string;
  className?: string;
}

export function MetricCard({ label, value, icon: Icon, delta, deltaLabel, invertDelta, hint, className }: MetricCardProps) {
  return (
    <Card className={cn("gap-3 px-5", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="text-2xl font-semibold tracking-tight tabular-nums sm:text-[28px]">{value}</p>
      <div className="flex min-h-5 flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {delta !== undefined && <DeltaBadge value={delta} invert={invertDelta} />}
        {deltaLabel && <span>{deltaLabel}</span>}
        {hint && <span>{hint}</span>}
      </div>
    </Card>
  );
}

export function MetricCardSkeleton() {
  return (
    <Card className="gap-3 px-5" aria-busy="true">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="size-8 rounded-lg" />
      </div>
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-5 w-40" />
    </Card>
  );
}

export function MetricGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>{children}</div>;
}
