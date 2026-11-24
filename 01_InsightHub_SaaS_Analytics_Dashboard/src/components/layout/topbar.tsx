"use client";

import { usePathname } from "next/navigation";
import { CalendarClock, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mobileNavOpenChanged } from "@/features/ui/ui-slice";
import { DATA_SNAPSHOT_DATE } from "@/lib/constants";
import { useAppDispatch } from "@/store/hooks";
import { formatDate } from "@/utils/format";
import { findActiveNavItem } from "./nav-items";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

export function Topbar() {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const active = findActiveNavItem(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open navigation"
        onClick={() => dispatch(mobileNavOpenChanged(true))}
      >
        <Menu />
      </Button>

      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-semibold">{active?.title ?? "InsightHub"}</span>
        <span className="hidden truncate text-xs text-muted-foreground sm:block">{active?.description}</span>
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <span
          className="hidden items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground md:inline-flex"
          title="All figures are computed from a fixed mock-data snapshot"
        >
          <CalendarClock className="size-3.5" aria-hidden="true" />
          Data as of {formatDate(DATA_SNAPSHOT_DATE)}
        </span>
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
