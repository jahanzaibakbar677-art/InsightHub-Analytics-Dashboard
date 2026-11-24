"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CHART_COLORS,
  axisProps,
  legendStyle,
  tooltipContentStyle,
  tooltipCursor,
  tooltipLabelStyle,
} from "@/components/charts/chart-theme";
import { ChartCard, ChartSkeleton } from "@/components/shared/chart-card";
import type { MonthlyMetric } from "@/types";
import { formatCurrency } from "@/utils/format";

/** Revenue split by product category for the last six months. */
export function SalesPerformanceChart({ monthly, className }: { monthly: MonthlyMetric[] | null; className?: string }) {
  const data = monthly?.slice(-6) ?? [];

  return (
    <ChartCard className={className} title="Sales performance" description="Revenue by category, last 6 months">
      {monthly === null ? (
        <ChartSkeleton />
      ) : (
        <div className="h-[280px]" role="img" aria-label="Stacked bar chart of revenue by product category">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
              <XAxis dataKey="shortLabel" {...axisProps} />
              <YAxis {...axisProps} width={52} tickFormatter={(value: number) => formatCurrency(value, { compact: true })} />
              <Tooltip
                cursor={tooltipCursor}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                formatter={(value, name) => [formatCurrency(Number(value)), name]}
              />
              <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
              <Bar dataKey="subscriptionRevenue" name="Subscriptions" stackId="revenue" fill={CHART_COLORS.primary} />
              <Bar dataKey="addonRevenue" name="Add-ons" stackId="revenue" fill={CHART_COLORS.teal} />
              <Bar dataKey="serviceRevenue" name="Services" stackId="revenue" fill={CHART_COLORS.amber} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}
