# Enterprise Operations Monitoring Dashboard

A dashboard for operational managers who oversee equipment across several sites. It runs against a
seeded mock API with 10,000 equipment, 5 sites, 4 statuses and 30 days of history.

## Features

- **Authentication and roles:** simulated login, persisted session with expiry, protected routes,
  RBAC enforced by the API, handling of 401 and 403.
- **Dashboard and analytics:** six KPIs, status donut, productivity trend (daily, weekly, monthly,
  up to five equipment compared), utilization chart with grouping, filtering and sorting, global
  date range.
- **Equipment:** search, filters, multi-column sort (Shift-click), server-side pagination, column
  visibility, selection and bulk actions, detail with history and alerts, create, edit, delete,
  optimistic updates with rollback, conflict detection.
- **Real time:** WebSocket updates, pause and resume, reconnection with backoff, duplicate and
  out-of-order handling, a 1,000 events per second stress test.
- **Data table:** one generic, virtualized component used by several screens.
- **Interface:** light and dark theme, responsive layout with a navigation drawer on small screens,
  and an access page that shows the permission matrix to administrators.

## Stack

Vite, React 19, TypeScript (strict), React Router 7, TanStack Query, Table and Virtual, Zustand,
Tailwind CSS 4, shadcn/ui (on Base UI), Lucide icons, Recharts, React Hook Form, Zod, Fastify, Vitest, React Testing Library,
MSW, Playwright, ESLint, Prettier.

## Getting started

Requires Node 22.12 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API starts on port 4000.

| Account           | Role               | Access                                                                  |
| ----------------- | ------------------ | ----------------------------------------------------------------------- |
| admin@ops.test    | Administrator      | Everything, including delete, bulk actions, stress test and access page |
| manager@ops.test  | Operations Manager | Dashboard, analytics, monitoring, create and edit                       |
| operator@ops.test | Operator           | Dashboard, monitoring, read-only equipment                              |

Password for all three: `password123`.

### Configuration

Copy `.env.example` to `.env` to change it.

| Variable              | Default | Purpose                                     |
| --------------------- | ------- | ------------------------------------------- |
| `API_PORT`            | 4000    | Port of the API and target of the dev proxy |
| `MOCK_LATENCY_MS`     | 300     | Simulated latency                           |
| `SESSION_TTL_SECONDS` | 1800    | Lower it to demonstrate session expiry      |
| `SEED_DATE`           | today   | Last day of the generated history           |

To force an error, send the header `x-mock-error: 401|403|404|409|500` to any endpoint.

## Scripts

| Command                                                     | Purpose                                                          |
| ----------------------------------------------------------- | ---------------------------------------------------------------- |
| `npm run dev`                                               | Web app and API                                                  |
| `npm run build`                                             | Production build                                                 |
| `npm run typecheck`, `npm run lint`, `npm run format:check` | Static checks                                                    |
| `npm test`, `npm run coverage`                              | Unit, component and integration tests                            |
| `npm run e2e`                                               | Playwright (first run `npx playwright install chromium`)         |
| `npm run measure`                                           | Performance measurement, see the header of `scripts/measure.mjs` |

## Structure

```text
server/            Mock API: data, routes, simulation
src/app/           Router, guards, providers
src/components/    atoms, molecules, organisms, templates (props only)
src/features/      authentication, dashboard, equipment, monitoring
src/pages/         Screens
src/hooks/         useFetch, useMutation
src/services/      HTTP and WebSocket clients
src/stores/        Zustand stores
tests/client/      Unit, component and integration tests, mirroring src/
tests/server/      API tests, mirroring server/
tests/e2e/         Playwright tests
```

## Design

- **State:** server data in TanStack Query, client state in Zustand, list filters in the URL.
- **API:** REST plus one WebSocket. `useFetch` and `useMutation` wrap all requests.
- **Errors:** typed `ApiError`; each data region has loading, empty and error states with retry;
  failed optimistic writes roll back and say so.
- **Performance:** server-side querying and aggregation, table virtualization, lazy pages, event
  batching.
- **Security:** authorization enforced by the API; see the security document for the token storage
  trade-off.

### Why these libraries

| Library                    | Reason                                                      |
| -------------------------- | ----------------------------------------------------------- |
| TanStack Query             | Caching, cancellation, optimistic updates                   |
| Zustand                    | Small selectors, little boilerplate                         |
| TanStack Table and Virtual | Headless, so markup and styling stay ours                   |
| shadcn/ui on Base UI       | Accessible primitives as source files that we own and style |
| Recharts                   | Declarative charts that fit React composition               |
| Fastify                    | Small server with WebSocket support and in-process testing  |

## Documentation

- [Architecture](docs/architecture.md)
- [Technical decisions](docs/technical-decisions.md)
- [Performance report](docs/performance-report.md)
- [Testing strategy](docs/testing-strategy.md)
- [Security considerations](docs/security-considerations.md)
- [Limitations and future improvements](docs/future-improvements.md)

## AI usage disclosure

The candidate led the work and made the decisions, with heavy assistance from Claude Code (Claude
Sonnet 5.6), which did the implementation.

**Candidate**

- Set the direction: `useFetch` and `useMutation` wrappers based on a pattern from their own
  experience, and own reusable components on Tailwind.
- Decided the stack and solution design, by answering the design questions and accepting or
  adjusting the recommendations made by the AI.
- Provided the screen mockups and the "Axis Telemetry" design system (Google Stitch).
- Controlled delivery in vertical slices, decided when each was committed, and reported defects to
  be fixed.
- States that they understand the implementation and can explain it.

**AI (Claude Code)**

- Proposed options for the stack and design.
- Wrote the application code, mock API, documentation and tests (unit, component, integration and
  end-to-end).
- Ran the type check, lint, tests, coverage and scripted browser checks.
