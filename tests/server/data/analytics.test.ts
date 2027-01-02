// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { Equipment, ProductivityPoint } from '@/types/equipment';
import {
  periodOf,
  productivityTrend,
  resolveRange,
  summarize,
  utilizationBy,
} from '@server/data/analytics';

const equipment = (
  id: string,
  site: Equipment['site'],
  status: Equipment['status'],
): Equipment => ({
  id,
  code: id,
  name: id,
  category: 'Crane',
  site,
  status,
  utilization: 0,
  productivity: 0,
  lastUpdated: '2026-12-02T00:00:00Z',
  version: 1,
});

const items = [equipment('a', 'Medan', 'ACTIVE'), equipment('b', 'Jakarta', 'BREAKDOWN')];
const history: Record<string, ProductivityPoint[]> = {
  a: [
    { date: '2026-11-30', productivity: 10, utilization: 20 },
    { date: '2026-12-01', productivity: 30, utilization: 60 },
  ],
  b: [{ date: '2026-12-01', productivity: 50, utilization: 80 }],
};
const historyOf = (item: Equipment) => history[item.id] ?? [];
const all = { from: '2026-11-01', to: '2026-12-31' };

describe('dashboard aggregation', () => {
  it('counts the current state and averages only the selected range', () => {
    expect(summarize(items, historyOf, { from: '2026-12-01', to: '2026-12-01' })).toMatchObject({
      total: 2,
      criticalAlerts: 1,
      utilization: 70,
      averageProductivity: 40,
    });
  });

  it('reports no average for a range without history', () => {
    expect(summarize(items, historyOf, { from: '2020-01-01', to: '2020-01-02' })).toMatchObject({
      utilization: null,
      averageProductivity: null,
    });
  });

  it('resolves presets back from the anchor date', () => {
    const anchor = new Date('2026-12-01T00:00:00Z');
    expect(resolveRange({ days: 7 }, anchor)).toEqual({ from: '2026-11-25', to: '2026-12-01' });
  });

  it('buckets by day, week starting Monday and month', () => {
    expect(periodOf('2026-12-06', 'daily')).toBe('2026-12-06');
    expect(periodOf('2026-12-06', 'weekly')).toBe('2026-11-30');
    expect(periodOf('2026-12-06', 'monthly')).toBe('2026-12');
  });

  it('builds one series per compared group', () => {
    const groups = items.map((item) => ({ key: item.id, label: item.code, items: [item] }));
    expect(productivityTrend(groups, historyOf, all, 'monthly').points).toEqual([
      { period: '2026-11', a: 10 },
      { period: '2026-12', a: 30, b: 50 },
    ]);
  });

  it('groups utilization', () => {
    expect(utilizationBy(items, historyOf, all, 'site').rows).toEqual([
      { group: 'Medan', utilization: 40, productivity: 20, equipment: 1, active: 1, breakdowns: 0 },
      {
        group: 'Jakarta',
        utilization: 80,
        productivity: 50,
        equipment: 1,
        active: 0,
        breakdowns: 1,
      },
    ]);
  });
});
