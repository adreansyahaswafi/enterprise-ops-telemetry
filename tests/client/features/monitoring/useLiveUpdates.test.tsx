// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/stores/authStore';
import { useMonitoringStore } from '@/stores/monitoringStore';
import type { Equipment } from '@/types/equipment';
import type { ServerMessage } from '@/types/monitoring';
import { useLiveUpdates } from '@/features/monitoring/useLiveUpdates';

class FakeSocket {
  static OPEN = 1;
  static instances: FakeSocket[] = [];
  readyState = 1;
  closed = false;
  onmessage?: (event: { data: string }) => void;
  onclose?: (event: { code: number }) => void;

  constructor() {
    FakeSocket.instances.push(this);
  }
  send() {}
  close() {
    this.closed = true;
  }
  receive(message: ServerMessage) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }
}

const latest = () => FakeSocket.instances.at(-1) as FakeSocket;

const record: Equipment = {
  id: 'eq-1',
  code: 'EXC-0001',
  name: 'One',
  category: 'Excavator',
  site: 'Medan',
  status: 'ACTIVE',
  utilization: 50,
  productivity: 100,
  lastUpdated: '2026-12-01T00:00:00.000Z',
  version: 1,
};

const breakdown: ServerMessage = {
  type: 'events',
  criticalRaised: 1,
  counts: { ACTIVE: 0, IDLE: 0, MAINTENANCE: 0, BREAKDOWN: 1 },
  events: [
    {
      eventId: 'evt-1',
      equipmentId: 'eq-1',
      status: 'BREAKDOWN',
      productivity: 0,
      timestamp: '2026-12-01T10:00:00.000Z',
    },
  ],
};

function setup() {
  const queryClient = new QueryClient();
  const listKey = ['/equipment', {}];
  queryClient.setQueryData(listKey, { items: [record], page: 1, pageSize: 50, total: 1 });
  queryClient.setQueryData(['/equipment/eq-1', {}], record);
  queryClient.setQueryData(['/dashboard/summary', {}], { criticalAlerts: 0 });
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

  const hook = renderHook(() => useLiveUpdates(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  return { queryClient, listKey, invalidate, ...hook };
}

const flush = () => act(() => void vi.advanceTimersByTime(500));

beforeEach(() => {
  FakeSocket.instances = [];
  vi.useFakeTimers();
  vi.stubGlobal('WebSocket', FakeSocket);
  useAuthStore.getState().signIn({
    token: 'test-token',
    expiresAt: Date.now() + 60_000,
    user: { id: 'u', name: 'Test', email: 'test@ops.test', role: 'OPERATOR' },
  });
  useMonitoringStore.setState({ paused: false, newCriticalAlerts: 0, recent: [] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('live updates', () => {
  it('writes a batch to the list, the detail record and the KPIs', () => {
    const { queryClient, listKey } = setup();
    act(() => latest().receive(breakdown));

    // Nothing changes until the batch is flushed.
    expect(queryClient.getQueryData(['/equipment/eq-1', {}])).toBe(record);
    flush();

    expect(queryClient.getQueryData(listKey)).toMatchObject({ items: [{ status: 'BREAKDOWN' }] });
    expect(queryClient.getQueryData(['/equipment/eq-1', {}])).toMatchObject({
      status: 'BREAKDOWN',
      version: 1,
    });
    expect(queryClient.getQueryData(['/dashboard/summary', {}])).toMatchObject({
      criticalAlerts: 1,
    });
    expect(useMonitoringStore.getState().newCriticalAlerts).toBe(1);
  });

  it('refetches after reconnecting instead of replaying missed events', () => {
    const { invalidate } = setup();
    act(() => latest().receive({ type: 'ready' }));
    expect(invalidate).not.toHaveBeenCalled();

    act(() => latest().onclose?.({ code: 1012 }));
    expect(useMonitoringStore.getState().connection).toBe('reconnecting');
    act(() => void vi.advanceTimersByTime(1000));
    act(() => latest().receive({ type: 'ready' }));

    expect(invalidate).toHaveBeenCalledOnce();
  });

  it('closes on pause and refetches on resume', () => {
    const { invalidate } = setup();
    const first = latest();
    act(() => useMonitoringStore.getState().setPaused(true));
    expect(first.closed).toBe(true);

    act(() => useMonitoringStore.getState().setPaused(false));
    act(() => latest().receive({ type: 'ready' }));
    expect(invalidate).toHaveBeenCalledOnce();
  });

  it('leaves no socket or timer behind on unmount', () => {
    const { queryClient, unmount } = setup();
    unmount();
    // TanStack Query's own cache timers are not under test.
    queryClient.clear();

    expect(latest().closed).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });
});
