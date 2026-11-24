"use client";

import Link from "next/link";
import { ArrowRight, DollarSign, Repeat, ShoppingBag, Users } from "lucide-react";
import { MetricCard, MetricCardSkeleton, MetricGrid } from "@/components/shared/metric-card";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/state-views";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApiQuery } from "@/hooks/use-api-query";
import { useNumberFormat } from "@/hooks/use-number-format";
import { analyticsService } from "@/services/analytics.service";
import { useAppSelector } from "@/store/hooks";
import { RecentActivity } from "./recent-activity";
import { RecentTransactions } from "./recent-transactions";
import { RevenueOverviewChart } from "./revenue-overview-chart";
import { SalesPerformanceChart } from "./sales-performance-chart";

export function OverviewView() {
  const { data, error, isLoading, refetch } = useApiQuery(analyticsService.overview());
  const format = useNumberFormat();
  const firstName = useAppSelector((state) => state.settings.profile.fullName.split(" ")[0]);

  return (
    <>
      <PageHeader
        title={`Welcome back${firstName ? `, ${firstName}` : ""}`}
        description="Here is how the business is performing across revenue, customers and orders."
        actions={
          <Button asChild variant="outline">
            <Link href="/analytics">
              Open analytics
              <ArrowRight />
            </Link>
          </Button>
        }
      />

      {error ? (
        <Card>
          <ErrorState message={error.message} onRetry={refetch} />
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          <MetricGrid>
            {isLoading || !data ? (
              Array.from({ length: 4 }, (_, index) => <MetricCardSkeleton key={index} />)
            ) : (
              <>
                <MetricCard
                  label="Total revenue"
                  value={format.currency(data.kpis.totalRevenue)}
                  icon={DollarSign}
                  delta={data.kpis.revenueGrowth}
                  deltaLabel="revenue growth vs prior 12 mo"
                />
                <MetricCard
                  label="Monthly recurring revenue"
                  value={format.currency(data.kpis.mrr)}
                  icon={Repeat}
                  delta={data.kpis.mrrGrowth}
                  deltaLabel="vs last month"
                />
                <MetricCard
                  label="Total customers"
                  value={format.number(data.kpis.totalCustomers)}
                  icon={Users}
                  delta={data.kpis.customerGrowth}
                  deltaLabel="customer growth vs last month"
                />
                <MetricCard
                  label="Total orders"
                  value={format.number(data.kpis.totalOrders)}
                  icon={ShoppingBag}
                  delta={data.kpis.ordersGrowth}
                  deltaLabel="vs prior 12 mo"
                />
              </>
            )}
          </MetricGrid>

          <div className="grid gap-6 xl:grid-cols-3">
            <RevenueOverviewChart
              className="xl:col-span-2"
              monthly={data?.monthly ?? null}
              revenueGrowth={data?.kpis.revenueGrowth ?? null}
            />
            <SalesPerformanceChart monthly={data?.monthly ?? null} />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <RecentTransactions className="xl:col-span-2" />
            <RecentActivity />
          </div>
        </div>
      )}
    </>
  );
}
