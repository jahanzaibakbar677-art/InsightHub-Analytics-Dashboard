"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/shared/state-views";
import { Card } from "@/components/ui/card";

/** Route-level error boundary: keeps the shell usable when a page crashes while rendering. */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Card>
      <ErrorState
        title="This page ran into a problem"
        message="An unexpected error occurred while rendering. You can retry, or use the sidebar to open another section."
        onRetry={reset}
      />
    </Card>
  );
}
