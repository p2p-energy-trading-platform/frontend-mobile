import { useMemo, useState } from 'react';
import { View } from 'react-native';

import type { EnergySeries, EnergySummary } from '@/features/iot/api';
import { StateCard, liveDataContent } from '@/features/iot/components/StateCard';
import type { EnergyRange } from '@/features/iot/ranges';
import { FilterChips } from '@/shared/components/ui/FilterChips';

import {
  insights,
  panelOptions,
  timeSeriesLegend,
  usageCategories,
  usageTotal,
} from '../constants';
import { buildTimeSeries, getBalance } from '../live-data';

import { EnergyBalanceCard } from './EnergyBalanceCard';
import { EnergyTimeSeriesCard } from './EnergyTimeSeriesCard';
import { InsightsSection } from './InsightsSection';
import { UsageByCategoryCard } from './UsageByCategoryCard';

type EnergyPanel = (typeof panelOptions)[number]['value'];

export type QueryState<T> = {
  data?: T;
  isPending: boolean;
  isError: boolean;
  refetch: () => unknown;
};

type EnergyPanelsProps = {
  range: EnergyRange;
  series: QueryState<EnergySeries>;
  summary: QueryState<EnergySummary>;
};

function PanelState({ query }: { query: QueryState<unknown> }) {
  if (query.isError) {
    return (
      <StateCard
        title={liveDataContent.error.title}
        message={liveDataContent.error.message}
        actionLabel={liveDataContent.error.action}
        onAction={() => void query.refetch()}
      />
    );
  }

  return <StateCard loading title={liveDataContent.loading.title} />;
}

/**
 * Filter chips + the one panel they select (Figma: "Filters" + "Panel").
 * Time series and Balance are live. Usage and Insights have no backend data yet.
 */
export function EnergyPanels({ range, series, summary }: EnergyPanelsProps) {
  const [panel, setPanel] = useState<EnergyPanel>('timeSeries');

  const timeSeries = useMemo(
    () => (series.data ? buildTimeSeries(series.data.buckets, range) : undefined),
    [series.data, range],
  );

  const balance = useMemo(() => getBalance(summary.data), [summary.data]);

  return (
    <View className="flex-1 gap-3">
      <FilterChips options={panelOptions} value={panel} onChange={setPanel} />

      <View className="flex-1 px-6">
        {panel === 'timeSeries' ? (
          !timeSeries ? (
            <PanelState query={series} />
          ) : !timeSeries.hasData ? (
            <StateCard
              title={liveDataContent.noData.title}
              message={liveDataContent.noData.message}
            />
          ) : (
            <EnergyTimeSeriesCard
              series={timeSeries.series}
              peak={timeSeries.peak}
              axis={timeSeries.axis}
              legend={timeSeriesLegend}
              fill
            />
          )
        ) : null}

        {panel === 'balance' ? (
          summary.data ? (
            <EnergyBalanceCard sources={balance.sources} footer={balance.footer} fill />
          ) : (
            <PanelState query={summary} />
          )
        ) : null}

        {panel === 'usage' ? (
          <UsageByCategoryCard total={usageTotal} categories={usageCategories} fill />
        ) : null}

        {panel === 'insights' ? <InsightsSection insights={insights} fill /> : null}
      </View>
    </View>
  );
}
