"use client";

import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CHART_COLORS,
  axisProps,
  legendStyle,
  tooltipContentStyle,
  tooltipLabelStyle,
} from "@/components/charts/chart-theme";
import { ChartCard, ChartSkeleton } from "@/components/shared/chart-card";
import type { MonthlyMetric } from "@/types";
import { formatCurrency } from "@/utils/format";

const SERIES = [
  { key: "subscriptionRevenue", name: "Subscriptions", color: CHART_COLORS.primary },
  { key: "addonRevenue", name: "Add-ons", color: CHART_COLORS.teal },
  { key: "serviceRevenue", name: "Services", color: CHART_COLORS.amber },
] as const;

export function RevenueBreakdownChart({ monthly }: { monthly: MonthlyMetric[] | null }) {
  return (
    <ChartCard
      title="Revenue analytics"
      description="Completed revenue per month, stacked by product category. Hover for exact values."
    >
      {monthly === null ? (
        <ChartSkeleton height={320} />
      ) : (
        <div className="h-[320px]" role="img" aria-label="Stacked area chart of monthly revenue by category">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                {SERIES.map((series) => (
                  <linearGradient key={series.key} id={`fill-${series.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={series.color} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={series.color} stopOpacity={0.04} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
              <XAxis dataKey="shortLabel" {...axisProps} minTickGap={16} />
              <YAxis {...axisProps} width={56} tickFormatter={(value: number) => formatCurrency(value, { compact: true })} />
              <Tooltip
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                formatter={(value, name) => [formatCurrency(Number(value)), name]}
              />
              <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
              {SERIES.map((series) => (
                <Area
                  key={series.key}
                  type="monotone"
                  dataKey={series.key}
                  name={series.name}
                  stackId="revenue"
                  stroke={series.color}
                  strokeWidth={1.75}
                  fill={`url(#fill-${series.key})`}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}
