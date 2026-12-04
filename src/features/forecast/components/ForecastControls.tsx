import { Switch, View } from 'react-native';

import { FilterDropdown } from '@/shared/components/ui/FilterDropdown';
import { AppText } from '@/shared/components/ui/AppText';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { issuedOptions, propertyOptions, zoneOptions } from '../constants';

type ForecastControlsProps = {
  property: string;
  zone: string;
  issued: string;
  observed: boolean;
  onPropertyChange: (value: string) => void;
  onZoneChange: (value: string) => void;
  onIssuedChange: (value: string) => void;
  onObservedChange: (value: boolean) => void;
};

export function ForecastControls(props: ForecastControlsProps) {
  const { theme } = useTheme();

  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap gap-2">
        <View className="min-w-[48%] flex-1 gap-1">
          <AppText className="font-body-medium ml-1 text-[10px]" tone="textSecondary">
            Property
          </AppText>
          <FilterDropdown
            options={propertyOptions}
            value={props.property}
            onChange={props.onPropertyChange}
            icon="home"
            accessibilityLabel="Property"
          />
        </View>
        <View className="min-w-[48%] flex-1 gap-1">
          <AppText className="font-body-medium ml-1 text-[10px]" tone="textSecondary">
            Grid zone
          </AppText>
          <FilterDropdown
            options={zoneOptions}
            value={props.zone}
            onChange={props.onZoneChange}
            icon="map-pin"
            accessibilityLabel="Grid zone"
          />
        </View>
        <View className="min-w-[48%] flex-1 gap-1">
          <AppText className="font-body-medium ml-1 text-[10px]" tone="textSecondary">
            Forecast issued
          </AppText>
          <FilterDropdown
            options={issuedOptions}
            value={props.issued}
            onChange={props.onIssuedChange}
            icon="schedule"
            accessibilityLabel="Forecast issued"
          />
        </View>
      </View>
      <View
        className="flex-row items-center justify-between rounded-xl border px-3.5 py-2"
        style={{ backgroundColor: theme.surface, borderColor: theme.border }}
      >
        <View className="gap-0.5">
          <AppText className="font-body-semibold text-xs">Observed overlay</AppText>
          <AppText className="font-body text-[10px]" tone="textSecondary">
            Compare actual prices with the forecast
          </AppText>
        </View>
        <Switch
          accessibilityLabel="Observed overlay"
          value={props.observed}
          onValueChange={props.onObservedChange}
          trackColor={{ false: theme.switchBackground, true: theme.accent }}
          thumbColor={theme.surface}
        />
      </View>
    </View>
  );
}
