import { View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/design-system/hooks/use-theme';
import { FontFamily } from '@/shared/design-system/tokens';

import type { ChartColor, TimeSeries } from '../types';

import { EnergyTimeSeriesChart } from './EnergyTimeSeriesChart';

type EnergyTimeSeriesCardProps = {
  series: TimeSeries;
  pointCount: number;
  /** The highest solar output. `label` is empty when nothing was generated. */
  peak: { value: number; index: number; label: string };
  axis: readonly string[];
  legend: readonly { label: string; color: ChartColor }[];
  /** Stretch to the available height; the chart takes the extra space (one-screen layout). */
  fill?: boolean;
};

export function EnergyTimeSeriesCard({
  series,
  pointCount,
  peak,
  axis,
  legend,
  fill,
}: EnergyTimeSeriesCardProps) {
  const { theme } = useTheme();

  const caption = {
    color: theme.textPlaceholder,
    fontSize: 11,
    lineHeight: 14,
    fontFamily: FontFamily.body,
  } as const;

  return (
    <Card style={fill ? { flex: 1 } : undefined}>
      <View className="gap-4" style={fill ? { flex: 1 } : undefined}>
        <View className="gap-0.5">
          <AppText style={{ fontSize: 14, lineHeight: 20, fontFamily: FontFamily.bodySemibold }}>
            Energy time series
          </AppText>

          <AppText
            style={{
              color: theme.textPlaceholder,
              fontSize: 12,
              lineHeight: 16,
              fontFamily: FontFamily.body,
            }}
          >
            {peak.label
              ? `Peak ${peak.value.toFixed(1)} kW · ${peak.label}`
              : 'No solar output yet'}
          </AppText>
        </View>

        <EnergyTimeSeriesChart series={series} peakIndex={peak.index} pointCount={pointCount} />

        <View className="flex-row justify-between">
          {axis.map((label) => (
            <AppText key={label} style={caption}>
              {label}
            </AppText>
          ))}
        </View>

        <View className="flex-row items-center gap-4">
          {legend.map((item) => (
            <View key={item.label} className="flex-row items-center gap-1.5">
              <View
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: theme.chart[item.color] }}
              />

              <AppText
                style={{
                  color: theme.textSecondary,
                  fontSize: 12,
                  lineHeight: 16,
                  fontFamily: FontFamily.body,
                }}
              >
                {item.label}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
}
