import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatSignedPercent } from "@/utils/format";

interface DeltaBadgeProps {
  value: number;
  /** For metrics such as churn, a decrease is the good outcome. */
  invert?: boolean;
  className?: string;
}

export function DeltaBadge({ value, invert = false, className }: DeltaBadgeProps) {
  const rounded = Number(value.toFixed(1));
  const isFlat = rounded === 0;
  const isGood = invert ? rounded < 0 : rounded > 0;
  const Icon = isFlat ? Minus : rounded > 0 ? ArrowUpRight : ArrowDownRight;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
        isFlat ? "bg-muted text-muted-foreground" : isGood ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {formatSignedPercent(value)}
    </span>
  );
}
