import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon, type IconName } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { bestBuy, bestSell } from '../constants';

const dailyStats = [
  { label: 'Daily low', value: '0.258', hint: '02:00 GST' },
  { label: 'Daily high', value: '0.432', hint: '19:30 GST' },
  { label: 'Daily average', value: '0.343', hint: 'AED/kWh' },
];

export function ForecastStats() {
  const { theme } = useTheme();

  return (
    <View className="gap-2.5">
      <View className="flex-row gap-2">
        {dailyStats.map((item) => (
          <Card key={item.label} compact style={{ flex: 1 }}>
            <View className="gap-1">
              <AppText className="text-[10px]" tone="textSecondary">
                {item.label}
              </AppText>
              <AppText className="font-mono text-[15px] font-bold" tone="accent">
                {item.value}
              </AppText>
              <AppText className="text-[9px]" tone="textTertiary">
                {item.hint}
              </AppText>
            </View>
          </Card>
        ))}
      </View>
      <View className="flex-row gap-2">
        <WindowCard
          label="Best buy window"
          time={bestBuy.time}
          price={bestBuy.price}
          icon="south-west"
          color={theme.chart[1]}
        />
        <WindowCard
          label="Best sell window"
          time={bestSell.time}
          price={bestSell.price}
          icon="north-east"
          color={theme.chart[3]}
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
            className="flex-1 text-[10px] font-medium"
            tone="textSecondary"
            numberOfLines={1}
          >
            {label}
          </AppText>
        </View>
        <AppText className="font-mono text-[16px] font-bold" style={{ color }}>
          {time}
        </AppText>
        <AppText className="font-mono text-[10px] font-semibold" style={{ color: theme.text }}>
          AED {price.toFixed(3)}/kWh
        </AppText>
      </View>
    </Card>
  );
}
