import type { EquipmentStatus } from './equipment';

export interface EquipmentEvent {
  eventId: string;
  equipmentId: string;
  /** Added by the server for display. */
  code?: string;
  site?: string;
  status: EquipmentStatus;
  productivity: number;
  timestamp: string;
}

export type ServerMessage =
  | { type: 'ready' }
  | {
      type: 'events';
      events: EquipmentEvent[];
      /** Current totals, so KPIs update without another request. */
      counts: Record<EquipmentStatus, number>;
      criticalRaised: number;
    }
  | { type: 'stress-done'; sent: number };

export type ClientMessage =
  | { type: 'auth'; token: string }
  | { type: 'stress' }
  /** Asks the server to drop the connection, to demonstrate reconnection. */
  | { type: 'disconnect' };
