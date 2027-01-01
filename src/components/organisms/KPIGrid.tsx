import { memo } from 'react';
import { KpiCard, type Kpi } from '@/components/molecules/KpiCard';

export const KPIGrid = memo(function KPIGrid({
  items,
  loading,
}: {
  items: Kpi[];
  loading?: boolean;
}) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {items.map((item) => (
        <KpiCard key={item.label} {...item} loading={loading} />
      ))}
    </dl>
  );
});
