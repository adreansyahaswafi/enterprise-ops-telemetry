import { describe, expect, it } from 'vitest';
import type { Equipment } from '@/types/equipment';
import type { EquipmentEvent } from '@/types/monitoring';
import { applyToPage } from '@/features/monitoring/applyLive';

const item = (id: string, status: Equipment['status']): Equipment => ({
  id,
  code: id,
  name: id,
  category: 'Crane',
  site: 'Medan',
  status,
  utilization: 0,
  productivity: 0,
  lastUpdated: '2026-12-01T10:00:00.000Z',
  version: 1,
});
const updates = (equipmentId: string, timestamp = '2026-12-01T11:00:00.000Z') =>
  new Map<string, EquipmentEvent>([
    [equipmentId, { eventId: '1', equipmentId, status: 'BREAKDOWN', productivity: 0, timestamp }],
  ]);
const page = {
  items: [item('a', 'ACTIVE'), item('m', 'MAINTENANCE')],
  page: 1,
  pageSize: 2,
  total: 2,
};

describe('applying events to cached equipment', () => {
  it('changes only the reported row and keeps the version', () => {
    const next = applyToPage(page, updates('a'));
    expect(next.items[0]).toMatchObject({ status: 'BREAKDOWN', version: 1 });
    expect(next.items[1]).toBe(page.items[1]);
  });

  it.each([
    ['unknown equipment', updates('zzz')],
    ['equipment in maintenance', updates('m')],
    ['an event older than the record', updates('a', '2026-12-01T09:00:00.000Z')],
  ])('returns the same page for %s', (_name, batch) => {
    expect(applyToPage(page, batch)).toBe(page);
  });
});
