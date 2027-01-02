import { describe, expect, it } from 'vitest';
import { can, type Permission, ROLES } from '@/features/authentication/permissions';

describe('permission matrix', () => {
  it.each<[Permission, boolean[]]>([
    ['dashboard:view', [true, true, true]],
    ['analytics:view', [true, true, false]],
    ['equipment:view', [true, true, true]],
    ['equipment:edit', [true, true, false]],
    ['equipment:delete', [true, false, false]],
    ['access:view', [true, false, false]],
  ])('%s for administrator, manager, operator', (permission, expected) => {
    expect(ROLES.map((role) => can(role, permission))).toEqual(expected);
  });
});
