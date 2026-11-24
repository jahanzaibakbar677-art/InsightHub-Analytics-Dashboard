import type { Plan, PlanSummary, Subscription, SubscriptionListResponse, SubscriptionStats } from "@/types";
import { matchesSearch, paginate, sortBy } from "@/utils/collection";
import { DAY_MS } from "@/utils/date";
import { roundTo, safeDivide } from "@/utils/math";
import type { SubscriptionListParams } from "./schema";

const isPaying = (subscription: Subscription) =>
  subscription.status === "active" || subscription.status === "past_due";

export function computeSubscriptionStats(
  subscriptions: readonly Subscription[],
  snapshotIso: string,
): SubscriptionStats {
  const snapshotTs = Date.parse(snapshotIso);
  const windowStart = snapshotTs - 30 * DAY_MS;
  const paying = subscriptions.filter(isPaying);
  const mrr = paying.reduce((total, subscription) => total + subscription.mrr, 0);

  const cancelledLast30Days = subscriptions.filter(
    (subscription) => subscription.cancelledAt !== null && Date.parse(subscription.cancelledAt) >= windowStart,
  ).length;

  // Subscribers that were live at the start of the 30-day window.
  const liveAtWindowStart = subscriptions.filter((subscription) => {
    const started = Date.parse(subscription.startedAt);
    const cancelled = subscription.cancelledAt === null ? null : Date.parse(subscription.cancelledAt);
    return started <= windowStart && (cancelled === null || cancelled > windowStart);
  }).length;

  return {
    mrr,
    arr: mrr * 12,
    active: subscriptions.filter((subscription) => subscription.status === "active").length,
    trialing: subscriptions.filter((subscription) => subscription.status === "trialing").length,
    pastDue: subscriptions.filter((subscription) => subscription.status === "past_due").length,
    cancelled: subscriptions.filter((subscription) => subscription.status === "cancelled").length,
    cancelledLast30Days,
    churnRate: roundTo(safeDivide(cancelledLast30Days, liveAtWindowStart) * 100, 2),
    arpu: roundTo(safeDivide(mrr, paying.length), 2),
  };
}

export function summarizePlans(plans: readonly Plan[], subscriptions: readonly Subscription[]): PlanSummary[] {
  return plans.map((plan) => {
    const paying = subscriptions.filter((subscription) => subscription.plan === plan.tier && isPaying(subscription));
    return {
      ...plan,
      subscribers: paying.length,
      mrr: paying.reduce((total, subscription) => total + subscription.mrr, 0),
    };
  });
}

export function querySubscriptions(
  subscriptions: readonly Subscription[],
  plans: readonly Plan[],
  snapshotIso: string,
  params: SubscriptionListParams,
): SubscriptionListResponse {
  const filtered = subscriptions.filter(
    (subscription) =>
      (params.status === "all" || subscription.status === params.status) &&
      (params.plan === "all" || subscription.plan === params.plan) &&
      matchesSearch(params.search, subscription.customerName, subscription.customerEmail, subscription.id),
  );

  // Cancelled subscriptions are most useful newest-cancellation first; others by start date.
  const sorted = sortBy(
    filtered,
    (subscription) => Date.parse(subscription.cancelledAt ?? subscription.startedAt),
    "desc",
  );

  return {
    ...paginate(sorted, params.page, params.pageSize),
    stats: computeSubscriptionStats(subscriptions, snapshotIso),
    plans: summarizePlans(plans, subscriptions),
  };
}
