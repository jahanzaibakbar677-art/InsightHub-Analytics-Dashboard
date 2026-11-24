import { z } from "zod";
import { TRANSACTION_STATUSES } from "@/types";
import {
  isoDateSchema,
  pageSchema,
  pageSizeSchema,
  searchSchema,
  sortOrderSchema,
} from "@/features/shared/schemas";

export const TRANSACTION_SORT_KEYS = ["createdAt", "amount"] as const;
export type TransactionSortKey = (typeof TRANSACTION_SORT_KEYS)[number];

export const transactionStatusFilterSchema = z.union([z.enum(TRANSACTION_STATUSES), z.literal("all")]);
export type TransactionStatusFilter = z.infer<typeof transactionStatusFilterSchema>;

export const transactionListParamsSchema = z
  .object({
    search: searchSchema,
    status: transactionStatusFilterSchema.default("all"),
    customerId: z.string().max(20).optional(),
    from: isoDateSchema.optional(),
    to: isoDateSchema.optional(),
    sort: z.enum(TRANSACTION_SORT_KEYS).default("createdAt"),
    order: sortOrderSchema.default("desc"),
    page: pageSchema,
    pageSize: pageSizeSchema,
  })
  .refine((params) => !params.from || !params.to || params.from <= params.to, {
    message: "Start date must be on or before the end date",
    path: ["from"],
  });

export type TransactionListParams = z.output<typeof transactionListParamsSchema>;
export type TransactionListQuery = Partial<TransactionListParams>;
