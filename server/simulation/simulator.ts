import type { EquipmentEvent } from '../../src/types/monitoring';
import type { Repository } from '../data/repository';
import { createRandom } from '../lib/random';

const REMEMBERED = 200;

/**
 * Produces equipment events. A few are deliberately replayed or out of date, as a
 * real field network would deliver them. Those are never applied to the data.
 */
export function createSimulator(repository: Repository, seed = 1) {
  const random = createRandom(seed);
  const recent: EquipmentEvent[] = [];
  let sequence = 0;

  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)] as T;

  return function next(count: number) {
    const events: EquipmentEvent[] = [];
    let criticalRaised = 0;

    while (events.length < count) {
      const roll = random();
      if (roll < 0.03 && recent.length) {
        events.push(pick(recent));
        continue;
      }

      const item = pick(repository.items);
      // Field reports do not override maintenance.
      if (item.status === 'MAINTENANCE') continue;

      const stale = roll >= 0.03 && roll < 0.05;
      const statusRoll = random();
      const keep = random() < 0.9;
      const status = keep
        ? item.status
        : statusRoll < 0.75
          ? 'ACTIVE'
          : statusRoll < 0.95
            ? 'IDLE'
            : 'BREAKDOWN';
      const event: EquipmentEvent = {
        eventId: `evt-${++sequence}`,
        equipmentId: item.id,
        code: item.code,
        site: item.site,
        status,
        productivity: status === 'ACTIVE' ? Math.round((40 + random() * 240) * 10) / 10 : 0,
        timestamp: new Date(
          stale ? new Date(item.lastUpdated).getTime() - 60_000 : Date.now(),
        ).toISOString(),
      };

      if (!stale) {
        if (event.status === 'BREAKDOWN' && item.status !== 'BREAKDOWN') criticalRaised += 1;
        repository.applyEvent(event);
        recent.push(event);
        if (recent.length > REMEMBERED) recent.shift();
      }
      events.push(event);
    }

    return { events, criticalRaised };
  };
}
