import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-md border border-border bg-surface-low px-3 text-sm focus-visible:outline-2 focus-visible:outline-primary aria-invalid:border-status-breakdown',
        className,
      )}
      {...props}
    />
  );
}
