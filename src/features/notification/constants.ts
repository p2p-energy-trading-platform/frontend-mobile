import type {
  NotificationCategoryFilter,
  NotificationGroupKey,
  NotificationStatusFilter,
  NotificationStyle,
} from './types';

export const notificationsHeader = {
  title: 'Notifications',
};

export const notificationGroups: { key: NotificationGroupKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'earlier', label: 'Earlier' },
];

export const statusFilterOptions: readonly { label: string; value: NotificationStatusFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Unread', value: 'unread' },
];

export const categoryFilterOptions: readonly {
  label: string;
  value: NotificationCategoryFilter;
}[] = [
  { label: 'All', value: 'all' },
  { label: 'Trading', value: 'trading' },
  { label: 'Security', value: 'security' },
  { label: 'Device alerts', value: 'device_alerts' },
  { label: 'Market alerts', value: 'market_alerts' },
  { label: 'Product news', value: 'product_news' },
];

export const categoryStyles: Record<string, NotificationStyle> = {
  trading: { icon: 'trending-up', tone: 'trade' },
  security: { icon: 'shield-check', tone: 'info' },
  device_alerts: { icon: 'speed', tone: 'warning' },
  market_alerts: { icon: 'cloud-sun', tone: 'neutral' },
  product_news: { icon: 'notifications-none', tone: 'neutral' },
};

export const defaultStyle: NotificationStyle = { icon: 'notifications-none', tone: 'neutral' };
