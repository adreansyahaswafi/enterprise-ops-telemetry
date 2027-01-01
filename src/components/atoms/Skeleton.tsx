import { cn } from '@/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return <span className={cn('block h-4 animate-pulse rounded bg-border', className)} />;
}
