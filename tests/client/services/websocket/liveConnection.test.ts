import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { backoffDelay, createLiveConnection } from '@/services/websocket/liveConnection';

class FakeSocket {
  static OPEN = 1;
  static instances: FakeSocket[] = [];
  readyState = 1;
  sent: string[] = [];
  onopen?: () => void;
  onmessage?: (event: { data: string }) => void;
  onclose?: (event: { code: number }) => void;

  constructor() {
    FakeSocket.instances.push(this);
  }
  send(data: string) {
    this.sent.push(data);
  }
  close() {
    this.onclose?.({ code: 1000 });
  }
}

const latest = () => FakeSocket.instances.at(-1) as FakeSocket;

function connect() {
  const handlers = { onMessage: vi.fn(), onState: vi.fn(), onUnauthorized: vi.fn() };
  const connection = createLiveConnection({ url: 'ws://test', token: 'secret', ...handlers });
  return { connection, ...handlers };
}

beforeEach(() => {
  FakeSocket.instances = [];
  vi.useFakeTimers();
  vi.stubGlobal('WebSocket', FakeSocket);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('live connection', () => {
  it('authenticates with the first message', () => {
    connect();
    latest().onopen?.();
    expect(latest().sent).toEqual([JSON.stringify({ type: 'auth', token: 'secret' })]);
  });

  it('backs off exponentially up to 30 seconds', () => {
    expect([0, 1, 2, 10].map(backoffDelay)).toEqual([1000, 2000, 4000, 30_000]);
  });

  it('reconnects after an interruption', () => {
    const { onState } = connect();
    latest().onclose?.({ code: 1012 });
    expect(onState).toHaveBeenLastCalledWith('reconnecting');

    vi.advanceTimersByTime(1000);
    expect(FakeSocket.instances).toHaveLength(2);
  });

  it('does not retry when the session is rejected', () => {
    const { onUnauthorized } = connect();
    latest().onclose?.({ code: 4401 });
    vi.advanceTimersByTime(60_000);

    expect(onUnauthorized).toHaveBeenCalledOnce();
    expect(FakeSocket.instances).toHaveLength(1);
  });

  it('leaves no timer behind once closed', () => {
    const { connection } = connect();
    latest().onclose?.({ code: 1012 });
    connection.close();

    expect(vi.getTimerCount()).toBe(0);
  });
});
