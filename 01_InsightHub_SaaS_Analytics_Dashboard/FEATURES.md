# Feature Checklist – InsightHub

Legend: ✅ implemented in code · ⏳ pending (not done yet) · ➖ out of scope by design

Status as of 17 Nov 2026. The application code is complete; **build and browser verification are pending** because dependencies could not be installed in the environment where the project was written (see `documentation/TESTING_REPORT.md`).

## Implemented

### A. Dashboard overview
- ✅ Total revenue (last 12 months) with revenue growth % vs prior 12 months
- ✅ Total customers with customer growth % vs last month
- ✅ Total orders (last 12 months) with growth %
- ✅ Monthly recurring revenue with month-over-month change
- ✅ Revenue chart (revenue + MRR, 12 months)
- ✅ Sales performance chart (revenue by category, 6 months)
- ✅ Recent transactions table (links to customer detail)
- ✅ Recent activities feed (sign-ups, cancellations, payments, failures, refunds)

### B. Sidebar navigation
- ✅ Overview, Analytics, Customers, Sales, Products, Subscriptions, Reports, Settings — every item opens a working page
- ✅ Collapsible desktop sidebar (state persisted)
- ✅ Mobile slide-in navigation drawer
- ✅ Active-route highlighting, including nested routes (`/customers/[id]`)

### C. Analytics
- ✅ Revenue analytics (stacked by subscriptions / add-ons / services)
- ✅ Monthly comparison (each month vs previous month)
- ✅ Yearly comparison (current vs previous calendar year)
- ✅ Sales performance (orders + average order value, dual axis)
- ✅ Customer acquisition (new vs churned vs net growth)
- ✅ Customer segments by plan (donut) and by country
- ✅ Interactive date-range filter (3 / 6 / 12 / 24 months) with period-over-period KPIs
- ✅ Chart tooltips and legends on every chart

### D. Customer management
- ✅ Customer listing (420 customers)
- ✅ Debounced search by name, email, company or ID
- ✅ Filtering by status and plan, with "Clear filters"
- ✅ Sorting by name, MRR, lifetime value, join date (with `aria-sort`)
- ✅ Pagination with selectable page size
- ✅ Customer detail page: KPIs, profile, subscription, full payment history
- ✅ Customer status indicators (active, trialing, past due, churned)
- ✅ CSV export of the filtered list

### E. Sales management
- ✅ Sales transactions table
- ✅ Order details dialog
- ✅ Transaction status badges and filter
- ✅ Search by order number, customer or product
- ✅ Date-range filtering with presets (7D/30D/90D/1Y/All), custom dates and validation
- ✅ Sort by date or amount
- ✅ Summary metrics for the filtered set
- ✅ CSV export of the filtered set

### F. Subscription management
- ✅ Subscription plans (price, features, subscribers, MRR share)
- ✅ Active subscriptions
- ✅ Cancelled subscriptions (plus trialing, past due, all)
- ✅ Monthly recurring revenue, ARR and MRR trend chart
- ✅ Subscription statistics: churn rate (30-day), ARPU, cancellations in last 30 days

### G. Reports
- ✅ Revenue report (monthly, 3–24 months)
- ✅ Sales report (date range + status)
- ✅ Customer report (status + plan)
- ✅ Live previews and summary stats
- ✅ Export to CSV (UTF-8 with BOM, formula-injection safe)

### H. Settings
- ✅ User profile form with React Hook Form + Zod validation and inline errors
- ✅ Theme preferences (light / dark / system)
- ✅ Notification preferences (switches)
- ✅ Application settings (default analytics range, compact numbers, table density)
- ✅ Reset all preferences with confirmation dialog
- ✅ Settings persisted in `localStorage` and validated on load

### I. Additional
- ✅ Dark and light mode
- ✅ Responsive design (mobile drawer, responsive grids, columns hidden on small screens)
- ✅ Interactive dropdowns (theme menu, account menu, filters)
- ✅ Toast notifications
- ✅ Loading states (skeletons, stale-while-revalidate tables)
- ✅ Empty states
- ✅ Error handling (API errors with retry, route error boundary, 404, API 400/404/500 JSON errors)
- ✅ Form validation
- ✅ Reusable components and custom hooks
- ✅ Accessibility: skip link, labelled controls, keyboard-operable menus and dialogs, `aria-sort`, `aria-live` pagination, `role="alert"` errors, reduced-motion support

## Pending

- ⏳ `npm install` and dependency audit on a machine with internet access
- ⏳ `npm run typecheck`, `npm run lint`, `npm run build` against the real packages
- ⏳ Manual browser testing (navigation, buttons, responsive layouts) on the running app
- ⏳ Application screenshots in `screenshots/`
- ⏳ Push to GitHub and add the repository link
- ⏳ Deploy a live demo (e.g. Vercel)
- ⏳ Automated unit / end-to-end tests (Vitest, Playwright)

## Out of scope (by design for this frontend project)

- ➖ Real authentication and user accounts (the UI states this)
- ➖ Payment processing (transactions are mock data)
- ➖ Sending emails for notification preferences (the UI states this)
- ➖ Persistent database
