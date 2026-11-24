import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsView } from "@/components/settings/settings-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    // SettingsView reads the `?tab=` search param, which requires a Suspense boundary.
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <SettingsView />
    </Suspense>
  );
}
