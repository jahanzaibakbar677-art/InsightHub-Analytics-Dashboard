import { z } from "zod";
import { SUBSCRIPTION_STATUSES } from "@/types";
import { pageSchema, pageSizeSchema, searchSchema } from "@/features/shared/schemas";
import { planFilterSchema } from "@/features/customers/schema";

export const subscriptionStatusFilterSchema = z.union([z.enum(SUBSCRIPTION_STATUSES), z.literal("all")]);
export type SubscriptionStatusFilter = z.infer<typeof subscriptionStatusFilterSchema>;

export const subscriptionListParamsSchema = z.object({
  search: searchSchema,
  status: subscriptionStatusFilterSchema.default("active"),
  plan: planFilterSchema.default("all"),
  page: pageSchema,
  pageSize: pageSizeSchema,
});

export type SubscriptionListParams = z.output<typeof subscriptionListParamsSchema>;
export type SubscriptionListQuery = Partial<SubscriptionListParams>;
