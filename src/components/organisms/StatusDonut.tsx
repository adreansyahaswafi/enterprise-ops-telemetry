import { memo } from 'react';
import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { StatusBadge } from '@/components/molecules/StatusBadge';
import { EQUIPMENT_STATUSES, type EquipmentStatus } from '@/types/equipment';
import { toLabel } from '@/utils/format';

export const StatusDonut = memo(function StatusDonut({
  counts,
}: {
  counts: Record<EquipmentStatus, number>;
}) {
  const data = EQUIPMENT_STATUSES.map((status) => ({
    name: toLabel(status),
    value: counts[status],
    fill: `var(--color-status-${status.toLowerCase()})`,
  }));

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div role="img" aria-label="Equipment by status" className="h-56 min-w-56 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius="60%"
              outerRadius="90%"
              isAnimationActive={false}
            />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* The legend carries the numbers, so the chart is not the only way to read them. */}
      <ul className="space-y-2 text-sm">
        {EQUIPMENT_STATUSES.map((status) => (
          <li key={status} className="flex items-center justify-between gap-4">
            <StatusBadge status={status} />
            <span className="font-medium">{counts[status].toLocaleString('en')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
});
