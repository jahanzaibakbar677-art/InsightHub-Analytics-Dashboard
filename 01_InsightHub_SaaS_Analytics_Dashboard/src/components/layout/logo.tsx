import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

/** Original InsightHub mark: three ascending bars inside a rounded tile. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <rect x="8" y="17" width="4" height="7" rx="2" className="fill-primary-foreground/60" />
      <rect x="14" y="12" width="4" height="12" rx="2" className="fill-primary-foreground/80" />
      <rect x="20" y="8" width="4" height="16" rx="2" className="fill-primary-foreground" />
    </svg>
  );
}

export function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      {!collapsed && (
        <span className="flex flex-col leading-tight">
          <span className="text-[15px] font-semibold tracking-tight">{APP_NAME}</span>
          <span className="text-[11px] text-muted-foreground">SaaS Analytics</span>
        </span>
      )}
    </span>
  );
}
