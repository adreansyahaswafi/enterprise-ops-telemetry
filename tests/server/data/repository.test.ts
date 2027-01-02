// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRepository } from '@server/data/repository';
import { seedEquipment } from '@server/data/seed';

const anchor = new Date('2026-12-01T00:00:00Z');
const values = {
  code: 'EXC-9999',
  name: 'Test rig',
  category: 'Excavator',
  site: 'Medan',
  status: 'IDLE',
} as const;

const setup = () => createRepository(seedEquipment(anchor, 20), anchor);

describe('optimistic concurrency', () => {
  it('accepts the current version and bumps it', () => {
    const repository = setup();
    const result = repository.update('eq-1', values, 1, 'Ayu');
    expect(result).toMatchObject({ ok: true, equipment: { version: 2, name: 'Test rig' } });
  });

  it('refuses a stale version and returns the current record', () => {
    const repository = setup();
    repository.update('eq-1', values, 1, 'Ayu');
    const result = repository.update('eq-1', { ...values, name: 'Other' }, 1, 'Made');

    expect(result).toMatchObject({
      ok: false,
      reason: 'version-conflict',
      current: { version: 2, name: 'Test rig' },
    });
    expect(repository.find('eq-1')?.name).toBe('Test rig');
  });

  it('refuses to delete a stale version', () => {
    const repository = setup();
    repository.update('eq-1', values, 1, 'Ayu');
    expect(repository.delete('eq-1', 1)).toMatchObject({ reason: 'version-conflict' });
    expect(repository.delete('eq-1', 2)).toMatchObject({ ok: true });
    expect(repository.find('eq-1')).toBeUndefined();
  });
});

describe('equipment records', () => {
  it('keeps codes unique', () => {
    const repository = setup();
    repository.create(values, 'Ayu');
    expect(repository.create(values, 'Ayu')).toMatchObject({ reason: 'duplicate-code' });
  });

  it('leaves the status history alone when only the name changes', () => {
    const repository = setup();
    const item = repository.find('eq-1');
    if (!item) throw new Error('missing');
    const before = repository.activity(item).statusChanges;
    const { code, category, site, status } = item;

    repository.update('eq-1', { code, category, site, status, name: 'Renamed' }, 1, 'Ayu');

    expect(repository.activity(item).statusChanges).toEqual(before);
  });

  it('records a status change and opens a critical alert for a breakdown', () => {
    const repository = setup();
    const created = repository.create(values, 'Ayu');
    if (!created.ok) throw new Error('not created');

    repository.update(created.equipment.id, { ...values, status: 'BREAKDOWN' }, 1, 'Made');
    const activity = repository.activity(created.equipment);

    expect(activity.statusChanges[0]).toMatchObject({ status: 'BREAKDOWN', changedBy: 'Made' });
    expect(activity.alerts[0]).toMatchObject({ severity: 'CRITICAL', resolvedAt: null });
  });
});
