import { Button } from '@/components/atoms/Button';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { EQUIPMENT_STATUSES } from '@/types/equipment';

/** Temporary style preview. Slice 2 replaces it with the router and login. */
export function App() {
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-8">
      <h1 className="text-2xl font-semibold">Operations Monitoring</h1>
      <section className="space-y-4 rounded-lg border border-border bg-surface p-6">
        <p className="text-sm text-ink-muted">Design tokens and base components</p>
        <div className="flex flex-wrap gap-2">
          <Button>Primary</Button>
          <Button intent="secondary">Secondary</Button>
          <Button intent="danger">Delete</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {EQUIPMENT_STATUSES.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
      </section>
    </main>
  );
}
