import type { Customer, MonthlyMetric, Transaction } from "@/types";
import type { CsvColumn } from "@/utils/csv";

/** Column definitions shared by page-level exports and the Reports module. */

export const REVENUE_REPORT_COLUMNS: readonly CsvColumn<MonthlyMetric>[] = [
  { header: "Month", value: (row) => row.key },
  { header: "Total revenue (USD)", value: (row) => row.revenue },
  { header: "Subscription revenue (USD)", value: (row) => row.subscriptionRevenue },
  { header: "Add-on revenue (USD)", value: (row) => row.addonRevenue },
  { header: "Service revenue (USD)", value: (row) => row.serviceRevenue },
  { header: "MRR at month end (USD)", value: (row) => row.mrr },
  { header: "Orders", value: (row) => row.orders },
  { header: "Average order value (USD)", value: (row) => row.averageOrderValue },
  { header: "New customers", value: (row) => row.newCustomers },
  { header: "Churned customers", value: (row) => row.churnedCustomers },
  { header: "Paying customers", value: (row) => row.activeCustomers },
];

export const SALES_REPORT_COLUMNS: readonly CsvColumn<Transaction>[] = [
  { header: "Order number", value: (row) => row.orderNumber },
  { header: "Date (UTC)", value: (row) => row.createdAt },
  { header: "Customer ID", value: (row) => row.customerId },
  { header: "Customer", value: (row) => row.customerName },
  { header: "Email", value: (row) => row.customerEmail },
  { header: "Product", value: (row) => row.productName },
  { header: "Category", value: (row) => row.category },
  { header: "Quantity", value: (row) => row.quantity },
  { header: "Unit price (USD)", value: (row) => row.unitPrice },
  { header: "Amount (USD)", value: (row) => row.amount },
  { header: "Payment method", value: (row) => row.paymentMethod },
  { header: "Status", value: (row) => row.status },
];

export const CUSTOMER_REPORT_COLUMNS: readonly CsvColumn<Customer>[] = [
  { header: "Customer ID", value: (row) => row.id },
  { header: "Name", value: (row) => row.name },
  { header: "Email", value: (row) => row.email },
  { header: "Company", value: (row) => row.company },
  { header: "Country", value: (row) => row.country },
  { header: "Plan", value: (row) => row.plan },
  { header: "Billing interval", value: (row) => row.billingInterval },
  { header: "Status", value: (row) => row.status },
  { header: "MRR (USD)", value: (row) => row.mrr },
  { header: "Lifetime value (USD)", value: (row) => row.lifetimeValue },
  { header: "Orders", value: (row) => row.orders },
  { header: "Joined (UTC)", value: (row) => row.joinedAt },
  { header: "Last active (UTC)", value: (row) => row.lastActiveAt },
];
