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
import { DeltaBadge } from "@/components/shared/delta-badge";
import type { MonthlyMetric } from "@/types";
import { formatCurrency } from "@/utils/format";

interface RevenueOverviewChartProps {
  monthly: MonthlyMetric[] | null;
  revenueGrowth: number | null;
  className?: string;
}

export function RevenueOverviewChart({ monthly, revenueGrowth, className }: RevenueOverviewChartProps) {
  const data = monthly?.slice(-12) ?? [];

  return (
    <ChartCard
      className={className}
      title="Revenue"
      description="Completed revenue and end-of-month MRR, last 12 months"
      action={revenueGrowth === null ? undefined : <DeltaBadge value={revenueGrowth} />}
    >
      {monthly === null ? (
        <ChartSkeleton />
      ) : (
        <div className="h-[280px]" role="img" aria-label="Area chart of monthly revenue and MRR for the last 12 months">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                </linearGradient>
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
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke={CHART_COLORS.primary}
                strokeWidth={2}
                fill="url(#revenueFill)"
                activeDot={{ r: 4 }}
              />
              <Area
                type="monotone"
                dataKey="mrr"
                name="MRR"
                stroke={CHART_COLORS.teal}
                strokeWidth={2}
                strokeDasharray="5 4"
                fill="transparent"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}
