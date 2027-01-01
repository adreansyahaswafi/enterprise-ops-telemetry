import type { LucideIcon } from 'lucide-react';
import { Skeleton } from '@/components/atoms/Skeleton';
import { cn } from '@/utils/cn';

export interface Kpi {
  label: string;
  value: string;
  /** Says what or which period the value describes. */
  hint: string;
  icon?: LucideIcon;
  tone?: 'default' | 'positive' | 'warning' | 'critical';
}

const HINT = {
  default: 'text-ink-muted',
  positive: 'text-status-active',
  warning: 'text-status-maintenance',
  critical: 'text-status-breakdown',
};

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
  loading,
}: Kpi & { loading?: boolean }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 shadow-xs',
        tone === 'critical' && 'border-status-breakdown/40',
      )}
    >
      <dt className="flex items-start justify-between gap-2 text-xs font-medium text-ink-muted">
        {label}
        {Icon && <Icon aria-hidden className={cn('size-4 shrink-0', HINT[tone])} />}
      </dt>
      <dd
        className={cn(
          'font-display text-2xl font-semibold tabular-nums',
          tone === 'critical' && 'text-status-breakdown',
        )}
      >
        {loading ? <Skeleton className="my-1 h-6 w-20" /> : value}
      </dd>
      <dd className={cn('text-xs', HINT[tone])}>{hint}</dd>
    </div>
  );
}
