import { DATA_SNAPSHOT_DATE } from "@/lib/constants";
import type {
  Activity,
  BillingInterval,
  Customer,
  CustomerStatus,
  MonthlyMetric,
  PaymentMethod,
  PlanTier,
  Product,
  Subscription,
  SubscriptionStatus,
  Transaction,
  TransactionStatus,
} from "@/types";
import {
  DAY_MS,
  addMonthsUtc,
  endOfMonthUtc,
  formatMonthLabel,
  formatShortMonthLabel,
  monthKey,
} from "@/utils/date";
import { formatCurrency } from "@/utils/format";
import { roundTo, safeDivide } from "@/utils/math";
import {
  ANNUAL_PRICE_MULTIPLIER,
  EXTRA_PRODUCT_WEIGHTS,
  PLANS,
  PLAN_PRODUCT_IDS,
  PRODUCT_CATALOG,
  type CatalogProduct,
} from "./catalog";
import { createRng, type Rng } from "./random";
import { COMPANY_PREFIXES, COMPANY_SUFFIXES, COUNTRIES, FIRST_NAMES, LAST_NAMES } from "./seed-values";

export interface MockDatabase {
  snapshotDate: string;
  customers: Customer[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  products: Product[];
  monthly: MonthlyMetric[];
  activities: Activity[];
}

const CUSTOMER_COUNT = 420;
const MONTHS_OF_HISTORY = 24;
const TRIAL_DAYS = 14;
const SNAPSHOT_TS = Date.parse(DATA_SNAPSHOT_DATE);
/** First day of the reporting window (24 full months ending on the snapshot). */
const WINDOW_START_TS = Date.UTC(2024, 10, 1);
/** Customers who signed up before the window still generate charges inside it. */
const LEGACY_START_TS = Date.UTC(2023, 0, 1);

interface CustomerDraft {
  id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  plan: PlanTier;
  interval: BillingInterval;
  paymentMethod: PaymentMethod;
  joinedTs: number;
  cancelledTs: number | null;
  isTrialing: boolean;
  isPastDue: boolean;
  mrr: number;
}

interface TransactionDraft {
  customer: CustomerDraft;
  product: CatalogProduct;
  productName: string;
  quantity: number;
  unitPrice: number;
  status: TransactionStatus;
  timestamp: number;
}

const productById = new Map(PRODUCT_CATALOG.map((product) => [product.id, product]));

function getProduct(id: string): CatalogProduct {
  const product = productById.get(id);
  if (!product) throw new Error(`Unknown product: ${id}`);
  return product;
}

function getPlanPrice(tier: PlanTier): number {
  const plan = PLANS.find((candidate) => candidate.tier === tier);
  if (!plan) throw new Error(`Unknown plan: ${tier}`);
  return plan.monthlyPrice;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

/** Snap a timestamp to a business-hours time on day ≤ 28 so month arithmetic is safe. */
function normaliseTimestamp(rng: Rng, timestamp: number): number {
  const date = new Date(timestamp);
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    Math.min(date.getUTCDate(), 28),
    rng.int(7, 20),
    rng.int(0, 59),
  );
}

function createCustomerDrafts(rng: Rng): CustomerDraft[] {
  const drafts: CustomerDraft[] = [];

  for (let index = 0; index < CUSTOMER_COUNT; index += 1) {
    const firstName = rng.pick(FIRST_NAMES);
    const lastName = rng.pick(LAST_NAMES);
    const company = `${rng.pick(COMPANY_PREFIXES)} ${rng.pick(COMPANY_SUFFIXES)}`;
    const plan = rng.weighted<PlanTier>([
      ["Starter", 40],
      ["Growth", 32],
      ["Business", 20],
      ["Enterprise", 8],
    ]);
    const interval: BillingInterval = rng.chance(plan === "Enterprise" ? 0.45 : 0.2) ? "yearly" : "monthly";
    const paymentMethod = rng.weighted<PaymentMethod>(
      plan === "Enterprise"
        ? [["bank_transfer", 60], ["card", 35], ["paypal", 5]]
        : [["card", 72], ["bank_transfer", 14], ["paypal", 14]],
    );

    // ~30% of the base pre-dates the reporting window; new sign-ups accelerate over time.
    const rawJoined = rng.chance(0.3)
      ? rng.between(LEGACY_START_TS, WINDOW_START_TS - DAY_MS)
      : WINDOW_START_TS + Math.pow(rng.next(), 0.8) * (SNAPSHOT_TS - WINDOW_START_TS);
    const joinedTs = Math.min(normaliseTimestamp(rng, rawJoined), SNAPSHOT_TS - DAY_MS);

    const isTrialing = SNAPSHOT_TS - joinedTs < TRIAL_DAYS * DAY_MS;

    let cancelledTs: number | null = null;
    if (!isTrialing && rng.chance(0.2)) {
      const earliest = Math.max(joinedTs + 45 * DAY_MS, WINDOW_START_TS);
      const latest = SNAPSHOT_TS - 2 * DAY_MS;
      if (earliest < latest) cancelledTs = normaliseTimestamp(rng, rng.between(earliest, latest));
    }

    const isPastDue = !isTrialing && cancelledTs === null && rng.chance(0.05);
    const price = getPlanPrice(plan);
    const mrr = interval === "monthly" ? price : Math.round((price * ANNUAL_PRICE_MULTIPLIER) / 12);
    const domain = `${slugify(company)}.com`;

    drafts.push({
      id: `cus_${String(index + 1).padStart(4, "0")}`,
      name: `${firstName} ${lastName}`,
      email: `${slugify(firstName)}.${slugify(lastName)}@${domain}`,
      company,
      country: rng.weighted(COUNTRIES),
      plan,
      interval,
      paymentMethod,
      joinedTs,
      cancelledTs,
      isTrialing,
      isPastDue,
      mrr,
    });
  }

  return drafts;
}

function createTransactionDrafts(rng: Rng, customers: readonly CustomerDraft[]): TransactionDraft[] {
  const drafts: TransactionDraft[] = [];

  for (const customer of customers) {
    if (customer.isTrialing) continue;

    const planProduct = getProduct(PLAN_PRODUCT_IDS[customer.plan]);
    const step = customer.interval === "monthly" ? 1 : 12;
    const unitPrice =
      customer.interval === "monthly" ? planProduct.price : planProduct.price * ANNUAL_PRICE_MULTIPLIER;
    const productName = customer.interval === "monthly" ? planProduct.name : `${planProduct.name} (annual)`;
    const endTs = customer.cancelledTs ?? SNAPSHOT_TS;

    const charges: number[] = [];
    for (let cycle = 0; ; cycle += 1) {
      const chargeTs = addMonthsUtc(customer.joinedTs, cycle * step);
      if (chargeTs > endTs) break;
      if (chargeTs >= WINDOW_START_TS) charges.push(chargeTs);
    }

    charges.forEach((timestamp, index) => {
      const isLatest = index === charges.length - 1;
      let status: TransactionStatus = "completed";
      if (customer.isPastDue && isLatest) status = "failed";
      else if (SNAPSHOT_TS - timestamp < 3 * DAY_MS && rng.chance(0.35)) status = "pending";
      else if (rng.chance(0.02)) status = "failed";
      else if (rng.chance(0.012)) status = "refunded";

      drafts.push({ customer, product: planProduct, productName, quantity: 1, unitPrice, status, timestamp });
    });

    // One-off add-ons and services.
    const extraOrders = rng.weighted<number>([[0, 35], [1, 30], [2, 20], [3, 10], [4, 5]]);
    const windowFrom = Math.max(customer.joinedTs, WINDOW_START_TS);
    for (let order = 0; order < extraOrders; order += 1) {
      if (windowFrom >= endTs) break;
      const product = getProduct(rng.weighted(EXTRA_PRODUCT_WEIGHTS));
      const timestamp = normaliseTimestamp(rng, rng.between(windowFrom, endTs));
      const quantity = product.id === "prd_seats" ? rng.int(1, 3) : 1;
      let status: TransactionStatus = "completed";
      if (SNAPSHOT_TS - timestamp < 3 * DAY_MS && rng.chance(0.4)) status = "pending";
      else if (rng.chance(0.03)) status = "failed";
      else if (rng.chance(0.03)) status = "refunded";

      drafts.push({ customer, product, productName: product.name, quantity, unitPrice: product.price, status, timestamp });
    }
  }

  return drafts.sort((a, b) => a.timestamp - b.timestamp);
}

function toTransactions(drafts: readonly TransactionDraft[]): Transaction[] {
  return drafts.map((draft, index) => ({
    id: `txn_${String(index + 1).padStart(5, "0")}`,
    orderNumber: `INV-${100001 + index}`,
    customerId: draft.customer.id,
    customerName: draft.customer.name,
    customerEmail: draft.customer.email,
    productId: draft.product.id,
    productName: draft.productName,
    category: draft.product.category,
    quantity: draft.quantity,
    unitPrice: draft.unitPrice,
    amount: draft.unitPrice * draft.quantity,
    status: draft.status,
    paymentMethod: draft.customer.paymentMethod,
    createdAt: new Date(draft.timestamp).toISOString(),
  }));
}

function customerStatus(draft: CustomerDraft): CustomerStatus {
  if (draft.isTrialing) return "trialing";
  if (draft.cancelledTs !== null) return "churned";
  if (draft.isPastDue) return "past_due";
  return "active";
}

function subscriptionStatus(status: CustomerStatus): SubscriptionStatus {
  return status === "churned" ? "cancelled" : status;
}

function nextRenewal(draft: CustomerDraft): number | null {
  if (draft.cancelledTs !== null) return null;
  if (draft.isTrialing) return draft.joinedTs + TRIAL_DAYS * DAY_MS;
  const step = draft.interval === "monthly" ? 1 : 12;
  for (let cycle = 1; ; cycle += 1) {
    const candidate = addMonthsUtc(draft.joinedTs, cycle * step);
    if (candidate > SNAPSHOT_TS) return candidate;
  }
}

function buildCustomers(rng: Rng, drafts: readonly CustomerDraft[], transactions: readonly Transaction[]): Customer[] {
  const stats = new Map<string, { lifetimeValue: number; orders: number }>();
  for (const transaction of transactions) {
    const entry = stats.get(transaction.customerId) ?? { lifetimeValue: 0, orders: 0 };
    if (transaction.status === "completed") entry.lifetimeValue += transaction.amount;
    if (transaction.status !== "failed") entry.orders += 1;
    stats.set(transaction.customerId, entry);
  }

  return drafts.map((draft) => {
    const status = customerStatus(draft);
    const entry = stats.get(draft.id) ?? { lifetimeValue: 0, orders: 0 };
    const lastActiveTs =
      draft.cancelledTs ?? rng.between(Math.max(draft.joinedTs, SNAPSHOT_TS - 21 * DAY_MS), SNAPSHOT_TS);
    return {
      id: draft.id,
      name: draft.name,
      email: draft.email,
      company: draft.company,
      country: draft.country,
      plan: draft.plan,
      billingInterval: draft.interval,
      status,
      mrr: status === "active" || status === "past_due" ? draft.mrr : 0,
      lifetimeValue: entry.lifetimeValue,
      orders: entry.orders,
      paymentMethod: draft.paymentMethod,
      joinedAt: new Date(draft.joinedTs).toISOString(),
      lastActiveAt: new Date(Math.floor(lastActiveTs)).toISOString(),
    };
  });
}

function buildSubscriptions(drafts: readonly CustomerDraft[]): Subscription[] {
  return drafts.map((draft, index) => {
    const renewal = nextRenewal(draft);
    return {
      id: `sub_${String(index + 1).padStart(4, "0")}`,
      customerId: draft.id,
      customerName: draft.name,
      customerEmail: draft.email,
      plan: draft.plan,
      billingInterval: draft.interval,
      status: subscriptionStatus(customerStatus(draft)),
      mrr: draft.mrr,
      startedAt: new Date(draft.joinedTs).toISOString(),
      cancelledAt: draft.cancelledTs === null ? null : new Date(draft.cancelledTs).toISOString(),
      renewsAt: renewal === null ? null : new Date(renewal).toISOString(),
    };
  });
}

/** Whether a subscription was paying at the given instant (trials are excluded). */
export function isPayingAt(subscription: Subscription, timestamp: number): boolean {
  const started = Date.parse(subscription.startedAt);
  const cancelled = subscription.cancelledAt === null ? null : Date.parse(subscription.cancelledAt);
  if (started > timestamp) return false;
  if (cancelled !== null && cancelled <= timestamp) return false;
  return timestamp - started >= TRIAL_DAYS * DAY_MS || subscription.status !== "trialing";
}

function buildMonthlyMetrics(transactions: readonly Transaction[], subscriptions: readonly Subscription[]): MonthlyMetric[] {
  const metrics: MonthlyMetric[] = [];

  for (let offset = 0; offset < MONTHS_OF_HISTORY; offset += 1) {
    const start = Date.UTC(2024, 10 + offset, 1);
    const end = endOfMonthUtc(start);
    const date = new Date(start);

    let subscriptionRevenue = 0;
    let addonRevenue = 0;
    let serviceRevenue = 0;
    let orders = 0;

    for (const transaction of transactions) {
      const ts = Date.parse(transaction.createdAt);
      if (ts < start || ts > end) continue;
      if (transaction.status !== "failed") orders += 1;
      if (transaction.status !== "completed") continue;
      if (transaction.category === "Subscription") subscriptionRevenue += transaction.amount;
      else if (transaction.category === "Add-on") addonRevenue += transaction.amount;
      else serviceRevenue += transaction.amount;
    }

    let newCustomers = 0;
    let churnedCustomers = 0;
    let activeCustomers = 0;
    let mrr = 0;
    for (const subscription of subscriptions) {
      const started = Date.parse(subscription.startedAt);
      if (started >= start && started <= end) newCustomers += 1;
      if (subscription.cancelledAt) {
        const cancelled = Date.parse(subscription.cancelledAt);
        if (cancelled >= start && cancelled <= end) churnedCustomers += 1;
      }
      if (isPayingAt(subscription, end)) {
        activeCustomers += 1;
        mrr += subscription.mrr;
      }
    }

    const revenue = subscriptionRevenue + addonRevenue + serviceRevenue;
    metrics.push({
      key: monthKey(start),
      label: formatMonthLabel(start),
      shortLabel: formatShortMonthLabel(start),
      year: date.getUTCFullYear(),
      monthIndex: date.getUTCMonth(),
      revenue,
      subscriptionRevenue,
      addonRevenue,
      serviceRevenue,
      orders,
      averageOrderValue: roundTo(safeDivide(revenue, orders), 2),
      newCustomers,
      churnedCustomers,
      activeCustomers,
      mrr,
    });
  }

  return metrics;
}

function buildProducts(transactions: readonly Transaction[], subscriptions: readonly Subscription[]): Product[] {
  const totals = new Map<string, { units: number; revenue: number }>();
  let grandTotal = 0;
  for (const transaction of transactions) {
    if (transaction.status !== "completed") continue;
    const entry = totals.get(transaction.productId) ?? { units: 0, revenue: 0 };
    entry.units += transaction.quantity;
    entry.revenue += transaction.amount;
    totals.set(transaction.productId, entry);
    grandTotal += transaction.amount;
  }

  return PRODUCT_CATALOG.map((product) => {
    const entry = totals.get(product.id) ?? { units: 0, revenue: 0 };
    const activeSubscribers =
      product.planTier === null
        ? null
        : subscriptions.filter(
            (subscription) =>
              subscription.plan === product.planTier &&
              (subscription.status === "active" || subscription.status === "past_due"),
          ).length;
    return {
      ...product,
      unitsSold: entry.units,
      revenue: entry.revenue,
      revenueShare: roundTo(safeDivide(entry.revenue, grandTotal) * 100, 1),
      activeSubscribers,
    };
  });
}

function buildActivities(customers: readonly Customer[], subscriptions: readonly Subscription[], transactions: readonly Transaction[]): Activity[] {
  const activities: Activity[] = [];
  const recentCutoff = SNAPSHOT_TS - 45 * DAY_MS;

  for (const customer of customers) {
    if (Date.parse(customer.joinedAt) >= recentCutoff) {
      activities.push({
        id: `act_signup_${customer.id}`,
        type: "signup",
        title: "New customer",
        description: `${customer.name} (${customer.company}) started a ${customer.plan} ${customer.status === "trialing" ? "trial" : "subscription"}.`,
        customerId: customer.id,
        createdAt: customer.joinedAt,
      });
    }
  }

  for (const subscription of subscriptions) {
    if (subscription.cancelledAt && Date.parse(subscription.cancelledAt) >= recentCutoff) {
      activities.push({
        id: `act_cancel_${subscription.id}`,
        type: "cancellation",
        title: "Subscription cancelled",
        description: `${subscription.customerName} cancelled their ${subscription.plan} plan.`,
        customerId: subscription.customerId,
        createdAt: subscription.cancelledAt,
      });
    }
  }

  for (const transaction of transactions.slice(-60)) {
    const amount = formatCurrency(transaction.amount);
    const base = { customerId: transaction.customerId, createdAt: transaction.createdAt };
    if (transaction.status === "completed") {
      activities.push({ ...base, id: `act_pay_${transaction.id}`, type: "payment_received", title: "Payment received", description: `${amount} from ${transaction.customerName} for ${transaction.productName}.` });
    } else if (transaction.status === "failed") {
      activities.push({ ...base, id: `act_fail_${transaction.id}`, type: "payment_failed", title: "Payment failed", description: `${amount} charge to ${transaction.customerName} was declined.` });
    } else if (transaction.status === "refunded") {
      activities.push({ ...base, id: `act_refund_${transaction.id}`, type: "refund_issued", title: "Refund issued", description: `${amount} refunded to ${transaction.customerName}.` });
    }
  }

  return activities.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function generateMockDatabase(seed: number): MockDatabase {
  const rng = createRng(seed);
  const drafts = createCustomerDrafts(rng);
  const transactions = toTransactions(createTransactionDrafts(rng, drafts));
  const customers = buildCustomers(rng, drafts, transactions);
  const subscriptions = buildSubscriptions(drafts);

  return {
    snapshotDate: DATA_SNAPSHOT_DATE,
    customers,
    subscriptions,
    // Newest first is the natural default for every consumer.
    transactions: [...transactions].reverse(),
    products: buildProducts(transactions, subscriptions),
    monthly: buildMonthlyMetrics(transactions, subscriptions),
    activities: buildActivities(customers, subscriptions, transactions),
  };
}
