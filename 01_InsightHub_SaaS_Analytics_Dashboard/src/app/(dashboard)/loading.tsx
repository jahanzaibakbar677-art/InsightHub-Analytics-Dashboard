import { MetricCardSkeleton, MetricGrid } from "@/components/shared/metric-card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading page">
      <Skeleton className="mb-2 h-7 w-48" />
      <Skeleton className="mb-6 h-4 w-80 max-w-full" />
      <MetricGrid>
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
        <MetricCardSkeleton />
      </MetricGrid>
      <Skeleton className="mt-6 h-80 w-full rounded-xl" />
    </div>
  );
}
