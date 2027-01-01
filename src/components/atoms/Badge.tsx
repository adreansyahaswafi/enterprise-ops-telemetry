import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

const badge = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide uppercase before:size-1.5 before:rounded-full before:bg-current',
  {
    variants: {
      tone: {
        active: 'bg-status-active-soft text-status-active',
        idle: 'bg-status-idle-soft text-status-idle',
        maintenance: 'bg-status-maintenance-soft text-status-maintenance',
        breakdown: 'bg-status-breakdown-soft text-status-breakdown',
      },
    },
    defaultVariants: { tone: 'idle' },
  },
);

export type BadgeTone = NonNullable<VariantProps<typeof badge>['tone']>;

type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badge>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badge({ tone }), className)} {...props} />;
}
