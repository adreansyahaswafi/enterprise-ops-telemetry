# Testing strategy

| Layer       | Tool                                    | What it covers                                                                                                                 |
| ----------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Unit        | Vitest                                  | Permissions, validation, URL parameters, aggregation, event de-duplication and ordering, conflict detection, reconnect backoff |
| API         | Vitest with `app.inject`                | Authentication, RBAC, querying, writes, 409, WebSocket authentication                                                          |
| Component   | React Testing Library                   | DataTable states, sorting, selection, virtualization                                                                           |
| Integration | React Testing Library with MSW          | Routes and guards, session expiry, cache invalidation, optimistic rollback, conflicts, dashboard filters, live updates         |
| End to end  | Playwright (Chromium), production build | Login and navigation, theme switch, search and filter, create, failed update, unauthorized access, conflict between two tabs   |

## Layout

Tests live apart from the source, in folders that mirror it: `tests/client/` for `src/` (screen-level
flows in `tests/client/integration/`), `tests/server/` for `server/` and `tests/e2e/` for Playwright.
Shared setup is in `tests/setup.ts`.

## Commands

```bash
npm test          # unit, API, component and integration
npm run coverage  # the same, with coverage; fails below 80% statements
npx playwright install chromium   # once
npm run e2e
```

## Coverage

Measured over business logic (server data, routes, auth and simulation; client features, hooks,
services, stores and utilities): **89.6% statements, 80.7% branches**. Presentation components are
covered by behaviour tests and are not part of the threshold.

## Reproducibility

Data is generated from a fixed seed. End-to-end tests also fix `SEED_DATE` and start their own
servers on ports 4100 and 4173, so they do not reuse a running development server.

## Gaps

- No visual regression or automated accessibility tests.
- End-to-end tests run in Chromium only.
- The stress test is a measurement script (`npm run measure`), not a pass or fail test.
- There is no CI pipeline yet.
