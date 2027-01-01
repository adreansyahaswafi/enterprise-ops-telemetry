import type { Paginated } from '@/types/api';
import type { Equipment } from '@/types/equipment';

type Cached = Paginated<Equipment> | Equipment;

/** Applies a change to a cached list page or a cached single record. */
export function patchEquipment(
  cached: unknown,
  ids: ReadonlySet<string>,
  changes: Partial<Equipment>,
) {
  const value = cached as Cached;
  const patch = (item: Equipment) => (ids.has(item.id) ? { ...item, ...changes } : item);
  return 'items' in value ? { ...value, items: value.items.map(patch) } : patch(value);
}

export function removeEquipment(cached: unknown, ids: ReadonlySet<string>) {
  const value = cached as Paginated<Equipment>;
  const items = value.items.filter((item) => !ids.has(item.id));
  return { ...value, items, total: value.total - (value.items.length - items.length) };
}
