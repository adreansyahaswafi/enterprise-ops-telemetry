import type { Paginated } from '@/types/api';
import type { Equipment } from '@/types/equipment';
import type { EquipmentEvent } from '@/types/monitoring';

type Updates = ReadonlyMap<string, EquipmentEvent>;

/** Returns the same object when nothing applies, so unchanged rows do not render again. */
export function applyToEquipment(item: Equipment, updates: Updates): Equipment {
  const event = updates.get(item.id);
  // The cached record may be newer than the event, for example right after a refetch.
  if (!event || item.status === 'MAINTENANCE' || event.timestamp < item.lastUpdated) return item;
  return {
    ...item,
    status: event.status,
    productivity: event.productivity,
    lastUpdated: event.timestamp,
  };
}

export function applyToPage(page: Paginated<Equipment>, updates: Updates): Paginated<Equipment> {
  let changed = false;
  const items = page.items.map((item) => {
    const next = applyToEquipment(item, updates);
    changed ||= next !== item;
    return next;
  });
  return changed ? { ...page, items } : page;
}
