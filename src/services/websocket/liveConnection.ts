import type { ClientMessage, ServerMessage } from '@/types/monitoring';

export type ConnectionState = 'connecting' | 'open' | 'reconnecting' | 'paused';

const UNAUTHORIZED = 4401;
const MAX_DELAY_MS = 30_000;

export const backoffDelay = (attempt: number) => Math.min(1000 * 2 ** attempt, MAX_DELAY_MS);

interface LiveConnectionOptions {
  url: string;
  token: string;
  onMessage: (message: ServerMessage) => void;
  onState: (state: ConnectionState) => void;
  onUnauthorized: () => void;
}

/** A WebSocket that authenticates itself and reconnects with exponential backoff. */
export function createLiveConnection({
  url,
  token,
  onMessage,
  onState,
  onUnauthorized,
}: LiveConnectionOptions) {
  let socket: WebSocket | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  let closed = false;

  const send = (message: ClientMessage) => {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  };

  function open() {
    socket = new WebSocket(url);
    socket.onopen = () => send({ type: 'auth', token });
    socket.onmessage = (event) => {
      const message = JSON.parse(String(event.data)) as ServerMessage;
      if (message.type === 'ready') {
        attempt = 0;
        onState('open');
      }
      onMessage(message);
    };
    socket.onclose = (event) => {
      if (closed) return;
      if (event.code === UNAUTHORIZED) return onUnauthorized();
      onState('reconnecting');
      timer = setTimeout(open, backoffDelay(attempt++));
    };
  }

  onState('connecting');
  open();

  return {
    send,
    close() {
      closed = true;
      clearTimeout(timer);
      socket?.close();
    },
  };
}
