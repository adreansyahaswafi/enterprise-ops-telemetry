import type { RouteObject } from 'react-router';
import { RequireAuth, RequirePermission } from './guards';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { EquipmentPage } from '@/pages/EquipmentPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { AppLayout } from './AppLayout';

export const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: '/',
            element: (
              <RequirePermission permission="dashboard:view">
                <DashboardPage />
              </RequirePermission>
            ),
          },
          {
            path: '/analytics',
            element: (
              <RequirePermission permission="analytics:view">
                <AnalyticsPage />
              </RequirePermission>
            ),
          },
          {
            path: '/equipment',
            element: (
              <RequirePermission permission="equipment:view">
                <EquipmentPage />
              </RequirePermission>
            ),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
