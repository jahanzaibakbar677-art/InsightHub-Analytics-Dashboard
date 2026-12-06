import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { compareValues, matchesSearch, paginate, sortBy } from "../src/utils/collection.ts";
import { toCsv, type CsvColumn } from "../src/utils/csv.ts";
import {
  addMonthsUtc,
  endOfMonthUtc,
  formatMonthLabel,
  formatShortMonthLabel,
  monthKey,
  monthName,
  parseDateInput,
  startOfMonthUtc,
  toDateInputValue,
} from "../src/utils/date.ts";
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  formatRelativeTime,
  formatSignedPercent,
  getInitials,
  humanize,
} from "../src/utils/format.ts";
import { percentChange, roundTo, safeDivide, sum } from "../src/utils/math.ts";

describe("math", () => {
  it("computes percent change, including a zero baseline", () => {
    assert.equal(percentChange(150, 100), 50);
    assert.equal(percentChange(50, 100), -50);
    assert.equal(percentChange(0, 0), 0);
    assert.equal(percentChange(25, 0), 100);
    assert.equal(percentChange(-50, -100), 50);
  });

  it("sums, rounds and divides safely", () => {
    assert.equal(sum([{ n: 1 }, { n: 2.5 }, { n: 3 }], (item) => item.n), 6.5);
    assert.equal(sum([], () => 1), 0);
    assert.equal(roundTo(3.14159), 3.14);
    assert.equal(roundTo(3.14159, 3), 3.142);
    assert.equal(safeDivide(10, 4), 2.5);
    assert.equal(safeDivide(10, 0), 0);
  });
});

describe("collection", () => {
  const items = Array.from({ length: 25 }, (_, i) => i + 1);

  it("paginates and reports totals", () => {
    const page = paginate(items, 2, 10);
    assert.deepEqual(page.items, [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    assert.equal(page.total, 25);
    assert.equal(page.totalPages, 3);
    assert.equal(page.page, 2);
  });

  it("clamps out-of-range pages and handles empty lists", () => {
    assert.equal(paginate(items, 99, 10).page, 3);
    assert.deepEqual(paginate(items, 99, 10).items, [21, 22, 23, 24, 25]);
    assert.equal(paginate(items, -4, 10).page, 1);
    const empty = paginate([], 1, 10);
    assert.deepEqual(empty.items, []);
    assert.equal(empty.totalPages, 1);
  });

  it("compares numbers numerically and strings case-insensitively", () => {
    assert.ok(compareValues(2, 10) < 0);
    assert.ok(compareValues("apple", "Banana") < 0);
    assert.equal(compareValues("Same", "same"), 0);
  });

  it("sorts without mutating the input", () => {
    const rows = [{ name: "b", n: 2 }, { name: "A", n: 3 }, { name: "c", n: 1 }];
    assert.deepEqual(sortBy(rows, (r) => r.n, "asc").map((r) => r.n), [1, 2, 3]);
    assert.deepEqual(sortBy(rows, (r) => r.n, "desc").map((r) => r.n), [3, 2, 1]);
    assert.deepEqual(sortBy(rows, (r) => r.name, "asc").map((r) => r.name), ["A", "b", "c"]);
    assert.deepEqual(rows.map((r) => r.n), [2, 3, 1]);
  });

  it("matches search terms against any field", () => {
    assert.equal(matchesSearch("ADA", "Ada Lovelace", "ada@example.com"), true);
    assert.equal(matchesSearch("example", "Ada Lovelace", "ada@example.com"), true);
    assert.equal(matchesSearch("zzz", "Ada Lovelace", "ada@example.com"), false);
    assert.equal(matchesSearch("   ", "anything"), true);
  });
});

describe("csv", () => {
  interface Row {
    name: string;
    note: string | null;
    amount: number;
  }
  const columns: CsvColumn<Row>[] = [
    { header: "Name", value: (r) => r.name },
    { header: "Note", value: (r) => r.note },
    { header: "Amount", value: (r) => r.amount },
  ];

  it("writes a header and CRLF-separated rows", () => {
    const csv = toCsv([{ name: "Ada", note: "ok", amount: 5 }], columns);
    assert.equal(csv, "Name,Note,Amount\r\nAda,ok,5");
  });

  it("quotes commas, quotes and newlines", () => {
    const csv = toCsv([{ name: 'Smith, "Jo"', note: "line1\nline2", amount: 1 }], columns);
    assert.equal(csv, 'Name,Note,Amount\r\n"Smith, ""Jo""","line1\nline2",1');
  });

  it("neutralises spreadsheet formula injection in text but not in numbers", () => {
    const csv = toCsv(
      [
        { name: "=SUM(A1)", note: "+1", amount: -5 },
        { name: "@cmd", note: "-2", amount: 0 },
      ],
      columns,
    );
    const lines = csv.split("\r\n");
    assert.equal(lines[1], "'=SUM(A1),'+1,-5");
    assert.equal(lines[2], "'@cmd,'-2,0");
  });

  it("renders null and undefined as empty cells", () => {
    assert.equal(toCsv([{ name: "x", note: null, amount: 1 }], columns), "Name,Note,Amount\r\nx,,1");
  });

  it("returns only the header for no rows", () => {
    assert.equal(toCsv([], columns), "Name,Note,Amount");
  });
});

describe("date", () => {
  const oct15 = Date.UTC(2026, 9, 15, 12, 30, 0);

  it("builds month boundaries in UTC", () => {
    assert.equal(startOfMonthUtc(oct15), Date.UTC(2026, 9, 1));
    assert.equal(endOfMonthUtc(oct15), Date.UTC(2026, 10, 1) - 1);
    assert.equal(endOfMonthUtc(Date.UTC(2028, 1, 10)), Date.UTC(2028, 2, 1) - 1);
  });

  it("adds months across year boundaries", () => {
    assert.equal(addMonthsUtc(oct15, 3), Date.UTC(2027, 0, 15, 12, 30, 0));
    assert.equal(addMonthsUtc(oct15, -10), Date.UTC(2025, 11, 15, 12, 30, 0));
  });

  it("formats keys and labels", () => {
    assert.equal(monthKey(Date.UTC(2026, 0, 31)), "2026-01");
    assert.equal(formatMonthLabel(oct15), "Oct 2026");
    assert.equal(formatShortMonthLabel(oct15), "Oct '26");
    assert.equal(monthName(0), "Jan");
    assert.equal(monthName(11), "Dec");
    assert.equal(toDateInputValue(oct15), "2026-10-15");
  });

  it("parses date input values, with an optional end-of-day", () => {
    assert.equal(parseDateInput("2026-10-15"), Date.UTC(2026, 9, 15));
    assert.equal(parseDateInput("2026-10-15", true), Date.UTC(2026, 9, 16) - 1);
    assert.equal(parseDateInput("15/10/2026"), null);
    assert.equal(parseDateInput(""), null);
    assert.equal(parseDateInput("2026-13-45"), null);
  });
});

describe("format", () => {
  it("formats currency in whole dollars, cents and compact form", () => {
    assert.equal(formatCurrency(1234.56), "$1,235");
    assert.equal(formatCurrency(1234.5, { cents: true }), "$1,234.50");
    assert.equal(formatCurrency(1_250_000, { compact: true }), "$1.3M");
    assert.equal(formatCurrency(9_999, { compact: true }), "$9,999");
  });

  it("formats numbers, with compact form above 10,000", () => {
    assert.equal(formatNumber(1234567), "1,234,567");
    assert.equal(formatNumber(1_500_000, true), "1.5M");
    assert.equal(formatNumber(9_500, true), "9,500");
  });

  it("formats percentages with explicit signs", () => {
    assert.equal(formatPercent(12.345), "12.3%");
    assert.equal(formatSignedPercent(12.44), "+12.4%");
    assert.equal(formatSignedPercent(-3.14), "−3.1%");
    assert.equal(formatSignedPercent(0.01), "0.0%");
    assert.equal(formatSignedPercent(-0.01), "0.0%");
  });

  it("describes relative time against a reference instant", () => {
    const ref = "2026-11-17T12:00:00.000Z";
    assert.equal(formatRelativeTime("2026-11-17T11:59:40.000Z", ref), "just now");
    assert.equal(formatRelativeTime("2026-11-17T11:15:00.000Z", ref), "45m ago");
    assert.equal(formatRelativeTime("2026-11-17T07:00:00.000Z", ref), "5h ago");
    assert.equal(formatRelativeTime("2026-11-10T12:00:00.000Z", ref), "7d ago");
    assert.equal(formatRelativeTime("2026-07-17T12:00:00.000Z", ref), "4mo ago");
  });

  it("builds initials and humanizes snake_case", () => {
    assert.equal(getInitials("ada lovelace byron"), "AL");
    assert.equal(getInitials("  Grace  "), "G");
    assert.equal(getInitials(""), "");
    assert.equal(humanize("past_due"), "Past due");
    assert.equal(humanize("bank_transfer"), "Bank transfer");
  });
});
