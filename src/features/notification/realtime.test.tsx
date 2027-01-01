import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { createTestQueryClient } from '@/test/render';
import { useAppStore } from '@/store/app-store';

import { createWsTicket } from './api';
import { useNotificationRealtime } from './realtime';

jest.mock('./api', () => ({
  createWsTicket: jest.fn(),
}));

class MockWebSocket {
  static instances: MockWebSocket[] = [];

  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  send = jest.fn();
  close = jest.fn(() => this.onclose?.({} as CloseEvent));

  constructor(readonly url: string) {
    MockWebSocket.instances.push(this);
  }

  emitMessage(data: string) {
    this.onmessage?.({ data } as MessageEvent);
  }
}

async function renderRealtime() {
  const queryClient = createTestQueryClient();
  const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return { ...(await renderHook(() => useNotificationRealtime(), { wrapper })), invalidate };
}

describe('useNotificationRealtime', () => {
  beforeEach(() => {
    MockWebSocket.instances = [];
    Object.defineProperty(globalThis, 'WebSocket', {
      configurable: true,
      writable: true,
      value: MockWebSocket,
    });
    jest.mocked(createWsTicket).mockResolvedValue({ ticket: 'ticket-1', expiresIn: 60 });
    useAppStore.getState().setUser({ userId: 'user-1', email: 'name@example.com' });
    useAppStore.getState().setAuthenticated(true);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('invalidates notification queries for new events and deduplicates event IDs', async () => {
    const { invalidate } = await renderRealtime();
    await waitFor(() => expect(MockWebSocket.instances).toHaveLength(1));

    const socket = MockWebSocket.instances[0]!;
    socket.emitMessage(
      JSON.stringify({
        type: 'event',
        topic: 'user.self',
        event: 'notification.created',
        payload: { eventId: 'event-1' },
      }),
    );
    socket.emitMessage(
      JSON.stringify({
        type: 'event',
        topic: 'user.self',
        event: 'notification.created',
        payload: { eventId: 'event-1' },
      }),
    );

    await waitFor(() => expect(invalidate).toHaveBeenCalledTimes(1));
  });

  it('reconnects after a WebSocket error', async () => {
    jest.useFakeTimers();
    await renderRealtime();
    await act(async () => {
      await Promise.resolve();
    });
    expect(MockWebSocket.instances).toHaveLength(1);

    await act(async () => MockWebSocket.instances[0]!.onerror?.(new Event('error')));
    expect(MockWebSocket.instances[0]!.close).toHaveBeenCalledTimes(1);

    await act(async () => {
      jest.advanceTimersByTime(1000);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(MockWebSocket.instances).toHaveLength(2);
  });

  it('reconnects when the server rejects the subscription', async () => {
    jest.useFakeTimers();
    await renderRealtime();
    await waitFor(() => expect(MockWebSocket.instances).toHaveLength(1));

    await act(async () =>
      MockWebSocket.instances[0]!.emitMessage(
        JSON.stringify({ type: 'error', id: 'user-self', code: 'TOPIC_UNAVAILABLE' }),
      ),
    );
    expect(MockWebSocket.instances[0]!.close).toHaveBeenCalledTimes(1);

    await act(async () => {
      jest.advanceTimersByTime(1000);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(MockWebSocket.instances).toHaveLength(2);
  });
});
