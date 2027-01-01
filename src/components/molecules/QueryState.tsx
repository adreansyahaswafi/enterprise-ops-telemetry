import type { ReactNode } from 'react';
import { Button } from '@/components/atoms/Button';
import { Skeleton } from '@/components/atoms/Skeleton';
import { Alert } from '@/components/molecules/Alert';

interface QueryStateProps {
  loading: boolean;
  error?: string;
  empty?: boolean;
  emptyMessage?: string;
  onRetry: () => void;
  children: ReactNode;
}

export function QueryState({
  loading,
  error,
  empty,
  emptyMessage = 'No data for these filters',
  onRetry,
  children,
}: QueryStateProps) {
  if (loading) return <Skeleton className="h-64 w-full" />;
  if (error) {
    return (
      <div className="space-y-3">
        <Alert>{error}</Alert>
        <Button intent="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  if (empty) return <p className="py-8 text-center text-sm text-ink-muted">{emptyMessage}</p>;
  return children;
}
