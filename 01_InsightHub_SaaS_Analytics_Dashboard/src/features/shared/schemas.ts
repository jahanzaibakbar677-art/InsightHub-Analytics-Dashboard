import { z } from "zod";

export const sortOrderSchema = z.enum(["asc", "desc"]);

export const pageSchema = z.coerce.number().int().min(1).default(1);

/** Large page sizes are allowed so report exports can request a full dataset. */
export const pageSizeSchema = z.coerce.number().int().min(1).max(10_000).default(10);

export const searchSchema = z.string().trim().max(100).default("");

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the YYYY-MM-DD format");

/** Optional date range where the start must not be after the end. */
export const dateRangeSchema = z
  .object({
    from: isoDateSchema.optional(),
    to: isoDateSchema.optional(),
  })
  .refine((range) => !range.from || !range.to || range.from <= range.to, {
    message: "Start date must be on or before the end date",
    path: ["from"],
  });

export type DateRange = z.infer<typeof dateRangeSchema>;
