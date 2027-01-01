/** The single source of truth for authorization, used by the client and the mock API. */
export const ROLES = ['ADMINISTRATOR', 'OPERATIONS_MANAGER', 'OPERATOR'] as const;
export type Role = (typeof ROLES)[number];

export type Permission =
  | 'dashboard:view'
  | 'analytics:view'
  | 'equipment:view'
  | 'equipment:edit'
  | 'equipment:delete'
  | 'access:view';

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  ADMINISTRATOR: [
    'dashboard:view',
    'analytics:view',
    'equipment:view',
    'equipment:edit',
    'equipment:delete',
    'access:view',
  ],
  OPERATIONS_MANAGER: ['dashboard:view', 'analytics:view', 'equipment:view', 'equipment:edit'],
  OPERATOR: ['dashboard:view', 'equipment:view'],
};

export const ROLE_LABELS: Record<Role, string> = {
  ADMINISTRATOR: 'Administrator',
  OPERATIONS_MANAGER: 'Operations Manager',
  OPERATOR: 'Operator',
};

export const can = (role: Role, permission: Permission) =>
  ROLE_PERMISSIONS[role].includes(permission);
