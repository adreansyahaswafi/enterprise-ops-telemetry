// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildApp } from '@server/app';

const app = buildApp({ equipmentCount: 40, anchor: new Date('2026-12-01T00:00:00Z') });

async function get(url: string, account = 'admin') {
  const login = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: `${account}@ops.test`, password: 'password123' },
  });
  return app.inject({ url, headers: { authorization: `Bearer ${login.json().token}` } });
}

describe('dashboard API', () => {
  it('summarizes the fleet over the requested days', async () => {
    const body = (await get('/dashboard/summary?days=7')).json();
    expect(body).toMatchObject({ total: 40, range: { from: '2026-11-25', to: '2026-12-01' } });
  });

  it('returns one trend series per compared equipment', async () => {
    const body = (await get('/dashboard/productivity?ids=eq-1,eq-2&interval=weekly')).json();
    expect(body.series).toHaveLength(2);
    expect(body.points.length).toBeGreaterThan(3);
  });

  it('groups and filters utilization', async () => {
    const body = (await get('/dashboard/utilization?groupBy=category&site=Medan')).json();
    expect(body.rows.length).toBeGreaterThan(0);
  });

  it.each([
    '/dashboard/summary?from=2026-12-01&to=2026-11-01',
    '/dashboard/productivity?ids=1,2,3,4,5,6',
    '/dashboard/utilization?groupBy=colour',
  ])('rejects %s', async (url) => {
    expect((await get(url)).statusCode).toBe(400);
  });

  it('keeps analytics away from operators', async () => {
    expect((await get('/dashboard/utilization', 'operator')).statusCode).toBe(403);
    expect((await get('/dashboard/summary', 'operator')).statusCode).toBe(200);
  });
});
