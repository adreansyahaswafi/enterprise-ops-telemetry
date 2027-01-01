import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface CardProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Card({ title, subtitle, actions, className, children }: CardProps) {
  return (
    <section
      className={cn(
        'space-y-4 rounded-lg border border-border bg-surface p-5 shadow-xs',
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          {subtitle && <p className="text-xs text-ink-muted">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
