import type { Option } from '@/shared/components/ui/types';

import { formatHalfHour } from '@/features/energy/chart-utils';

import type { ForecastSlot } from './types';

export const forecastHeader = {
  title: '24-Hour Price Forecast',
  subtitle: 'JLT Zone 4 · GST (Asia/Dubai) · 30-minute slots',
  updated: 'Updated 08:30 GST · 3h 30m ago',
};

export const forecastPrices = [
  0.274, 0.269, 0.264, 0.261, 0.258, 0.261, 0.267, 0.276, 0.287, 0.299, 0.312, 0.326, 0.341, 0.356,
  0.371, 0.386, 0.4, 0.414, 0.426, 0.432, 0.428, 0.416, 0.401, 0.384, 0.366, 0.35, 0.336, 0.324,
  0.314, 0.306, 0.3, 0.296, 0.294, 0.297, 0.304, 0.316, 0.331, 0.35, 0.373, 0.398, 0.421, 0.432,
  0.428, 0.412, 0.389, 0.365, 0.342, 0.321,
];

export const observedPrices = [
  0.279, 0.271, 0.266, 0.265, 0.26, 0.258, 0.264, 0.273, 0.29, 0.302, 0.319, 0.333, 0.349, 0.361,
  0.379, 0.393, 0.408, 0.419,
];

export const lowerConfidencePrices = forecastPrices.map((price, index) =>
  Math.max(0.22, price - (0.014 + (index % 4) * 0.002)),
);
export const upperConfidencePrices = forecastPrices.map(
  (price, index) => price + (0.018 + (index % 3) * 0.002),
);

export const forecastSlots: ForecastSlot[] = forecastPrices.map((price, index) => ({
  index,
  time: formatHalfHour(index),
  price,
  category: price < 0.3 ? 'cheap' : price < 0.36 ? 'mid' : price < 0.41 ? 'high' : 'peak',
}));

export const propertyOptions: readonly Option<string>[] = [
  { label: 'Villa 47', value: 'villa-47' },
  { label: 'Apartment 18', value: 'apartment-18' },
];

export const zoneOptions: readonly Option<string>[] = [
  { label: 'JLT Zone 4', value: 'jlt-4' },
  { label: 'Dubai South', value: 'dubai-south' },
];

export const issuedOptions: readonly Option<string>[] = [
  { label: 'Today · 08:30 GST', value: 'today-0830' },
  { label: 'Today · 05:00 GST', value: 'today-0500' },
];

export const bestBuy = { time: '12:00–12:30', price: 0.294 };
export const bestSell = { time: '19:30–20:00', price: 0.432 };

export const priceDrivers = [
  {
    label: 'Solar generation',
    value: '1.8 GW',
    detail: 'Strong midday output is lowering daytime prices.',
    icon: 'sun',
  },
  {
    label: 'Grid demand',
    value: '4.2 GW',
    detail: 'Demand rises through the evening cooling peak.',
    icon: 'activity',
  },
  {
    label: 'Temperature',
    value: '39°C',
    detail: 'High temperatures keep air-conditioning demand elevated.',
    icon: 'cloud-sun',
  },
  {
    label: 'Grid conditions',
    value: 'Normal',
    detail: 'No active constraints are expected for this zone.',
    icon: 'bolt',
  },
] as const;

export const forecastInsights = [
  {
    title: 'Midday is the best time to buy',
    detail: 'Prices dip to AED 0.294/kWh around 12:00 GST.',
    icon: 'south-west',
  },
  {
    title: 'Evening peak supports selling',
    detail: 'The highest prices are forecast between 19:30 and 20:00.',
    icon: 'north-east',
  },
  {
    title: 'Solar is easing daytime prices',
    detail: 'Strong generation keeps the midday price band lower.',
    icon: 'sun',
  },
  {
    title: 'Confidence is strongest overnight',
    detail: 'Forecast uncertainty is lowest before the morning ramp.',
    icon: 'shield-check',
  },
] as const;
