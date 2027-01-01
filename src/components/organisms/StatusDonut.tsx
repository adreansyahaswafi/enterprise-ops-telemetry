import { memo } from 'react';
import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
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
  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <div className="space-y-4">
      <div role="img" aria-label="Equipment by status" className="relative h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius="72%"
              outerRadius="92%"
              stroke="var(--color-surface)"
              isAnimationActive={false}
            />
            {/* Above the centre total, which is positioned over the chart. */}
            <Tooltip wrapperStyle={{ zIndex: 10 }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="font-display text-2xl font-semibold tabular-nums">
            {total.toLocaleString('en')}
          </span>
          <span className="text-xs text-ink-muted">Total assets</span>
        </div>
      </div>
      {/* The legend carries the numbers, so the chart is not the only way to read them. */}
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-2 border-t border-border pt-3">
        {data.map((entry) => (
          <li
            key={entry.name}
            className="flex items-center justify-between gap-2 rounded-md bg-surface-low px-2 py-1.5 text-xs"
          >
            <span className="flex items-center gap-1.5 font-medium uppercase">
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ background: entry.fill }}
              />
              {entry.name}
            </span>
            <span className="font-mono tabular-nums">{entry.value.toLocaleString('en')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
});
