import type { EquipmentEvent } from '@/types/monitoring';

export interface ProcessorStats {
  received: number;
  duplicates: number;
  stale: number;
}

/**
 * Drops repeated and out-of-date events, and keeps only the latest event per
 * equipment until the next flush. Memory is bounded by `maxSeen` event ids and
 * one timestamp per equipment.
 */
export function createEventProcessor(maxSeen = 10_000) {
  const seen = new Set<string>();
  const latest = new Map<string, number>();
  let pending = new Map<string, EquipmentEvent>();
  const stats: ProcessorStats = { received: 0, duplicates: 0, stale: 0 };

  return {
    push(event: EquipmentEvent) {
      stats.received += 1;
      if (seen.has(event.eventId)) {
        stats.duplicates += 1;
        return;
      }
      seen.add(event.eventId);
      // A Set iterates in insertion order, so the first value is the oldest.
      if (seen.size > maxSeen) seen.delete(seen.values().next().value as string);

      const time = Date.parse(event.timestamp);
      if (time < (latest.get(event.equipmentId) ?? 0)) {
        stats.stale += 1;
        return;
      }
      latest.set(event.equipmentId, time);
      pending.set(event.equipmentId, event);
    },

    flush() {
      const batch = pending;
      pending = new Map();
      return batch;
    },

    stats: () => ({ ...stats }),
    rememberedIds: () => seen.size,
  };
}
