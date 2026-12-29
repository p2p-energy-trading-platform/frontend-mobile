import { apiRequest } from '@/lib/api-client';

export const preferenceCategories = [
  { id: 'security', label: 'Account & security' },
  { id: 'trading', label: 'Trades & orders' },
  { id: 'device_alerts', label: 'Smart meter alerts' },
  { id: 'market_alerts', label: 'Market & grid updates' },
  { id: 'product_news', label: 'News & updates' },
] as const;

export const preferenceChannels = [
  { id: 'inApp', label: 'In-app' },
  { id: 'push', label: 'Push' },
  { id: 'email', label: 'Email' },
] as const;

export type PreferenceCategoryId = (typeof preferenceCategories)[number]['id'];
export type PreferenceChannelId = (typeof preferenceChannels)[number]['id'];

export interface NotificationPreferences {
  categories: Record<PreferenceCategoryId, Record<PreferenceChannelId, boolean>>;
  quietHoursStart: string;
  quietHoursEnd: string;
  timeZone: string;
}

interface CategoryPreference {
  category: string;
  channel: string;
  enabled: boolean;
  locked?: boolean;
}

interface PreferencesResponse {
  preferences?: CategoryPreference[];
  timeZone?: string;
  quietHoursFrom?: string;
  quietHoursTo?: string;
}

export const defaultNotificationPreferences: NotificationPreferences = {
  categories: {
    security: { inApp: true, push: true, email: true },
    trading: { inApp: true, push: true, email: false },
    device_alerts: { inApp: true, push: true, email: true },
    market_alerts: { inApp: true, push: false, email: false },
    product_news: { inApp: false, push: false, email: false },
  },
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
  timeZone: 'Asia/Dubai',
};

function channelId(value: string): PreferenceChannelId | undefined {
  const normalized = value.toLowerCase().replace('channel_', '').replaceAll('_', '');
  if (normalized === 'inapp') return 'inApp';
  if (normalized === 'push') return 'push';
  if (normalized === 'email') return 'email';
  return undefined;
}

function toPreferences(response: PreferencesResponse): NotificationPreferences {
  const categories = Object.fromEntries(
    preferenceCategories.map(({ id }) => [
      id,
      { ...defaultNotificationPreferences.categories[id] },
    ]),
  ) as NotificationPreferences['categories'];
  for (const preference of response.preferences ?? []) {
    if (!(preference.category in categories)) continue;
    const category = preference.category as PreferenceCategoryId;
    const channel = channelId(preference.channel);
    if (!channel || category === 'security') continue;
    categories[category][channel] = preference.enabled;
  }
  return {
    categories,
    quietHoursStart: response.quietHoursFrom ?? defaultNotificationPreferences.quietHoursStart,
    quietHoursEnd: response.quietHoursTo ?? defaultNotificationPreferences.quietHoursEnd,
    timeZone: response.timeZone ?? defaultNotificationPreferences.timeZone,
  };
}

export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const response = await apiRequest<PreferencesResponse | { data: PreferencesResponse }>(
    '/api/v1/notifications/preferences',
  );
  return toPreferences('data' in response ? response.data : response);
}

function toRequest(preferences: NotificationPreferences) {
  return {
    preferences: preferenceCategories.flatMap(({ id }) =>
      preferenceChannels.map(({ id: channel }) => ({
        category: id,
        channel: channel === 'inApp' ? 'CHANNEL_IN_APP' : `CHANNEL_${channel.toUpperCase()}`,
        enabled: id === 'security' ? true : preferences.categories[id][channel],
        locked: id === 'security',
      })),
    ),
    timeZone: preferences.timeZone,
    quietHoursFrom: preferences.quietHoursStart,
    quietHoursTo: preferences.quietHoursEnd,
  };
}

export async function saveNotificationPreferences(
  preferences: NotificationPreferences,
): Promise<NotificationPreferences> {
  const response = await apiRequest<
    PreferencesResponse | { data: PreferencesResponse } | { preferences: PreferencesResponse }
  >('/api/v1/notifications/preferences', {
    method: 'PUT',
    body: toRequest(preferences),
  });

  let normalized: PreferencesResponse = response as PreferencesResponse;
  if ('data' in response) {
    normalized = response.data;
  } else if (
    'preferences' in response &&
    response.preferences &&
    !Array.isArray(response.preferences)
  ) {
    normalized = response.preferences;
  }
  return toPreferences(normalized);
}
