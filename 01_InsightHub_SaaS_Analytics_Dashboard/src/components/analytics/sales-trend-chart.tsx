"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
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
import type { MonthlyMetric } from "@/types";
import { formatCurrency, formatNumber } from "@/utils/format";

/** Orders (bars, left axis) with average order value (line, right axis). */
export function SalesTrendChart({ monthly }: { monthly: MonthlyMetric[] | null }) {
  return (
    <ChartCard title="Sales performance" description="Monthly orders and average order value">
      {monthly === null ? (
        <ChartSkeleton />
      ) : (
        <div className="h-[280px]" role="img" aria-label="Combined chart of monthly orders and average order value">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={monthly} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
              <XAxis dataKey="shortLabel" {...axisProps} minTickGap={8} />
              <YAxis yAxisId="orders" {...axisProps} width={40} />
              <YAxis
                yAxisId="aov"
                orientation="right"
                {...axisProps}
                width={52}
                tickFormatter={(value: number) => formatCurrency(value)}
              />
              <Tooltip
                cursor={tooltipCursor}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                formatter={(value, name) => [
                  name === "Avg. order value" ? formatCurrency(Number(value), { cents: true }) : formatNumber(Number(value)),
                  name,
                ]}
              />
              <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
              <Bar yAxisId="orders" dataKey="orders" name="Orders" fill={CHART_COLORS.teal} radius={[3, 3, 0, 0]} maxBarSize={28} />
              <Line
                yAxisId="aov"
                type="monotone"
                dataKey="averageOrderValue"
                name="Avg. order value"
                stroke={CHART_COLORS.pink}
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}
