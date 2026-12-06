# Testing Report – Project 01

**Date:** 17 November 2026
**Overall status:** Code complete · Partially verified · **Build and browser testing pending**

## Why some checks are pending

The project was written in a sandbox where **package installation was disabled**. Next.js, React type definitions, Recharts, Redux Toolkit, Radix UI, React Hook Form and the other dependencies could not be installed there, so `npm install`, `npm run dev`, `npm run build` and browser testing could not run. Everything that *could* be verified without them was verified, as listed below.

## Verified

| # | Check | Method | Result |
|---|---|---|---|
| 1 | Every `.ts`/`.tsx` file parses; every local import resolves to a real export | Bundled all 21 route entry points (pages, layouts, API routes, error/loading/not-found) with esbuild, third-party packages external | ✅ Pass |
| 2 | Internal type consistency (props of own components, domain/API types across modules, Zod-inferred types) | `tsc --strict` with the real `zod`, `clsx`, `tailwind-merge` types and lightweight stubs for packages that could not be installed | ✅ No errors in project code (remaining diagnostics only came from the stubs themselves) |
| 3 | All 61 Lucide icon names exist | Compared against the Lucide icon set | ✅ Pass |
| 4 | Tailwind CSS v4 stylesheet compiles; theme tokens and non-trivial variants generate (`in-data-[density=compact]:`, `has-data-[slot=…]:`, opacity modifiers, `dark:`) | Tailwind 4 compiler over every class in `src/` | ✅ Pass (57 KB CSS) |
| 5 | Business logic and validation | 25 Node.js assertions against the same functions the API routes use | ✅ 25/25 pass |

**Update (December 2026):** the shared utilities (`math`, `collection`, `csv`, `date`, `format`) now have a committed suite of 21 tests in `tests/utils.test.ts`. Run it with `npm test` (Node 22.6 or newer, no extra packages). All 21 pass, and the test file type-checks under `strict`. The API-route checks above are still not committed as tests.

Logic checks (#5) covered:

- Customers: default sort and paging (420 rows, 42 pages), status + plan filters, lifetime-value sort order, case-insensitive search, empty results, page clamping, invalid params rejected (→ HTTP 400).
- Transactions: 30-day date range, status filter + amount sort, customer filter, inverted/malformed dates rejected; **filtered revenue summary equals the sum of the monthly revenue series** (data consistency).
- Subscriptions: plan MRR sums to total MRR, ARR = 12 × MRR, status counts total 420.
- Analytics: KPIs match the monthly series and live customer count; plan and country breakdowns sum correctly; 12-month range summary equals the KPI; yearly and month-over-month comparisons.
- Settings: defaults satisfy the persisted-state schema; profile form reports errors for name, email and bio.
- Utilities: CSV quoting and formula-injection guard, URL building, number/date formatting, nav active state for nested routes.

## Pending — run these on your computer

```bash
npm install
npm run verify      # typecheck + lint + production build
npm run dev         # then open http://localhost:3000
```

Manual checklist once it runs:

- [ ] Every sidebar link opens its page; sidebar collapses/expands; mobile drawer opens/closes (narrow the window below 1024 px)
- [ ] Overview KPIs, charts, recent transactions and activity load (skeletons appear first)
- [ ] Analytics range tabs change KPIs and charts; Monthly/Yearly toggle works; tooltips appear on hover
- [ ] Customers: search, filters, sorting, pagination, page size, CSV export, clicking a customer opens the detail page; `/customers/does-not-exist` shows "Customer not found"
- [ ] Sales: presets, custom dates (an end date before the start date shows an error), status filter, sort, "Details" dialog, CSV export
- [ ] Products category tabs; Subscriptions status tabs and pagination
- [ ] Reports: each preview updates with its filters; each export downloads a CSV and shows a toast
- [ ] Settings: profile validation messages, save + toast, theme cards, density toggle changes table row height, notification switches, compact numbers, reset dialog
- [ ] Light/dark theme toggle from the top bar; preferences survive a page reload
- [ ] Responsive layout at ~390 px, ~768 px and ≥1280 px
- [ ] Capture screenshots (see `screenshots/README.md`)

If `npm install` reports a peer-dependency conflict, run `npm install --legacy-peer-deps` and note it here. If `npm run build` reports a type error, it will name the file and line; the most likely areas are third-party prop types (Recharts, Radix), which could not be checked against the real packages.
