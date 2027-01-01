import type { FastifyInstance } from 'fastify';
import type { ClientMessage, ServerMessage } from '../../src/types/monitoring';
import type { Repository } from '../data/repository';
import type { Sessions } from '../lib/auth';
import { createSimulator } from '../simulation/simulator';

export interface LiveOptions {
  tickMs?: number;
  eventsPerTick?: number;
  /** 100 events every 100 ms for 30 seconds is 1,000 events per second. */
  stressBatch?: number;
  stressBatches?: number;
}

const UNAUTHORIZED = 4401;

export function liveRoutes(
  app: FastifyInstance,
  sessions: Sessions,
  repository: Repository,
  { tickMs = 2000, eventsPerTick = 25, stressBatch = 100, stressBatches = 300 }: LiveOptions = {},
) {
  type Socket = { send: (data: string) => void; close: (code?: number) => void };
  const clients = new Map<Socket, string>();
  const next = createSimulator(repository);
  let stress: ReturnType<typeof setInterval> | undefined;

  function broadcast(message: ServerMessage) {
    const data = JSON.stringify(message);
    for (const [socket, token] of clients) {
      if (!sessions.find(token)) {
        clients.delete(socket);
        socket.close(UNAUTHORIZED);
        continue;
      }
      socket.send(data);
    }
  }

  function emit(count: number) {
    const { events, criticalRaised } = next(count);
    broadcast({ type: 'events', events, criticalRaised, counts: repository.statusCounts() });
  }

  function startStress() {
    if (stress) return;
    let batches = 0;
    stress = setInterval(() => {
      emit(stressBatch);
      batches += 1;
      if (batches >= stressBatches || clients.size === 0) {
        clearInterval(stress);
        stress = undefined;
        broadcast({ type: 'stress-done', sent: batches * stressBatch });
      }
    }, 100);
  }

  const ticker = setInterval(() => {
    if (clients.size) emit(eventsPerTick);
  }, tickMs);

  app.addHook('onClose', async () => {
    clearInterval(ticker);
    clearInterval(stress);
  });

  app.get('/ws', { websocket: true }, (socket) => {
    socket.on('message', (raw) => {
      let message: ClientMessage;
      try {
        message = JSON.parse(String(raw)) as ClientMessage;
      } catch {
        return socket.close(1003);
      }

      // The token travels in the first message, so that it never appears in a URL or a log.
      if (message.type === 'auth') {
        if (!sessions.find(message.token)) return socket.close(UNAUTHORIZED);
        clients.set(socket, message.token);
        return socket.send(JSON.stringify({ type: 'ready' } satisfies ServerMessage));
      }

      const user = sessions.find(clients.get(socket) ?? '')?.user;
      if (!user) return socket.close(UNAUTHORIZED);
      if (message.type === 'stress' && user.role === 'ADMINISTRATOR') startStress();
      if (message.type === 'disconnect') socket.close(1012);
    });

    socket.on('close', () => clients.delete(socket));
  });
}
