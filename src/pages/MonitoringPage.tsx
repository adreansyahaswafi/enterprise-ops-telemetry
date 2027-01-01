import { Unplug, Zap } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/molecules/Card';
import { DataTable } from '@/components/organisms/DataTable';
import { eventColumns, type EventRow } from '@/components/organisms/eventColumns';
import { KPIGrid } from '@/components/organisms/KPIGrid';
import { PageHeader } from '@/components/organisms/PageHeader';
import { usePermission } from '@/features/authentication/usePermission';
import { useRecentEvents } from '@/features/monitoring/useRecentEvents';
import { useMonitoringStore } from '@/stores/monitoringStore';

const getKey = (row: EventRow) => row.key;

export function MonitoringPage() {
  const connection = useMonitoringStore((state) => state.connection);
  const metrics = useMonitoringStore((state) => state.metrics);
  const stressing = useMonitoringStore((state) => state.stressing);
  const send = useMonitoringStore((state) => state.send);
  const recent = useRecentEvents();
  const canStress = usePermission('equipment:delete');
  const offline = connection !== 'open';
  const count = (value: number) => value.toLocaleString('en');

  return (
    <>
      <PageHeader
        title="Real-Time Monitoring"
        subtitle="WebSocket telemetry stream · 2 s cadence and 1,000 events/s stress test"
        actions={
          <>
            <Button
              intent="secondary"
              size="sm"
              disabled={offline}
              onClick={() => send({ type: 'disconnect' })}
            >
              <Unplug aria-hidden className="size-3.5" />
              Simulate disconnect
            </Button>
            {canStress && (
              <Button
                size="sm"
                disabled={offline || stressing}
                onClick={() => {
                  send({ type: 'stress' });
                  useMonitoringStore.setState({ stressing: true });
                }}
              >
                <Zap aria-hidden className="size-3.5" />
                {stressing ? 'Stress test running…' : 'Run 30 s stress test'}
              </Button>
            )}
          </>
        }
      />
      <section className="space-y-4 pt-4">
        <KPIGrid
          items={[
            { label: 'Events per second', value: count(metrics.perSecond), hint: 'Last second' },
            { label: 'Events received', value: count(metrics.received), hint: 'Since connecting' },
            {
              label: 'Duplicates dropped',
              value: count(metrics.duplicates),
              hint: 'Same event id',
            },
            { label: 'Out of order dropped', value: count(metrics.stale), hint: 'Older timestamp' },
            {
              label: 'Batch apply time',
              value: `${metrics.lastFlushMs.toFixed(1)} ms`,
              hint: 'Last batch, every 500 ms',
              tone: 'positive',
            },
            {
              label: 'Event ids held',
              value: count(metrics.rememberedIds),
              hint: 'Capped at 10,000',
            },
          ]}
        />
        <Card title="Live telemetry event log" subtitle="The 20 most recent events are kept">
          <DataTable<EventRow>
            columns={eventColumns}
            data={recent}
            getRowId={getKey}
            emptyMessage="Waiting for events"
          />
        </Card>
      </section>
    </>
  );
}
