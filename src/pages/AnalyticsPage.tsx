import { RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/molecules/Card';
import { DateRangeField } from '@/components/molecules/DateRangeField';
import { QueryState } from '@/components/molecules/QueryState';
import { SegmentedControl } from '@/components/molecules/SegmentedControl';
import { FilterToolbar } from '@/components/organisms/FilterToolbar';
import { GroupedBarChart } from '@/components/organisms/GroupedBarChart';
import { PageHeader } from '@/components/organisms/PageHeader';
import { SiteOverview } from '@/components/organisms/SiteOverview';
import { TrendChart } from '@/components/organisms/TrendChart';
import { EquipmentPicker, type Compared } from '@/features/dashboard/EquipmentPicker';
import { useFetch } from '@/hooks/useFetch';
import { usePreferencesStore } from '@/stores/preferencesStore';
import {
  GROUP_BY,
  INTERVALS,
  type GroupBy,
  type Interval,
  type ProductivityTrend,
  type UtilizationReport,
} from '@/types/dashboard';
import { CATEGORIES, SITES } from '@/types/equipment';
import { cn } from '@/utils/cn';

const ALL = 'all';
const SORTS = [
  { value: 'highest', label: 'Highest first' },
  { value: 'lowest', label: 'Lowest first' },
  { value: 'name', label: 'By name' },
];

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
const options = (values: readonly string[]) =>
  values.map((value) => ({ value, label: capitalize(value) }));

export function AnalyticsPage() {
  const dateRange = usePreferencesStore((state) => state.dateRange);
  const setDateRange = usePreferencesStore((state) => state.setDateRange);
  const [interval, setInterval] = useState<Interval>('daily');
  const [compared, setCompared] = useState<Compared[]>([]);
  const [filters, setFilters] = useState({
    groupBy: 'site' as GroupBy,
    site: ALL,
    category: ALL,
    sort: 'highest',
  });

  const trend = useFetch<ProductivityTrend>({
    url: '/dashboard/productivity',
    params: { ...dateRange, interval, ids: compared.map((item) => item.id).join(',') },
    staleTime: 0,
  });
  const utilization = useFetch<UtilizationReport>({
    url: '/dashboard/utilization',
    params: {
      ...dateRange,
      groupBy: filters.groupBy,
      site: filters.site === ALL ? undefined : filters.site,
      category: filters.category === ALL ? undefined : filters.category,
    },
    staleTime: 0,
  });

  // Every site, independent of the filters on the chart below.
  const sites = useFetch<UtilizationReport>({
    url: '/dashboard/utilization',
    params: { ...dateRange, groupBy: 'site' },
    staleTime: 0,
  });

  // Sorting a handful of groups needs no new request.
  const rows = useMemo(
    () =>
      [...(utilization.data?.rows ?? [])].sort((a, b) => {
        if (filters.sort === 'name') return a.group.localeCompare(b.group);
        const difference = b.utilization - a.utilization;
        return filters.sort === 'highest' ? difference : -difference;
      }),
    [utilization.data, filters.sort],
  );

  const refreshing = trend.isRefetching || utilization.isRefetching;

  return (
    <>
      <PageHeader
        title="Site Analytics"
        subtitle="Cross-site utilization, capacity and throughput"
        actions={
          <>
            <DateRangeField value={dateRange} onChange={setDateRange} />
            <Button
              intent="secondary"
              size="sm"
              aria-label="Refresh"
              disabled={refreshing}
              onClick={() => {
                void trend.refetch();
                void utilization.refetch();
                void sites.refetch();
              }}
            >
              <RefreshCw aria-hidden className={cn('size-4', refreshing && 'animate-spin')} />
            </Button>
          </>
        }
      />
      <section className="space-y-4 pt-4">
        <SiteOverview
          rows={sites.data?.rows ?? []}
          loading={sites.isInitialLoading}
          error={sites.error?.message}
          onRetry={() => void sites.refetch()}
        />

        <Card title="Productivity trend (units per hour)">
          <SegmentedControl
            label="Interval"
            value={interval}
            options={options(INTERVALS)}
            onChange={(value) => setInterval(value as Interval)}
          />
          <EquipmentPicker selected={compared} onChange={setCompared} />
          <QueryState
            loading={trend.isInitialLoading}
            error={trend.error?.message}
            empty={trend.data?.points.length === 0}
            onRetry={() => void trend.refetch()}
          >
            <TrendChart
              label="Productivity over time"
              data={trend.data?.points ?? []}
              xKey="period"
              series={trend.data?.series ?? []}
            />
          </QueryState>
        </Card>

        <Card title="Utilization (%)">
          <FilterToolbar
            filters={[
              {
                id: 'groupBy',
                label: 'Group by',
                value: filters.groupBy,
                options: GROUP_BY.map((value) => ({ value, label: `By ${value}` })),
              },
              {
                id: 'site',
                label: 'Site',
                value: filters.site,
                options: [{ value: ALL, label: 'All sites' }, ...options(SITES)],
              },
              {
                id: 'category',
                label: 'Category',
                value: filters.category,
                options: [{ value: ALL, label: 'All categories' }, ...options(CATEGORIES)],
              },
              { id: 'sort', label: 'Sort', value: filters.sort, options: SORTS },
            ]}
            onFilterChange={(id, value) => setFilters((current) => ({ ...current, [id]: value }))}
          />
          <QueryState
            loading={utilization.isInitialLoading}
            error={utilization.error?.message}
            empty={rows.length === 0}
            onRetry={() => void utilization.refetch()}
          >
            <GroupedBarChart
              label={`Utilization by ${filters.groupBy}`}
              data={rows}
              xKey="group"
              yKey="utilization"
              yLabel="Utilization %"
            />
          </QueryState>
        </Card>
      </section>
    </>
  );
}
