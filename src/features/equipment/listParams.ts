import { CATEGORIES, EQUIPMENT_STATUSES, SITES } from '@/types/equipment';

export const PAGE_SIZES = [25, 50, 100, 500, 10_000];
export const DEFAULT_PAGE_SIZE = 50;

const SORT_FIELDS = [
  'code',
  'name',
  'category',
  'site',
  'status',
  'utilization',
  'productivity',
  'lastUpdated',
];

export interface SortRule {
  id: string;
  desc: boolean;
}

export interface ListParams {
  page: number;
  pageSize: number;
  search: string;
  status?: (typeof EQUIPMENT_STATUSES)[number];
  category?: (typeof CATEGORIES)[number];
  site?: (typeof SITES)[number];
  sort: SortRule[];
}

const oneOf = <T extends string>(allowed: readonly T[], value: string | null) =>
  allowed.find((candidate) => candidate === value);

function parseSort(value: string | null): SortRule[] {
  return (value ?? '').split(',').flatMap((part) => {
    const [id, direction] = part.split(':');
    return id && SORT_FIELDS.includes(id) ? [{ id, desc: direction === 'desc' }] : [];
  });
}

export const serializeSort = (sort: SortRule[]) =>
  sort.map((rule) => `${rule.id}:${rule.desc ? 'desc' : 'asc'}`).join(',');

/** The URL is user input, so anything unknown falls back to the default. */
export function parseListParams(query: URLSearchParams): ListParams {
  const page = Number(query.get('page'));
  const pageSize = Number(query.get('pageSize'));

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZES.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    search: query.get('search') ?? '',
    status: oneOf(EQUIPMENT_STATUSES, query.get('status')),
    category: oneOf(CATEGORIES, query.get('category')),
    site: oneOf(SITES, query.get('site')),
    sort: parseSort(query.get('sort')),
  };
}

/** Defaults are left out to keep shared links short. */
export function toSearchParams({
  page,
  pageSize,
  search,
  status,
  category,
  site,
  sort,
}: ListParams) {
  const query = new URLSearchParams();
  if (search) query.set('search', search);
  if (status) query.set('status', status);
  if (category) query.set('category', category);
  if (site) query.set('site', site);
  if (sort.length) query.set('sort', serializeSort(sort));
  if (page > 1) query.set('page', String(page));
  if (pageSize !== DEFAULT_PAGE_SIZE) query.set('pageSize', String(pageSize));
  return query;
}
