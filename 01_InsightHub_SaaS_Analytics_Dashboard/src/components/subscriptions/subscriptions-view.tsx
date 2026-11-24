"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, CalendarRange, Repeat, UserMinus } from "lucide-react";
import { Pagination, TableRowsSkeleton } from "@/components/shared/data-table-parts";
import { MetricCard, MetricCardSkeleton, MetricGrid } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, ErrorState } from "@/components/shared/state-views";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { subscriptionStatusFilterSchema, type SubscriptionStatusFilter } from "@/features/subscriptions/schema";
import { useApiQuery } from "@/hooks/use-api-query";
import { useNumberFormat } from "@/hooks/use-number-format";
import { cn } from "@/lib/utils";
import { analyticsService } from "@/services/analytics.service";
import { subscriptionsService } from "@/services/catalog.service";
import { formatCurrency, formatDate, formatPercent } from "@/utils/format";
import { MrrTrendChart } from "./mrr-trend-chart";
import { PlanCards } from "./plan-cards";

const STATUS_TABS: { value: SubscriptionStatusFilter; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "trialing", label: "Trialing" },
  { value: "past_due", label: "Past due" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

const COLUMN_COUNT = 6;

export function SubscriptionsView() {
  const [status, setStatus] = useState<SubscriptionStatusFilter>("active");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const { data, error, isLoading, isFetching, refetch } = useApiQuery(
    subscriptionsService.list({ status, page, pageSize }),
  );
  const analytics = useApiQuery(analyticsService.overview());
  const format = useNumberFormat();
  const stats = data?.stats;

  return (
    <>
      <PageHeader title="Subscriptions" description="Plans, recurring revenue and subscriber lifecycle." />

      {error ? (
        <Card>
          <ErrorState message={error.message} onRetry={refetch} />
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          <MetricGrid>
            {!stats ? (
              Array.from({ length: 4 }, (_, index) => <MetricCardSkeleton key={index} />)
            ) : (
              <>
                <MetricCard label="Monthly recurring revenue" value={format.currency(stats.mrr)} icon={Repeat} hint={`ARR ${formatCurrency(stats.arr, { compact: true })}`} />
                <MetricCard
                  label="Active subscriptions"
                  value={format.number(stats.active)}
                  icon={Activity}
                  hint={`${stats.trialing} trialing · ${stats.pastDue} past due`}
                />
                <MetricCard
                  label="Cancelled subscriptions"
                  value={format.number(stats.cancelled)}
                  icon={UserMinus}
                  hint={`${stats.cancelledLast30Days} in the last 30 days`}
                />
                <MetricCard
                  label="30-day churn rate"
                  value={formatPercent(stats.churnRate, 2)}
                  icon={CalendarRange}
                  hint={`ARPU ${formatCurrency(stats.arpu, { cents: true })}`}
                />
              </>
            )}
          </MetricGrid>

          <PlanCards plans={data?.plans ?? null} totalMrr={stats?.mrr ?? 0} />

          <MrrTrendChart monthly={analytics.data?.monthly ?? null} error={analytics.error?.message ?? null} onRetry={analytics.refetch} />

          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-col gap-3 border-b py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Subscribers</CardTitle>
                <CardDescription className="mt-1">Newest first; cancelled subscriptions by cancellation date</CardDescription>
              </div>
              <Tabs
                value={status}
                onValueChange={(value) => {
                  const parsed = subscriptionStatusFilterSchema.safeParse(value);
                  if (parsed.success) {
                    setStatus(parsed.data);
                    setPage(1);
                  }
                }}
              >
                <TabsList aria-label="Filter by subscription status" className="max-w-full overflow-x-auto">
                  {STATUS_TABS.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value} className="px-2.5 text-xs sm:text-sm">
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </CardHeader>

            <Table className={cn("transition-opacity", isFetching && data && "opacity-60")} aria-busy={isFetching}>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Customer</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">MRR</TableHead>
                  <TableHead className="hidden md:table-cell">Started</TableHead>
                  <TableHead className="hidden sm:table-cell">Renews / Cancelled</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading || !data ? (
                  <TableRowsSkeleton rows={pageSize} columns={COLUMN_COUNT} />
                ) : data.items.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={COLUMN_COUNT}>
                      <EmptyState title="No subscriptions with this status" />
                    </TableCell>
                  </TableRow>
                ) : (
                  data.items.map((subscription) => (
                    <TableRow key={subscription.id}>
                      <TableCell>
                        <Link href={`/customers/${subscription.customerId}`} className="flex flex-col rounded outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/40">
                          <span className="font-medium">{subscription.customerName}</span>
                          <span className="text-xs text-muted-foreground">{subscription.customerEmail}</span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{subscription.plan}</Badge>
                          <span className="text-xs capitalize text-muted-foreground">{subscription.billingInterval}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={subscription.status} />
                      </TableCell>
                      <TableCell className={cn("text-right tabular-nums", subscription.status !== "active" && subscription.status !== "past_due" && "text-muted-foreground line-through")}>
                        {formatCurrency(subscription.mrr)}
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(subscription.startedAt)}</TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">
                        {subscription.cancelledAt
                          ? `Cancelled ${formatDate(subscription.cancelledAt)}`
                          : subscription.renewsAt
                            ? `${subscription.status === "trialing" ? "Trial ends" : "Renews"} ${formatDate(subscription.renewsAt)}`
                            : "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            {data && (
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                pageSize={data.pageSize}
                itemLabel="subscriptions"
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            )}
          </Card>
        </div>
      )}
    </>
  );
}
