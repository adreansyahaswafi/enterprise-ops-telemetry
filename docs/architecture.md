# Architecture

## High-level view

```mermaid
flowchart LR
  subgraph Browser
    UI[React pages and components]
    Query[TanStack Query cache]
    Stores[Zustand stores]
    Live[Live update hook]
  end
  subgraph Mock["Mock API (Fastify)"]
    REST[REST routes]
    WS[WebSocket route]
    Sim[Event simulator]
    Repo[(In-memory repository)]
  end
  UI --> Query
  UI --> Stores
  Query -- HTTP --> REST
  WS -- events --> Live
  Live -- batched writes --> Query
  REST --> Repo
  Sim --> Repo
  Sim --> WS
```

## Atomic Design hierarchy

`components/ui/` holds the shadcn/ui files (built on Base UI). Atoms and molecules wrap them.

| Level     | Components                                                                                                                                                                                                                  | Rule                                |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Atoms     | Button, Input, Checkbox, Badge, Spinner, Skeleton                                                                                                                                                                           | One element, no behaviour beyond it |
| Molecules | Brand, SearchField, SelectField, SegmentedControl, FormField, PaginationControl, ColumnVisibilityMenu, DateRangeField, Dialog, ConfirmDialog, Alert, Card, KpiCard, QueryState, StatusBadge, ConnectionStatus, Notification | Combine atoms for one task          |
| Organisms | DataTable, EquipmentTable, FilterToolbar, PageHeader, Navigation, KPIGrid, EquipmentForm, ConflictDialog, StatusDonut, TrendChart, GroupedBarChart, UtilizationBars, SiteOverview, column sets (equipment, alert, event)    | A whole region of a page            |
| Templates | DashboardLayout, DetailLayout                                                                                                                                                                                               | Layout with slots                   |
| Pages     | Login, Dashboard, Analytics, Equipment, EquipmentDetail, Monitoring, Access, Forbidden, NotFound                                                                                                                            | Fetch data and wire it together     |

Everything in `components/` receives data through props. ESLint rejects imports from `features`,
`services`, `stores` and `pages` inside that folder.

### Organisms reused across pages

| Organism      | Used by                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| DataTable     | Equipment list (through EquipmentTable), equipment detail (alerts), monitoring event log, dashboard live stream |
| FilterToolbar | Equipment list, Analytics                                                                                       |
| KPIGrid       | Dashboard, Monitoring, equipment detail                                                                         |
| TrendChart    | Dashboard, Analytics, equipment detail                                                                          |

## Dependencies

```mermaid
flowchart TD
  app[app: router, providers] --> pages
  app --> features
  pages --> features
  pages --> components
  features --> components
  features --> hooks
  features --> services
  features --> stores
  pages --> hooks
  hooks --> services
  components --> shared[types and utils]
  services --> shared
  server[server] --> shared
  server --> rules[features/authentication: permissions, schema]
```

- The API client does not import the auth store. The app layer injects the token reader and the
  401 handler with `configureApiAuth`.
- `stores/monitoringStore.ts` imports two types from `features` and `services`. It is a type-only
  dependency, but it points the wrong way and should move to `types/`.
- The mock API imports the permission matrix and the validation schemas, so client and server cannot
  drift apart.

## Data flow

1. A page reads filters from the URL or a store and calls `useFetch` with them. They are part of the
   query key, so a change refetches.
2. A write goes through `useMutation`. Where it is optimistic, it cancels in-flight reads, takes a
   snapshot, patches the cache and restores the snapshot on failure. It refetches either way.
3. Live events are de-duplicated, ordered and coalesced, then written into the same cache every
   500 ms.

## State management

| State                                 | Where                  | Why                                    |
| ------------------------------------- | ---------------------- | -------------------------------------- |
| Server data                           | TanStack Query         | Caching, invalidation, cancellation    |
| Session                               | Zustand, persisted     | Survives reload, shared between tabs   |
| Column visibility, date range, theme  | Zustand, persisted     | User preferences across pages          |
| Connection and live metrics           | Zustand, not persisted | High-frequency, read by few components |
| Equipment list filters, sort, page    | URL                    | Shareable, works with back and forward |
| Analytics filters, selection, dialogs | Component state        | Local to one screen                    |

## Theming

The visual design ("Axis Telemetry") is expressed as Tailwind `@theme` tokens in `src/index.css`.
Dark mode overrides the same CSS variables under `.dark`, so components and charts do not branch on
the theme.
