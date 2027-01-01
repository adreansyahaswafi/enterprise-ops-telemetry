import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/molecules/Card';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { KPIGrid } from '@/components/organisms/KPIGrid';
import { usePermission } from '@/features/authentication/usePermission';
import { useMonitoringStore } from '@/stores/monitoringStore';
import { formatDateTime } from '@/utils/format';

export function MonitoringPage() {
  const connection = useMonitoringStore((state) => state.connection);
  const metrics = useMonitoringStore((state) => state.metrics);
  const recent = useMonitoringStore((state) => state.recent);
  const stressing = useMonitoringStore((state) => state.stressing);
  const send = useMonitoringStore((state) => state.send);
  const canStress = usePermission('equipment:delete');
  const offline = connection !== 'open';
  const count = (value: number) => value.toLocaleString('en');

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Monitoring</h1>
        <div className="flex flex-wrap gap-2">
          <Button
            intent="secondary"
            disabled={offline}
            onClick={() => send({ type: 'disconnect' })}
          >
            Simulate disconnect
          </Button>
          {canStress && (
            <Button
              disabled={offline || stressing}
              onClick={() => {
                send({ type: 'stress' });
                useMonitoringStore.setState({ stressing: true });
              }}
            >
              {stressing ? 'Stress test running…' : 'Run 30 s stress test'}
            </Button>
          )}
        </div>
      </div>

      <KPIGrid
        items={[
          { label: 'Events per second', value: count(metrics.perSecond), hint: 'Last second' },
          { label: 'Events received', value: count(metrics.received), hint: 'Since connecting' },
          { label: 'Duplicates dropped', value: count(metrics.duplicates), hint: 'Same event id' },
          { label: 'Out of order dropped', value: count(metrics.stale), hint: 'Older timestamp' },
          {
            label: 'Batch apply time',
            value: `${metrics.lastFlushMs.toFixed(1)} ms`,
            hint: 'Last batch, every 500 ms',
          },
          {
            label: 'Event ids held',
            value: count(metrics.rememberedIds),
            hint: 'Capped at 10,000',
          },
        ]}
      />

      <Card title="Latest events">
        {recent.length === 0 ? (
          <p className="text-sm text-ink-muted">Waiting for events</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {recent.map((event, index) => (
              // A duplicate repeats its id, so the position is part of the key.
              <li key={`${event.eventId}-${index}`} className="flex flex-wrap items-center gap-3">
                <span className="w-24 font-medium">{event.equipmentId}</span>
                <StatusBadge status={event.status} />
                <span>{event.productivity.toFixed(1)} units/h</span>
                <span className="text-ink-muted">{formatDateTime(event.timestamp)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}
