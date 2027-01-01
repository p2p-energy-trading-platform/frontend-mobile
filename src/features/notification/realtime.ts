import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { env } from '@/config/env';
import { useAppStore } from '@/store/app-store';

import { createWsTicket } from './api';
import { notificationKeys } from './hooks';

const TOPIC = 'user.self';
const MAX_DELAY_MS = 30_000;
const MAX_SEEN_EVENTS = 500;

export type UserEvent = {
  type?: string;
  topic?: string;
  event?: string;
  payload?: { eventId?: string; unreadCount?: number };
};

export function socketUrl(apiBaseUrl: string, ticket: string): string {
  // http becomes ws, https becomes wss
  const base = apiBaseUrl.replace(/\/$/, '').replace(/^http/, 'ws');

  return `${base}/api/v1/ws?ticket=${encodeURIComponent(ticket)}`;
}

type Handlers = { onReady: () => void; onEvent: (message: UserEvent) => void };

/** Keeps one subscription to user.self open, reconnecting until the returned function is called. */
function connectUserEvents({ onReady, onEvent }: Handlers): () => void {
  let socket: WebSocket | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let delay = 1000;
  let stopped = false;

  const retry = () => {
    if (stopped || timer !== undefined) return;

    timer = setTimeout(() => {
      timer = undefined;
      void open();
    }, delay);
    delay = Math.min(delay * 2, MAX_DELAY_MS);
  };

  const open = async () => {
    try {
      // a ticket works once, so every connection needs a new one
      const { ticket } = await createWsTicket();
      if (stopped) return;

      const currentSocket = new WebSocket(socketUrl(env.EXPO_PUBLIC_API_BASE_URL, ticket));
      socket = currentSocket;
      currentSocket.onopen = () =>
        currentSocket.send(JSON.stringify({ type: 'subscribe', id: 'user-self', topic: TOPIC }));
      currentSocket.onmessage = ({ data }) => {
        let message: UserEvent;

        try {
          message = JSON.parse(String(data)) as UserEvent;
        } catch {
          return;
        }

        if (message.type === 'subscribed') {
          delay = 1000;
          onReady();
        } else if (message.type === 'error') {
          currentSocket.close();
        } else if (message.type === 'event' && message.topic === TOPIC) {
          onEvent(message);
        }
      };
      currentSocket.onerror = () => {
        currentSocket.close();
        retry();
      };
      currentSocket.onclose = retry;
    } catch {
      retry();
    }
  };

  void open();

  return () => {
    stopped = true;
    clearTimeout(timer);
    socket?.close();
  };
}

/** Live notification updates while the user is signed in and the app is in the foreground. */
export function useNotificationRealtime() {
  const queryClient = useQueryClient();
  const userId = useAppStore((state) => (state.isAuthenticated ? state.user?.userId : undefined));
  const seen = useRef(new Set<string>());

  useEffect(() => {
    if (!userId) return;

    const resync = () =>
      void queryClient.invalidateQueries({ queryKey: notificationKeys.all(userId) });

    const onEvent = ({ event, payload }: UserEvent) => {
      if (!event?.startsWith('notification.')) return;

      const eventId = payload?.eventId;
      if (eventId) {
        if (seen.current.has(eventId)) return;

        seen.current.add(eventId);
        // a Set keeps insertion order, so the first entry is the oldest
        if (seen.current.size > MAX_SEEN_EVENTS) {
          seen.current.delete(seen.current.values().next().value as string);
        }
      }

      resync();
    };

    let disconnect: (() => void) | null = null;

    const start = () => {
      disconnect ??= connectUserEvents({ onReady: resync, onEvent });
    };

    const stop = () => {
      disconnect?.();
      disconnect = null;
    };

    if (AppState.currentState !== 'background') start();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        resync();
        start();
      } else if (state === 'background') stop();
    });

    return () => {
      subscription.remove();
      stop();
    };
  }, [userId, queryClient]);
}
