import { View } from 'react-native';

import { formatSlotWindow, getPriceSummary } from '@/features/energy/chart-utils';
import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon, type IconName } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { CURRENT_SLOT_INDEX, forecastPrices } from '../constants';

export function ForecastStats() {
  const { theme } = useTheme();
  const summary = getPriceSummary(forecastPrices);
  const upcoming = getPriceSummary(forecastPrices, CURRENT_SLOT_INDEX + 1);
  const dailyStats = [
    { label: 'Daily low', value: summary.low.value, hint: `${summary.low.time} GST` },
    { label: 'Daily high', value: summary.high.value, hint: `${summary.high.time} GST` },
    { label: 'Daily average', value: summary.average, hint: 'AED/kWh' },
  ];

  return (
    <View className="gap-2.5">
      <View className="flex-row gap-2">
        {dailyStats.map((item) => (
          <Card key={item.label} compact style={{ flex: 1 }}>
            <View className="gap-1">
              <AppText className="font-body text-[10px]" tone="textSecondary">
                {item.label}
              </AppText>
              <AppText className="font-body-bold font-mono text-[15px]" tone="accent">
                {item.value.toFixed(3)}
              </AppText>
              <AppText className="font-body text-[9px]" tone="textTertiary">
                {item.hint}
              </AppText>
            </View>
          </Card>
        ))}
      </View>
      <View className="flex-row gap-2">
        <WindowCard
          label="Best buy window"
          time={formatSlotWindow(upcoming.low.index)}
          price={upcoming.low.value}
          icon="south-west"
          color={theme.chart[0]}
        />
        <WindowCard
          label="Best sell window"
          time={formatSlotWindow(upcoming.high.index)}
          price={upcoming.high.value}
          icon="north-east"
          color={theme.feedback.error.icon}
        />
      </View>
    </View>
  );
}

function WindowCard({
  label,
  time,
  price,
  icon,
  color,
}: {
  label: string;
  time: string;
  price: number;
  icon: IconName;
  color: string;
}) {
  const { theme } = useTheme();

  return (
    <Card compact style={{ flex: 1 }}>
      <View className="gap-2">
        <View className="flex-row items-center gap-1.5">
          <Icon name={icon} size={13} color={color} />
          <AppText
            className="font-body-medium flex-1 text-[10px]"
            tone="textSecondary"
            numberOfLines={1}
          >
            {label}
          </AppText>
        </View>
        <AppText className="font-body-bold font-mono text-[16px]" style={{ color }}>
          {time}
        </AppText>
        <AppText className="font-body-semibold font-mono text-[10px]" style={{ color: theme.text }}>
          AED {price.toFixed(3)}/kWh
        </AppText>
      </View>
    </Card>
  );
}
