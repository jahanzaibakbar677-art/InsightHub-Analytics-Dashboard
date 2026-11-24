"use client";

import { useMemo } from "react";
import { DollarSign, ShoppingBag, UserMinus, UserPlus } from "lucide-react";
import { MetricCard, MetricCardSkeleton, MetricGrid } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/state-views";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { analyticsRangeChanged } from "@/features/analytics/analytics-slice";
import { summarizeRange } from "@/features/analytics/compute";
import { useApiQuery } from "@/hooks/use-api-query";
import { useNumberFormat } from "@/hooks/use-number-format";
import { ANALYTICS_RANGES, type AnalyticsRange } from "@/lib/constants";
import { analyticsService } from "@/services/analytics.service";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { formatPercent } from "@/utils/format";
import { CustomerAcquisitionChart } from "./customer-acquisition-chart";
import { CustomerSegments } from "./customer-segments";
import { PeriodComparisonChart } from "./period-comparison-chart";
import { RevenueBreakdownChart } from "./revenue-breakdown-chart";
import { SalesTrendChart } from "./sales-trend-chart";

const RANGE_LABELS: Record<AnalyticsRange, string> = { 3: "3M", 6: "6M", 12: "12M", 24: "24M" };

function isAnalyticsRange(value: number): value is AnalyticsRange {
  return (ANALYTICS_RANGES as readonly number[]).includes(value);
}

export function AnalyticsView() {
  const dispatch = useAppDispatch();
  const range = useAppSelector((state) => state.analytics.range);
  const { data, error, isLoading, refetch } = useApiQuery(analyticsService.overview());
  const format = useNumberFormat();

  const monthly = useMemo(() => data?.monthly.slice(-range) ?? null, [data, range]);
  const summary = useMemo(() => (data ? summarizeRange(data.monthly, range) : null), [data, range]);
  const comparisonLabel = range === 24 ? "no earlier data to compare" : `vs previous ${range} months`;

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Explore revenue, sales and customer acquisition trends over time."
        actions={
          <Tabs
            value={String(range)}
            onValueChange={(value) => {
              const next = Number(value);
              if (isAnalyticsRange(next)) dispatch(analyticsRangeChanged(next));
            }}
          >
            <TabsList aria-label="Date range">
              {ANALYTICS_RANGES.map((option) => (
                <TabsTrigger key={option} value={String(option)} className="px-3.5">
                  {RANGE_LABELS[option]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        }
      />

      {error ? (
        <Card>
          <ErrorState message={error.message} onRetry={refetch} />
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          <MetricGrid>
            {isLoading || !summary ? (
              Array.from({ length: 4 }, (_, index) => <MetricCardSkeleton key={index} />)
            ) : (
              <>
                <MetricCard
                  label="Revenue"
                  value={format.currency(summary.revenue)}
                  icon={DollarSign}
                  delta={range === 24 ? undefined : summary.revenueChange}
                  deltaLabel={comparisonLabel}
                />
                <MetricCard
                  label="Orders"
                  value={format.number(summary.orders)}
                  icon={ShoppingBag}
                  delta={range === 24 ? undefined : summary.ordersChange}
                  deltaLabel={`Avg. order ${format.currency(summary.averageOrderValue)}`}
                />
                <MetricCard
                  label="New customers"
                  value={format.number(summary.newCustomers)}
                  icon={UserPlus}
                  delta={range === 24 ? undefined : summary.newCustomersChange}
                  deltaLabel={`Net growth ${summary.netCustomerGrowth >= 0 ? "+" : ""}${summary.netCustomerGrowth}`}
                />
                <MetricCard
                  label="Churned customers"
                  value={format.number(summary.churnedCustomers)}
                  icon={UserMinus}
                  hint={`${formatPercent(summary.churnRate, 2)} avg. monthly churn`}
                />
              </>
            )}
          </MetricGrid>

          <RevenueBreakdownChart monthly={monthly} />

          <div className="grid gap-6 xl:grid-cols-2">
            <PeriodComparisonChart monthly={data?.monthly ?? null} range={range} />
            <SalesTrendChart monthly={monthly} />
          </div>

          <div className="grid gap-6 xl:grid-cols-5">
            <CustomerAcquisitionChart className="xl:col-span-3" monthly={monthly} />
            <CustomerSegments
              className="xl:col-span-2"
              planBreakdown={data?.planBreakdown ?? null}
              countryBreakdown={data?.countryBreakdown ?? null}
            />
          </div>
        </div>
      )}
    </>
  );
}
