# Architecture

## Layers

```text
┌──────────────────────────── Browser ────────────────────────────┐
│  app/(dashboard)/*/page.tsx   (server components: metadata only) │
│        └─ components/<feature>/*-view.tsx  ("use client")         │
│              ├─ Redux store (features/*-slice.ts)  ← filters, UI  │
│              ├─ hooks/useApiQuery  → services/*.service.ts         │
│              │                        └─ fetch("/api/…")           │
│              └─ components/ui + components/shared                 │
└───────────────────────────────┬──────────────────────────────────┘
                                │ HTTP (JSON)
┌───────────────────────────────▼──────────────────────────────────┐
│  app/api/*/route.ts  (Next.js route handlers)                    │
│     ├─ parseSearchParams(request, zodSchema)  → 400 on bad input │
│     ├─ features/*/query.ts  (pure filter / sort / paginate)      │
│     └─ lib/mock-data  (seeded in-memory database)                │
└──────────────────────────────────────────────────────────────────┘
```

## Key decisions

**Feature folders.** `src/features/<feature>` holds everything that is not UI: the Redux slice, Zod schemas and pure query/compute functions. Pure functions are shared by API routes and (where useful) client components, and they are easy to unit-test.

**Thin pages, client views.** Each `page.tsx` is a server component that only sets metadata and renders a client "view". This keeps metadata server-side while the interactive dashboard runs on the client.

**Data fetching.** `useApiQuery(query)` takes an `ApiQuery<T>` (`{ key, fetcher }`) created by a service. It refetches when the key (the URL) changes, aborts stale requests, keeps the previous data while refetching (tables dim instead of flashing to skeletons) and exposes `refetch` for retry buttons.

**State.** Redux Toolkit holds state that must survive navigation or is used by several components: sidebar collapse, analytics range and comparison mode, customer/sales filters, and settings. Local, single-component state (dialogs, the subscriptions tab, report filters) uses `useState`.

**Persistence.** `StoreProvider` hydrates settings from `localStorage` after mount (so server and client markup match) and saves on change. Stored data is validated with Zod and discarded if invalid.

**Validation everywhere it matters.** API query params, client date ranges, the profile form and persisted settings all go through Zod. Enumerations are declared once as `as const` tuples in `types/domain.ts` and reused by types, schemas and UI.

**Theming.** Design tokens are CSS variables (OKLCH) in `globals.css`, mapped into Tailwind with `@theme inline`. Charts read the same variables, so a theme switch restyles everything without re-rendering.

**Accessibility.** Radix primitives provide focus management and ARIA for menus, dialogs, tabs and switches. Tables expose `aria-sort`; pagination announces changes via `aria-live`; errors use `role="alert"`; there is a skip-to-content link and reduced-motion support.

## Mock data model

`lib/mock-data/generate.ts` uses a seeded PRNG (mulberry32) to create:

1. **Customers** — 30% joined before the reporting window; new sign-ups accelerate over time. Each gets a plan, billing interval, country and payment method; ~20% churn, ~5% are past due, the newest are trialing.
2. **Transactions** — every billing cycle (monthly or annual) produces a subscription charge until cancellation; customers also buy add-ons and services. Statuses include completed, pending (last 3 days), failed and refunded.
3. **Derived data** — monthly metrics, product totals, customer lifetime value and the activity feed are *computed from* the transactions and subscriptions, so every number on every page agrees.

To connect a real backend, replace `getDatabase()` (or the route handlers) — the services, hooks and UI do not need to change.
