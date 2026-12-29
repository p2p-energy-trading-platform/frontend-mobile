import { useEffect, useState } from 'react';
import { AppState, Linking, Pressable, Switch, TextInput, View } from 'react-native';
import * as Notifications from 'expo-notifications';

import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import {
  defaultNotificationPreferences,
  preferenceCategories,
  preferenceChannels,
  type NotificationPreferences,
  type PreferenceCategoryId,
  type PreferenceChannelId,
} from '../notification-preferences-api';
import {
  useNotificationPreferences,
  useSaveNotificationPreferences,
} from '../notification-preferences-hooks';

function isValidTime(value: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60;
}

export function NotificationPreferencesCard() {
  const { theme } = useTheme();
  const preferencesQuery = useNotificationPreferences();
  const saveMutation = useSaveNotificationPreferences();
  const [draft, setDraft] = useState<NotificationPreferences | null>(null);
  const [pushGranted, setPushGranted] = useState<boolean | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const currentDraft = draft ?? preferencesQuery.data ?? defaultNotificationPreferences;

  useEffect(() => {
    let mounted = true;
    const refreshPermission = async () => {
      try {
        const permission = await Notifications.getPermissionsAsync();
        if (mounted) {
          setPushGranted(permission.granted ? true : permission.status === 'denied' ? false : null);
        }
      } catch {
        if (mounted) setPushGranted(null);
      }
    };

    void refreshPermission();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshPermission();
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const updateChannel = (
    category: PreferenceCategoryId,
    channel: PreferenceChannelId,
    enabled: boolean,
  ) => {
    if (category === 'security') return;
    setDraft((previous) => {
      const current = previous ?? preferencesQuery.data ?? defaultNotificationPreferences;
      return {
        ...current,
        categories: {
          ...current.categories,
          [category]: { ...current.categories[category], [channel]: enabled },
        },
      };
    });
    setMessage(null);
  };

  const openPhoneSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      setMessage({ text: 'Phone settings could not be opened.', error: true });
    }
  };

  const save = async () => {
    if (!isValidTime(currentDraft.quietHoursStart) || !isValidTime(currentDraft.quietHoursEnd)) {
      setMessage({ text: 'Enter quiet hours in 24-hour HH:MM format.', error: true });
      return;
    }

    try {
      new Intl.DateTimeFormat(undefined, { timeZone: currentDraft.timeZone.trim() });
    } catch {
      setMessage({ text: 'Enter a valid time zone, such as Asia/Dubai.', error: true });
      return;
    }

    try {
      const saved = await saveMutation.mutateAsync({
        ...currentDraft,
        timeZone: currentDraft.timeZone.trim(),
        categories: {
          ...currentDraft.categories,
          security: { inApp: true, push: true, email: true },
        },
      });
      setDraft(saved);
      setMessage({ text: 'Notification preferences saved.' });
    } catch {
      setMessage({ text: 'Could not save preferences. Please try again.', error: true });
    }
  };

  const disabled = preferencesQuery.isLoading || saveMutation.isPending;

  return (
    <Card>
      <View className="gap-1">
        <AppText className="text-base font-body-bold">Notifications</AppText>
        <AppText className="text-xs" tone="textSecondary">
          Choose how you hear about account activity, trades, and updates.
        </AppText>
      </View>

      {preferencesQuery.isError ? (
        <View
          className="mt-3 rounded-xl border p-3"
          style={{
            borderColor: theme.feedback.error.border,
            backgroundColor: theme.feedback.error.background,
          }}
        >
          <AppText className="text-xs" style={{ color: theme.feedback.error.text }}>
            Could not load saved preferences. You can edit the defaults and try again.
          </AppText>
        </View>
      ) : null}

      <View className="mt-4">
        <View className="flex-row items-end border-b pb-2" style={{ borderColor: theme.divider }}>
          <View className="flex-1 pr-1">
            <AppText className="text-[10px] font-body-semibold" tone="textTertiary">
              CATEGORY
            </AppText>
          </View>
          {preferenceChannels.map((channel) => (
            <View key={channel.id} className="w-[58px] items-center">
              <AppText className="text-[10px] font-body-semibold" tone="textTertiary">
                {channel.label}
              </AppText>
            </View>
          ))}
        </View>

        {pushGranted === false ? (
          <View
            className="flex-row items-center border-b py-2"
            style={{ borderColor: theme.divider }}
          >
            <View className="flex-1 pr-1" />
            <View className="w-[58px] items-center gap-1">
              <AppText
                className="text-center text-[9px] font-body-semibold"
                style={{ color: theme.feedback.warning.text }}
              >
                Phone blocked push
              </AppText>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Open phone notification settings"
                onPress={() => void openPhoneSettings()}
                hitSlop={6}
              >
                <AppText className="text-center text-[9px] font-body-semibold" tone="accent">
                  Open phone settings
                </AppText>
              </Pressable>
            </View>
            <View className="w-[58px]" />
          </View>
        ) : null}

        {preferenceCategories.map((category) => {
          const locked = category.id === 'security';
          return (
            <View
              key={category.id}
              className="min-h-[54px] flex-row items-center border-b"
              style={{ borderColor: theme.divider }}
            >
              <View className="flex-1 flex-row items-center gap-1 pr-1">
                <AppText
                  className="text-[11px] font-body-semibold"
                  numberOfLines={2}
                  accessibilityLabel={category.label}
                >
                  {category.label}
                </AppText>
                {locked ? (
                  <AppText className="text-[8px]" tone="textTertiary">
                    Always on
                  </AppText>
                ) : null}
              </View>
              {preferenceChannels.map((channel) => (
                <View key={channel.id} className="w-[58px] items-center justify-center">
                  <Switch
                    value={currentDraft.categories[category.id][channel.id]}
                    disabled={disabled || locked}
                    trackColor={{ false: theme.switchBackground, true: theme.accent }}
                    thumbColor={theme.surface}
                    accessibilityLabel={`${category.label}, ${channel.label}`}
                    accessibilityState={{
                      checked: currentDraft.categories[category.id][channel.id],
                      disabled: disabled || locked,
                    }}
                    onValueChange={(checked) => updateChannel(category.id, channel.id, checked)}
                    style={{ transform: [{ scaleX: 0.82 }, { scaleY: 0.82 }] }}
                  />
                </View>
              ))}
            </View>
          );
        })}
        <AppText className="mt-2 text-[10px]" tone="textTertiary">
          Security notifications are always on.
        </AppText>
      </View>

      <View className="mt-5 gap-3">
        <View className="gap-1">
          <AppText className="text-[13px] font-body-semibold">Quiet hours (push)</AppText>
          <AppText className="text-[10px]" tone="textSecondary">
            Pause non-security push notifications during these hours.
          </AppText>
        </View>
        <View className="flex-row gap-3">
          <TimeField
            label="From"
            value={currentDraft.quietHoursStart}
            disabled={disabled}
            onChange={(quietHoursStart) =>
              setDraft((previous) => ({
                ...(previous ?? preferencesQuery.data ?? defaultNotificationPreferences),
                quietHoursStart,
              }))
            }
          />
          <TimeField
            label="To"
            value={currentDraft.quietHoursEnd}
            disabled={disabled}
            onChange={(quietHoursEnd) =>
              setDraft((previous) => ({
                ...(previous ?? preferencesQuery.data ?? defaultNotificationPreferences),
                quietHoursEnd,
              }))
            }
          />
        </View>
        <View className="gap-1">
          <AppText className="text-[13px] font-body-semibold">Time zone</AppText>
          <TextInput
            accessibilityLabel="Time zone"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!disabled}
            maxLength={64}
            onChangeText={(timeZone) =>
              setDraft((previous) => ({
                ...(previous ?? preferencesQuery.data ?? defaultNotificationPreferences),
                timeZone,
              }))
            }
            placeholder="Asia/Dubai"
            placeholderTextColor={theme.textPlaceholder}
            value={currentDraft.timeZone}
            className="rounded-xl border px-3 py-2.5 text-[13px]"
            style={{
              color: theme.text,
              backgroundColor: theme.inputBackground,
              borderColor: theme.borderInput,
            }}
          />
          <AppText className="text-[10px]" tone="textTertiary">
            Use an IANA time zone, for example Asia/Dubai or Europe/London.
          </AppText>
        </View>
      </View>

      {message ? (
        <AppText
          accessibilityRole="alert"
          className="mt-3 text-xs"
          style={{ color: message.error ? theme.feedback.error.text : theme.feedback.success.text }}
        >
          {message.text}
        </AppText>
      ) : null}

      <Button
        title={saveMutation.isPending ? 'Saving…' : 'Save preferences'}
        variant="accent"
        disabled={disabled || !currentDraft.timeZone.trim()}
        onPress={() => void save()}
        containerStyle={{ marginTop: 16, height: 44, alignSelf: 'flex-start' }}
        textStyle={{ fontSize: 13, fontWeight: '600' }}
      />
    </Card>
  );
}

function TimeField({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const { theme } = useTheme();
  return (
    <View className="flex-1 gap-1">
      <AppText className="text-[11px]" tone="textSecondary">
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={`Quiet hours ${label.toLowerCase()} time`}
        editable={!disabled}
        keyboardType="numbers-and-punctuation"
        maxLength={5}
        onChangeText={onChange}
        placeholder="22:00"
        placeholderTextColor={theme.textPlaceholder}
        value={value}
        className="rounded-xl border px-3 py-2.5 text-[13px]"
        style={{
          color: theme.text,
          backgroundColor: theme.inputBackground,
          borderColor: theme.borderInput,
        }}
      />
    </View>
  );
}
