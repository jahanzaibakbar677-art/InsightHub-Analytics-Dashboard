import { z } from "zod";
import { CUSTOMER_STATUSES, PLAN_TIERS } from "@/types";
import { pageSchema, pageSizeSchema, searchSchema, sortOrderSchema } from "@/features/shared/schemas";

export const CUSTOMER_SORT_KEYS = ["name", "mrr", "lifetimeValue", "joinedAt"] as const;
export type CustomerSortKey = (typeof CUSTOMER_SORT_KEYS)[number];

export const customerStatusFilterSchema = z.union([z.enum(CUSTOMER_STATUSES), z.literal("all")]);
export type CustomerStatusFilter = z.infer<typeof customerStatusFilterSchema>;

export const planFilterSchema = z.union([z.enum(PLAN_TIERS), z.literal("all")]);
export type PlanFilter = z.infer<typeof planFilterSchema>;

export const customerListParamsSchema = z.object({
  search: searchSchema,
  status: customerStatusFilterSchema.default("all"),
  plan: planFilterSchema.default("all"),
  sort: z.enum(CUSTOMER_SORT_KEYS).default("joinedAt"),
  order: sortOrderSchema.default("desc"),
  page: pageSchema,
  pageSize: pageSizeSchema,
});

/** Parsed (server-side) parameters with defaults applied. */
export type CustomerListParams = z.output<typeof customerListParamsSchema>;
/** Parameters a client may send; everything is optional. */
export type CustomerListQuery = Partial<CustomerListParams>;
