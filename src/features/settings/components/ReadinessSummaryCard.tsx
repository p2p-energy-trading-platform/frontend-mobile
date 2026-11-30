import { Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

type ReadinessSummaryCardProps = { onPress: () => void };

export function ReadinessSummaryCard({ onPress }: ReadinessSummaryCardProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Account readiness, 3 of 4 steps complete"
      onPress={onPress}
      className="gap-3 rounded-2xl border p-3.5"
      style={{ backgroundColor: theme.surface, borderColor: theme.border }}
    >
      <View className="flex-row items-center justify-between">
        <AppText className="text-sm font-bold">Account readiness</AppText>
        <AppText className="text-xs font-bold" tone="accent">
          75%
        </AppText>
      </View>
      <AppText className="text-[11px]" tone="textSecondary">
        3 of 4 steps done · Turn on 2FA to finish
      </AppText>
      <View
        className="h-1.5 overflow-hidden rounded-full"
        style={{ backgroundColor: theme.surfaceSecondary }}
      >
        <View className="h-full w-3/4 rounded-full" style={{ backgroundColor: theme.accent }} />
      </View>
    </Pressable>
  );
}
