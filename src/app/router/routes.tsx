import { lazy } from 'react';
import type { RouteObject } from 'react-router';
import { RequireAuth, RequirePermission } from './guards';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { AppLayout } from './AppLayout';

const AnalyticsPage = lazy(async () => ({
  default: (await import('@/pages/AnalyticsPage')).AnalyticsPage,
}));
const DashboardPage = lazy(async () => ({
  default: (await import('@/pages/DashboardPage')).DashboardPage,
}));
const EquipmentDetailPage = lazy(async () => ({
  default: (await import('@/pages/EquipmentDetailPage')).EquipmentDetailPage,
}));
const EquipmentPage = lazy(async () => ({
  default: (await import('@/pages/EquipmentPage')).EquipmentPage,
}));
const MonitoringPage = lazy(async () => ({
  default: (await import('@/pages/MonitoringPage')).MonitoringPage,
}));
const AccessPage = lazy(async () => ({
  default: (await import('@/pages/AccessPage')).AccessPage,
}));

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
          {
            path: '/equipment/:id',
            element: (
              <RequirePermission permission="equipment:view">
                <EquipmentDetailPage />
              </RequirePermission>
            ),
          },
          {
            path: '/monitoring',
            element: (
              <RequirePermission permission="dashboard:view">
                <MonitoringPage />
              </RequirePermission>
            ),
          },
          {
            path: '/access',
            element: (
              <RequirePermission permission="access:view">
                <AccessPage />
              </RequirePermission>
            ),
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
