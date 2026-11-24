export const APP_NAME = "InsightHub";
export const APP_DESCRIPTION =
  "Monitor revenue, sales, customers and subscriptions from one analytics workspace.";

/**
 * All mock data is generated relative to this fixed snapshot so the demo is
 * deterministic: every visitor sees the same numbers on every run.
 */
export const DATA_SNAPSHOT_DATE = "2026-10-31T23:59:59.000Z";

export const ANALYTICS_RANGES = [3, 6, 12, 24] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export const STORAGE_KEY = "insighthub:preferences:v1";
