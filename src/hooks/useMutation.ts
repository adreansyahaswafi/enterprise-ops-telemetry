import {
  useMutation as useTanStackMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { request, type ApiError, type RequestOptions } from '@/services/api/client';

interface UseMutationOptions<TData, TVariables> {
  url: string | ((variables: TVariables) => string);
  method?: Exclude<RequestOptions['method'], 'GET'>;
  /** Request body. Defaults to the variables. */
  body?: (variables: TVariables) => unknown;
  /** Query URLs to refetch once the request ends, whether it worked or not. */
  invalidate?: string[] | ((variables: TVariables) => string[]);
  /** Changes cached responses immediately and restores them if the request fails. */
  optimistic?: {
    urls: (variables: TVariables) => string[];
    update: (cached: unknown, variables: TVariables) => unknown;
  };
  onSuccess?: (data: TData, variables: TVariables) => void;
}

interface Snapshot {
  previous: [QueryKey, unknown][];
}

export function useMutation<TData, TVariables = void>({
  url,
  method = 'POST',
  body,
  invalidate = [],
  optimistic,
  onSuccess,
}: UseMutationOptions<TData, TVariables>) {
  const queryClient = useQueryClient();

  return useTanStackMutation<TData, ApiError, TVariables, Snapshot>({
    mutationFn: (variables) =>
      request<TData>(typeof url === 'function' ? url(variables) : url, {
        method,
        body: body ? body(variables) : variables,
      }),

    onMutate: async (variables) => {
      const urls = optimistic?.urls(variables) ?? [];
      // An in-flight refetch would otherwise overwrite the optimistic value.
      await Promise.all(urls.map((key) => queryClient.cancelQueries({ queryKey: [key] })));
      const previous = urls.flatMap((key) => queryClient.getQueriesData({ queryKey: [key] }));
      for (const key of urls) {
        queryClient.setQueriesData({ queryKey: [key] }, (cached: unknown) =>
          cached === undefined ? cached : optimistic?.update(cached, variables),
        );
      }
      return { previous };
    },

    onError: (_error, _variables, snapshot) => {
      for (const [key, data] of snapshot?.previous ?? []) queryClient.setQueryData(key, data);
    },

    onSuccess: (data, variables) => onSuccess?.(data, variables),

    onSettled: async (_data, _error, variables) => {
      const urls = typeof invalidate === 'function' ? invalidate(variables) : invalidate;
      await Promise.all(urls.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
    },
  });
}
