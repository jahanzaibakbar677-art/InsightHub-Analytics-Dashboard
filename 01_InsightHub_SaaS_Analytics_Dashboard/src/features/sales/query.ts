import type { Transaction, TransactionListResponse, TransactionSummary } from "@/types";
import { matchesSearch, paginate, sortBy } from "@/utils/collection";
import { parseDateInput } from "@/utils/date";
import { roundTo, safeDivide } from "@/utils/math";
import type { TransactionListParams } from "./schema";

export function summarizeTransactions(transactions: readonly Transaction[]): TransactionSummary {
  let completedRevenue = 0;
  let completedCount = 0;
  let orderCount = 0;
  let refundedAmount = 0;
  let failedCount = 0;

  for (const transaction of transactions) {
    if (transaction.status === "failed") {
      failedCount += 1;
      continue;
    }
    orderCount += 1;
    if (transaction.status === "completed") {
      completedRevenue += transaction.amount;
      completedCount += 1;
    }
    if (transaction.status === "refunded") refundedAmount += transaction.amount;
  }

  return {
    completedRevenue,
    orderCount,
    averageOrderValue: roundTo(safeDivide(completedRevenue, completedCount), 2),
    refundedAmount,
    failedCount,
  };
}

export function queryTransactions(
  transactions: readonly Transaction[],
  params: TransactionListParams,
): TransactionListResponse {
  const fromTs = params.from ? parseDateInput(params.from) : null;
  const toTs = params.to ? parseDateInput(params.to, true) : null;

  const filtered = transactions.filter((transaction) => {
    const createdTs = Date.parse(transaction.createdAt);
    return (
      (params.status === "all" || transaction.status === params.status) &&
      (!params.customerId || transaction.customerId === params.customerId) &&
      (fromTs === null || createdTs >= fromTs) &&
      (toTs === null || createdTs <= toTs) &&
      matchesSearch(
        params.search,
        transaction.orderNumber,
        transaction.customerName,
        transaction.customerEmail,
        transaction.productName,
      )
    );
  });

  const sorted = sortBy(
    filtered,
    params.sort === "amount" ? (transaction) => transaction.amount : (transaction) => Date.parse(transaction.createdAt),
    params.order,
  );

  return {
    ...paginate(sorted, params.page, params.pageSize),
    summary: summarizeTransactions(filtered),
  };
}
