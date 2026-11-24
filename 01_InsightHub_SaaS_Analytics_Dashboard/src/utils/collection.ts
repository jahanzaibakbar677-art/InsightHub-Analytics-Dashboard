import type { Paginated, SortOrder } from "@/types";

export function paginate<T>(items: readonly T[], page: number, pageSize: number): Paginated<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export function compareValues(a: string | number, b: string | number): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "en", { sensitivity: "base" });
}

export function sortBy<T>(
  items: readonly T[],
  selector: (item: T) => string | number,
  order: SortOrder,
): T[] {
  const direction = order === "asc" ? 1 : -1;
  return [...items].sort((x, y) => compareValues(selector(x), selector(y)) * direction);
}

/** Case-insensitive "contains" match against any of the given fields. */
export function matchesSearch(term: string, ...fields: string[]): boolean {
  const needle = term.trim().toLowerCase();
  if (!needle) return true;
  return fields.some((field) => field.toLowerCase().includes(needle));
}
