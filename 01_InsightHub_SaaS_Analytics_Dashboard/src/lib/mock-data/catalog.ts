import type { BillingType, Plan, PlanTier, ProductCategory, ProductStatus } from "@/types";

export const PLANS: readonly Plan[] = [
  {
    tier: "Starter",
    monthlyPrice: 29,
    description: "For founders validating a new product.",
    features: ["3 dashboards", "1 team seat", "30-day data history", "Email support"],
  },
  {
    tier: "Growth",
    monthlyPrice: 79,
    description: "For small teams tracking growth weekly.",
    features: ["15 dashboards", "5 team seats", "12-month data history", "Scheduled reports"],
  },
  {
    tier: "Business",
    monthlyPrice: 199,
    description: "For scaling companies that live in their data.",
    features: ["Unlimited dashboards", "20 team seats", "Unlimited history", "API access"],
  },
  {
    tier: "Enterprise",
    monthlyPrice: 599,
    description: "For organisations with security and compliance needs.",
    features: ["Unlimited seats", "SSO & audit logs", "Dedicated success manager", "Custom SLAs"],
  },
];

/** Annual plans are billed at 10× the monthly price (two months free). */
export const ANNUAL_PRICE_MULTIPLIER = 10;

export interface CatalogProduct {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  billing: BillingType;
  status: ProductStatus;
  planTier: PlanTier | null;
}

export const PRODUCT_CATALOG: readonly CatalogProduct[] = [
  { id: "prd_starter", name: "Starter Plan", description: "Entry subscription tier.", category: "Subscription", price: 29, billing: "recurring", status: "active", planTier: "Starter" },
  { id: "prd_growth", name: "Growth Plan", description: "Most popular subscription tier.", category: "Subscription", price: 79, billing: "recurring", status: "active", planTier: "Growth" },
  { id: "prd_business", name: "Business Plan", description: "Subscription tier for scaling teams.", category: "Subscription", price: 199, billing: "recurring", status: "active", planTier: "Business" },
  { id: "prd_enterprise", name: "Enterprise Plan", description: "Subscription tier with SSO and SLAs.", category: "Subscription", price: 599, billing: "recurring", status: "active", planTier: "Enterprise" },
  { id: "prd_seats", name: "Extra Seats (5-pack)", description: "Five additional team seats.", category: "Add-on", price: 45, billing: "one_time", status: "active", planTier: null },
  { id: "prd_reporting", name: "Advanced Reporting", description: "Cohort, funnel and retention reports.", category: "Add-on", price: 39, billing: "one_time", status: "active", planTier: null },
  { id: "prd_api", name: "API Usage Boost", description: "10× higher API rate limits.", category: "Add-on", price: 59, billing: "one_time", status: "active", planTier: null },
  { id: "prd_export", name: "Data Export Pro", description: "Scheduled exports to cloud storage.", category: "Add-on", price: 25, billing: "one_time", status: "active", planTier: null },
  { id: "prd_onboarding", name: "Onboarding Workshop", description: "Two-session guided setup.", category: "Service", price: 499, billing: "one_time", status: "active", planTier: null },
  { id: "prd_integration", name: "Custom Integration", description: "Bespoke data-source connector.", category: "Service", price: 1499, billing: "one_time", status: "active", planTier: null },
  { id: "prd_ai_insights", name: "AI Insights Add-on", description: "Automated anomaly explanations (not yet launched).", category: "Add-on", price: 69, billing: "one_time", status: "draft", planTier: null },
];

export const PLAN_PRODUCT_IDS: Record<PlanTier, string> = {
  Starter: "prd_starter",
  Growth: "prd_growth",
  Business: "prd_business",
  Enterprise: "prd_enterprise",
};

/** Relative purchase likelihood for one-off products. */
export const EXTRA_PRODUCT_WEIGHTS: ReadonlyArray<readonly [string, number]> = [
  ["prd_seats", 30],
  ["prd_reporting", 25],
  ["prd_api", 18],
  ["prd_export", 17],
  ["prd_onboarding", 7],
  ["prd_integration", 3],
];
