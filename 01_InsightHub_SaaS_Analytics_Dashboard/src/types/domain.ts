/**
 * Core business entities used across the dashboard.
 * Enumerations are declared as `as const` tuples so they can drive both
 * TypeScript unions and Zod schemas from a single source of truth.
 */

export const PLAN_TIERS = ["Starter", "Growth", "Business", "Enterprise"] as const;
export type PlanTier = (typeof PLAN_TIERS)[number];

export const CUSTOMER_STATUSES = ["active", "trialing", "past_due", "churned"] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export const SUBSCRIPTION_STATUSES = ["active", "trialing", "past_due", "cancelled"] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const TRANSACTION_STATUSES = ["completed", "pending", "refunded", "failed"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const PAYMENT_METHODS = ["card", "bank_transfer", "paypal"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PRODUCT_CATEGORIES = ["Subscription", "Add-on", "Service"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_STATUSES = ["active", "draft"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export type BillingInterval = "monthly" | "yearly";
export type BillingType = "recurring" | "one_time";
export type SortOrder = "asc" | "desc";

export interface Plan {
  tier: PlanTier;
  monthlyPrice: number;
  description: string;
  features: string[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  plan: PlanTier;
  billingInterval: BillingInterval;
  status: CustomerStatus;
  /** Current monthly recurring revenue contributed by this customer. */
  mrr: number;
  /** Sum of all completed payments. */
  lifetimeValue: number;
  /** Number of orders that were not failed. */
  orders: number;
  paymentMethod: PaymentMethod;
  joinedAt: string;
  lastActiveAt: string;
}

export interface Subscription {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  plan: PlanTier;
  billingInterval: BillingInterval;
  status: SubscriptionStatus;
  mrr: number;
  startedAt: string;
  cancelledAt: string | null;
  renewsAt: string | null;
}

export interface Transaction {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  amount: number;
  status: TransactionStatus;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  price: number;
  billing: BillingType;
  status: ProductStatus;
  planTier: PlanTier | null;
  unitsSold: number;
  revenue: number;
  /** Share of total completed revenue, 0–100. */
  revenueShare: number;
  activeSubscribers: number | null;
}

export type ActivityType =
  | "signup"
  | "cancellation"
  | "payment_received"
  | "payment_failed"
  | "refund_issued";

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  customerId: string | null;
  createdAt: string;
}

export interface MonthlyMetric {
  /** `YYYY-MM` */
  key: string;
  /** e.g. `Oct 2026` */
  label: string;
  /** e.g. `Oct '26` */
  shortLabel: string;
  year: number;
  /** 0 = January */
  monthIndex: number;
  revenue: number;
  subscriptionRevenue: number;
  addonRevenue: number;
  serviceRevenue: number;
  orders: number;
  averageOrderValue: number;
  newCustomers: number;
  churnedCustomers: number;
  activeCustomers: number;
  mrr: number;
}
