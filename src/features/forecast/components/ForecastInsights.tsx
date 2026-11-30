import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { forecastInsights } from '../constants';

export function ForecastInsights() {
  const { theme } = useTheme();

  return (
    <Card>
      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <AppText className="text-sm font-semibold">Insights</AppText>
          <AppText className="text-[10px]" tone="textTertiary">
            Based on today’s forecast
          </AppText>
        </View>
        {forecastInsights.map((insight, index) => (
          <View key={insight.title}>
            {index > 0 ? (
              <View className="mb-3 h-px" style={{ backgroundColor: theme.divider }} />
            ) : null}
            <View className="flex-row items-start gap-2.5">
              <View
                className="mt-0.5 h-8 w-8 items-center justify-center rounded-lg"
                style={{ backgroundColor: theme.feedback.info.background }}
              >
                <Icon name={insight.icon} size={15} color={theme.feedback.info.icon} />
              </View>
              <View className="flex-1 gap-1">
                <AppText className="text-xs font-semibold">{insight.title}</AppText>
                <AppText className="text-[10px] leading-4" tone="textSecondary">
                  {insight.detail}
                </AppText>
              </View>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}
