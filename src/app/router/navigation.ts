import { Bot, ChartColumn, LayoutDashboard, Radio, ShieldCheck } from 'lucide-react';
import type { NavigationItem } from '@/components/organisms/Navigation';
import type { Permission } from '@/features/authentication/permissions';

export const NAVIGATION: (NavigationItem & { permission: Permission })[] = [
  {
    to: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    section: 'Operations',
    permission: 'dashboard:view',
  },
  {
    to: '/equipment',
    label: 'Equipment',
    icon: Bot,
    section: 'Operations',
    permission: 'equipment:view',
  },
  {
    to: '/monitoring',
    label: 'Live Stream',
    icon: Radio,
    section: 'Operations',
    permission: 'dashboard:view',
  },
  {
    to: '/analytics',
    label: 'Site Analytics',
    icon: ChartColumn,
    section: 'Operations',
    permission: 'analytics:view',
  },
  {
    to: '/access',
    label: 'Access & RBAC',
    icon: ShieldCheck,
    section: 'Governance',
    permission: 'access:view',
  },
];
