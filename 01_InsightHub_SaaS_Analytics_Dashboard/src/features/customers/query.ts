import type { Customer, Paginated } from "@/types";
import { matchesSearch, paginate, sortBy } from "@/utils/collection";
import type { CustomerListParams, CustomerSortKey } from "./schema";

const sortSelectors: Record<CustomerSortKey, (customer: Customer) => string | number> = {
  name: (customer) => customer.name,
  mrr: (customer) => customer.mrr,
  lifetimeValue: (customer) => customer.lifetimeValue,
  joinedAt: (customer) => Date.parse(customer.joinedAt),
};

/** Filter, sort and paginate customers. Pure so it can be unit-tested and reused. */
export function queryCustomers(customers: readonly Customer[], params: CustomerListParams): Paginated<Customer> {
  const filtered = customers.filter(
    (customer) =>
      (params.status === "all" || customer.status === params.status) &&
      (params.plan === "all" || customer.plan === params.plan) &&
      matchesSearch(params.search, customer.name, customer.email, customer.company, customer.id),
  );
  const sorted = sortBy(filtered, sortSelectors[params.sort], params.order);
  return paginate(sorted, params.page, params.pageSize);
}
