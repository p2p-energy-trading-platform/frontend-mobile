import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';

import { formatHalfHour } from '@/features/energy/chart-utils';
import { AppText } from '@/shared/components/ui/AppText';
import { AppShell } from '@/shared/components/ui/layout/AppShell';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { ForecastChart } from './components/ForecastChart';
import { ForecastControls } from './components/ForecastControls';
import { ForecastInsights } from './components/ForecastInsights';
import { ForecastStats } from './components/ForecastStats';
import { PriceDriversCard } from './components/PriceDriversCard';
import { SlotHeatmap } from './components/SlotHeatmap';
import { forecastHeader } from './constants';
import type { ForecastSlot } from './types';

export default function ForecastScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [property, setProperty] = useState('villa-47');
  const [zone, setZone] = useState('jlt-4');
  const [issued, setIssued] = useState('today-0830');
  const [observed, setObserved] = useState(true);

  const openTrade = (slot: ForecastSlot) => {
    const endTime = slot.index === 47 ? '00:00' : formatHalfHour(slot.index + 1);
    const nextSlot = `${formatHalfHour(slot.index)}-${endTime}`;
    router.push({ pathname: '/(tabs)/trade', params: { slot: nextSlot } });
  };

  return (
    <AppShell initials="SA" unreadCount={3}>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-3 px-4 pb-8 pt-4"
      >
        <View className="gap-1">
          <AppText accessibilityRole="header" className="text-xl font-bold">
            {forecastHeader.title}
          </AppText>
          <AppText className="text-[11px]" tone="textSecondary">
            {forecastHeader.subtitle}
          </AppText>
          <AppText className="text-[10px]" style={{ color: theme.textTertiary }}>
            {forecastHeader.updated}
          </AppText>
        </View>

        <ForecastControls
          property={property}
          zone={zone}
          issued={issued}
          observed={observed}
          onPropertyChange={setProperty}
          onZoneChange={setZone}
          onIssuedChange={setIssued}
          onObservedChange={setObserved}
        />

        <ForecastStats />
        <ForecastChart observed={observed} />
        <SlotHeatmap onSlotPress={openTrade} />
        <PriceDriversCard />
        <ForecastInsights />

        <View
          className="rounded-xl border px-3.5 py-3"
          style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
        >
          <AppText className="text-[10px] leading-4" tone="textTertiary">
            Forecasts are estimates based on current market, weather, and grid data. Actual prices
            may differ. This screen is for information only and is not a guarantee of future prices.
          </AppText>
        </View>
      </ScrollView>
    </AppShell>
  );
}
