import { useMemo } from 'react';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/molecules/Card';
import { DateRangeField } from '@/components/molecules/DateRangeField';
import { QueryState } from '@/components/molecules/QueryState';
import { KPIGrid } from '@/components/organisms/KPIGrid';
import { StatusDonut } from '@/components/organisms/StatusDonut';
import { useFetch } from '@/hooks/useFetch';
import { usePreferencesStore } from '@/stores/preferencesStore';
import type { DashboardSummary } from '@/types/dashboard';

const number = (value: number | null | undefined, suffix = '') =>
  value === null || value === undefined ? '—' : `${value.toLocaleString('en')}${suffix}`;

export function DashboardPage() {
  const dateRange = usePreferencesStore((state) => state.dateRange);
  const setDateRange = usePreferencesStore((state) => state.setDateRange);
  const { data, error, isInitialLoading, isRefetching, refetch } = useFetch<DashboardSummary>({
    url: '/dashboard/summary',
    params: dateRange,
    // Show the cache at once, then check for changes.
    staleTime: 0,
  });

  const kpis = useMemo(() => {
    const period = data ? `${data.range.from} to ${data.range.to}` : 'Selected range';
    return [
      { label: 'Total equipment', value: number(data?.total), hint: 'Now' },
      { label: 'Active equipment', value: number(data?.statusCounts.ACTIVE), hint: 'Now' },
      { label: 'Under maintenance', value: number(data?.statusCounts.MAINTENANCE), hint: 'Now' },
      { label: 'Utilization', value: number(data?.utilization, '%'), hint: period },
      {
        label: 'Average productivity',
        value: number(data?.averageProductivity, ' units/h'),
        hint: period,
      },
      {
        label: 'Critical alerts',
        value: number(data?.criticalAlerts),
        hint: 'Open now',
        critical: Boolean(data?.criticalAlerts),
      },
    ];
  }, [data]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <div className="flex flex-wrap items-center gap-2">
          <DateRangeField value={dateRange} onChange={setDateRange} />
          <Button intent="secondary" disabled={isRefetching} onClick={() => void refetch()}>
            {isRefetching ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
      </div>

      {error && !data ? (
        <QueryState loading={false} error={error.message} onRetry={() => void refetch()}>
          {null}
        </QueryState>
      ) : (
        <>
          <KPIGrid items={kpis} loading={isInitialLoading} />
          <Card title="Equipment status">
            <QueryState
              loading={isInitialLoading}
              empty={data?.total === 0}
              onRetry={() => void refetch()}
            >
              {data && <StatusDonut counts={data.statusCounts} />}
            </QueryState>
          </Card>
        </>
      )}
    </section>
  );
}
