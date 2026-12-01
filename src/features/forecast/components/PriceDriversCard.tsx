import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { Icon } from '@/shared/components/ui/Icon';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { priceDrivers } from '../constants';

export function PriceDriversCard() {
  const { theme } = useTheme();

  return (
    <Card>
      <View className="gap-3">
        <AppText className="font-body-semibold text-sm">Key price drivers</AppText>
        {priceDrivers.map((driver, index) => (
          <View key={driver.label}>
            {index > 0 ? (
              <View className="mb-3 h-px" style={{ backgroundColor: theme.divider }} />
            ) : null}
            <View className="flex-row items-start gap-2.5">
              <View
                className="mt-0.5 h-8 w-8 items-center justify-center rounded-lg"
                style={{ backgroundColor: theme.surfaceSecondary }}
              >
                <Icon name={driver.icon} size={15} color={theme.accent} />
              </View>
              <View className="flex-1 gap-1">
                <View className="flex-row items-center justify-between gap-2">
                  <AppText className="font-body-medium flex-1 text-xs">{driver.label}</AppText>
                  <AppText
                    className="font-body-semibold rounded-full px-2 py-1 font-mono text-[10px]"
                    style={{ color: theme.text, backgroundColor: theme.surfaceSecondary }}
                  >
                    {driver.value}
                  </AppText>
                </View>
                <AppText className="font-body text-[10px] leading-4" tone="textSecondary">
                  {driver.detail}
                </AppText>
              </View>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}
