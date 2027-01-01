import { useMemo } from 'react';
import { Card } from '@/components/molecules/Card';
import { QueryState } from '@/components/molecules/QueryState';
import { TrendChart } from '@/components/organisms/TrendChart';
import { UtilizationBars } from '@/components/organisms/UtilizationBars';
import { useFetch } from '@/hooks/useFetch';
import type { DateRangeFilter } from '@/stores/preferencesStore';
import type { ProductivityTrend, UtilizationReport } from '@/types/dashboard';

/** Trend and site utilization on the dashboard, for roles that may see analytics. */
export function FleetOverview({ dateRange }: { dateRange: DateRangeFilter }) {
  const trend = useFetch<ProductivityTrend>({
    url: '/dashboard/productivity',
    params: { ...dateRange, interval: 'daily' },
    staleTime: 0,
  });
  const sites = useFetch<UtilizationReport>({
    url: '/dashboard/utilization',
    params: { ...dateRange, groupBy: 'site' },
    staleTime: 0,
  });
  const rows = useMemo(
    () => [...(sites.data?.rows ?? [])].sort((a, b) => b.utilization - a.utilization),
    [sites.data],
  );

  return (
    <>
      <Card
        title="Productivity trend"
        subtitle="Fleet average, units per hour"
        className="xl:col-span-2"
      >
        <QueryState
          loading={trend.isInitialLoading}
          error={trend.error?.message}
          empty={trend.data?.points.length === 0}
          onRetry={() => void trend.refetch()}
        >
          <TrendChart
            label="Fleet productivity over time"
            data={trend.data?.points ?? []}
            xKey="period"
            series={trend.data?.series ?? []}
          />
        </QueryState>
      </Card>
      <Card
        title="Utilization by site"
        subtitle="Below-average sites are highlighted"
        className="xl:col-span-2"
      >
        <QueryState
          loading={sites.isInitialLoading}
          error={sites.error?.message}
          empty={rows.length === 0}
          onRetry={() => void sites.refetch()}
        >
          <UtilizationBars rows={rows} />
        </QueryState>
      </Card>
    </>
  );
}
