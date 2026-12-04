import { View } from 'react-native';

import { formatSlotWindow, getPriceSummary } from '@/features/energy/chart-utils';
import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { forecastPrices } from '../constants';

export function ForecastInsights() {
  const { theme } = useTheme();
  const summary = getPriceSummary(forecastPrices);
  const insights = [
    {
      title: 'Lowest price window',
      detail: `AED ${summary.low.value.toFixed(3)}/kWh at ${formatSlotWindow(summary.low.index)} GST.`,
      icon: 'south-west',
    },
    {
      title: 'Highest price window',
      detail: `AED ${summary.high.value.toFixed(3)}/kWh at ${formatSlotWindow(summary.high.index)} GST.`,
      icon: 'north-east',
    },
    {
      title: 'Daily average',
      detail: `The 48 forecast slots average AED ${summary.average.toFixed(3)}/kWh.`,
      icon: 'activity',
    },
    {
      title: 'Price range',
      detail: `Prices span AED ${(summary.high.value - summary.low.value).toFixed(3)}/kWh from low to high.`,
      icon: 'bar-chart',
    },
  ] as const;

  return (
    <Card>
      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <AppText className="font-body-semibold text-sm">Insights</AppText>
          <AppText className="font-body text-[10px]" tone="textTertiary">
            Based on today’s forecast
          </AppText>
        </View>
        {insights.map((insight, index) => (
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
                <AppText className="font-body-semibold text-xs">{insight.title}</AppText>
                <AppText className="font-body text-[10px] leading-4" tone="textSecondary">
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
