import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Session } from '@/types/auth';

export type EndReason = 'logout' | 'expired';

interface AuthState {
  session: Session | null;
  endReason: EndReason | null;
  signIn: (session: Session) => void;
  signOut: (reason: EndReason) => void;
}

export const AUTH_STORAGE_KEY = 'ops.auth';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      endReason: null,
      signIn: (session) => set({ session, endReason: null }),
      signOut: (reason) => set({ session: null, endReason: reason }),
    }),
    { name: AUTH_STORAGE_KEY },
  ),
);

// Keep tabs consistent: signing in or out in one tab applies to the others.
window.addEventListener('storage', (event) => {
  if (event.key === AUTH_STORAGE_KEY) void useAuthStore.persist.rehydrate();
});
