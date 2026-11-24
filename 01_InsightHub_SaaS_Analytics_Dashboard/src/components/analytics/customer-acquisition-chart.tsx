"use client";

import { useMemo } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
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

export function CustomerAcquisitionChart({ monthly, className }: { monthly: MonthlyMetric[] | null; className?: string }) {
  const data = useMemo(
    () =>
      monthly?.map((month) => ({
        label: month.shortLabel,
        newCustomers: month.newCustomers,
        churned: -month.churnedCustomers,
        net: month.newCustomers - month.churnedCustomers,
      })) ?? [],
    [monthly],
  );

  return (
    <ChartCard
      className={className}
      title="Customer acquisition"
      description="New customers vs churned customers, with net growth"
    >
      {monthly === null ? (
        <ChartSkeleton />
      ) : (
        <div className="h-[300px]" role="img" aria-label="Chart of new, churned and net customers per month">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} stackOffset="sign" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
              <XAxis dataKey="label" {...axisProps} minTickGap={8} />
              <YAxis {...axisProps} width={36} allowDecimals={false} />
              <ReferenceLine y={0} stroke={CHART_COLORS.grid} />
              <Tooltip
                cursor={tooltipCursor}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                formatter={(value, name) => [Math.abs(Number(value)).toLocaleString("en-US"), name]}
              />
              <Legend wrapperStyle={legendStyle} iconType="circle" iconSize={8} />
              <Bar dataKey="newCustomers" name="New" stackId="flow" fill={CHART_COLORS.primary} radius={[3, 3, 0, 0]} maxBarSize={26} />
              <Bar dataKey="churned" name="Churned" stackId="flow" fill={CHART_COLORS.pink} radius={[0, 0, 3, 3]} maxBarSize={26} />
              <Line type="monotone" dataKey="net" name="Net growth" stroke={CHART_COLORS.green} strokeWidth={2} dot={{ r: 2.5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}
