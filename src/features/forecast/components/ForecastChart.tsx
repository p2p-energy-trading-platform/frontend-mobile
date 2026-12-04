import { useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import {
  confidenceBandPath,
  formatHalfHour,
  getPriceSummary,
  seriesPoints,
  smoothPath,
  type Point,
} from '@/features/energy/chart-utils';
import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import {
  CURRENT_SLOT_INDEX,
  forecastPrices,
  lowerConfidencePrices,
  observedPrices,
  upperConfidencePrices,
} from '../constants';

const PLOT_HEIGHT = 198;
const MIN_PRICE = 0.24;
const MAX_PRICE = 0.46;

function pointY(value: number) {
  return PLOT_HEIGHT - ((value - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * PLOT_HEIGHT;
}

export function ForecastChart({ observed }: { observed: boolean }) {
  const { theme } = useTheme();
  const [width, setWidth] = useState(0);
  const [forecastColor, observedColor, , , bandColor] = theme.chart;
  const onLayout = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  const forecastPoints = seriesPoints(forecastPrices, width, PLOT_HEIGHT, MIN_PRICE, MAX_PRICE);
  const upcoming = getPriceSummary(forecastPrices, CURRENT_SLOT_INDEX + 1);
  const lowerPoints = seriesPoints(lowerConfidencePrices, width, PLOT_HEIGHT, MIN_PRICE, MAX_PRICE);
  const upperPoints = seriesPoints(upperConfidencePrices, width, PLOT_HEIGHT, MIN_PRICE, MAX_PRICE);
  const observedPoints: Point[] = observedPrices.map((price, index) => ({
    x: (index / (forecastPrices.length - 1)) * width,
    y: pointY(price),
  }));
  const markerX = (CURRENT_SLOT_INDEX / (forecastPrices.length - 1)) * width;
  const yTicks = [0.45, 0.4, 0.35, 0.3, 0.25];

  return (
    <Card>
      <View className="gap-3">
        <View className="flex-row items-start justify-between">
          <View className="gap-0.5">
            <AppText className="font-body-semibold text-sm">Forecast price</AppText>
            <AppText className="font-body text-[11px]" tone="textSecondary">
              AED/kWh · 00:00–23:30 GST
            </AppText>
          </View>
          <AppText
            className="font-body-medium rounded-full px-2.5 py-1 text-[10px]"
            style={{ color: theme.textSecondary, backgroundColor: theme.surfaceSecondary }}
          >
            30-minute slots
          </AppText>
        </View>

        <View className="flex-row gap-2">
          <View className="h-[198px] justify-between py-1">
            {yTicks.map((tick) => (
              <AppText key={tick} className="font-body font-mono text-[9px]" tone="textTertiary">
                {tick.toFixed(2)}
              </AppText>
            ))}
          </View>
          <View className="flex-1">
            <View onLayout={onLayout} className="h-[198px]">
              {width > 0 ? (
                <Svg width={width} height={PLOT_HEIGHT}>
                  {yTicks.map((tick) => {
                    const y = pointY(tick);
                    return (
                      <Line key={tick} x1={0} x2={width} y1={y} y2={y} stroke={theme.border} />
                    );
                  })}
                  <Path
                    d={confidenceBandPath(upperPoints, lowerPoints)}
                    fill={bandColor}
                    fillOpacity={0.2}
                  />
                  <Path
                    d={smoothPath(forecastPoints)}
                    stroke={forecastColor}
                    strokeWidth={2.5}
                    fill="none"
                  />
                  {observed && observedPoints.length > 1 ? (
                    <Path
                      d={smoothPath(observedPoints)}
                      stroke={observedColor}
                      strokeWidth={2}
                      strokeDasharray="5,4"
                      fill="none"
                    />
                  ) : null}
                  <Line
                    x1={markerX}
                    x2={markerX}
                    y1={0}
                    y2={PLOT_HEIGHT}
                    stroke={theme.textTertiary}
                    strokeDasharray="4,4"
                  />
                  <SvgText
                    x={Math.min(markerX + 4, width - 42)}
                    y={12}
                    fill={theme.textSecondary}
                    fontSize={9}
                    fontFamily="Inter_500Medium"
                  >
                    {`Now · ${formatHalfHour(CURRENT_SLOT_INDEX)}`}
                  </SvgText>
                  {[
                    { index: upcoming.low.index, label: 'Buy' },
                    { index: upcoming.high.index, label: 'Sell' },
                  ].map((marker) => {
                    const point = forecastPoints[marker.index];
                    if (!point) return null;
                    return (
                      <Circle
                        key={marker.label}
                        cx={point.x}
                        cy={point.y}
                        r={4.5}
                        fill={theme.surface}
                        stroke={marker.label === 'Buy' ? theme.chart[0] : theme.feedback.error.icon}
                        strokeWidth={2.5}
                      />
                    );
                  })}
                </Svg>
              ) : null}
            </View>
            <View className="mt-1 flex-row justify-between">
              {['00:00', '06:00', '12:00', '18:00', '23:30'].map((label) => (
                <AppText key={label} className="font-body font-mono text-[9px]" tone="textTertiary">
                  {label}
                </AppText>
              ))}
            </View>
          </View>
        </View>

        <View
          className="flex-row flex-wrap gap-x-4 gap-y-2 border-t pt-3"
          style={{ borderColor: theme.divider }}
        >
          <Legend color={forecastColor} label="Forecast" />
          {observed ? <Legend color={observedColor} label="Observed" dashed /> : null}
          <Legend color={bandColor} label="Confidence band" band />
          <Legend color={theme.chart[0]} label="Buy window" marker />
          <Legend color={theme.feedback.error.icon} label="Sell window" marker />
        </View>
      </View>
    </Card>
  );
}

function Legend({
  color,
  label,
  dashed = false,
  band = false,
  marker = false,
}: {
  color: string;
  label: string;
  dashed?: boolean;
  band?: boolean;
  marker?: boolean;
}) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View
        className={
          marker
            ? 'h-2.5 w-2.5 rounded-full border-2 bg-transparent'
            : band
              ? 'h-2.5 w-3 rounded-sm'
              : 'h-0.5 w-3'
        }
        style={{
          backgroundColor: marker ? 'transparent' : color,
          borderColor: marker ? color : undefined,
          borderStyle: dashed ? 'dashed' : 'solid',
          opacity: band ? 0.45 : 1,
        }}
      />
      <AppText className="font-body text-[10px]" tone="textSecondary">
        {label}
      </AppText>
    </View>
  );
}
