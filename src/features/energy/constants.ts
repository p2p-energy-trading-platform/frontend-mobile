export const energyHeader = {
  title: 'Energy',
  // TODO(api): use the unread count once the gateway has a notifications route.
  unreadCount: 0,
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
