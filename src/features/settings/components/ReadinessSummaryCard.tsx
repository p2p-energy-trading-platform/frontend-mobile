import { Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { useTheme } from '@/shared/design-system/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

import { getReadinessItems, getReadinessProgress } from '../utils';

type ReadinessSummaryCardProps = { onPress: () => void };

export function ReadinessSummaryCard({ onPress }: ReadinessSummaryCardProps) {
  const { theme } = useTheme();
  const user = useAppStore((state) => state.user);
  const { done, total, percent, next } = getReadinessProgress(
    getReadinessItems(user?.status, user?.kycStatus),
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Account readiness, ${done} of ${total} steps complete`}
      onPress={onPress}
      className="gap-3 rounded-2xl border p-3.5"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <View className="flex-row items-center justify-between">
        <AppText className="text-sm font-body-bold">Account readiness</AppText>
        <AppText className="text-xs font-body-bold" tone="accent">
          {percent}%
        </AppText>
      </View>
      <AppText className="font-body text-[11px]" tone="textSecondary">
        {done} of {total} steps done
        {next ? ` · Next: ${next.title}` : ''}
      </AppText>
      <View
        className="h-1.5 overflow-hidden rounded-full"
        style={{ backgroundColor: theme.surfaceSecondary }}
      >
        <View
          className="h-full rounded-full"
          style={{ width: `${percent}%`, backgroundColor: theme.accent }}
        />
      </View>
    </Pressable>
  );
}
