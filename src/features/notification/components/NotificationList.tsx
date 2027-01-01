import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { useTheme } from '@/shared/design-system/hooks/use-theme';

import type { NotificationData, NotificationSection } from '../types';

import { NotificationGroup } from './NotificationGroup';

/** The next page is asked for this close to the bottom. */
const END_DISTANCE = 200;

type NotificationListProps = {
  sections: readonly NotificationSection[];
  loading: boolean;
  failed: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onRetry: () => void;
  onEndReached: () => void;
  onPressItem: (item: NotificationData) => void;
  onArchive: (item: NotificationData) => void;
};

/** The scrolling card that holds every group (Figma: Notification List Viewport). */
export function NotificationList({
  sections,
  loading,
  failed,
  refreshing,
  onRefresh,
  onRetry,
  onEndReached,
  onPressItem,
  onArchive,
}: NotificationListProps) {
  const { theme } = useTheme();

  const handleScroll = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;

    if (contentSize.height - layoutMeasurement.height - contentOffset.y < END_DISTANCE) {
      onEndReached();
    }
  };

  const [title, subtitle] = loading
    ? ['Loading notifications', 'One moment.']
    : failed
      ? ['Could not load notifications', 'Tap here to try again.']
      : ['No notifications', 'You are all caught up.'];

  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="px-4 pb-6 pt-3"
      showsVerticalScrollIndicator
      scrollEventThrottle={100}
      onScroll={handleScroll}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {sections.length > 0 ? (
        <View
          className="overflow-hidden rounded-2xl border"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          {sections.map((section) => (
            <NotificationGroup
              key={section.key}
              section={section}
              onPressItem={onPressItem}
              onArchive={onArchive}
            />
          ))}
        </View>
      ) : (
        <Pressable
          disabled={!failed}
          onPress={onRetry}
          className="items-center rounded-2xl border px-6 py-12"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <Text className="font-body-semibold text-sm" style={{ color: theme.text }}>
            {title}
          </Text>
          <Text
            className="mt-1 text-center font-body text-xs"
            style={{ color: theme.textTertiary }}
          >
            {subtitle}
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
