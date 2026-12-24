import { categoryStyles, defaultStyle, notificationGroups } from './constants';
import type { NotificationData, NotificationGroupKey, NotificationSection } from './types';

const DAY_MS = 86_400_000;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function groupOf(occurredAt: string, now: Date): NotificationGroupKey {
  // rounded, so a 23 or 25 hour day still counts as one day
  const days = Math.round((startOfDay(now) - startOfDay(new Date(occurredAt))) / DAY_MS);

  if (days <= 0) return 'today';
  return days === 1 ? 'yesterday' : 'earlier';
}

/** Groups notifications into Today / Yesterday / Earlier, skipping empty groups. */
export function groupNotifications(
  items: readonly NotificationData[],
  now = new Date(),
): NotificationSection[] {
  return notificationGroups
    .map(({ key, label }) => ({
      key,
      label,
      items: items.filter((item) => groupOf(item.occurredAt, now) === key),
    }))
    .filter((section) => section.items.length > 0);
}

/** "14:32" today, "16 Jul · 09:14" on other days, in the phone's time zone. */
export function formatNotificationTime(occurredAt: string, now = new Date()): string {
  const date = new Date(occurredAt);
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  if (groupOf(occurredAt, now) === 'today') return time;

  return `${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${time}`;
}

export function styleFor(category: string) {
  return categoryStyles[category] ?? defaultStyle;
}

/** The screen a notification opens, with its link label. Null when there is none. */
export function destinationFor(actionUrl?: string) {
  if (actionUrl?.startsWith('/trades/')) {
    return {
      label: 'View trade',
      href: { pathname: '/history', params: { tab: 'trades' } },
    } as const;
  }

  if (actionUrl?.startsWith('/orders/')) {
    return {
      label: 'View order',
      href: { pathname: '/history', params: { tab: 'orders' } },
    } as const;
  }

  return null;
}
