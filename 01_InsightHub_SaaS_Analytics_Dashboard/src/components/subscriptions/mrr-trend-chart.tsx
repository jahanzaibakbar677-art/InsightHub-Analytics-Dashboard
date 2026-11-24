"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  CHART_COLORS,
  axisProps,
  tooltipContentStyle,
  tooltipLabelStyle,
} from "@/components/charts/chart-theme";
import { ChartCard, ChartSkeleton } from "@/components/shared/chart-card";
import { ErrorState } from "@/components/shared/state-views";
import type { MonthlyMetric } from "@/types";
import { formatCurrency } from "@/utils/format";

interface MrrTrendChartProps {
  monthly: MonthlyMetric[] | null;
  error: string | null;
  onRetry: () => void;
}

export function MrrTrendChart({ monthly, error, onRetry }: MrrTrendChartProps) {
  return (
    <ChartCard title="MRR trend" description="End-of-month recurring revenue, last 24 months">
      {error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : monthly === null ? (
        <ChartSkeleton height={260} />
      ) : (
        <div className="h-[260px]" role="img" aria-label="Area chart of monthly recurring revenue">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="mrrFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.teal} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={CHART_COLORS.teal} stopOpacity={0} />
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
              <Area type="monotone" dataKey="mrr" name="MRR" stroke={CHART_COLORS.teal} strokeWidth={2} fill="url(#mrrFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}
