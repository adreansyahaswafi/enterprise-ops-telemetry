import type { Permission } from '@/features/authentication/permissions';

export const NAVIGATION: { to: string; label: string; permission: Permission }[] = [
  { to: '/', label: 'Dashboard', permission: 'dashboard:view' },
  { to: '/analytics', label: 'Analytics', permission: 'analytics:view' },
  { to: '/equipment', label: 'Equipment', permission: 'equipment:view' },
  { to: '/monitoring', label: 'Monitoring', permission: 'dashboard:view' },
];
