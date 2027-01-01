import type { IconName } from '@/shared/components/ui/Icon';

/** One notification exactly as the api-gateway sends it. */
export type NotificationData = {
  id: string;
  /** e.g. "trade.sold" */
  type: string;
  /** e.g. "trading" */
  category: string;
  title: string;
  body: string;
  /** e.g. "/trades/123" */
  actionUrl?: string;
  data: Record<string, unknown>;
  occurredAt: string;
  /** Missing while unread. */
  readAt?: string;
};

export type NotificationTone = 'trade' | 'success' | 'warning' | 'info' | 'neutral';

export type NotificationStyle = { icon: IconName; tone: NotificationTone };

export type NotificationCategoryFilter =
  'all' | 'trading' | 'security' | 'device_alerts' | 'market_alerts' | 'product_news';

export type NotificationStatusFilter = 'all' | 'unread';

export type NotificationGroupKey = 'today' | 'yesterday' | 'earlier';

export type NotificationSection = {
  key: NotificationGroupKey;
  label: string;
  items: NotificationData[];
};
