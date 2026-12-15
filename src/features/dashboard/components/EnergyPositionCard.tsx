import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Chip } from '@/shared/components/ui/Chip';
import { useTheme } from '@/shared/design-system/hooks/use-theme';
import { FontFamily } from '@/shared/design-system/tokens';

type Stat = { label: string; value: string; highlight?: boolean };

type EnergyPositionCardProps = {
  title: string;
  badge?: string;
  badgeTone?: 'neutral' | 'success';
  value: string;
  unit: string;
  stats: readonly Stat[];
};

export function EnergyPositionCard({
  title,
  badge,
  badgeTone = 'neutral',
  value,
  unit,
  stats,
}: EnergyPositionCardProps) {
  const { theme } = useTheme();

  return (
    <Card style={{ padding: 20 }}>
      <View className="gap-4">
        <View className="flex-row items-center justify-between">
          <AppText
            style={{
              color: theme.textSecondary,
              fontSize: 13,
              lineHeight: 18,
              fontFamily: FontFamily.bodyMedium,
            }}
          >
            {title}
          </AppText>

          {badge ? <Chip label={badge} tone={badgeTone} semibold /> : null}
        </View>

        <View className="flex-row items-end gap-1.5 pb-1">
          <AppText
            style={{
              color: theme.accent,
              fontSize: 38,
              lineHeight: 48,
              fontFamily: FontFamily.mono,
            }}
          >
            {value}
          </AppText>

          <AppText
            style={{
              color: theme.textPlaceholder,
              fontSize: 18,
              lineHeight: 26,
              fontFamily: FontFamily.bodyMedium,
            }}
          >
            {unit}
          </AppText>
        </View>

        <View className="h-px" style={{ backgroundColor: theme.borderSubtle }} />

        <View className="flex-row gap-2">
          {stats.map((stat) => (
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
                numberOfLines={1}
                style={{
                  color: stat.highlight ? theme.warning : theme.text,
                  fontSize: 13,
                  lineHeight: 18,
                  fontFamily: FontFamily.mono,
                }}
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
