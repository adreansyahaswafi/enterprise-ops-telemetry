import { memo } from 'react';
import { KpiCard, type Kpi } from '@/components/molecules/KpiCard';
import { cn } from '@/utils/cn';

interface KPIGridProps {
  items: Kpi[];
  loading?: boolean;
  /** Cards per row on a wide screen. */
  columns?: 4 | 6;
}

export const KPIGrid = memo(function KPIGrid({ items, loading, columns = 6 }: KPIGridProps) {
  return (
    <dl
      className={cn(
        'grid grid-cols-2 gap-4 md:grid-cols-3',
        columns === 6 ? 'xl:grid-cols-6' : 'xl:grid-cols-4',
      )}
    >
      {items.map((item) => (
        <KpiCard key={item.label} {...item} loading={loading} />
      ))}
    </dl>
  );
});
