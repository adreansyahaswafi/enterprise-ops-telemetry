import Fastify from 'fastify';
import { seedEquipment } from './data/seed';
import { equipmentRoutes } from './routes/equipment';

export interface AppOptions {
  latencyMs?: number;
  anchor?: Date;
  equipmentCount?: number;
}

const SIMULATED_ERRORS = new Set([401, 403, 404, 409, 500]);

export function buildApp({ latencyMs = 0, anchor = new Date(), equipmentCount }: AppOptions = {}) {
  const app = Fastify();

  // Latency and failure simulation. Send `x-mock-error: 500` to force a failure.
  app.addHook('onRequest', async (request, reply) => {
    if (latencyMs > 0) await new Promise((resolve) => setTimeout(resolve, latencyMs));

    const status = Number(request.headers['x-mock-error']);
    if (SIMULATED_ERRORS.has(status)) {
      return reply.code(status).send({ message: `Simulated ${status} error` });
    }
  });

  equipmentRoutes(app, seedEquipment(anchor, equipmentCount), anchor);

  return app;
}
