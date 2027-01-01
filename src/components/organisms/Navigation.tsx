import type { LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router';
import { cn } from '@/utils/cn';

export interface NavigationItem {
  to: string;
  label: string;
  icon: LucideIcon;
  section: string;
}

export function Navigation({
  items,
  onNavigate,
}: {
  items: NavigationItem[];
  onNavigate?: () => void;
}) {
  const sections = [...new Set(items.map((item) => item.section))];

  return (
    <nav aria-label="Main" className="space-y-5">
      {sections.map((section) => (
        <div key={section} className="space-y-1">
          <p className="px-3 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
            {section}
          </p>
          {items
            .filter((item) => item.section === section)
            .map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-md px-3 py-2 font-medium text-ink-muted hover:bg-surface-low',
                    isActive && 'bg-primary-soft text-primary hover:bg-primary-soft',
                  )
                }
              >
                <Icon aria-hidden className="size-4" />
                {label}
              </NavLink>
            ))}
        </div>
      ))}
    </nav>
  );
}
