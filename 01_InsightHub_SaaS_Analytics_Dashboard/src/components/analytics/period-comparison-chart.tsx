"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CHART_COLORS,
  axisProps,
  legendStyle,
  tooltipContentStyle,
  tooltipCursor,
  tooltipLabelStyle,
} from "@/components/charts/chart-theme";
import { ChartCard, ChartSkeleton } from "@/components/shared/chart-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { comparisonModeChanged, type ComparisonMode } from "@/features/analytics/analytics-slice";
import { buildMonthOverMonth, buildYearlyComparison } from "@/features/analytics/compute";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { MonthlyMetric } from "@/types";
import { formatCurrency, formatSignedPercent } from "@/utils/format";

interface PeriodComparisonChartProps {
  /** Full history (comparisons need data outside the selected range). */
  monthly: MonthlyMetric[] | null;
  range: number;
}

export function PeriodComparisonChart({ monthly, range }: PeriodComparisonChartProps) {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.analytics.comparison);

  const monthOverMonth = useMemo(() => (monthly ? buildMonthOverMonth(monthly, range) : []), [monthly, range]);
  const yearly = useMemo(() => (monthly ? buildYearlyComparison(monthly) : null), [monthly]);

  return (
    <ChartCard
      title={mode === "monthly" ? "Monthly comparison" : "Yearly comparison"}
      description={
        mode === "monthly"
          ? "Each month's revenue next to the month before it"
          : yearly
            ? `Revenue by calendar month, ${yearly.currentYear} vs ${yearly.previousYear}`
            : "Revenue by calendar month, this year vs last year"
      }
      action={
        <Tabs value={mode} onValueChange={(value) => dispatch(comparisonModeChanged(value as ComparisonMode))}>
          <TabsList aria-label="Comparison period" className="h-8">
            <TabsTrigger value="monthly" className="px-2.5 text-xs">
              Monthly
            </TabsTrigger>
            <TabsTrigger value="yearly" className="px-2.5 text-xs">
              Yearly
            </TabsTrigger>
          </TabsList>
        </Tabs>
      }
    >
      {monthly === null || yearly === null ? (
        <ChartSkeleton />
      ) : (
        <div className="h-[280px]" role="img" aria-label={`${mode === "monthly" ? "Month over month" : "Year over year"} revenue comparison chart`}>
          <ResponsiveContainer width="100%" height="100%">
            {mode === "monthly" ? (
              <BarChart data={monthOverMonth} margin={{ top: 8, right: 0, left: 0, bottom: 0 }} barGap={2}>
                <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
                <XAxis dataKey="label" {...axisProps} minTickGap={8} />
                <YAxis {...axisProps} width={52} tickFormatter={(value: number) => formatCurrency(value, { compact: true })} />
                <Tooltip
                  cursor={tooltipCursor}
                  contentStyle={tooltipContentStyle}
                  labelStyle={tooltipLabelStyle}
                  formatter={(value, name, item) => {
                    const change = (item.payload as { change: number | null } | undefined)?.change;
                    const suffix = name === "This month" && change !== null && change !== undefined ? ` (${formatSignedPercent(change)})` : "";
                    return [`${formatCurrency(Number(value))}${suffix}`, name];
                  }}
                />
                <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
                <Bar dataKey="previousRevenue" name="Previous month" fill={CHART_COLORS.muted} fillOpacity={0.3} radius={[3, 3, 0, 0]} />
                <Bar dataKey="revenue" name="This month" fill={CHART_COLORS.primary} radius={[3, 3, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={yearly.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
                <XAxis dataKey="month" {...axisProps} />
                <YAxis {...axisProps} width={52} tickFormatter={(value: number) => formatCurrency(value, { compact: true })} />
                <Tooltip
                  contentStyle={tooltipContentStyle}
                  labelStyle={tooltipLabelStyle}
                  formatter={(value, name) => [formatCurrency(Number(value)), name]}
                />
                <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
                <Line
                  type="monotone"
                  dataKey="previousYear"
                  name={String(yearly.previousYear)}
                  stroke={CHART_COLORS.muted}
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="currentYear"
                  name={String(yearly.currentYear)}
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  connectNulls={false}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}
