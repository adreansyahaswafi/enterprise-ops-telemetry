// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildApp } from '@server/app';

const app = buildApp({ equipmentCount: 10 });
const body = {
  code: 'EXC-9999',
  name: 'Test rig',
  category: 'Excavator',
  site: 'Medan',
  status: 'IDLE',
};

async function as(role: 'admin' | 'manager' | 'operator') {
  const response = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: `${role}@ops.test`, password: 'password123' },
  });
  return { authorization: `Bearer ${response.json().token}` };
}

describe('write permissions and validation', () => {
  it.each([
    ['operator', 403],
    ['manager', 201],
  ] as const)('create as %s returns %i', async (role, status) => {
    const response = await app.inject({
      method: 'POST',
      url: '/equipment',
      headers: await as(role),
      payload: body,
    });
    expect(response.statusCode).toBe(status);
  });

  it('only lets an administrator delete or run bulk actions', async () => {
    const headers = await as('manager');
    const remove = await app.inject({
      method: 'DELETE',
      url: '/equipment/eq-1?version=1',
      headers,
    });
    const bulk = await app.inject({
      method: 'POST',
      url: '/equipment/bulk',
      headers,
      payload: { action: 'delete', ids: ['eq-1'] },
    });
    expect([remove.statusCode, bulk.statusCode]).toEqual([403, 403]);
  });

  it('rejects invalid equipment', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/equipment',
      headers: await as('admin'),
      payload: { ...body, code: 'bad' },
    });
    expect(response.statusCode).toBe(400);
  });

  it('answers 409 with the current record on a stale update', async () => {
    const headers = await as('admin');
    const put = () =>
      app.inject({
        method: 'PUT',
        url: '/equipment/eq-2',
        headers,
        payload: { ...body, code: 'EXC-8888', version: 1 },
      });

    expect((await put()).statusCode).toBe(200);
    const stale = await put();
    expect(stale.statusCode).toBe(409);
    expect(stale.json().current.version).toBe(2);
  });
});
