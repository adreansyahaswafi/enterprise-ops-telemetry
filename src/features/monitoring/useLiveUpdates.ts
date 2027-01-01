import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { createLiveConnection } from '@/services/websocket/liveConnection';
import { useAuthStore } from '@/stores/authStore';
import { useMonitoringStore } from '@/stores/monitoringStore';
import type { Paginated } from '@/types/api';
import type { DashboardSummary } from '@/types/dashboard';
import type { Equipment } from '@/types/equipment';
import type { EquipmentEvent, ServerMessage } from '@/types/monitoring';
import { applyToEquipment, applyToPage } from './applyLive';
import { createEventProcessor } from './eventProcessor';

const FLUSH_MS = 500;

type Counts = Extract<ServerMessage, { type: 'events' }>['counts'];

function writeToCache(
  queryClient: QueryClient,
  updates: Map<string, EquipmentEvent>,
  counts?: Counts,
) {
  queryClient.setQueriesData<Paginated<Equipment>>(
    { queryKey: ['/equipment'] },
    (page) => page && applyToPage(page, updates),
  );
  // Open detail records, found through the cache so only those are touched.
  for (const query of queryClient.getQueryCache().findAll()) {
    const url = String(query.queryKey[0]);
    const id = /^\/equipment\/([^/]+)$/.exec(url)?.[1];
    if (id && updates.has(id)) {
      queryClient.setQueryData<Equipment>(
        query.queryKey,
        (item) => item && applyToEquipment(item, updates),
      );
    }
  }
  if (counts) {
    queryClient.setQueriesData<DashboardSummary>(
      { queryKey: ['/dashboard/summary'] },
      (summary) =>
        summary && { ...summary, statusCounts: counts, criticalAlerts: counts.BREAKDOWN },
    );
  }
}

/** Keeps the cache in step with the event stream while a user is signed in. */
export function useLiveUpdates() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.session?.token);
  const paused = useMonitoringStore((state) => state.paused);
  const missedEvents = useRef(false);

  useEffect(() => {
    if (!token || paused) {
      useMonitoringStore.setState({ connection: 'paused', stressing: false });
      missedEvents.current = paused;
      return;
    }

    const processor = createEventProcessor();
    let counts: Counts | undefined;
    let criticalRaised = 0;
    let arrived: EquipmentEvent[] = [];
    let lastSecond: number[] = [];

    const connection = createLiveConnection({
      url: `${location.origin.replace(/^http/, 'ws')}/api/ws`,
      token,
      onUnauthorized: () => useAuthStore.getState().signOut('expired'),
      onState: (state) => {
        useMonitoringStore.setState({ connection: state });
        if (state === 'reconnecting') missedEvents.current = true;
        // Missed events are not replayed, so fetch the current state instead.
        if (state === 'open' && missedEvents.current) {
          missedEvents.current = false;
          void queryClient.invalidateQueries();
        }
      },
      onMessage: (message) => {
        if (message.type === 'stress-done') useMonitoringStore.setState({ stressing: false });
        if (message.type !== 'events') return;
        for (const event of message.events) {
          processor.push(event);
          arrived.push(event);
        }
        counts = message.counts;
        criticalRaised += message.criticalRaised;
      },
    });
    useMonitoringStore.setState({ send: connection.send });

    const timer = setInterval(() => {
      lastSecond = [...lastSecond, arrived.length].slice(-1000 / FLUSH_MS);
      const perSecond = lastSecond.reduce((sum, value) => sum + value, 0);
      const updates = processor.flush();

      const startedAt = performance.now();
      if (updates.size) writeToCache(queryClient, updates, counts);
      const lastFlushMs = performance.now() - startedAt;

      const { addRecent, newCriticalAlerts } = useMonitoringStore.getState();
      if (arrived.length) addRecent(arrived.slice(-20).reverse());
      useMonitoringStore.setState({
        newCriticalAlerts: newCriticalAlerts + criticalRaised,
        metrics: {
          ...processor.stats(),
          perSecond,
          lastFlushMs,
          rememberedIds: processor.rememberedIds(),
        },
      });
      arrived = [];
      criticalRaised = 0;
    }, FLUSH_MS);

    return () => {
      clearInterval(timer);
      connection.close();
      useMonitoringStore.setState({ send: () => {} });
    };
  }, [token, paused, queryClient]);
}
