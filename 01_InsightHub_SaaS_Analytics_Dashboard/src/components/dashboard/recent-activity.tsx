"use client";

import { CircleCheck, CircleX, RotateCcw, UserMinus, UserPlus, type LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useApiQuery } from "@/hooks/use-api-query";
import { cn } from "@/lib/utils";
import { analyticsService } from "@/services/analytics.service";
import type { ActivityType } from "@/types";
import { formatRelativeTime } from "@/utils/format";
import { DATA_SNAPSHOT_DATE } from "@/lib/constants";

const ACTIVITY_STYLES: Record<ActivityType, { icon: LucideIcon; tone: string }> = {
  signup: { icon: UserPlus, tone: "bg-primary/10 text-primary" },
  cancellation: { icon: UserMinus, tone: "bg-destructive/10 text-destructive" },
  payment_received: { icon: CircleCheck, tone: "bg-success/12 text-success" },
  payment_failed: { icon: CircleX, tone: "bg-destructive/10 text-destructive" },
  refund_issued: { icon: RotateCcw, tone: "bg-warning/15 text-warning" },
};

export function RecentActivity({ className }: { className?: string }) {
  const { data, error, isLoading, refetch } = useApiQuery(analyticsService.activities(7));

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
        <CardDescription>Sign-ups, cancellations and payments</CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <ErrorState message={error.message} onRetry={refetch} className="py-6" />
        ) : isLoading || !data ? (
          <ul className="flex flex-col gap-4" aria-busy="true">
            {Array.from({ length: 6 }, (_, index) => (
              <li key={index} className="flex gap-3">
                <Skeleton className="size-8 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3 w-4/5" />
                </div>
              </li>
            ))}
          </ul>
        ) : data.items.length === 0 ? (
          <EmptyState title="No recent activity" className="py-6" />
        ) : (
          <ol className="relative flex flex-col gap-4">
            {data.items.map((activity) => {
              const { icon: Icon, tone } = ACTIVITY_STYLES[activity.type];
              return (
                <li key={activity.id} className="flex gap-3">
                  <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", tone)}>
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <time dateTime={activity.createdAt} className="shrink-0 text-xs text-muted-foreground">
                        {formatRelativeTime(activity.createdAt, DATA_SNAPSHOT_DATE)}
                      </time>
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground">{activity.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
