import { useMemo } from 'react';
import type { EventRow } from '@/components/organisms/eventColumns';
import { useMonitoringStore } from '@/stores/monitoringStore';

export function useRecentEvents(limit?: number): EventRow[] {
  const recent = useMonitoringStore((state) => state.recent);
  // A duplicate repeats its id, so the position is part of the key.
  return useMemo(
    () =>
      recent
        .slice(0, limit)
        .map((event, index) => ({ ...event, key: `${event.eventId}-${index}` })),
    [recent, limit],
  );
}
