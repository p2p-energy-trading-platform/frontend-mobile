import { apiRequest } from '@/lib/api-client';

import type { NotificationData } from './types';

const BASE = '/api/v1/notifications';

export type NotificationPage = {
  notifications: NotificationData[];
  /** Missing on the last page. */
  nextCursor?: string;
};

export type UnreadCountResponse = { unreadCount: number };

type ListParams = { cursor?: string; unreadOnly?: boolean; category?: string };

export function listNotifications({ cursor, unreadOnly, category }: ListParams) {
  const query = [
    'limit=20',
    cursor ? `cursor=${encodeURIComponent(cursor)}` : '',
    unreadOnly ? 'unreadOnly=true' : '',
    category ? `category=${encodeURIComponent(category)}` : '',
  ]
    .filter(Boolean)
    .join('&');

  return apiRequest<NotificationPage>(`${BASE}?${query}`);
}

export function getUnreadCount() {
  return apiRequest<UnreadCountResponse>(`${BASE}/unread-count`);
}

export function markAsRead(notificationIds: string[]) {
  return apiRequest<UnreadCountResponse>(`${BASE}/read`, {
    method: 'POST',
    body: { notificationIds },
  });
}

export function markAllAsRead(upTo: string) {
  return apiRequest<UnreadCountResponse>(`${BASE}/read-all`, { method: 'POST', body: { upTo } });
}

export function archiveNotification(id: string) {
  return apiRequest<void>(`${BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

/** A single-use ticket for opening the WebSocket. */
export function createWsTicket() {
  return apiRequest<{ ticket: string; expiresIn: number }>('/api/v1/ws/ticket', { method: 'POST' });
}
