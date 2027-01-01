# Technical decisions

## ADR-1: TanStack Query for server data, Zustand for client state

- **Context:** Most state comes from the server. A little is local to the client.
- **Alternatives:** Redux Toolkit with RTK Query; React context.
- **Decision:** TanStack Query behind the `useFetch` and `useMutation` wrappers, and small Zustand
  stores.
- **Rationale:** Caching, cancellation and optimistic updates come with the query library. Zustand
  selectors limit renders without reducer boilerplate.
- **Consequences:** Two state tools to learn. The wrappers expose only what the app uses.

## ADR-2: A Node mock server instead of MSW in the browser

- **Context:** The app needs REST, a live stream and concurrent editing.
- **Alternatives:** MSW service worker; JSON Server.
- **Decision:** Fastify with a WebSocket route. MSW is used in component and integration tests.
- **Rationale:** With MSW in the browser each tab has its own data, so conflicts between two people
  cannot happen. A real server can also drop a connection.
- **Consequences:** Two processes in development, and no static-only deployment.

## ADR-3: Version numbers for concurrency, and telemetry outside them

- **Context:** Two people may edit one record while the equipment reports every few seconds.
- **Alternatives:** Last write wins; locking; a version that every change bumps.
- **Decision:** User edits send the version they started from and get 409 with the current record if
  it moved. Equipment events do not change the version.
- **Rationale:** If telemetry bumped the version, almost every save would conflict.
- **Consequences:** The editor keeps a live status the user did not touch. Bulk actions skip the
  check on purpose, because the client does not hold a version for every selected row.

## ADR-4: Batch and coalesce events, refetch after a gap

- **Context:** Up to 1,000 events per second, with repeats and out-of-order delivery.
- **Alternatives:** Apply each event as it arrives; replay missed events after reconnecting.
- **Decision:** De-duplicate by id, drop older timestamps, keep the latest per equipment and apply
  every 500 ms. After a pause or reconnect, refetch.
- **Rationale:** Work depends on the number of batches, not of events. A refetch is simpler and
  cannot drift from the server.
- **Consequences:** The screen lags by up to 500 ms. Events missed while disconnected are not
  listed.

## ADR-5: Server-side querying and aggregation, virtualization in the table

- **Context:** 10,000 equipment and 300,000 history points.
- **Alternatives:** Load everything and compute in the browser.
- **Decision:** The server filters, sorts, paginates and aggregates. The table renders only visible
  rows above 100 rows.
- **Rationale:** Transfers and browser work stay proportional to what is shown.
- **Consequences:** Every filter change is a request. Page sizes up to 10,000 remain available to
  demonstrate virtualization, at about 2 MB per request.

## ADR-6: Own components on Radix primitives and Tailwind

- **Context:** The shared interface must follow Atomic Design and be fully adjustable.
- **Alternatives:** A complete component library; writing every widget from scratch.
- **Decision:** Own atoms and molecules, with Radix for dialog, select and menu, `cva` for variants.
- **Rationale:** Focus handling and keyboard support are hard to get right. Appearance stays ours.
- **Consequences:** More code to maintain than with a finished library.

## ADR-7: Session token in localStorage

- **Context:** The session must survive a reload and stay consistent between tabs.
- **Alternatives:** In memory only; HttpOnly cookie.
- **Decision:** localStorage, with an expiry time.
- **Rationale:** The mock has no backend-for-frontend to own a cookie.
- **Consequences:** Readable by any script on the page. See `security-considerations.md`.
