import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { getAccountInitials, getAccountName } from '@/features/auth/account-display';
import { useSignOut } from '@/features/auth/use-sign-out';
import { getMeterSummary } from '@/features/meter-status/meter-card';
import { useMeterStatus } from '@/features/meter-status/use-meter-status';

import { AppText } from '@/shared/components/ui/AppText';
import { Card } from '@/shared/components/ui/Card';
import { ConfirmDialog } from '@/shared/components/ui/ConfirmDialog';
import { Icon, type IconName } from '@/shared/components/ui/Icon';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { AppShell } from '@/shared/components/ui/layout/AppShell';
import { useTheme } from '@/shared/design-system/hooks/use-theme';
import { canAccessKyc, useAppStore } from '@/store/app-store';

import { ReadinessSummaryCard } from './components/ReadinessSummaryCard';

type MenuItem = {
  title: string;
  subtitle: string;
  icon: IconName;
  onPress: () => void;
  badge?: string;
};

function MenuSection({ title, items }: { title: string; items: MenuItem[] }) {
  const { theme } = useTheme();

  return (
    <View className="gap-2">
      <AppText
        className="ml-1 text-[10px] font-body-bold uppercase tracking-[1px]"
        tone="textTertiary"
      >
        {title}
      </AppText>
      <Card compact>
        <View className="-mx-3.5 -my-3.5 overflow-hidden rounded-2xl">
          {items.map((item, index) => (
            <View key={item.title}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={item.onPress}
                className="min-h-14 flex-row items-center gap-3 px-3.5 py-2.5"
              >
                <View
                  className="h-9 w-9 items-center justify-center rounded-xl"
                  style={{ backgroundColor: theme.surfaceSecondary }}
                >
                  <Icon name={item.icon} size={17} color={theme.accent} />
                </View>
                <View className="flex-1 gap-0.5">
                  <View className="flex-row items-center gap-2">
                    <AppText className="text-[13px] font-body-semibold">{item.title}</AppText>
                    {item.badge ? (
                      <View
                        className="rounded-full px-2 py-0.5"
                        style={{ backgroundColor: theme.trade.amberBackground }}
                      >
                        <AppText
                          className="text-[9px] font-body-bold"
                          style={{ color: theme.trade.amberText }}
                        >
                          {item.badge}
                        </AppText>
                      </View>
                    ) : null}
                  </View>
                  <AppText className="font-body text-[10px]" tone="textSecondary">
                    {item.subtitle}
                  </AppText>
                </View>
                <Icon name="chevron-right" size={16} color={theme.textTertiary} />
              </Pressable>
              {index < items.length - 1 ? (
                <View className="ml-[54px] h-px" style={{ backgroundColor: theme.divider }} />
              ) : null}
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

export default function MoreScreen() {
  const { theme, colorScheme } = useTheme();
  const router = useRouter();
  const signOut = useSignOut();
  const meter = useMeterStatus({ poll: false });

  const user = useAppStore((state) => state.user);
  const canSubmitKyc = canAccessKyc(user);
  const accountName = getAccountName(user);
  const initials = getAccountInitials(user?.name);
  const emailVerified = user?.status?.toUpperCase() === 'ACTIVE';
  const [signingOut, setSigningOut] = useState(false);
  const [meterDetails, setMeterDetails] = useState<string>();

  const openSettings = () => router.push('/settings');
  const showComingSoon = (feature: string) =>
    Alert.alert(feature, 'This section is not available in the current preview.');

  const logOut = async () => {
    if (signingOut) return;

    setSigningOut(true);

    try {
      await signOut();
    } catch {
      setSigningOut(false);
    }
  };

  const activityItems: MenuItem[] = [
    {
      title: 'Transaction history',
      subtitle: 'Top-ups, trades and withdrawals',
      icon: 'sync',
      onPress: () => router.push('/history'),
    },
  ];

  const accountItems: MenuItem[] = [
    {
      title: 'Personal information',
      subtitle: 'Name, email and phone',
      icon: 'person',
      onPress: openSettings,
    },
    {
      title: 'Identity & verification',
      subtitle: 'Documents and verification status',
      icon: 'shield-check',
      onPress: () =>
        canSubmitKyc ? router.push('/kyc') : showComingSoon('Identity & verification'),
    },

    {
      title: 'Smart meter',
      subtitle: getMeterSummary(meter.house, meter.meterCard),
      icon: 'sensors',
      // Only offer the form when the current request state allows another attempt.
      onPress: () => {
        if (meter.house) {
          setMeterDetails(`${getMeterSummary(meter.house, undefined)}\n${meter.house.houseId}`);
        } else if (meter.meterCard?.actionType) {
          router.push('/smart-meter');
        } else if (meter.meterCard) {
          setMeterDetails(meter.meterCard.message);
        }
      },
    },

    {
      title: 'Security & privacy',
      subtitle: 'Password, devices and 2FA',
      icon: 'lock',
      badge: 'Action needed',
      onPress: () => showComingSoon('Security & privacy'),
    },
    {
      title: 'Notifications',
      subtitle: 'Trade alerts and updates',
      icon: 'bell',
      onPress: () => router.push('/notification'),
    },
  ];

  const themeItem: MenuItem = {
    title: 'Theme',
    subtitle: colorScheme === 'dark' ? 'Dark' : 'Light',
    icon: 'moon',
    onPress: () => showComingSoon('Theme'),
  };

  return (
    <AppShell>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-3 px-4 pb-8 pt-3"
      >
        <PageHeader title="More" subtitle="Manage your account and preferences" />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile settings"
          onPress={openSettings}
          className="flex-row items-center gap-3 rounded-2xl border px-3.5 py-3"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <View
            className="h-12 w-12 items-center justify-center rounded-full"
            style={{ backgroundColor: theme.accent }}
          >
            <AppText className="text-sm font-body-bold" style={{ color: theme.accentForeground }}>
              {initials || 'GX'}
            </AppText>
            {emailVerified ? (
              <View
                className="absolute -bottom-0.5 -right-0.5 h-4 w-4 items-center justify-center rounded-full border"
                style={{ backgroundColor: theme.accent, borderColor: theme.surface }}
              >
                <Icon name="check" size={10} color={theme.accentForeground} />
              </View>
            ) : null}
          </View>
          <View className="flex-1 gap-0.5">
            <AppText className="text-sm font-body-semibold">{accountName}</AppText>
            <AppText className="font-body text-[10px]" tone="textSecondary">
              {user?.email ?? ''}
            </AppText>
            <View
              className="mt-0.5 self-start flex-row items-center gap-1 rounded-full px-2 py-0.5"
              style={{
                backgroundColor: emailVerified
                  ? theme.feedback.success.background
                  : theme.feedback.warning.background,
              }}
            >
              <Icon
                name="shield-check"
                size={10}
                color={emailVerified ? theme.feedback.success.icon : theme.feedback.warning.icon}
              />
              <AppText
                className="text-[9px] font-body-semibold"
                style={{
                  color: emailVerified ? theme.feedback.success.text : theme.feedback.warning.text,
                }}
              >
                {emailVerified ? 'Verified account' : 'Email verification pending'}
              </AppText>
            </View>
          </View>
          <View
            className="h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: theme.surfaceSecondary }}
          >
            <Icon name="edit" size={15} color={theme.textSecondary} />
          </View>
        </Pressable>

        <ReadinessSummaryCard onPress={openSettings} />

        <MenuSection title="Activity" items={activityItems} />
        <MenuSection title="Account" items={accountItems} />

        <MenuSection title="Preferences" items={[themeItem]} />

        <ConfirmDialog
          visible={Boolean(meterDetails)}
          title="Smart meter"
          message={meterDetails ?? ''}
          confirmLabel="OK"
          onConfirm={() => setMeterDetails(undefined)}
        />

        <MenuSection
          title="Support"
          items={[
            {
              title: 'Help & support',
              subtitle: 'FAQs and contact us',
              icon: 'help-outline',
              onPress: () => showComingSoon('Help & support'),
            },
            {
              title: 'About us',
              subtitle: 'GridX and this app',
              icon: 'info',
              onPress: () => showComingSoon('About us'),
            },
          ]}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityState={{ disabled: signingOut, busy: signingOut }}
          disabled={signingOut}
          onPress={() => void logOut()}
          className="h-11 flex-row items-center justify-center gap-2 rounded-xl border"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            opacity: signingOut ? 0.6 : 1,
          }}
        >
          <Icon name="log-out" size={15} color={theme.textSecondary} />
          <AppText className="text-xs font-body-semibold" tone="textSecondary">
            Log out
          </AppText>
        </Pressable>
        <AppText className="font-body text-center text-[10px]" tone="textTertiary">
          GridX · v1.0.0
        </AppText>
      </ScrollView>
    </AppShell>
  );
}
