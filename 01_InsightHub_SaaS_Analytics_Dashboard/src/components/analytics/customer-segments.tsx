"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SERIES_PALETTE, tooltipContentStyle } from "@/components/charts/chart-theme";
import { ChartCard, ChartSkeleton } from "@/components/shared/chart-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CountryBreakdownItem, PlanBreakdownItem } from "@/types";
import { formatCurrency, formatPercent } from "@/utils/format";
import { safeDivide } from "@/utils/math";

interface CustomerSegmentsProps {
  planBreakdown: PlanBreakdownItem[] | null;
  countryBreakdown: CountryBreakdownItem[] | null;
  className?: string;
}

export function CustomerSegments({ planBreakdown, countryBreakdown, className }: CustomerSegmentsProps) {
  const totalCustomers = planBreakdown?.reduce((total, item) => total + item.customers, 0) ?? 0;
  const maxCountry = countryBreakdown?.reduce((max, item) => Math.max(max, item.customers), 0) ?? 0;

  return (
    <ChartCard className={className} title="Customer segments" description="Live customers by plan and country">
      {planBreakdown === null || countryBreakdown === null ? (
        <ChartSkeleton height={300} />
      ) : (
        <Tabs defaultValue="plan" className="gap-3">
          <TabsList aria-label="Segment by">
            <TabsTrigger value="plan">By plan</TabsTrigger>
            <TabsTrigger value="country">By country</TabsTrigger>
          </TabsList>

          <TabsContent value="plan" className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative mx-auto h-[180px] w-[180px] shrink-0" role="img" aria-label="Donut chart of customers per plan">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={tooltipContentStyle}
                    formatter={(value, name) => [`${Number(value)} customers`, name]}
                  />
                  <Pie
                    data={planBreakdown}
                    dataKey="customers"
                    nameKey="plan"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={2}
                    stroke="var(--card)"
                    strokeWidth={2}
                  >
                    {planBreakdown.map((item, index) => (
                      <Cell key={item.plan} fill={SERIES_PALETTE[index % SERIES_PALETTE.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-semibold tabular-nums">{totalCustomers}</span>
                <span className="text-xs text-muted-foreground">customers</span>
              </div>
            </div>
            <ul className="flex flex-1 flex-col gap-2.5 text-sm">
              {planBreakdown.map((item, index) => (
                <li key={item.plan} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ background: SERIES_PALETTE[index % SERIES_PALETTE.length] }}
                  />
                  <span className="flex-1">{item.plan}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {formatPercent(safeDivide(item.customers, totalCustomers) * 100, 0)}
                  </span>
                  <span className="w-16 text-right font-medium tabular-nums">{formatCurrency(item.mrr, { compact: true })}</span>
                </li>
              ))}
              <li className="text-xs text-muted-foreground">Right column: MRR per plan</li>
            </ul>
          </TabsContent>

          <TabsContent value="country">
            <ul className="flex flex-col gap-3 text-sm" aria-label="Customers by country">
              {countryBreakdown.map((item) => (
                <li key={item.country} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span>{item.country}</span>
                    <span className="font-medium tabular-nums">{item.customers}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${safeDivide(item.customers, maxCountry) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </TabsContent>
        </Tabs>
      )}
    </ChartCard>
  );
}
