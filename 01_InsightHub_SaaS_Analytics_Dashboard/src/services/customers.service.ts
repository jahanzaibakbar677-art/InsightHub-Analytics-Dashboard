import type { CustomerListQuery } from "@/features/customers/schema";
import type { Customer, CustomerDetailResponse, Paginated } from "@/types";
import { apiGet, buildUrl, createQuery } from "./api-client";

export const customersService = {
  list: (query: CustomerListQuery) => createQuery<Paginated<Customer>>("/api/customers", { ...query }),
  detail: (id: string) => createQuery<CustomerDetailResponse>(`/api/customers/${encodeURIComponent(id)}`),
  /** Fetch every matching customer (used by CSV exports). */
  fetchAll: async (query: Omit<CustomerListQuery, "page" | "pageSize">): Promise<Customer[]> => {
    const result = await apiGet<Paginated<Customer>>(
      buildUrl("/api/customers", { ...query, page: 1, pageSize: 10_000 }),
    );
    return result.items;
  },
};
