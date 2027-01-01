import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { request, type ApiError, type QueryParams } from '@/services/api/client';

interface UseFetchOptions {
  url: string;
  /** Part of the query key, so a change refetches. */
  params?: QueryParams;
  enabled?: boolean;
  staleTime?: number;
}

export function useFetch<T>({ url, params, enabled = true, staleTime }: UseFetchOptions) {
  const query = useQuery<T, ApiError>({
    queryKey: [url, params ?? {}],
    queryFn: ({ signal }) => request<T>(url, { params, signal }),
    enabled,
    staleTime,
    placeholderData: keepPreviousData,
  });

  return {
    data: query.data,
    error: query.error,
    refetch: query.refetch,
    /** First load, nothing to show yet. */
    isInitialLoading: query.isLoading,
    /** Refreshing while previous data stays on screen. */
    isRefetching: query.isFetching && !query.isLoading,
  };
}
