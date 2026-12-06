<p align="center">
  <img src="public/insighthub-logo.svg" alt="InsightHub" width="220" />
</p>

# InsightHub – SaaS Analytics Dashboard

**Portfolio project 01 · Frontend Development**

InsightHub is a business analytics dashboard for SaaS companies. It lets a business owner monitor revenue, monthly recurring revenue (MRR), sales, customers, products and subscriptions in one place, then drill into individual customers and orders or export reports to CSV.

It is built with **Next.js 15 (App Router), React 19 and TypeScript**, styled with **Tailwind CSS v4** and **shadcn/ui**-style components, with **Redux Toolkit** for shared state, **Recharts** for data visualisation and **React Hook Form + Zod** for validated forms.

> **Honest scope:** this is a frontend project. All data is realistic, deterministic **mock data** generated on the server and served through local Next.js API routes, which the UI consumes with the Fetch API. There is no real authentication, payment processing, email delivery or database; the UI says so where relevant instead of pretending.

---

## Purpose

This project demonstrates professional frontend engineering skills:

- Designing a cohesive, accessible design system (light and dark themes) for a data-dense product.
- Structuring a medium-sized Next.js + TypeScript codebase by feature, with a clear separation between UI, state, services, validation and pure business logic.
- Building interactive, data-driven UI: filtering, sorting, pagination, date ranges, charts, dialogs, toasts, loading/empty/error states.
- Treating validation, error handling and accessibility as first-class concerns.

## Screenshots

Screenshots are stored in [`screenshots/`](screenshots/). See [`screenshots/README.md`](screenshots/README.md) for the list of views and how they were captured.

| View | File |
|---|---|
| Overview (light) | `screenshots/01-overview-light.png` |
| Overview (dark) | `screenshots/02-overview-dark.png` |
| Analytics | `screenshots/03-analytics.png` |
| Customers | `screenshots/04-customers.png` |
| Customer detail | `screenshots/05-customer-detail.png` |
| Sales + order details | `screenshots/06-sales-order-dialog.png` |
| Subscriptions | `screenshots/07-subscriptions.png` |
| Reports | `screenshots/08-reports.png` |
| Settings | `screenshots/09-settings.png` |
| Mobile navigation | `screenshots/10-mobile-nav.png` |

## Features

| Module | Highlights |
|---|---|
| **Overview** | Total revenue, MRR, customers and orders with growth deltas; revenue + MRR area chart; revenue-by-category bar chart; recent transactions; recent activity feed |
| **Analytics** | 3/6/12/24-month range filter; revenue stacked by category; monthly (MoM) and yearly (YoY) comparison; orders vs average order value; customer acquisition (new vs churned vs net); segments by plan and country |
| **Customers** | Debounced search, status and plan filters, sortable columns, pagination with page size, status badges, CSV export, customer detail page with profile, subscription and full payment history |
| **Sales** | Transaction table, status filter, date-range filter with presets and validation, sortable date/amount, order-details dialog, filtered summary metrics, CSV export |
| **Products** | Catalog with revenue, units and share; category filter; revenue-by-product chart |
| **Subscriptions** | MRR, ARR, active/cancelled counts, 30-day churn, ARPU; plan cards; MRR trend; subscriber table with status tabs |
| **Reports** | Revenue, sales and customer reports with live previews, per-report filters and CSV export of the full filtered dataset |
| **Settings** | Profile form (React Hook Form + Zod), theme (light/dark/system), table density, notification preferences, default analytics range, compact numbers, reset-to-defaults with confirmation |
| **App-wide** | Collapsible sidebar + mobile drawer, dark/light mode, responsive layouts, toasts, skeleton loading states, empty states, error states with retry, route error boundary, 404 page, preferences persisted to `localStorage` |

The complete checklist lives in [`FEATURES.md`](FEATURES.md).

## Technologies

Next.js 15 · React 19 · TypeScript 5 · Tailwind CSS 4 · shadcn/ui (Radix UI primitives) · Redux Toolkit · React Redux · Recharts · React Hook Form · Zod · Lucide React · Sonner · next-themes · Fetch API · ESLint · npm · Git.

Why each was chosen is explained in [`TECH_STACK.md`](TECH_STACK.md).

## Getting started

### Prerequisites

- **Node.js 18.18 or newer** (Node 20 LTS or 22 LTS recommended) — check with `node -v`
- **npm** (bundled with Node.js)
- An internet connection for the first install (dependencies and the Inter font are downloaded)

### Install and run

```bash
cd 01_InsightHub_SaaS_Analytics_Dashboard
npm install
npm run dev
```

Open <http://localhost:3000>.

### All commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create an optimised production build |
| `npm start` | Serve the production build (run `npm run build` first) |
| `npm run lint` | Run ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm test` | Run the utility unit tests (Node's built-in test runner; needs Node 22.6 or newer) |
| `npm run verify` | Type-check, lint and build in one go |

## Folder structure

```text
01_InsightHub_SaaS_Analytics_Dashboard/
├── documentation/          Architecture notes and the testing report
├── public/                 Static assets (logo)
├── screenshots/            Application screenshots
├── src/
│   ├── app/
│   │   ├── (dashboard)/    All dashboard routes share the sidebar layout
│   │   │   ├── page.tsx            Overview
│   │   │   ├── analytics/  customers/  customers/[id]/  sales/
│   │   │   ├── products/   subscriptions/  reports/  settings/
│   │   │   ├── loading.tsx         Route-level skeleton
│   │   │   └── error.tsx           Route-level error boundary
│   │   ├── api/            Route handlers serving mock data (analytics, customers,
│   │   │                   customers/[id], transactions, products, subscriptions, activities)
│   │   ├── layout.tsx      Root layout: fonts, theme, Redux and toast providers
│   │   ├── not-found.tsx   404 page
│   │   └── globals.css     Design tokens (OKLCH) + Tailwind v4 theme
│   ├── components/
│   │   ├── ui/             shadcn/ui-style primitives (button, card, table, dialog…)
│   │   ├── layout/         App shell, sidebar, topbar, theme toggle, user menu
│   │   ├── shared/         Reusable building blocks (metric card, pagination, states…)
│   │   ├── charts/         Shared chart theme
│   │   └── dashboard/ analytics/ customers/ sales/ products/
│   │       subscriptions/ reports/ settings/      Feature UI
│   ├── features/           Redux slices, Zod schemas and pure query/compute logic per feature
│   ├── hooks/              useApiQuery, useCsvExport, useDebouncedValue, useNumberFormat…
│   ├── lib/                Constants, cn(), API route helpers, mock-data generator
│   ├── services/           Typed Fetch API clients for each endpoint
│   ├── store/              Store factory, typed hooks, provider with persistence
│   ├── types/              Domain and API types
│   └── utils/              Formatting, dates, maths, collections, CSV
├── README.md  TECH_STACK.md  FEATURES.md
├── package.json  tsconfig.json  next.config.ts  eslint.config.mjs
└── postcss.config.mjs  components.json  .gitignore
```

A deeper walkthrough of the data flow is in [`documentation/ARCHITECTURE.md`](documentation/ARCHITECTURE.md).

## About the data

- 420 customers, ~5,100 transactions, 420 subscriptions and 11 products are generated from a **fixed seed**, so every run shows identical numbers.
- The reporting window is **November 2024 – October 2026**; "today" in the app is the data snapshot date **31 October 2026** (shown in the top bar).
- All figures are internally consistent: monthly revenue is the sum of completed transactions, MRR is computed from live subscriptions, and a customer's lifetime value is the sum of their completed payments.
- API routes add a ~250 ms delay so loading states are visible, and validate every query parameter with Zod (invalid input returns HTTP 400 with details).

## Testing

See [`documentation/TESTING_REPORT.md`](documentation/TESTING_REPORT.md) for what has been verified and what still needs to be run on a machine with network access (`npm install`, `npm run verify`, browser testing and screenshots).

## Future improvements

- Replace mock data with a real backend (e.g. PostgreSQL + Prisma) and authentication (e.g. Auth.js).
- Server-side caching and request deduplication with TanStack Query or RTK Query.
- Unit tests (Vitest + Testing Library) and end-to-end tests (Playwright) running in CI.
- Saved custom date ranges and dashboards; PDF report export.
- Real-time updates (webhooks / server-sent events) for the activity feed.
- Internationalisation and multi-currency support.
- Deployment to Vercel with a public live demo link.

## License

Released for portfolio and educational use.
