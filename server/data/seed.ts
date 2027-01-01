import {
  CATEGORIES,
  SITES,
  type Category,
  type Equipment,
  type EquipmentStatus,
  type ProductivityPoint,
  type Site,
} from '../../src/types/equipment';
import { createRandom } from '../lib/random';

export const EQUIPMENT_COUNT = 10_000;
export const HISTORY_DAYS = 30;
const SEED = 20260101;
const DAY_MS = 86_400_000;

const CATEGORY_PROFILE: Record<Category, { prefix: string; output: number }> = {
  Excavator: { prefix: 'EXC', output: 250 },
  'Haul Truck': { prefix: 'HLT', output: 180 },
  Bulldozer: { prefix: 'BDZ', output: 140 },
  Loader: { prefix: 'LDR', output: 200 },
  Crane: { prefix: 'CRN', output: 60 },
};

// Percentage points, so that sites and categories differ visibly on the charts.
const SITE_BIAS: Record<Site, number> = {
  Jakarta: 8,
  Surabaya: 3,
  Medan: 0,
  Balikpapan: -5,
  Makassar: -11,
};
const CATEGORY_BIAS: Record<Category, number> = {
  Excavator: 6,
  'Haul Truck': 2,
  Loader: 0,
  Bulldozer: -3,
  Crane: -7,
};

const utilizationOf = (roll: number, site: Site, category: Category) =>
  round1(38 + roll * 45 + SITE_BIAS[site] + CATEGORY_BIAS[category]);

const round1 = (value: number) => Math.round(value * 10) / 10;

function pickStatus(roll: number): EquipmentStatus {
  if (roll < 0.68) return 'ACTIVE';
  if (roll < 0.86) return 'IDLE';
  if (roll < 0.96) return 'MAINTENANCE';
  return 'BREAKDOWN';
}

export function seedEquipment(anchor: Date, count = EQUIPMENT_COUNT): Equipment[] {
  const random = createRandom(SEED);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)] as T;
  const sequence = new Map<Category, number>();

  return Array.from({ length: count }, (_, index) => {
    const category = pick(CATEGORIES);
    const { prefix, output } = CATEGORY_PROFILE[category];
    const number = (sequence.get(category) ?? 0) + 1;
    sequence.set(category, number);
    const code = `${prefix}-${String(number).padStart(4, '0')}`;
    const status = pickStatus(random());
    const site = pick(SITES);

    return {
      id: `eq-${index + 1}`,
      code,
      name: `${category} ${code}`,
      category,
      site,
      status,
      utilization: utilizationOf(random(), site, category),
      productivity: status === 'ACTIVE' ? round1(output * (0.4 + random() * 0.8)) : 0,
      lastUpdated: new Date(anchor.getTime() - Math.floor(random() * DAY_MS)).toISOString(),
      version: 1,
    };
  });
}

/**
 * History is derived on demand from the equipment id, which avoids holding
 * 300,000 points in memory while staying reproducible.
 */
export function historyFor(
  equipment: Pick<Equipment, 'id' | 'category' | 'site'>,
  anchor: Date,
): ProductivityPoint[] {
  const random = createRandom(SEED + Number(equipment.id.replace('eq-', '')));
  const { output } = CATEGORY_PROFILE[equipment.category];

  return Array.from({ length: HISTORY_DAYS }, (_, index) => ({
    date: new Date(anchor.getTime() - (HISTORY_DAYS - 1 - index) * DAY_MS)
      .toISOString()
      .slice(0, 10),
    productivity: round1(output * (0.5 + random() * 0.7)),
    utilization: utilizationOf(random(), equipment.site, equipment.category),
  }));
}
