import { NavLink } from 'react-router';
import { cn } from '@/utils/cn';

export interface NavigationItem {
  to: string;
  label: string;
}

export function Navigation({ items }: { items: NavigationItem[] }) {
  return (
    <nav aria-label="Main" className="flex gap-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            cn(
              'rounded-md px-3 py-2 text-sm font-medium text-ink-muted hover:bg-canvas',
              isActive && 'bg-canvas text-primary',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
