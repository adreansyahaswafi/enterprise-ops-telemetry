import { randomUUID } from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { can, type Permission } from '../../src/features/authentication/permissions';
import type { Session, User } from '../../src/types/auth';

export function createSessions(ttlMs: number) {
  const sessions = new Map<string, Session>();

  const tokenOf = (request: FastifyRequest) =>
    request.headers.authorization?.replace(/^Bearer /, '') ?? '';

  const find = (token: string) => {
    const session = sessions.get(token);
    return session && session.expiresAt > Date.now() ? session : undefined;
  };

  return {
    find,
    create(user: User): Session {
      const session = { token: randomUUID(), expiresAt: Date.now() + ttlMs, user };
      sessions.set(session.token, session);
      return session;
    },
    userName: (request: FastifyRequest) => sessions.get(tokenOf(request))?.user.name ?? 'Unknown',
    revoke(request: FastifyRequest) {
      sessions.delete(tokenOf(request));
    },
    /** Route guard: 401 without a live session, 403 without the permission. */
    require(permission: Permission) {
      return async (request: FastifyRequest, reply: FastifyReply) => {
        const session = find(tokenOf(request));
        if (!session) {
          return reply.code(401).send({ message: 'Your session is not valid. Sign in again.' });
        }
        if (!can(session.user.role, permission)) {
          return reply.code(403).send({ message: 'You do not have access to this resource.' });
        }
      };
    },
  };
}

export type Sessions = ReturnType<typeof createSessions>;
