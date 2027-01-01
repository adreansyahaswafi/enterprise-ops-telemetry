import { QueryClient } from '@tanstack/react-query';
import { ApiError, configureApiAuth } from '@/services/api/client';
import { useAuthStore } from '@/stores/authStore';

export function createQueryClient() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Client errors will not succeed on a second try.
        retry: (failures, error) =>
          !(error instanceof ApiError && error.status < 500) && failures < 2,
      },
    },
  });

  configureApiAuth({
    getToken: () => useAuthStore.getState().session?.token,
    onUnauthorized: () => useAuthStore.getState().signOut('expired'),
  });

  // Never show one user's cached data to the next.
  useAuthStore.subscribe((state, previous) => {
    if (state.session?.user.id !== previous.session?.user.id) queryClient.clear();
  });

  return queryClient;
}
