// @vitest-environment node
import { afterAll, describe, expect, it } from 'vitest';
import type { ServerMessage } from '@/types/monitoring';
import { buildApp } from '@server/app';
import { createRepository } from '@server/data/repository';
import { seedEquipment } from '@server/data/seed';
import { createSimulator } from '@server/simulation/simulator';

const app = buildApp({ equipmentCount: 50, live: { tickMs: 20, eventsPerTick: 5 } });
afterAll(() => app.close());

async function token() {
  const response = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: 'operator@ops.test', password: 'password123' },
  });
  return response.json().token as string;
}

describe('live endpoint', () => {
  it('streams events and totals to an authenticated client', async () => {
    await app.ready();
    const socket = await app.injectWS('/ws');
    const message = new Promise<ServerMessage>((resolve) => {
      socket.on('message', (raw) => {
        const parsed = JSON.parse(String(raw)) as ServerMessage;
        if (parsed.type === 'events') resolve(parsed);
      });
    });
    socket.send(JSON.stringify({ type: 'auth', token: await token() }));

    expect(await message).toMatchObject({ type: 'events' });
    socket.terminate();
  });

  it('closes a connection with an unknown token', async () => {
    await app.ready();
    const socket = await app.injectWS('/ws');
    const code = new Promise<number>((resolve) => socket.on('close', resolve));
    socket.send(JSON.stringify({ type: 'auth', token: 'nope' }));

    expect(await code).toBe(4401);
  });
});

describe('simulator', () => {
  const repository = createRepository(seedEquipment(new Date(), 200), new Date());
  const { events } = createSimulator(repository)(2000);

  it('includes repeated events, as a field network would', () => {
    expect(new Set(events.map((event) => event.eventId)).size).toBeLessThan(events.length);
  });

  it('never moves equipment into or out of maintenance', () => {
    expect(events.some((event) => event.status === 'MAINTENANCE')).toBe(false);
  });

  it('does not change the version', () => {
    expect(repository.items.every((item) => item.version === 1)).toBe(true);
  });
});
