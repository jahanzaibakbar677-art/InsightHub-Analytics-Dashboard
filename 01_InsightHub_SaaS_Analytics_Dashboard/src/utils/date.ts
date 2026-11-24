export const DAY_MS = 86_400_000;

const monthLabelFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthNameFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

/** Add calendar months in UTC. Days are kept ≤ 28 by the data generator, so no overflow occurs. */
export function addMonthsUtc(timestamp: number, months: number): number {
  const date = new Date(timestamp);
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth() + months,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
  );
}

export function startOfMonthUtc(timestamp: number): number {
  const date = new Date(timestamp);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
}

export function endOfMonthUtc(timestamp: number): number {
  const date = new Date(timestamp);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1) - 1;
}

/** `YYYY-MM` */
export function monthKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** `Oct 2026` */
export function formatMonthLabel(timestamp: number): string {
  return monthLabelFormatter.format(timestamp);
}

/** `Oct '26` */
export function formatShortMonthLabel(timestamp: number): string {
  const year = String(new Date(timestamp).getUTCFullYear()).slice(-2);
  return `${monthNameFormatter.format(timestamp)} '${year}`;
}

export function monthName(monthIndex: number): string {
  return monthNameFormatter.format(Date.UTC(2000, monthIndex, 1));
}

/** Format a timestamp as the value of an `<input type="date">` (UTC). */
export function toDateInputValue(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

/** Parse `YYYY-MM-DD` as a UTC timestamp at the start (or end) of that day. */
export function parseDateInput(value: string, endOfDay = false): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  if (Number.isNaN(timestamp)) return null;
  return endOfDay ? timestamp + DAY_MS - 1 : timestamp;
}
