# Technology Stack – InsightHub

Versions are the ranges declared in `package.json`. Run `npm ls --depth=0` after installing to see the exact resolved versions.

## Programming and markup languages

| Language | Where it is used | Why |
|---|---|---|
| **TypeScript 5.9** | All application code (`.ts` / `.tsx`), strict mode | Catches errors at compile time, documents data shapes (customers, transactions, API responses) and makes refactoring safe. No `any` is used in application code. |
| **HTML5** (via JSX) | Every component | Semantic elements (`nav`, `main`, `header`, `section`, `table`, `dl`, `time`, `fieldset`) give structure for accessibility and SEO. |
| **CSS3** | `src/app/globals.css` | Custom properties hold the design tokens; OKLCH colours give perceptually even light and dark palettes. |

## Frameworks and core libraries

| Technology | Version | Why it is used |
|---|---|---|
| **Next.js** (App Router) | 15.5 | File-based routing with nested layouts (the sidebar shell wraps every dashboard route), route handlers for the mock API (`src/app/api`), built-in loading/error/not-found conventions, font optimisation and production builds. |
| **React** | 19.1 | Component model for the whole UI. Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`, `useId`, `useSyncExternalStore`) power state, data fetching and accessibility IDs. |
| **Redux Toolkit** + **React Redux** | 2.9 / 9.2 | Shared, cross-page state: sidebar collapse, analytics range and comparison mode, customer and sales filters (preserved when navigating away and back), and user settings. Slices keep reducers small and typed; typed `useAppSelector` / `useAppDispatch` hooks prevent mistakes. |
| **Zod** | 3.25 | One schema validates API query parameters on the server (→ HTTP 400 on bad input), the settings profile form on the client, date ranges, and data restored from `localStorage`. Types are inferred from schemas, so validation and types never drift apart. |
| **React Hook Form** + **@hookform/resolvers** | 7.62 / 5.2 | Performant, uncontrolled form handling for the profile form, wired to Zod through `zodResolver`, with touched-based validation and dirty-state tracking. |
| **Recharts** | 3.2 | Declarative SVG charts (area, bar, stacked, composed, line, donut) with tooltips and legends. Colours come from CSS variables so charts follow the theme. |

## UI and styling

| Technology | Version | Why it is used |
|---|---|---|
| **Tailwind CSS** | 4.1 | Utility-first styling with a CSS-first theme (`@theme inline`) mapped to design tokens; consistent spacing and typography; responsive and dark variants. |
| **shadcn/ui** (pattern) | — | Accessible components copied into `src/components/ui` and owned by the project (button, card, badge, input, table, tabs, dialog/sheet, dropdown menu, switch, label, skeleton, toaster). `components.json` lets the shadcn CLI add more. |
| **Radix UI primitives** | 1.x / 2.x | The accessible behaviour beneath shadcn/ui: focus management, keyboard navigation and ARIA for dialogs, menus, tabs, switches and labels. |
| **class-variance-authority**, **clsx**, **tailwind-merge** | 0.7 / 2.1 / 3.3 | Typed component variants and conflict-free class merging (`cn()` helper). |
| **tw-animate-css** | 1.3 | Enter/exit animations for dialogs, menus and the mobile drawer. |
| **Lucide React** | 0.544 | Consistent, tree-shakeable SVG icon set. |
| **next-themes** | 0.4 | Light, dark and system themes without a flash of the wrong theme. |
| **Sonner** | 2.0 | Toast notifications for saves, exports and errors. |
| **Inter** (via `next/font`) | — | Self-hosted, optimised variable font for clean UI typography. |

## Data and API integration

| Technology | Why it is used |
|---|---|
| **Fetch API** | `src/services/api-client.ts` wraps `fetch` with typed responses, `AbortController` cancellation, and normalised `ApiError`s for network, HTTP and parsing failures. |
| **Next.js Route Handlers** | Serve the mock data over real HTTP, so the frontend code is the same as it would be against a production API. |
| **Seeded mock-data generator** | `src/lib/mock-data` creates realistic, internally consistent data from a fixed seed — no external service needed. |
| **localStorage** | Persists settings and sidebar state per browser, validated with Zod when read back. |

## Development tools

| Tool | Why it is used |
|---|---|
| **npm** | Package manager and script runner (`dev`, `build`, `start`, `lint`, `typecheck`, `verify`). |
| **ESLint 9** + `eslint-config-next` | Next.js core-web-vitals and TypeScript rules; `no-explicit-any` is an error. |
| **TypeScript compiler** (`tsc --noEmit`) | Stand-alone type checking. |
| **PostCSS** + `@tailwindcss/postcss` | Compiles Tailwind CSS during the Next.js build. |
| **Git** | Version control; the repository is initialised with an initial commit. |
| **VS Code** (recommended) | Editor with ESLint, Tailwind CSS IntelliSense and TypeScript support. |

## Deliberately not used

- **No UI kit beyond shadcn/ui** and **no extra state or data-fetching library** (React Query, SWR, Axios): the brief asks to avoid unnecessary dependencies, and a small typed `useApiQuery` hook plus Redux Toolkit covers the needs.
- **No authentication or payment SDKs**: they are not implemented, so the app does not pretend they exist.
