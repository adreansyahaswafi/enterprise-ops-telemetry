import { useEffect, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { ForbiddenPage } from '@/pages/ForbiddenPage';
import { useAuthStore } from '@/stores/authStore';
import type { Permission } from '@/features/authentication/permissions';
import { usePermission } from '@/features/authentication/usePermission';

/** Blocks signed-out access and ends the session when it expires. */
export function RequireAuth() {
  const session = useAuthStore((state) => state.session);
  const endReason = useAuthStore((state) => state.endReason);
  const signOut = useAuthStore((state) => state.signOut);
  const location = useLocation();

  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(() => signOut('expired'), session.expiresAt - Date.now());
    return () => clearTimeout(timer);
  }, [session, signOut]);

  if (!session) {
    // After a deliberate logout the next user starts fresh, not on the previous page.
    const from = endReason === 'logout' ? undefined : location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return <Outlet />;
}

export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  return usePermission(permission) ? children : <ForbiddenPage />;
}
