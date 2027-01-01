import type {
  DashboardSummary,
  DateRange,
  GroupBy,
  Interval,
  ProductivityTrend,
  UtilizationReport,
} from '../../src/types/dashboard';
import type { Equipment, ProductivityPoint } from '../../src/types/equipment';
import { HISTORY_DAYS } from './seed';

const DAY_MS = 86_400_000;
const round1 = (value: number) => Math.round(value * 10) / 10;
const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);

export type HistoryOf = (item: Equipment) => ProductivityPoint[];

/** Presets count back from the anchor date, so the browser clock does not matter. */
export function resolveRange(
  { days, from, to }: { days?: number; from?: string; to?: string },
  anchor: Date,
): DateRange {
  const latest = toDate(anchor.getTime());
  if (from && to) return { from, to };
  return { from: toDate(anchor.getTime() - ((days ?? HISTORY_DAYS) - 1) * DAY_MS), to: latest };
}

const within = (point: ProductivityPoint, range: DateRange) =>
  point.date >= range.from && point.date <= range.to;

/** The day, the Monday of the week, or the month. */
export function periodOf(date: string, interval: Interval): string {
  if (interval === 'daily') return date;
  if (interval === 'monthly') return date.slice(0, 7);
  const day = new Date(`${date}T00:00:00Z`);
  return toDate(day.getTime() - ((day.getUTCDay() + 6) % 7) * DAY_MS);
}

function mean() {
  let sum = 0;
  let count = 0;
  return {
    add(value: number) {
      sum += value;
      count += 1;
    },
    value: () => (count ? round1(sum / count) : null),
  };
}

export function summarize(
  items: Equipment[],
  historyOf: HistoryOf,
  range: DateRange,
): DashboardSummary {
  const statusCounts = { ACTIVE: 0, IDLE: 0, MAINTENANCE: 0, BREAKDOWN: 0 };
  const utilization = mean();
  const productivity = mean();

  for (const item of items) {
    statusCounts[item.status] += 1;
    for (const point of historyOf(item)) {
      if (!within(point, range)) continue;
      utilization.add(point.utilization);
      productivity.add(point.productivity);
    }
  }

  return {
    range,
    total: items.length,
    statusCounts,
    // A critical alert is open exactly while its equipment is in breakdown.
    criticalAlerts: statusCounts.BREAKDOWN,
    utilization: utilization.value(),
    averageProductivity: productivity.value(),
  };
}

export function productivityTrend(
  groups: { key: string; label: string; items: Equipment[] }[],
  historyOf: HistoryOf,
  range: DateRange,
  interval: Interval,
): ProductivityTrend {
  const periods = new Map<string, Map<string, ReturnType<typeof mean>>>();

  for (const group of groups) {
    for (const item of group.items) {
      for (const point of historyOf(item)) {
        if (!within(point, range)) continue;
        const period = periodOf(point.date, interval);
        const values = periods.get(period) ?? new Map<string, ReturnType<typeof mean>>();
        periods.set(period, values);
        const average = values.get(group.key) ?? mean();
        values.set(group.key, average);
        average.add(point.productivity);
      }
    }
  }

  return {
    range,
    series: groups.map(({ key, label }) => ({ key, label })),
    points: [...periods]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([period, values]) => ({
        period,
        ...Object.fromEntries([...values].map(([key, average]) => [key, average.value() ?? 0])),
      })),
  };
}

export function utilizationBy(
  items: Equipment[],
  historyOf: HistoryOf,
  range: DateRange,
  groupBy: GroupBy,
): UtilizationReport {
  const groups = new Map<
    string,
    {
      utilization: ReturnType<typeof mean>;
      productivity: ReturnType<typeof mean>;
      equipment: number;
      active: number;
      breakdowns: number;
    }
  >();

  for (const item of items) {
    const group = groups.get(item[groupBy]) ?? {
      utilization: mean(),
      productivity: mean(),
      equipment: 0,
      active: 0,
      breakdowns: 0,
    };
    groups.set(item[groupBy], group);
    group.equipment += 1;
    if (item.status === 'ACTIVE') group.active += 1;
    if (item.status === 'BREAKDOWN') group.breakdowns += 1;
    for (const point of historyOf(item)) {
      if (!within(point, range)) continue;
      group.utilization.add(point.utilization);
      group.productivity.add(point.productivity);
    }
  }

  return {
    range,
    rows: [...groups].flatMap(([group, { utilization, productivity, ...counts }]) => {
      const average = utilization.value();
      return average === null
        ? []
        : [{ group, utilization: average, productivity: productivity.value() ?? 0, ...counts }];
    }),
  };
}
