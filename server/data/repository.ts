import type {
  Category,
  Equipment,
  EquipmentActivity,
  EquipmentAlert,
  ProductivityPoint,
  StatusChange,
} from '../../src/types/equipment';
import type { EquipmentEvent } from '../../src/types/monitoring';
import type { EquipmentValues } from '../../src/utils/equipmentSchema';
import { createRandom } from '../lib/random';
import { historyFor } from './seed';

const DAY_MS = 86_400_000;
const FIELD = 'Field';
const KEPT_CHANGES = 50;

export type WriteResult =
  | { ok: true; equipment: Equipment }
  | { ok: false; reason: 'not-found' }
  | { ok: false; reason: 'duplicate-code' }
  | { ok: false; reason: 'version-conflict'; current: Equipment };

export function createRepository(items: Equipment[], anchor: Date) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const codes = new Set(items.map((item) => item.code));
  const recorded = new Map<string, StatusChange[]>();
  const created = new Set<string>();
  const histories = new Map<string, ProductivityPoint[]>();
  let nextId = items.length + 1;

  // Generated once per equipment, because the dashboard aggregates every history.
  function history(item: Equipment): ProductivityPoint[] {
    let points = histories.get(item.id);
    if (!points) {
      points = created.has(item.id) ? [] : historyFor(item, anchor);
      histories.set(item.id, points);
    }
    return points;
  }

  // Average output of the active equipment in each category, used for warning alerts.
  const output = new Map<Category, { sum: number; count: number }>();
  for (const item of items) {
    if (item.status !== 'ACTIVE') continue;
    const entry = output.get(item.category) ?? { sum: 0, count: 0 };
    output.set(item.category, { sum: entry.sum + item.productivity, count: entry.count + 1 });
  }

  /** Derived from the id until the first recorded change, then kept. */
  function statusChangesOf(item: Equipment): StatusChange[] {
    const stored = recorded.get(item.id);
    if (stored) return stored;

    const random = createRandom(Number(item.id.replace('eq-', '')));
    const end = new Date(item.lastUpdated).getTime();
    const at = (daysAgo: number) => new Date(end - daysAgo * DAY_MS).toISOString();
    const earlier = random() < 0.25 ? 'BREAKDOWN' : 'MAINTENANCE';

    return [
      { status: 'ACTIVE', at: at(20 + random() * 8), changedBy: FIELD },
      { status: earlier, at: at(8 + random() * 8), changedBy: FIELD },
      { status: 'ACTIVE', at: at(2 + random() * 4), changedBy: FIELD },
      ...(item.status === 'ACTIVE'
        ? []
        : [{ status: item.status, at: item.lastUpdated, changedBy: FIELD }]),
    ];
  }

  function alertsOf(item: Equipment, changes: StatusChange[]): EquipmentAlert[] {
    // Each breakdown raises a critical alert that resolves at the next change.
    const alerts: EquipmentAlert[] = changes.flatMap((change, index) =>
      change.status === 'BREAKDOWN'
        ? [
            {
              id: `${item.id}-alert-${index}`,
              equipmentId: item.id,
              severity: 'CRITICAL' as const,
              message: 'Equipment entered breakdown',
              raisedAt: change.at,
              resolvedAt: changes[index + 1]?.at ?? null,
            },
          ]
        : [],
    );

    const average = output.get(item.category);
    if (
      item.status === 'ACTIVE' &&
      average &&
      item.productivity < (average.sum / average.count) * 0.5
    ) {
      alerts.push({
        id: `${item.id}-alert-warning`,
        equipmentId: item.id,
        severity: 'WARNING',
        message: 'Productivity is below 50% of the category average',
        raisedAt: item.lastUpdated,
        resolvedAt: null,
      });
    }
    return alerts.reverse();
  }

  function apply(item: Equipment, changes: Partial<Equipment>, changedBy: string) {
    const at = new Date().toISOString();
    // Derived history depends on lastUpdated, so store it before that moves.
    const history = statusChangesOf(item);
    recorded.set(
      item.id,
      changes.status && changes.status !== item.status
        ? [...history, { status: changes.status, at, changedBy }]
        : history,
    );
    Object.assign(item, changes, { lastUpdated: at, version: item.version + 1 });
    if (item.status !== 'ACTIVE') item.productivity = 0;
  }

  function remove(item: Equipment) {
    items.splice(items.indexOf(item), 1);
    byId.delete(item.id);
    codes.delete(item.code);
    recorded.delete(item.id);
    histories.delete(item.id);
  }

  return {
    items,
    history,

    /** Telemetry from the field. It does not change the version of the user-edited details. */
    applyEvent({ equipmentId, status, productivity, timestamp }: EquipmentEvent) {
      const item = byId.get(equipmentId);
      if (!item || item.status === 'MAINTENANCE') return;

      const changes = statusChangesOf(item);
      recorded.set(
        item.id,
        status === item.status
          ? changes
          : [...changes, { status, at: timestamp, changedBy: FIELD }].slice(-KEPT_CHANGES),
      );
      Object.assign(item, { status, productivity, lastUpdated: timestamp });
    },

    statusCounts() {
      const counts = { ACTIVE: 0, IDLE: 0, MAINTENANCE: 0, BREAKDOWN: 0 };
      for (const item of items) counts[item.status] += 1;
      return counts;
    },

    find: (id: string) => byId.get(id),

    activity(item: Equipment): EquipmentActivity {
      const statusChanges = statusChangesOf(item);
      return {
        productivity: history(item),
        statusChanges: [...statusChanges].reverse(),
        alerts: alertsOf(item, statusChanges),
      };
    },

    create(values: EquipmentValues, changedBy: string): WriteResult {
      if (codes.has(values.code)) return { ok: false, reason: 'duplicate-code' };

      const at = new Date().toISOString();
      const equipment: Equipment = {
        ...values,
        id: `eq-${nextId++}`,
        utilization: 0,
        productivity: 0,
        lastUpdated: at,
        version: 1,
      };
      items.push(equipment);
      byId.set(equipment.id, equipment);
      codes.add(equipment.code);
      created.add(equipment.id);
      recorded.set(equipment.id, [{ status: equipment.status, at, changedBy }]);
      return { ok: true, equipment };
    },

    /** Optimistic concurrency: the write is refused unless `version` is still current. */
    update(id: string, values: EquipmentValues, version: number, changedBy: string): WriteResult {
      const item = byId.get(id);
      if (!item) return { ok: false, reason: 'not-found' };
      if (item.version !== version) {
        return { ok: false, reason: 'version-conflict', current: { ...item } };
      }
      if (values.code !== item.code && codes.has(values.code)) {
        return { ok: false, reason: 'duplicate-code' };
      }

      codes.delete(item.code);
      codes.add(values.code);
      apply(item, values, changedBy);
      return { ok: true, equipment: item };
    },

    delete(id: string, version: number): WriteResult {
      const item = byId.get(id);
      if (!item) return { ok: false, reason: 'not-found' };
      if (item.version !== version) {
        return { ok: false, reason: 'version-conflict', current: { ...item } };
      }
      remove(item);
      return { ok: true, equipment: item };
    },

    /** Bulk actions are deliberate overrides and do not check versions. */
    bulk(ids: string[], action: 'delete' | 'maintenance', changedBy: string): number {
      const found = ids.flatMap((id) => byId.get(id) ?? []);
      for (const item of found) {
        if (action === 'delete') remove(item);
        else if (item.status !== 'MAINTENANCE') apply(item, { status: 'MAINTENANCE' }, changedBy);
      }
      return found.length;
    },
  };
}

export type Repository = ReturnType<typeof createRepository>;
