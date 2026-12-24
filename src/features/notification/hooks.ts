import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { useAppStore } from '@/store/app-store';

import * as api from './api';
import type { NotificationPage } from './api';
import type {
  NotificationCategoryFilter,
  NotificationData,
  NotificationStatusFilter,
} from './types';

/** The user ID is part of every key, so another account never sees this user's cache. */
export const notificationKeys = {
  all: (userId?: string) => ['notifications', userId] as const,
  lists: (userId?: string) => ['notifications', userId, 'list'] as const,
  unread: (userId?: string) => ['notifications', userId, 'unread-count'] as const,
};

function useUserId() {
  return useAppStore((state) => (state.isAuthenticated ? state.user?.userId : undefined));
}

export function useUnreadCount(): number {
  const userId = useUserId();

  const query = useQuery({
    queryKey: notificationKeys.unread(userId),
    queryFn: api.getUnreadCount,
    enabled: Boolean(userId),
    refetchOnMount: true,
  });

  return query.data?.unreadCount ?? 0;
}

export function useNotificationList(
  status: NotificationStatusFilter,
  category: NotificationCategoryFilter,
) {
  const userId = useUserId();

  return useInfiniteQuery({
    queryKey: [...notificationKeys.lists(userId), status, category],
    queryFn: ({ pageParam }) =>
      api.listNotifications({
        cursor: pageParam,
        unreadOnly: status === 'unread',
        category: category === 'all' ? undefined : category,
      }),
    initialPageParam: '',
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: Boolean(userId),
    refetchOnMount: 'always',
  });
}

export function useNotificationActions() {
  const userId = useUserId();
  const queryClient = useQueryClient();
  const lists = { queryKey: notificationKeys.lists(userId) };

  // changes the cached items at once, so the screen does not wait for the server
  const patchItems = async (patch: (items: NotificationData[]) => NotificationData[]) => {
    await queryClient.cancelQueries(lists);

    queryClient.setQueriesData<InfiniteData<NotificationPage>>(lists, (data) =>
      data
        ? {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              notifications: patch(page.notifications),
            })),
          }
        : data,
    );
  };

  // then the server's answer replaces the guess, also when the request failed
  const refresh = () => queryClient.invalidateQueries({ queryKey: notificationKeys.all(userId) });

  const read = (item: NotificationData) => ({ ...item, readAt: new Date().toISOString() });

  const markRead = useMutation({
    mutationFn: (id: string) => api.markAsRead([id]),
    onMutate: (id) =>
      patchItems((items) => items.map((item) => (item.id === id ? read(item) : item))),
    onSettled: refresh,
  });

  const markAllRead = useMutation({
    mutationFn: () => {
      const times = queryClient
        .getQueriesData<InfiniteData<NotificationPage>>(lists)
        .flatMap(([, data]) => data?.pages ?? [])
        .flatMap((page) => page.notifications)
        .map((item) => Date.parse(item.occurredAt));

      // +1 ms: the database keeps finer times than the app receives
      const upTo = times.length > 0 ? Math.max(...times) + 1 : Date.now();

      return api.markAllAsRead(new Date(upTo).toISOString());
    },
    onSuccess: () => patchItems((items) => items.map(read)),
    onSettled: refresh,
  });

  const archive = useMutation({
    mutationFn: api.archiveNotification,
    onMutate: (id) => patchItems((items) => items.filter((item) => item.id !== id)),
    onSettled: refresh,
  });

  return {
    markRead: markRead.mutate,
    markAllRead: () => markAllRead.mutate(),
    archive: archive.mutate,
  };
}
