import { create } from 'zustand';
import type { ProcessorStats } from '@/features/monitoring/eventProcessor';
import type { ConnectionState } from '@/services/websocket/liveConnection';
import type { ClientMessage, EquipmentEvent } from '@/types/monitoring';

const RECENT_LIMIT = 20;

interface Metrics extends ProcessorStats {
  /** Events received during the last second. */
  perSecond: number;
  /** Time spent applying the last batch to the cache. */
  lastFlushMs: number;
  rememberedIds: number;
}

interface MonitoringState {
  connection: ConnectionState;
  paused: boolean;
  stressing: boolean;
  metrics: Metrics;
  recent: EquipmentEvent[];
  /** Critical alerts raised since the notification was last dismissed. */
  newCriticalAlerts: number;
  send: (message: ClientMessage) => void;
  setPaused: (paused: boolean) => void;
  addRecent: (events: EquipmentEvent[]) => void;
  dismissNotification: () => void;
}

export const EMPTY_METRICS: Metrics = {
  received: 0,
  duplicates: 0,
  stale: 0,
  perSecond: 0,
  lastFlushMs: 0,
  rememberedIds: 0,
};

export const useMonitoringStore = create<MonitoringState>()((set) => ({
  connection: 'paused',
  paused: false,
  stressing: false,
  metrics: EMPTY_METRICS,
  recent: [],
  newCriticalAlerts: 0,
  send: () => {},
  setPaused: (paused) => set({ paused }),
  addRecent: (events) =>
    set((state) => ({ recent: [...events, ...state.recent].slice(0, RECENT_LIMIT) })),
  dismissNotification: () => set({ newCriticalAlerts: 0 }),
}));
