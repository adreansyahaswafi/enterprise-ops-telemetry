import type { User } from '../../src/types/auth';

/** Demo accounts for the mock API only. */
export const DEMO_PASSWORD = 'password123';

export const USERS: User[] = [
  { id: 'u-1', name: 'Ayu Admin', email: 'admin@ops.test', role: 'ADMINISTRATOR' },
  { id: 'u-2', name: 'Made Manager', email: 'manager@ops.test', role: 'OPERATIONS_MANAGER' },
  { id: 'u-3', name: 'Oki Operator', email: 'operator@ops.test', role: 'OPERATOR' },
];
