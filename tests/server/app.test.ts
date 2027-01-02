// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vitest';
import { CATEGORIES, EQUIPMENT_STATUSES, SITES } from '@/types/equipment';
import { buildApp } from '@server/app';
import { EQUIPMENT_COUNT, HISTORY_DAYS, historyFor, seedEquipment } from '@server/data/seed';

const anchor = new Date('2026-12-01T00:00:00Z');

describe('seed data', () => {
  const equipment = seedEquipment(anchor);

  it('is reproducible', () => {
    expect(seedEquipment(anchor)).toEqual(equipment);
  });

  it('covers 10,000 records, every site, status and category', () => {
    expect(equipment).toHaveLength(EQUIPMENT_COUNT);
    expect(new Set(equipment.map((item) => item.site)).size).toBe(SITES.length);
    expect(new Set(equipment.map((item) => item.status)).size).toBe(EQUIPMENT_STATUSES.length);
    expect(new Set(equipment.map((item) => item.category)).size).toBe(CATEGORIES.length);
    expect(new Set(equipment.map((item) => item.code)).size).toBe(EQUIPMENT_COUNT);
  });

  it('provides 30 days of history ending on the anchor date', () => {
    const history = historyFor({ id: 'eq-1', category: 'Crane', site: 'Medan' }, anchor);
    expect(history).toHaveLength(HISTORY_DAYS);
    expect(history.at(-1)?.date).toBe('2026-12-01');
  });
});

describe('equipment API', () => {
  const app = buildApp({ anchor, equipmentCount: 200 });
  let authorization = '';

  beforeAll(async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'operator@ops.test', password: 'password123' },
    });
    authorization = `Bearer ${response.json().token}`;
  });

  const get = (url: string, headers: Record<string, string> = {}) =>
    app.inject({ url, headers: { authorization, ...headers } });

  it('filters, sorts on several columns and paginates', async () => {
    const response = await get(
      '/equipment?status=ACTIVE&sort=site:asc,utilization:desc&pageSize=5&page=2',
    );
    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body.items).toHaveLength(5);
    expect(body.total).toBeGreaterThan(5);
    expect(body.items.every((item: { status: string }) => item.status === 'ACTIVE')).toBe(true);

    const [first, second] = body.items;
    expect(first.site.localeCompare(second.site)).toBeLessThanOrEqual(0);
    if (first.site === second.site)
      expect(first.utilization).toBeGreaterThanOrEqual(second.utilization);
  });

  it('searches by code without regard to case', async () => {
    const response = await get('/equipment?search=exc-0001');
    expect(response.json().items[0].code).toBe('EXC-0001');
  });

  it('rejects an unknown sort field', async () => {
    expect((await get('/equipment?sort=password:asc')).statusCode).toBe(400);
  });

  it('returns 404 for unknown equipment', async () => {
    expect((await get('/equipment/nope')).statusCode).toBe(404);
    expect((await get('/equipment/nope/history')).statusCode).toBe(404);
  });

  it.each([401, 403, 404, 409, 500])('can simulate a %i response', async (status) => {
    const response = await app.inject({
      url: '/equipment',
      headers: { 'x-mock-error': `${status}` },
    });
    expect(response.statusCode).toBe(status);
  });
});
