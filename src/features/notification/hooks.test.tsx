import { QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { createTestQueryClient } from '@/test/render';
import { useAppStore } from '@/store/app-store';

import * as api from './api';
import { useNotificationActions, useUnreadCount } from './hooks';
import type { NotificationData } from './types';

jest.mock('./api', () => ({
  listNotifications: jest.fn(),
  getUnreadCount: jest.fn(),
  markAsRead: jest.fn(),
  markAllAsRead: jest.fn(),
  archiveNotification: jest.fn(),
}));

const notification = (id: string, occurredAt: string): NotificationData => ({
  id,
  type: 'trade.sold',
  category: 'trading',
  title: id,
  body: id,
  data: {},
  occurredAt,
});

async function renderNotificationHook<T>(hook: () => T) {
  const queryClient = createTestQueryClient();
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return { ...(await renderHook(hook, { wrapper })), queryClient };
}

describe('notification hooks', () => {
  beforeEach(() => {
    useAppStore.getState().setUser({ userId: 'user-1', email: 'name@example.com' });
    useAppStore.getState().setAuthenticated(true);
    jest.mocked(api.listNotifications).mockResolvedValue({ notifications: [] });
    jest.mocked(api.getUnreadCount).mockResolvedValue({ unreadCount: 0 });
    jest.mocked(api.markAsRead).mockResolvedValue({ unreadCount: 0 });
    jest.mocked(api.markAllAsRead).mockResolvedValue({ unreadCount: 0 });
  });

  it('does not use the device clock when no notification data is loaded', async () => {
    const { result } = await renderNotificationHook(useNotificationActions);

    await act(async () => result.current.markAllRead('all'));
    await waitFor(() => expect(api.markAllAsRead).not.toHaveBeenCalled());
  });

  it('marks every page of unread notifications in the selected category only', async () => {
    jest
      .mocked(api.listNotifications)
      .mockResolvedValueOnce({
        notifications: [notification('n1', '2027-01-01T10:00:00.000Z')],
        nextCursor: 'next-page',
      })
      .mockResolvedValueOnce({
        notifications: [notification('n2', '2027-01-01T09:00:00.000Z')],
      });

    const { result } = await renderNotificationHook(useNotificationActions);

    await act(async () => result.current.markAllRead('security'));

    await waitFor(() => expect(api.markAsRead).toHaveBeenCalledTimes(1));
    expect(api.listNotifications).toHaveBeenNthCalledWith(1, {
      cursor: undefined,
      unreadOnly: true,
      category: 'security',
    });
    expect(api.listNotifications).toHaveBeenNthCalledWith(2, {
      cursor: 'next-page',
      unreadOnly: true,
      category: 'security',
    });
    expect(api.markAsRead).toHaveBeenCalledWith(['n1', 'n2']);
    expect(api.markAllAsRead).not.toHaveBeenCalled();
  });

  it('loads the unread count for the signed-in user', async () => {
    jest.mocked(api.getUnreadCount).mockResolvedValue({ unreadCount: 4 });

    const { result } = await renderNotificationHook(useUnreadCount);

    await waitFor(() => expect(result.current).toBe(4));
    expect(api.getUnreadCount).toHaveBeenCalledTimes(1);
  });
});
