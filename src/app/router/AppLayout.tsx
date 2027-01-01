import { LogOut, Moon, Sun } from 'lucide-react';
import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { Button } from '@/components/atoms/Button';
import { Spinner } from '@/components/atoms/Spinner';
import { Navigation } from '@/components/organisms/Navigation';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { can, ROLE_LABELS } from '@/features/authentication/permissions';
import { CriticalNotification, LiveControls } from '@/features/monitoring/LiveControls';
import { useLiveUpdates } from '@/features/monitoring/useLiveUpdates';
import { useMutation } from '@/hooks/useMutation';
import { useAuthStore } from '@/stores/authStore';
import { usePreferencesStore } from '@/stores/preferencesStore';
import { NAVIGATION } from './navigation';

export function AppLayout() {
  const user = useAuthStore((state) => state.session?.user);
  const signOut = useAuthStore((state) => state.signOut);
  const theme = usePreferencesStore((state) => state.theme);
  const toggleTheme = usePreferencesStore((state) => state.toggleTheme);
  // Sign out locally whether or not the server call succeeds.
  const logout = useMutation({ url: '/auth/logout' });
  // Lives here, not in a page header, so that changing page keeps the connection.
  useLiveUpdates();

  if (!user) return null;
  const items = NAVIGATION.filter((item) => can(user.role, item.permission));

  return (
    <DashboardLayout
      navigation={(close) => <Navigation items={items} onNavigate={close} />}
      controls={
        <>
          <LiveControls />
          <Button
            intent="secondary"
            size="sm"
            aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <Sun aria-hidden className="size-4" />
            ) : (
              <Moon aria-hidden className="size-4" />
            )}
          </Button>
        </>
      }
      account={
        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center gap-2.5 rounded-md bg-surface-low p-2">
            <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-on-primary">
              {user.name
                .split(' ')
                .map((part) => part[0])
                .join('')}
            </span>
            <span className="leading-tight">
              <span className="block text-xs font-semibold">{user.name}</span>
              <span className="block text-xs text-ink-muted">{ROLE_LABELS[user.role]}</span>
            </span>
          </div>
          <Button
            intent="secondary"
            size="sm"
            className="w-full"
            disabled={logout.isPending}
            onClick={() => logout.mutate(undefined, { onSettled: () => signOut('logout') })}
          >
            <LogOut aria-hidden className="size-4" />
            Sign out
          </Button>
        </div>
      }
    >
      <Suspense fallback={<Spinner label="Loading page" />}>
        <Outlet />
      </Suspense>
      <CriticalNotification />
    </DashboardLayout>
  );
}
