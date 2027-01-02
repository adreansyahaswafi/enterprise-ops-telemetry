// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from '@server/app';

const app = buildApp({ equipmentCount: 5, sessionTtlMs: 1000 });

const login = (email: string, password = 'password123') =>
  app.inject({ method: 'POST', url: '/auth/login', payload: { email, password } });

const listWith = (token: string) =>
  app.inject({ url: '/equipment', headers: { authorization: `Bearer ${token}` } });

describe('authentication API', () => {
  afterEach(() => vi.useRealTimers());

  it('returns a session with the role of the user', async () => {
    const response = await login('manager@ops.test');
    expect(response.json().user.role).toBe('OPERATIONS_MANAGER');
  });

  it('rejects a wrong password', async () => {
    expect((await login('admin@ops.test', 'nope')).statusCode).toBe(401);
  });

  it('rejects a request without a token', async () => {
    expect((await app.inject('/equipment')).statusCode).toBe(401);
  });

  it('rejects an expired token', async () => {
    const { token } = (await login('admin@ops.test')).json();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 2000);
    expect((await listWith(token)).statusCode).toBe(401);
  });

  it('rejects a token after logout', async () => {
    const { token } = (await login('admin@ops.test')).json();
    await app.inject({
      method: 'POST',
      url: '/auth/logout',
      headers: { authorization: `Bearer ${token}` },
    });
    expect((await listWith(token)).statusCode).toBe(401);
  });
});
