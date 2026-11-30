import { Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { forecastSlots } from '../constants';
import type { ForecastSlot } from '../types';

const categoryMeta = [
  { key: 'cheap', label: 'Cheap', colorIndex: 0 },
  { key: 'mid', label: 'Mid', colorIndex: 1 },
  { key: 'high', label: 'High', colorIndex: 2 },
  { key: 'peak', label: 'Peak', colorIndex: 3 },
] as const;

export function SlotHeatmap({ onSlotPress }: { onSlotPress: (slot: ForecastSlot) => void }) {
  const { theme } = useTheme();

  return (
    <Card>
      <View className="gap-3">
        <View className="gap-0.5">
          <AppText className="text-sm font-semibold">Slot heatmap</AppText>
          <AppText className="text-[11px]" tone="textSecondary">
            48 half-hour prices · Tap a slot to trade
          </AppText>
        </View>
        <View className="gap-3">
          {Array.from({ length: 6 }, (_, block) => {
            const blockSlots = forecastSlots.slice(block * 8, (block + 1) * 8);
            const startHour = String(block * 4).padStart(2, '0');
            const endHour = String((block + 1) * 4).padStart(2, '0');

            return (
              <View key={block} className="gap-1.5">
                <AppText className="font-mono text-[9px] font-medium" tone="textTertiary">
                  {startHour}:00–{endHour}:00
                </AppText>
                <View className="flex-row gap-1">
                  {blockSlots.map((slot) => {
                    const color =
                      theme.chart[
                        categoryMeta.find((meta) => meta.key === slot.category)?.colorIndex ?? 1
                      ];
                    return (
                      <Pressable
                        key={slot.time}
                        accessibilityRole="button"
                        accessibilityLabel={`${slot.time}, AED ${slot.price.toFixed(3)} per kilowatt hour, ${slot.category}`}
                        onPress={() => onSlotPress(slot)}
                        className="h-9 min-w-0 flex-1 items-center justify-center rounded-md px-0.5"
                        style={{ backgroundColor: color }}
                      >
                        <AppText
                          className="font-mono text-[8px] font-bold"
                          style={{ color: theme.surface }}
                        >
                          {slot.price.toFixed(3)}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
        <View
          className="flex-row flex-wrap gap-x-4 gap-y-2 border-t pt-3"
          style={{ borderColor: theme.divider }}
        >
          {categoryMeta.map((item) => (
            <View key={item.key} className="flex-row items-center gap-1.5">
              <View
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: theme.chart[item.colorIndex] }}
              />
              <AppText className="text-[10px]" tone="textSecondary">
                {item.label}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
}
