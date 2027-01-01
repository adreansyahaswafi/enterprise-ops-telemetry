import type { FastifyInstance, FastifyReply } from 'fastify';
import { z } from 'zod';
import { equipmentSchema } from '../../src/utils/equipmentSchema';
import { listQuerySchema, queryEquipment } from '../data/query';
import type { Repository, WriteResult } from '../data/repository';
import type { Sessions } from '../lib/auth';

const updateSchema = equipmentSchema.extend({ version: z.number().int() });
const versionSchema = z.object({ version: z.coerce.number().int() });
const bulkSchema = z.object({
  action: z.enum(['delete', 'maintenance']),
  ids: z.array(z.string()).min(1).max(10_000),
});

type ById = { Params: { id: string } };

const notFound = (reply: FastifyReply) => reply.code(404).send({ message: 'Equipment not found' });

function send(reply: FastifyReply, result: WriteResult, status = 200) {
  if (result.ok) return reply.code(status).send(result.equipment);
  if (result.reason === 'not-found') return notFound(reply);
  if (result.reason === 'duplicate-code') {
    return reply.code(409).send({ message: 'Another equipment already uses this code' });
  }
  return reply
    .code(409)
    .send({ message: 'Someone else changed this equipment', current: result.current });
}

export function equipmentRoutes(app: FastifyInstance, sessions: Sessions, repository: Repository) {
  const view = { preHandler: sessions.require('equipment:view') };
  const edit = { preHandler: sessions.require('equipment:edit') };
  const remove = { preHandler: sessions.require('equipment:delete') };

  app.get('/equipment', view, async (request, reply) => {
    const query = listQuerySchema.safeParse(request.query);
    if (!query.success) return reply.code(400).send({ message: 'Invalid query parameters' });
    return queryEquipment(repository.items, query.data);
  });

  app.get<ById>('/equipment/:id', view, async (request, reply) => {
    return repository.find(request.params.id) ?? notFound(reply);
  });

  app.get<ById>('/equipment/:id/history', view, async (request, reply) => {
    const item = repository.find(request.params.id);
    return item ? repository.activity(item) : notFound(reply);
  });

  app.post('/equipment', edit, async (request, reply) => {
    const body = equipmentSchema.safeParse(request.body);
    if (!body.success) return reply.code(400).send({ message: 'Invalid equipment' });
    return send(reply, repository.create(body.data, sessions.userName(request)), 201);
  });

  app.put<ById>('/equipment/:id', edit, async (request, reply) => {
    const body = updateSchema.safeParse(request.body);
    if (!body.success) return reply.code(400).send({ message: 'Invalid equipment' });
    const { version, ...values } = body.data;
    return send(
      reply,
      repository.update(request.params.id, values, version, sessions.userName(request)),
    );
  });

  app.delete<ById>('/equipment/:id', remove, async (request, reply) => {
    const query = versionSchema.safeParse(request.query);
    if (!query.success) return reply.code(400).send({ message: 'A version is required' });
    return send(reply, repository.delete(request.params.id, query.data.version));
  });

  app.post('/equipment/bulk', remove, async (request, reply) => {
    const body = bulkSchema.safeParse(request.body);
    if (!body.success) return reply.code(400).send({ message: 'Invalid bulk request' });
    const { ids, action } = body.data;
    return { affected: repository.bulk(ids, action, sessions.userName(request)) };
  });
}
