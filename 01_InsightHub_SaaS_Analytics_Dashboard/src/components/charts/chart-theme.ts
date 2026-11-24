import type { CSSProperties } from "react";

/** Series colours come from CSS variables so charts follow the light/dark theme automatically. */
export const CHART_COLORS = {
  primary: "var(--chart-1)",
  teal: "var(--chart-2)",
  amber: "var(--chart-3)",
  pink: "var(--chart-4)",
  green: "var(--chart-5)",
  grid: "var(--chart-grid)",
  muted: "var(--muted-foreground)",
} as const;

export const SERIES_PALETTE = [
  CHART_COLORS.primary,
  CHART_COLORS.teal,
  CHART_COLORS.amber,
  CHART_COLORS.pink,
  CHART_COLORS.green,
  CHART_COLORS.muted,
  "var(--chart-grid)",
] as const;

export const axisProps = {
  stroke: "var(--muted-foreground)",
  fontSize: 12,
  tickLine: false,
  axisLine: false,
} as const;

export const tooltipContentStyle: CSSProperties = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  boxShadow: "0 8px 24px -12px rgb(0 0 0 / 0.25)",
  color: "var(--popover-foreground)",
  fontSize: 12,
  padding: "8px 12px",
};

export const tooltipLabelStyle: CSSProperties = {
  color: "var(--foreground)",
  fontWeight: 600,
  marginBottom: 4,
};

export const tooltipCursor = { fill: "var(--muted)", opacity: 0.6 } as const;

export const legendStyle: CSSProperties = { fontSize: 12, paddingTop: 8 };
