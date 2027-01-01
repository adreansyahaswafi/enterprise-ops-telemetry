import { useContext, type ReactNode } from 'react';
import { HeaderControls } from '@/components/templates/headerControls';

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Shown before the title, such as a back link. */
  leading?: ReactNode;
  /** Shown beside the title, such as a status. */
  badge?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, leading, badge, actions }: PageHeaderProps) {
  const { menu, controls } = useContext(HeaderControls);

  return (
    <header className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 md:-mx-6 md:px-6">
      <div className="flex items-center gap-3">
        {menu}
        {leading}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold">{title}</h1>
            {badge}
          </div>
          {subtitle && <p className="text-xs text-ink-muted">{subtitle}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {actions}
        {controls}
      </div>
    </header>
  );
}
