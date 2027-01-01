import {
  Bot,
  CircleCheck,
  Gauge,
  RefreshCw,
  TrendingUp,
  TriangleAlert,
  Wrench,
} from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/molecules/Card';
import { DateRangeField } from '@/components/molecules/DateRangeField';
import { QueryState } from '@/components/molecules/QueryState';
import { KPIGrid } from '@/components/organisms/KPIGrid';
import { PageHeader } from '@/components/organisms/PageHeader';
import { StatusDonut } from '@/components/organisms/StatusDonut';
import { usePermission } from '@/features/authentication/usePermission';
import { FleetOverview } from '@/features/dashboard/FleetOverview';
import { LiveStream } from '@/features/monitoring/LiveStream';
import { useFetch } from '@/hooks/useFetch';
import { usePreferencesStore } from '@/stores/preferencesStore';
import type { DashboardSummary } from '@/types/dashboard';
import { cn } from '@/utils/cn';

const number = (value: number | null | undefined, suffix = '') =>
  value === null || value === undefined ? '—' : `${value.toLocaleString('en')}${suffix}`;

const share = (part = 0, total = 0) => (total ? `${((part / total) * 100).toFixed(1)}%` : '—');

export function DashboardPage() {
  const dateRange = usePreferencesStore((state) => state.dateRange);
  const setDateRange = usePreferencesStore((state) => state.setDateRange);
  const canAnalyse = usePermission('analytics:view');
  const { data, error, isInitialLoading, isRefetching, refetch } = useFetch<DashboardSummary>({
    url: '/dashboard/summary',
    params: dateRange,
    // Show the cache at once, then check for changes.
    staleTime: 0,
  });

  const kpis = useMemo(() => {
    const period = data ? `${data.range.from} to ${data.range.to}` : 'Selected range';
    const counts = data?.statusCounts;
    return [
      { label: 'Total equipment', value: number(data?.total), hint: 'Now', icon: Bot },
      {
        label: 'Active equipment',
        value: number(counts?.ACTIVE),
        hint: `${share(counts?.ACTIVE, data?.total)} of fleet now`,
        icon: CircleCheck,
        tone: 'positive' as const,
      },
      {
        label: 'Under maintenance',
        value: number(counts?.MAINTENANCE),
        hint: `${share(counts?.MAINTENANCE, data?.total)} of fleet now`,
        icon: Wrench,
        tone: 'warning' as const,
      },
      { label: 'Utilization', value: number(data?.utilization, '%'), hint: period, icon: Gauge },
      {
        label: 'Average productivity',
        value: number(data?.averageProductivity, ' u/hr'),
        hint: period,
        icon: TrendingUp,
      },
      {
        label: 'Critical alerts',
        value: number(data?.criticalAlerts),
        hint: 'Open now',
        icon: TriangleAlert,
        tone: data?.criticalAlerts ? ('critical' as const) : ('default' as const),
      },
    ];
  }, [data]);

  return (
    <>
      <PageHeader
        title="Operational Dashboard"
        subtitle={data ? `5 sites · ${number(data.total)} monitored assets` : undefined}
        actions={
          <>
            <DateRangeField value={dateRange} onChange={setDateRange} />
            <Button
              intent="secondary"
              size="sm"
              aria-label="Refresh"
              disabled={isRefetching}
              onClick={() => void refetch()}
            >
              <RefreshCw aria-hidden className={cn('size-4', isRefetching && 'animate-spin')} />
            </Button>
          </>
        }
      />
      <section className="space-y-4 pt-4">
        {error && !data ? (
          <QueryState loading={false} error={error.message} onRetry={() => void refetch()}>
            {null}
          </QueryState>
        ) : (
          <>
            <KPIGrid items={kpis} loading={isInitialLoading} />
            <div className="grid gap-4 xl:grid-cols-3">
              <Card title="Equipment status" subtitle="Real-time fleet distribution">
                <QueryState
                  loading={isInitialLoading}
                  empty={data?.total === 0}
                  onRetry={() => void refetch()}
                >
                  {data && <StatusDonut counts={data.statusCounts} />}
                </QueryState>
              </Card>
              {canAnalyse && <FleetOverview dateRange={dateRange} />}
              <Card
                title="Live status stream"
                subtitle="Latest equipment events"
                className="xl:col-span-1"
                actions={
                  <Link to="/monitoring" className="text-xs font-semibold text-primary">
                    View stream
                  </Link>
                }
              >
                <LiveStream />
              </Card>
            </div>
          </>
        )}
      </section>
    </>
  );
}
