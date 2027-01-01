import { Card } from '@/components/molecules/Card';
import { QueryState } from '@/components/molecules/QueryState';
import type { UtilizationReport } from '@/types/dashboard';
import { cn } from '@/utils/cn';

interface SiteOverviewProps {
  rows: UtilizationReport['rows'];
  loading: boolean;
  error?: string;
  onRetry: () => void;
}

export function SiteOverview({ rows, loading, error, onRetry }: SiteOverviewProps) {
  const sorted = [...rows].sort((a, b) => b.utilization - a.utilization);
  const average = rows.reduce((sum, row) => sum + row.utilization, 0) / (rows.length || 1);
  const format = (value: number) => value.toLocaleString('en');

  if (!loading && !error && rows.length === 0) return null;

  return (
    <QueryState loading={loading} error={error} onRetry={onRetry}>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {sorted.map((row) => (
          <li
            key={row.group}
            className={cn(
              'space-y-1 rounded-lg border border-border bg-surface p-4 shadow-xs',
              row.utilization < average && 'border-status-maintenance/40',
            )}
          >
            <p className="font-display font-semibold">{row.group}</p>
            <p
              className={cn(
                'font-display text-2xl font-semibold tabular-nums',
                row.utilization < average && 'text-status-maintenance',
              )}
            >
              {row.utilization.toFixed(1)}%
            </p>
            <p className="text-xs text-ink-muted">
              {format(row.equipment)} units · {row.productivity.toFixed(0)} u/hr
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <Card title="Site capacity matrix" subtitle="Current status and averages for the range">
          <div className="overflow-auto rounded-lg border border-border">
            <table className="w-full min-w-max text-right text-sm">
              <thead className="bg-surface-low text-xs text-ink-muted">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Site</th>
                  <th className="px-4 py-3 font-medium">Active / total</th>
                  <th className="px-4 py-3 font-medium">Avg utilization</th>
                  <th className="px-4 py-3 font-medium">Avg productivity</th>
                  <th className="px-4 py-3 font-medium">Breakdowns</th>
                </tr>
              </thead>
              <tbody className="font-mono text-xs tabular-nums">
                {sorted.map((row) => (
                  <tr key={row.group} className="border-t border-border">
                    <th scope="row" className="px-4 py-3 text-left font-sans font-semibold">
                      {row.group}
                    </th>
                    <td className="px-4 py-3">
                      {format(row.active)} / {format(row.equipment)}
                    </td>
                    <td className="px-4 py-3">{row.utilization.toFixed(1)}%</td>
                    <td className="px-4 py-3">{row.productivity.toFixed(1)} u/hr</td>
                    <td className="px-4 py-3">{format(row.breakdowns)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </QueryState>
  );
}
