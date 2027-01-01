import { cn } from '@/utils/cn';

interface UtilizationBarsProps {
  rows: { group: string; utilization: number; equipment: number }[];
}

/** Bars below the average of the listed groups are highlighted. */
export function UtilizationBars({ rows }: UtilizationBarsProps) {
  const average = rows.reduce((sum, row) => sum + row.utilization, 0) / (rows.length || 1);

  return (
    <ul className="space-y-3">
      {rows.map((row) => {
        const below = row.utilization < average;
        return (
          <li key={row.group} className="space-y-1">
            <div className="flex justify-between gap-3 text-xs">
              <span>
                <span className="font-semibold">{row.group}</span>{' '}
                <span className="text-ink-muted">({row.equipment.toLocaleString('en')} units)</span>
              </span>
              <span className={cn('font-mono', below && 'text-status-maintenance')}>
                {row.utilization.toFixed(1)}%
                {below && <span className="sr-only">, below average</span>}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-surface-high">
              <div
                className={cn(
                  'h-full rounded-full',
                  below ? 'bg-status-maintenance' : 'bg-primary',
                )}
                style={{ width: `${row.utilization}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
