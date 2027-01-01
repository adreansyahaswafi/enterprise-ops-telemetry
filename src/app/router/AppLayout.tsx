import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { Button } from '@/components/atoms/Button';
import { Spinner } from '@/components/atoms/Spinner';
import { Navigation } from '@/components/organisms/Navigation';
import { DashboardLayout } from '@/components/templates/DashboardLayout';
import { can, ROLE_LABELS } from '@/features/authentication/permissions';
import { LiveControls } from '@/features/monitoring/LiveControls';
import { useMutation } from '@/hooks/useMutation';
import { useAuthStore } from '@/stores/authStore';
import { NAVIGATION } from './navigation';

export function AppLayout() {
  const user = useAuthStore((state) => state.session?.user);
  const signOut = useAuthStore((state) => state.signOut);
  // Sign out locally whether or not the server call succeeds.
  const logout = useMutation({ url: '/auth/logout' });

  if (!user) return null;

  return (
    <DashboardLayout
      navigation={
        <Navigation items={NAVIGATION.filter((item) => can(user.role, item.permission))} />
      }
      account={
        <div className="flex flex-wrap items-center gap-3">
          <LiveControls />
          <span className="text-sm text-ink-muted">
            {user.name} · {ROLE_LABELS[user.role]}
          </span>
          <Button
            intent="secondary"
            size="sm"
            disabled={logout.isPending}
            onClick={() => logout.mutate(undefined, { onSettled: () => signOut('logout') })}
          >
            Sign out
          </Button>
        </div>
      }
    >
      <Suspense fallback={<Spinner label="Loading page" />}>
        <Outlet />
      </Suspense>
    </DashboardLayout>
  );
}
