import { Pressable, View } from 'react-native';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/design-system/hooks/use-theme';
import { Palette } from '@/shared/design-system/tokens';

import { CURRENT_SLOT_INDEX, forecastCategoryColors, forecastSlots } from '../constants';
import type { ForecastSlot } from '../types';

const SLOTS_PER_ROW = 6;

const categoryMeta = [
  { key: 'cheap', label: 'Cheap', color: forecastCategoryColors.cheap },
  { key: 'mid', label: 'Mid', color: forecastCategoryColors.mid },
  { key: 'high', label: 'High', color: forecastCategoryColors.high },
  { key: 'peak', label: 'Peak', color: forecastCategoryColors.peak },
] as const;

export function SlotHeatmap({ onSlotPress }: { onSlotPress: (slot: ForecastSlot) => void }) {
  const { theme } = useTheme();

  return (
    <Card>
      <View className="gap-3">
        <View className="gap-0.5">
          <AppText className="font-body-semibold text-sm">Slot heatmap</AppText>
          <AppText className="font-body text-[11px]" tone="textSecondary">
            48 half-hour prices · Tap an upcoming slot to trade
          </AppText>
        </View>
        <View className="gap-3">
          {Array.from({ length: forecastSlots.length / SLOTS_PER_ROW }, (_, block) => {
            const blockSlots = forecastSlots.slice(
              block * SLOTS_PER_ROW,
              (block + 1) * SLOTS_PER_ROW,
            );
            const startHour = String((block * SLOTS_PER_ROW) / 2).padStart(2, '0');
            const endHour = String(((block + 1) * SLOTS_PER_ROW) / 2).padStart(2, '0');

            return (
              <View key={block} className="gap-1.5">
                <AppText className="font-body-medium font-mono text-[9px]" tone="textTertiary">
                  {startHour}:00–{endHour}:00
                </AppText>
                <View className="flex-row gap-1">
                  {blockSlots.map((slot) => {
                    const color = forecastCategoryColors[slot.category];
                    const disabled = slot.index <= CURRENT_SLOT_INDEX;

                    return (
                      <Pressable
                        key={slot.time}
                        accessibilityRole="button"
                        accessibilityLabel={`${slot.time}, AED ${slot.price.toFixed(3)} per kilowatt hour, ${slot.category}`}
                        accessibilityState={{ disabled }}
                        disabled={disabled}
                        onPress={() => onSlotPress(slot)}
                        className="h-9 min-w-0 flex-1 items-center justify-center rounded-md px-0.5"
                        style={{ backgroundColor: color, opacity: disabled ? 0.45 : 1 }}
                      >
                        <AppText
                          className="font-body-bold font-mono text-[11px]"
                          style={{ color: Palette.common.white }}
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
              <View className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
              <AppText className="font-body text-[10px]" tone="textSecondary">
                {item.label}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </Card>
  );
}
