"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogDescription, DialogTitle, SheetContent } from "@/components/ui/dialog";
import { mobileNavOpenChanged, sidebarToggled } from "@/features/ui/ui-slice";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { Logo } from "./logo";
import { SidebarNav } from "./sidebar-nav";

function DemoNotice() {
  return (
    <div className="rounded-lg border border-dashed bg-card/60 p-3 text-xs text-muted-foreground">
      <p className="font-medium text-foreground">Demo workspace</p>
      <p className="mt-1 leading-relaxed">
        Data is generated mock data served by local API routes. No sign-in or payments are connected.
      </p>
    </div>
  );
}

/** Collapsible desktop sidebar (≥ lg). */
export function Sidebar() {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out lg:flex",
        collapsed ? "w-[72px]" : "w-64",
      )}
    >
      <div className={cn("flex h-16 items-center border-b border-sidebar-border", collapsed ? "justify-center px-2" : "px-5")}>
        <Link href="/" aria-label="InsightHub home" className="rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
          <Logo collapsed={collapsed} />
        </Link>
      </div>

      <div className={cn("flex-1 overflow-y-auto py-5", collapsed ? "px-3" : "px-3")}>
        <SidebarNav collapsed={collapsed} />
      </div>

      <div className="flex flex-col gap-3 border-t border-sidebar-border p-3">
        {!collapsed && <DemoNotice />}
        <Button
          variant="ghost"
          size={collapsed ? "icon" : "sm"}
          onClick={() => dispatch(sidebarToggled())}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className={cn("text-muted-foreground", collapsed ? "mx-auto" : "justify-start")}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          {!collapsed && "Collapse"}
        </Button>
      </div>
    </aside>
  );
}

/** Slide-in navigation drawer for small screens (< lg). */
export function MobileSidebar() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.ui.mobileNavOpen);
  const close = () => dispatch(mobileNavOpenChanged(false));

  return (
    <Dialog open={open} onOpenChange={(next) => dispatch(mobileNavOpenChanged(next))}>
      <SheetContent>
        <DialogTitle className="sr-only">Navigation</DialogTitle>
        <DialogDescription className="sr-only">Move between InsightHub sections</DialogDescription>
        <div className="flex h-16 items-center border-b border-sidebar-border px-5">
          <Link href="/" onClick={close} aria-label="InsightHub home">
            <Logo />
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <SidebarNav onNavigate={close} />
        </div>
        <div className="border-t border-sidebar-border p-3">
          <DemoNotice />
        </div>
      </SheetContent>
    </Dialog>
  );
}
