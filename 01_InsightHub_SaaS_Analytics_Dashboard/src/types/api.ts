import type {
  Activity,
  Customer,
  MonthlyMetric,
  Plan,
  PlanTier,
  Product,
  Subscription,
  Transaction,
} from "./domain";

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiErrorBody {
  error: {
    message: string;
    issues?: string[];
  };
}

export interface OverviewKpis {
  /** Completed revenue over the last 12 months. */
  totalRevenue: number;
  /** Year-over-year change of `totalRevenue`, in percent. */
  revenueGrowth: number;
  mrr: number;
  /** Month-over-month MRR change, in percent. */
  mrrGrowth: number;
  arr: number;
  /** Customers that are active, trialing or past due. */
  totalCustomers: number;
  /** Month-over-month customer change, in percent. */
  customerGrowth: number;
  /** Orders over the last 12 months. */
  totalOrders: number;
  ordersGrowth: number;
  averageOrderValue: number;
}

export interface PlanBreakdownItem {
  plan: PlanTier;
  customers: number;
  mrr: number;
}

export interface CountryBreakdownItem {
  country: string;
  customers: number;
}

export interface AnalyticsResponse {
  snapshotDate: string;
  kpis: OverviewKpis;
  monthly: MonthlyMetric[];
  planBreakdown: PlanBreakdownItem[];
  countryBreakdown: CountryBreakdownItem[];
}

export interface TransactionSummary {
  completedRevenue: number;
  orderCount: number;
  averageOrderValue: number;
  refundedAmount: number;
  failedCount: number;
}

export interface TransactionListResponse extends Paginated<Transaction> {
  summary: TransactionSummary;
}

export interface CustomerDetailResponse {
  customer: Customer;
  subscription: Subscription | null;
  transactions: Transaction[];
}

export interface SubscriptionStats {
  mrr: number;
  arr: number;
  active: number;
  trialing: number;
  pastDue: number;
  cancelled: number;
  cancelledLast30Days: number;
  /** Cancellations in the last 30 days as a share of subscribers at the start of that window. */
  churnRate: number;
  /** Average revenue per paying subscriber. */
  arpu: number;
}

export interface PlanSummary extends Plan {
  subscribers: number;
  mrr: number;
}

export interface SubscriptionListResponse extends Paginated<Subscription> {
  stats: SubscriptionStats;
  plans: PlanSummary[];
}

export interface ProductListResponse {
  items: Product[];
  totals: {
    revenue: number;
    unitsSold: number;
  };
}

export interface ActivityListResponse {
  items: Activity[];
}
