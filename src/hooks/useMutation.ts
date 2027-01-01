import { useMutation as useTanStackMutation, useQueryClient } from '@tanstack/react-query';
import { request, type ApiError, type RequestOptions } from '@/services/api/client';

interface UseMutationOptions<TData, TVariables> {
  url: string | ((variables: TVariables) => string);
  method?: Exclude<RequestOptions['method'], 'GET'>;
  /** Query URLs to refetch after success. */
  invalidate?: string[];
  onSuccess?: (data: TData, variables: TVariables) => void;
}

export function useMutation<TData, TVariables = void>({
  url,
  method = 'POST',
  invalidate = [],
  onSuccess,
}: UseMutationOptions<TData, TVariables>) {
  const queryClient = useQueryClient();

  return useTanStackMutation<TData, ApiError, TVariables>({
    mutationFn: (variables) =>
      request<TData>(typeof url === 'function' ? url(variables) : url, {
        method,
        body: variables,
      }),
    onSuccess: async (data, variables) => {
      await Promise.all(
        invalidate.map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
      );
      onSuccess?.(data, variables);
    },
  });
}
