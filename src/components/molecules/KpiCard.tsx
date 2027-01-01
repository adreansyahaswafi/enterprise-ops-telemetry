import { Skeleton } from '@/components/atoms/Skeleton';
import { cn } from '@/utils/cn';

export interface Kpi {
  label: string;
  value: string;
  /** Says which period the value describes. */
  hint: string;
  critical?: boolean;
}

export function KpiCard({ label, value, hint, critical, loading }: Kpi & { loading?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className={cn('mt-1 text-2xl font-semibold', critical && 'text-status-breakdown')}>
        {loading ? <Skeleton className="my-1 h-6 w-20" /> : value}
      </dd>
      <dd className="text-xs text-ink-muted">{hint}</dd>
    </div>
  );
}
