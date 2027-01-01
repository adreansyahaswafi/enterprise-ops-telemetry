import { useAuthStore } from '@/stores/authStore';
import { can, type Permission } from './permissions';

export function usePermission(permission: Permission) {
  const role = useAuthStore((state) => state.session?.user.role);
  return role !== undefined && can(role, permission);
}
