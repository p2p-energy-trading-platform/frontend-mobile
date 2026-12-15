import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { MeterStatusCard } from '@/features/dashboard/components/MeterStatusCard';
import { useMeterStatus } from '@/features/dashboard/use-meter-status';
import {
  useEnergySeries,
  useEnergySummary,
  useHouseDetails,
  useLatestReading,
} from '@/features/iot/hooks';
import { StateCard, liveDataContent } from '@/features/iot/components/StateCard';
import { getEnergyRange } from '@/features/iot/ranges';
import { AppShell } from '@/shared/components/ui/layout/AppShell';
import { PageHeader } from '@/shared/components/ui/PageHeader';

import { AssetsPanel } from './components/AssetsPanel';
import { EnergyControls, type EnergyView } from './components/EnergyControls';
import { EnergyPanels } from './components/EnergyPanels';
import { SolarGenerationCard } from './components/SolarGenerationCard';
import { energyHeader, placeholderDevices } from './constants';
import { getLiveDevices, getSolarCard } from './live-data';
import type { Period } from './utils';

export default function EnergyScreen() {
  const router = useRouter();
  const [view, setView] = useState<EnergyView>('usage');
  const [period, setPeriod] = useState<Period>('day');
  const [date, setDate] = useState(() => new Date());

  // the Home tab does the polling; this screen shares its result
  const meter = useMeterStatus({ poll: false });
  const house = meter.house;
  const houseId = house?.houseId;

  // the key of each query is the period, so this must not change on every render
  const range = useMemo(() => getEnergyRange(period, date), [period, date]);

  const summary = useEnergySummary(houseId, range);
  const series = useEnergySeries(houseId, range);
  const details = useHouseDetails(houseId);
  const reading = useLatestReading(houseId);

  const devices = useMemo(
    () => [
      ...(details.data ? getLiveDevices(details.data, reading.data) : []),
      ...placeholderDevices,
    ],
    [details.data, reading.data],
  );

  const header = (
    <View className="px-6">
      <PageHeader title={energyHeader.title} subtitle={house?.grid.displayName} />
    </View>
  );

  const controls = (
    <View className="px-6">
      <EnergyControls
        view={view}
        onViewChange={setView}
        period={period}
        onPeriodChange={setPeriod}
        date={date}
        onDateChange={setDate}
      />
    </View>
  );

  // no house yet: still loading, the houses request failed, or no meter is connected
  let gate: React.ReactNode;

  if (!house) {
    if (meter.meterCard) {
      gate = (
        <MeterStatusCard
          {...meter.meterCard}
          onConnect={() => router.push('/smart-meter')}
          onReverify={meter.reverify}
          reverifying={meter.reverifying}
          error={meter.reverifyError}
        />
      );
    } else if (meter.houses.isError) {
      gate = (
        <StateCard
          title={liveDataContent.error.title}
          message={liveDataContent.error.message}
          actionLabel={liveDataContent.error.action}
          onAction={() => void meter.houses.refetch()}
        />
      );
    } else {
      gate = <StateCard loading title={liveDataContent.loading.title} />;
    }
  }

  let solarCard: React.ReactNode;

  if (summary.data) {
    solarCard = <SolarGenerationCard {...getSolarCard(summary.data)} />;
  } else if (summary.isError) {
    solarCard = (
      <StateCard
        title={liveDataContent.error.title}
        message={liveDataContent.error.message}
        actionLabel={liveDataContent.error.action}
        onAction={() => void summary.refetch()}
      />
    );
  } else {
    solarCard = <StateCard loading title={liveDataContent.loading.title} />;
  }

  return (
    <AppShell unreadCount={energyHeader.unreadCount}>
      <ScrollView
        className={view === 'usage' ? 'flex-1' : 'hidden'}
        contentContainerStyle={{ flexGrow: 1, gap: 12, paddingTop: 12, paddingBottom: 10 }}
      >
        {header}
        {controls}

        {gate ? (
          <View className="px-6">{gate}</View>
        ) : (
          <>
            <View className="px-6">{solarCard}</View>

            <EnergyPanels range={range} series={series} summary={summary} />
          </>
        )}
      </ScrollView>

      <View className={view === 'assets' ? 'flex-1 gap-3 pt-3' : 'hidden'}>
        {header}
        {controls}

        {gate ? (
          <View className="px-6">{gate}</View>
        ) : (
          <AssetsPanel
            devices={devices}
            loading={details.isPending}
            failed={details.isError || reading.isError}
            onRetry={() => {
              void details.refetch();
              void reading.refetch();
            }}
          />
        )}
      </View>
    </AppShell>
  );
}
