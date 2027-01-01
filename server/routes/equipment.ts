import type { FastifyInstance } from 'fastify';
import type { Equipment } from '../../src/types/equipment';
import { listQuerySchema, queryEquipment } from '../data/query';
import { historyFor } from '../data/seed';

export function equipmentRoutes(app: FastifyInstance, equipment: Equipment[], anchor: Date) {
  const byId = new Map(equipment.map((item) => [item.id, item]));

  app.get('/equipment', async (request, reply) => {
    const query = listQuerySchema.safeParse(request.query);
    if (!query.success) return reply.code(400).send({ message: 'Invalid query parameters' });
    return queryEquipment(equipment, query.data);
  });

  app.get<{ Params: { id: string } }>('/equipment/:id', async (request, reply) => {
    const item = byId.get(request.params.id);
    return item ?? reply.code(404).send({ message: 'Equipment not found' });
  });

  app.get<{ Params: { id: string } }>('/equipment/:id/history', async (request, reply) => {
    const item = byId.get(request.params.id);
    return item
      ? historyFor(item, anchor)
      : reply.code(404).send({ message: 'Equipment not found' });
  });
}
