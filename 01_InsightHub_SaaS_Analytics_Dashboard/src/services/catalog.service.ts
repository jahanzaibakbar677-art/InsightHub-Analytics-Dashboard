import type { SubscriptionListQuery } from "@/features/subscriptions/schema";
import type { ProductListResponse, SubscriptionListResponse } from "@/types";
import { createQuery } from "./api-client";

export const productsService = {
  list: () => createQuery<ProductListResponse>("/api/products"),
};

export const subscriptionsService = {
  list: (query: SubscriptionListQuery) =>
    createQuery<SubscriptionListResponse>("/api/subscriptions", { ...query }),
};
