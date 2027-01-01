import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { FilterChips } from '@/shared/components/ui/FilterChips';
import { Screen } from '@/shared/components/ui/Screen';

import { NotificationList } from './components/NotificationList';
import { NotificationsHeader } from './components/NotificationHeader';
import { NotificationsToolbar } from './components/NotificationToolbar';
import { categoryFilterOptions, notificationsHeader } from './constants';
import { useNotificationActions, useNotificationList, useUnreadCount } from './hooks';
import type {
  NotificationCategoryFilter,
  NotificationData,
  NotificationStatusFilter,
} from './types';
import { destinationFor, groupNotifications } from './utils';

export default function NotificationsScreen() {
  const router = useRouter();

  const [status, setStatus] = useState<NotificationStatusFilter>('all');
  const [category, setCategory] = useState<NotificationCategoryFilter>('all');
  const [pullRefreshing, setPullRefreshing] = useState(false);

  const list = useNotificationList(status, category);
  const unreadCount = useUnreadCount();
  const { markRead, markAllRead, archive } = useNotificationActions();

  const items = list.data?.pages.flatMap((page) => page.notifications) ?? [];

  /** Back to the screen the user came from. Falls back to Home if there is no history. */
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const openItem = (item: NotificationData) => {
    if (!item.readAt) markRead(item.id);

    const destination = destinationFor(item.actionUrl);
    if (destination) router.navigate(destination.href);
  };

  const loadMore = () => {
    if (list.hasNextPage && !list.isFetching) void list.fetchNextPage();
  };

  const refreshFromPull = async () => {
    setPullRefreshing(true);

    try {
      await list.refetch();
    } finally {
      setPullRefreshing(false);
    }
  };

  return (
    <Screen>
      <NotificationsHeader
        title={notificationsHeader.title}
        unreadCount={unreadCount}
        onBack={handleBack}
        onMarkAllRead={() => markAllRead(category)}
      />

      <View className="gap-3 pt-3">
        <View className="px-4">
          <NotificationsToolbar
            status={status}
            onStatusChange={setStatus}
            unreadCount={unreadCount}
          />
        </View>

        <FilterChips
          options={categoryFilterOptions}
          value={category}
          onChange={setCategory}
          gutter={16}
        />
      </View>

      <NotificationList
        sections={groupNotifications(items)}
        loading={list.isPending}
        failed={list.isError}
        refreshing={pullRefreshing}
        onRefresh={() => void refreshFromPull()}
        onRetry={() => void list.refetch()}
        onEndReached={loadMore}
        onPressItem={openItem}
        onArchive={(item) => archive(item.id)}
      />
    </Screen>
  );
}
