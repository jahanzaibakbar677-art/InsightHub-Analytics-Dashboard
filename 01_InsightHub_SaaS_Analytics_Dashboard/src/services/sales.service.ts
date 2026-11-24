import type { TransactionListQuery } from "@/features/sales/schema";
import type { Transaction, TransactionListResponse } from "@/types";
import { apiGet, buildUrl, createQuery } from "./api-client";

export const salesService = {
  list: (query: TransactionListQuery) => createQuery<TransactionListResponse>("/api/transactions", { ...query }),
  /** Fetch every matching transaction (used by CSV exports). */
  fetchAll: async (query: Omit<TransactionListQuery, "page" | "pageSize">): Promise<Transaction[]> => {
    const result = await apiGet<TransactionListResponse>(
      buildUrl("/api/transactions", { ...query, page: 1, pageSize: 10_000 }),
    );
    return result.items;
  },
};
