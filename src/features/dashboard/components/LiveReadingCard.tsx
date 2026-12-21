import { View } from 'react-native';

import type { MeterReading } from '@/features/iot/api';
import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/design-system/hooks/use-theme';
import { FontFamily } from '@/shared/design-system/tokens';

import { getLiveStats } from '../utils';

type LiveReadingCardProps = {
  reading: MeterReading;
  /** For example "Just now". */
  updated: string;
  online: boolean;
};

/** The latest meter reading: what the house makes, uses and exchanges with the grid. */
export function LiveReadingCard({ reading, updated, online }: LiveReadingCardProps) {
  const { theme } = useTheme();

  return (
    <Card>
      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <AppText preset="bodySemibold">{online ? 'Live now' : 'Last reading'}</AppText>

          <AppText preset="caption" tone="textSecondary">
            Updated {updated.toLowerCase()}
          </AppText>
        </View>

        <View className="flex-row gap-2">
          {getLiveStats(reading).map((stat) => (
            <View key={stat.label} className="flex-1 gap-0.5">
              <AppText
                style={{
                  color: theme.textTertiary,
                  fontSize: 11,
                  lineHeight: 16,
                  fontFamily: FontFamily.body,
                }}
              >
                {stat.label}
              </AppText>

              <AppText
                numberOfLines={2}
                style={{ fontSize: 13, lineHeight: 18, fontFamily: FontFamily.mono }}
              >
                {stat.value}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
}
