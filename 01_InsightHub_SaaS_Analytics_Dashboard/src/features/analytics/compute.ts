import type {
  CountryBreakdownItem,
  Customer,
  MonthlyMetric,
  OverviewKpis,
  PlanBreakdownItem,
  Subscription,
} from "@/types";
import { PLAN_TIERS } from "@/types";
import { monthName } from "@/utils/date";
import { percentChange, roundTo, safeDivide, sum } from "@/utils/math";

/** Customers that were active, trialing or past due at the given instant. */
function customersLiveAt(subscriptions: readonly Subscription[], timestamp: number): number {
  return subscriptions.filter((subscription) => {
    const started = Date.parse(subscription.startedAt);
    const cancelled = subscription.cancelledAt === null ? null : Date.parse(subscription.cancelledAt);
    return started <= timestamp && (cancelled === null || cancelled > timestamp);
  }).length;
}

export function computeOverviewKpis(
  monthly: readonly MonthlyMetric[],
  subscriptions: readonly Subscription[],
): OverviewKpis {
  const last12 = monthly.slice(-12);
  const prior12 = monthly.slice(-24, -12);
  const current = monthly[monthly.length - 1];
  const previous = monthly[monthly.length - 2];
  if (!current || !previous) throw new Error("At least two months of metrics are required");

  const totalRevenue = sum(last12, (month) => month.revenue);
  const totalOrders = sum(last12, (month) => month.orders);
  const currentMonthStart = Date.UTC(current.year, current.monthIndex, 1);
  const totalCustomers = customersLiveAt(subscriptions, Date.UTC(current.year, current.monthIndex + 1, 1) - 1);
  const customersLastMonth = customersLiveAt(subscriptions, currentMonthStart - 1);

  return {
    totalRevenue,
    revenueGrowth: roundTo(percentChange(totalRevenue, sum(prior12, (month) => month.revenue)), 1),
    mrr: current.mrr,
    mrrGrowth: roundTo(percentChange(current.mrr, previous.mrr), 1),
    arr: current.mrr * 12,
    totalCustomers,
    customerGrowth: roundTo(percentChange(totalCustomers, customersLastMonth), 1),
    totalOrders,
    ordersGrowth: roundTo(percentChange(totalOrders, sum(prior12, (month) => month.orders)), 1),
    averageOrderValue: roundTo(safeDivide(totalRevenue, totalOrders), 2),
  };
}

export function computePlanBreakdown(customers: readonly Customer[]): PlanBreakdownItem[] {
  return PLAN_TIERS.map((plan) => {
    const live = customers.filter((customer) => customer.plan === plan && customer.status !== "churned");
    return { plan, customers: live.length, mrr: sum(live, (customer) => customer.mrr) };
  });
}

export function computeCountryBreakdown(customers: readonly Customer[], top = 6): CountryBreakdownItem[] {
  const counts = new Map<string, number>();
  for (const customer of customers) {
    if (customer.status === "churned") continue;
    counts.set(customer.country, (counts.get(customer.country) ?? 0) + 1);
  }
  const sorted = [...counts.entries()]
    .map(([country, count]) => ({ country, customers: count }))
    .sort((a, b) => b.customers - a.customers);
  const head = sorted.slice(0, top);
  const otherCount = sum(sorted.slice(top), (item) => item.customers);
  return otherCount > 0 ? [...head, { country: "Other", customers: otherCount }] : head;
}

/* ---------- Client-side helpers for range-based analytics ---------- */

export interface RangeSummary {
  revenue: number;
  revenueChange: number;
  orders: number;
  ordersChange: number;
  averageOrderValue: number;
  newCustomers: number;
  newCustomersChange: number;
  churnedCustomers: number;
  /** Average monthly churn as % of paying customers. */
  churnRate: number;
  netCustomerGrowth: number;
}

/**
 * Summarise the last `months` months and compare them with the equally long
 * period immediately before. Returns `null` comparisons as 0 when no prior data exists.
 */
export function summarizeRange(monthly: readonly MonthlyMetric[], months: number): RangeSummary {
  const current = monthly.slice(-months);
  const previous = monthly.slice(-months * 2, -months);
  const revenue = sum(current, (month) => month.revenue);
  const orders = sum(current, (month) => month.orders);
  const newCustomers = sum(current, (month) => month.newCustomers);
  const churnedCustomers = sum(current, (month) => month.churnedCustomers);
  const hasPrevious = previous.length === current.length;
  const avgActive = safeDivide(sum(current, (month) => month.activeCustomers), current.length);

  return {
    revenue,
    revenueChange: hasPrevious ? roundTo(percentChange(revenue, sum(previous, (m) => m.revenue)), 1) : 0,
    orders,
    ordersChange: hasPrevious ? roundTo(percentChange(orders, sum(previous, (m) => m.orders)), 1) : 0,
    averageOrderValue: roundTo(safeDivide(revenue, orders), 2),
    newCustomers,
    newCustomersChange: hasPrevious
      ? roundTo(percentChange(newCustomers, sum(previous, (m) => m.newCustomers)), 1)
      : 0,
    churnedCustomers,
    churnRate: roundTo(safeDivide(churnedCustomers / Math.max(current.length, 1), avgActive) * 100, 2),
    netCustomerGrowth: newCustomers - churnedCustomers,
  };
}

export interface YearlyComparisonPoint {
  month: string;
  previousYear: number | null;
  currentYear: number | null;
}

/** Revenue per calendar month for the latest year in the data vs the year before. */
export function buildYearlyComparison(monthly: readonly MonthlyMetric[]): {
  currentYear: number;
  previousYear: number;
  points: YearlyComparisonPoint[];
} {
  const latest = monthly[monthly.length - 1];
  const currentYear = latest ? latest.year : new Date().getUTCFullYear();
  const previousYear = currentYear - 1;
  const lookup = new Map(monthly.map((month) => [month.key, month.revenue]));
  const key = (year: number, index: number) => `${year}-${String(index + 1).padStart(2, "0")}`;

  const points = Array.from({ length: 12 }, (_, index) => ({
    month: monthName(index),
    previousYear: lookup.get(key(previousYear, index)) ?? null,
    currentYear: lookup.get(key(currentYear, index)) ?? null,
  }));

  return { currentYear, previousYear, points };
}

export interface MonthOverMonthPoint {
  label: string;
  revenue: number;
  previousRevenue: number | null;
  change: number | null;
}

export function buildMonthOverMonth(monthly: readonly MonthlyMetric[], months: number): MonthOverMonthPoint[] {
  const startIndex = Math.max(0, monthly.length - months);
  return monthly.slice(startIndex).map((month, offset) => {
    const prior = monthly[startIndex + offset - 1];
    return {
      label: month.shortLabel,
      revenue: month.revenue,
      previousRevenue: prior ? prior.revenue : null,
      change: prior ? roundTo(percentChange(month.revenue, prior.revenue), 1) : null,
    };
  });
}
