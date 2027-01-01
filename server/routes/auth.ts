import type { FastifyInstance } from 'fastify';
import { loginSchema } from '../../src/features/authentication/schema';
import { DEMO_PASSWORD, USERS } from '../data/users';
import type { Sessions } from '../lib/auth';

export function authRoutes(app: FastifyInstance, sessions: Sessions) {
  app.post('/auth/login', async (request, reply) => {
    const body = loginSchema.safeParse(request.body);
    if (!body.success) return reply.code(400).send({ message: 'Invalid login request' });

    const user = USERS.find((candidate) => candidate.email === body.data.email.toLowerCase());
    if (!user || body.data.password !== DEMO_PASSWORD) {
      return reply.code(401).send({ message: 'Email or password is incorrect' });
    }
    return sessions.create(user);
  });

  app.post('/auth/logout', async (request, reply) => {
    sessions.revoke(request);
    return reply.code(204).send();
  });
}
