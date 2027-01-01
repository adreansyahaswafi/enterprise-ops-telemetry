import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { parseListParams, toSearchParams, type ListParams } from './listParams';

export function useListParams() {
  const [query, setQuery] = useSearchParams();
  const params = useMemo(() => parseListParams(query), [query]);

  /** Any change other than paging returns to the first page. */
  const update = (changes: Partial<ListParams>, options?: { replace?: boolean }) =>
    setQuery(toSearchParams({ ...params, page: 1, ...changes }), options);

  return { params, update };
}
