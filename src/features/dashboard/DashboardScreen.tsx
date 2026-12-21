import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { formatLastSeen } from '@/features/iot/presentation';
import { useEnergySummary, useLatestReading } from '@/features/iot/hooks';
import { StateCard, liveDataContent } from '@/features/iot/components/StateCard';
import { getTodayRange } from '@/features/iot/ranges';
import { AppText } from '@/shared/components/ui/AppText';
import { AppShell } from '@/shared/components/ui/layout/AppShell';
import { FontFamily } from '@/shared/design-system/tokens';
import { useAppStore } from '@/store/app-store';

import { CurrentSlotCard } from './components/CurrentSlotCard';
import { EnergyPositionCard } from './components/EnergyPositionCard';
import { GreetingHeader } from './components/GreetingHeader';
import { LiveReadingCard } from './components/LiveReadingCard';
import { QuickActions } from './components/QuickActions';
import { SummaryCard } from './components/SummaryCard';
import { dashboardData } from './constants';
import { getMeterSummary } from '@/features/meter-status/meter-card';
import { useMeterStatus } from '@/features/meter-status/use-meter-status';
import { MeterStatusCard } from '@/features/meter-status/components/MeterStatusCard';
import { getBatterySoc, getEnergyPosition, getFirstName } from './utils';

export default function DashboardScreen() {
  const router = useRouter();
  const userName = useAppStore((state) => state.user?.name);
  const meter = useMeterStatus();
  const house = meter.house;
  const houseId = house?.houseId;

  // the range of "today" is the same for the whole day, so the query key stays the same
  const range = getTodayRange();
  const summary = useEnergySummary(houseId, range);
  const reading = useLatestReading(houseId);

  const retryError = {
    title: liveDataContent.error.title,
    message: liveDataContent.error.message,
    actionLabel: liveDataContent.error.action,
  };

  let position: React.ReactNode = null;

  if (house) {
    position = summary.data ? (
      <EnergyPositionCard {...getEnergyPosition(summary.data.totals)} />
    ) : summary.isError ? (
      <StateCard {...retryError} onAction={() => void summary.refetch()} />
    ) : (
      <StateCard loading title={liveDataContent.loading.title} />
    );
  }

  let live: React.ReactNode = null;

  if (house) {
    if (reading.data) {
      live = (
        <LiveReadingCard
          reading={reading.data}
          updated={formatLastSeen(reading.data.measuredAt)}
          online={house?.meterStatus === 'online'}
        />
      );
    } else if (reading.data === null) {
      live = (
        <StateCard
          title={liveDataContent.noReading.title}
          message={liveDataContent.noReading.message}
        />
      );
    } else if (reading.isError) {
      live = <StateCard {...retryError} onAction={() => void reading.refetch()} />;
    }
  }

  const { wallet, slot, unreadCount } = dashboardData;

  return (
    <AppShell unreadCount={unreadCount}>
      <ScrollView className="flex-1" contentContainerClassName="gap-6 px-6 py-4">
        <GreetingHeader
          name={getFirstName(userName)}
          property={house?.grid.displayName}
          meterStatus={getMeterSummary(house, meter.meterCard)}
          meterOnline={house?.meterStatus === 'online'}
        />

        {meter.meterCard ? (
          <MeterStatusCard
            {...meter.meterCard}
            onConnect={() => router.push('/smart-meter')}
            onReverify={meter.reverify}
            reverifying={meter.reverifying}
            error={meter.reverifyError}
          />
        ) : null}

        {position}

        <QuickActions />

        <View className="gap-3">
          <AppText style={{ fontSize: 16, lineHeight: 24, fontFamily: FontFamily.bodySemibold }}>
            Today
          </AppText>

          <View className="flex-row gap-3">
            <SummaryCard icon={wallet.icon} label={wallet.label} value={wallet.value} />
            <SummaryCard
              icon="battery-charging-full"
              label="Battery SoC"
              value={getBatterySoc(reading.data)}
            />
          </View>

          {live}

          <CurrentSlotCard {...slot} />
        </View>
      </ScrollView>
    </AppShell>
  );
}
