import { z } from 'zod';
import type { Paginated } from '../../src/types/api';
import { CATEGORIES, EQUIPMENT_STATUSES, SITES, type Equipment } from '../../src/types/equipment';

const SORTABLE_FIELDS = [
  'code',
  'name',
  'category',
  'site',
  'status',
  'utilization',
  'productivity',
  'lastUpdated',
] as const;

type SortField = (typeof SORTABLE_FIELDS)[number];

const sortSchema = z
  .string()
  .default('code:asc')
  .transform((value) => value.split(',').map((part) => part.split(':')))
  .pipe(z.array(z.tuple([z.enum(SORTABLE_FIELDS), z.enum(['asc', 'desc'])])));

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(10_000).default(50),
  search: z.string().trim().toLowerCase().default(''),
  status: z.enum(EQUIPMENT_STATUSES).optional(),
  category: z.enum(CATEGORIES).optional(),
  site: z.enum(SITES).optional(),
  sort: sortSchema,
});

export type ListQuery = z.infer<typeof listQuerySchema>;

const collator = new Intl.Collator('en', { numeric: true });

function compare(a: Equipment, b: Equipment, field: SortField): number {
  const left = a[field];
  const right = b[field];
  return typeof left === 'number' && typeof right === 'number'
    ? left - right
    : collator.compare(String(left), String(right));
}

export function queryEquipment(all: Equipment[], query: ListQuery): Paginated<Equipment> {
  const { page, pageSize, search, status, category, site, sort } = query;

  const matches = all.filter(
    (item) =>
      (!status || item.status === status) &&
      (!category || item.category === category) &&
      (!site || item.site === site) &&
      (!search ||
        item.code.toLowerCase().includes(search) ||
        item.name.toLowerCase().includes(search)),
  );

  matches.sort((a, b) => {
    for (const [field, direction] of sort) {
      const result = compare(a, b, field);
      if (result !== 0) return direction === 'asc' ? result : -result;
    }
    return 0;
  });

  const start = (page - 1) * pageSize;
  return { items: matches.slice(start, start + pageSize), page, pageSize, total: matches.length };
}
