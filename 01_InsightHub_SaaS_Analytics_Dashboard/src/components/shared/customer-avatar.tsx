import { cn } from "@/lib/utils";
import { getInitials } from "@/utils/format";

const TONES = [
  "bg-chart-1/15 text-chart-1",
  "bg-chart-2/15 text-[color-mix(in_oklch,var(--chart-2)_70%,var(--foreground))]",
  "bg-chart-3/20 text-[color-mix(in_oklch,var(--chart-3)_60%,var(--foreground))]",
  "bg-chart-4/15 text-chart-4",
  "bg-chart-5/15 text-chart-5",
] as const;

function toneFor(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return TONES[hash % TONES.length] ?? TONES[0];
}

export function CustomerAvatar({ name, seed, className }: { name: string; seed?: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
        toneFor(seed ?? name),
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
