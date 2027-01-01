import websocket from '@fastify/websocket';
import Fastify from 'fastify';
import { createRepository } from './data/repository';
import { seedEquipment } from './data/seed';
import { createSessions } from './lib/auth';
import { authRoutes } from './routes/auth';
import { dashboardRoutes } from './routes/dashboard';
import { equipmentRoutes } from './routes/equipment';
import { liveRoutes, type LiveOptions } from './routes/live';

export interface AppOptions {
  latencyMs?: number;
  anchor?: Date;
  equipmentCount?: number;
  sessionTtlMs?: number;
  live?: LiveOptions;
}

const SIMULATED_ERRORS = new Set([401, 403, 404, 409, 500]);

export function buildApp({
  latencyMs = 0,
  anchor = new Date(),
  equipmentCount,
  sessionTtlMs = 30 * 60_000,
  live,
}: AppOptions = {}) {
  const app = Fastify();

  // Latency and failure simulation. Send `x-mock-error: 500` to force a failure.
  app.addHook('onRequest', async (request, reply) => {
    if (latencyMs > 0) await new Promise((resolve) => setTimeout(resolve, latencyMs));

    const status = Number(request.headers['x-mock-error']);
    if (SIMULATED_ERRORS.has(status)) {
      return reply.code(status).send({ message: `Simulated ${status} error` });
    }
  });

  const sessions = createSessions(sessionTtlMs);
  authRoutes(app, sessions);
  const repository = createRepository(seedEquipment(anchor, equipmentCount), anchor);
  equipmentRoutes(app, sessions, repository);
  dashboardRoutes(app, sessions, repository, anchor);
  // The plugin must be registered before the route that upgrades the connection.
  app.register(websocket);
  app.register(async (scope) => liveRoutes(scope, sessions, repository, live));

  return app;
}
