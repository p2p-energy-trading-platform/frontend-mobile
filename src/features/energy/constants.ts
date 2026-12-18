import type { Device, Insight, UsageCategory } from './types';

export const energyHeader = {
  title: 'Energy',
  // TODO(api): use the unread count once the gateway has a notifications route.
  unreadCount: 3,
};

export const viewOptions = [
  { label: 'Usage', value: 'usage' },
  { label: 'Assets', value: 'assets' },
] as const;

export const panelOptions = [
  { label: 'Time series', value: 'timeSeries' },
  { label: 'Balance', value: 'balance' },
  { label: 'Usage', value: 'usage' },
  { label: 'Insights', value: 'insights' },
] as const;

export const periodOptions = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
] as const;

export const timeSeriesLegend = [
  { label: 'Generated', color: 2 },
  { label: 'Consumed', color: 3 },
  { label: 'Exported', color: 0 },
] as const;

/* ---------- Usage by category ---------- */

export const usageTotal = 'Total 36.0 kWh';

export const usageCategories: UsageCategory[] = [
  { key: 'ac', label: 'Air conditioning', value: 18.4, color: 0 },
  { key: 'appliances', label: 'Appliances', value: 5.6, color: 3 },
  { key: 'water-heater', label: 'Water heater', value: 4.2, color: 2 },
  { key: 'ev', label: 'EV charging', value: 3.8, color: 1 },
  { key: 'other', label: 'Other', value: 4.0, color: 'muted' },
];

/* ---------- Insights ---------- */

export const insights: Insight[] = [
  {
    key: 'export-window',
    icon: 'sun',
    tone: 'warning',
    title: 'Export window open',
    body: 'Peak export 10:30–13:30. 2.4 kWh still available at AED 0.38/kWh.',
  },
  {
    key: 'battery-evening',
    icon: 'battery',
    tone: 'accent',
    title: 'Battery covers evening peak',
    body: '9.2 kWh stored will cover 17:00–21:30, cutting imports to near zero.',
  },
  {
    key: 'off-peak-ev',
    icon: 'bolt',
    tone: 'accent',
    title: 'Off-peak EV charging',
    body: 'Charge between 01:00–05:00 at AED 0.21/kWh to save about AED 3.10.',
  },
];

/* ---------- Assets ---------- */

export const assetViewOptions = [
  { label: 'Devices', value: 'devices' },
  { label: 'Automation', value: 'automation' },
] as const;

export const deviceFilterOptions = [
  { label: 'All assets', value: 'all' },
  { label: 'Solar', value: 'solar' },
  { label: 'Battery', value: 'battery' },
  { label: 'EV', value: 'ev' },
  { label: 'Charger', value: 'charger' },
  { label: 'Flex loads', value: 'flex' },
] as const;

/**
 * The backend does not report chargers or flexible loads yet, so these stay as sample data.
 * Solar, batteries and EVs come from the IoT routes.
 */
export const placeholderDevices: Device[] = [
  {
    key: 'charger',
    name: 'EV Charger',
    model: 'Wallbox · Pulsar Plus 22',
    icon: 'plug',
    category: 'charger',
    status: 'idle',
    tone: 'accent',
    value: '0',
    unit: 'kW',
    activity: 'Active draw',
    health: 'good',
    lastSeen: '3 min ago',
    control: 'controllable',
  },
  {
    key: 'water-heater',
    name: 'Water Heater',
    model: 'Ariston · Lydos Hybrid 80L',
    icon: 'droplets',
    category: 'flex',
    status: 'online',
    tone: 'info',
    value: '+0.8',
    unit: 'kW',
    activity: 'Active draw',
    health: 'degraded',
    lastSeen: '5 min ago',
    control: 'controllable',
  },
  {
    key: 'hvac',
    name: 'HVAC — Main Zone',
    model: 'Daikin · SkyAir RZQS100',
    icon: 'wind',
    category: 'flex',
    status: 'online',
    tone: 'purple',
    value: '+3.2',
    unit: 'kW',
    activity: 'Active draw',
    health: 'good',
    lastSeen: '2 min ago',
    control: 'monitoring',
  },
];
