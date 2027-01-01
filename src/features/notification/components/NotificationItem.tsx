import { Pressable, Text, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import type { NotificationData, NotificationTone } from '../types';
import { destinationFor, formatNotificationTime, styleFor } from '../utils';

type NotificationItemProps = {
  item: NotificationData;
  isLast?: boolean;
  onPress?: (item: NotificationData) => void;
  onArchive?: (item: NotificationData) => void;
};

export function NotificationItem({
  item,
  isLast = false,
  onPress,
  onArchive,
}: NotificationItemProps) {
  const { theme } = useTheme();
  const { icon, tone } = styleFor(item.category);
  const destination = destinationFor(item.actionUrl);
  const unread = !item.readAt;

  const iconColor: Record<NotificationTone, string> = {
    trade: theme.trade.sellText,
    success: theme.feedback.success.text,
    warning: theme.feedback.warning.icon,
    info: theme.feedback.info.text,
    neutral: theme.textTertiary,
  };
  const tileColor: Record<NotificationTone, string> = {
    trade: theme.trade.sellBackground,
    success: theme.feedback.success.background,
    warning: theme.feedback.warning.background,
    info: theme.feedback.info.background,
    neutral: theme.surfaceAlt,
  };

  const renderArchive = () => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Archive notification"
      onPress={() => onArchive?.(item)}
      className="w-24 items-center justify-center"
      style={{ backgroundColor: theme.error }}
    >
      <Text className="font-body-semibold text-xs" style={{ color: theme.accentForeground }}>
        Archive
      </Text>
    </Pressable>
  );

  return (
    <ReanimatedSwipeable renderRightActions={renderArchive} overshootRight={false}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${item.title}${unread ? ', unread' : ''}`}
        accessibilityActions={[{ name: 'archive', label: 'Archive' }]}
        onAccessibilityAction={() => onArchive?.(item)}
        onPress={() => onPress?.(item)}
        className="flex-row items-start gap-3 border-b px-5 py-4"
        style={{
          backgroundColor: unread ? theme.surfaceAlt : theme.surface,
          borderBottomColor: isLast ? 'transparent' : theme.borderSubtle,
        }}
      >
        {/* Unread accent bar */}
        {unread ? (
          <View
            className="absolute bottom-0 left-0 top-0 w-0.5 rounded-r"
            style={{ backgroundColor: theme.accent }}
          />
        ) : null}

        <View
          className="mt-0.5 h-9 w-9 items-center justify-center rounded-2xl"
          style={{ backgroundColor: tileColor[tone] }}
        >
          <Icon name={icon} size={15} color={iconColor[tone]} />
        </View>

        <View className="flex-1">
          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1 flex-row items-center gap-1.5">
              <Text
                numberOfLines={1}
                className="shrink font-body-semibold text-sm"
                style={{ color: theme.text }}
              >
                {item.title}
              </Text>
            </View>

            <Text
              className="font-body text-[10px] leading-[15px]"
              style={{ color: theme.textDisabled }}
            >
              {formatNotificationTime(item.occurredAt)}
            </Text>
          </View>

          <Text
            numberOfLines={2}
            className="mt-0.5 font-body text-xs leading-[19.5px]"
            style={{ color: theme.textTertiary }}
          >
            {item.body}
          </Text>

          {destination ? (
            <View className="mt-2 flex-row items-center gap-1 self-start">
              <Text className="font-body-semibold text-xs" style={{ color: theme.accent }}>
                {destination.label}
              </Text>
              <Icon name="chevron-right" size={11} color={theme.accent} />
            </View>
          ) : null}
        </View>
      </Pressable>
    </ReanimatedSwipeable>
  );
}
