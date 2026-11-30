import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import { getAccountInitials } from '@/features/auth/account-display';
import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { AppShell } from '@/shared/components/ui/layout/AppShell';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

import { AccountReadinessCard } from './components/AccountReadinessCard';
import { DisplayNameCard } from './components/DisplayNameCard';
import { PasswordChangeCard } from './components/PasswordChangeCard';
import { PersonalDetailsCard } from './components/PersonalDetailsCard';
import { ProfileCard } from './components/ProfileCard';
import { ProfileSectionSelect } from './components/ProfileSectionSelect';
import { useAccountProfile } from './use-account-profile';

export default function SettingsScreen() {
  const { theme } = useTheme();
  const { account, loading, error, reload, updateName } = useAccountProfile();

  return (
    <AppShell>
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="gap-4 px-4 pb-8 pt-4"
      >
        <PageHeader title="Settings" subtitle="Account, security, and preferences" />
        {loading ? (
          <View className="items-center gap-3 py-12">
            <ActivityIndicator color={theme.accent} />
            <AppText className="text-sm" tone="textSecondary">
              Loading your account…
            </AppText>
          </View>
        ) : account ? (
          <>
            {error ? (
              <View
                className="gap-2 rounded-xl border p-3"
                style={{
                  borderColor: theme.feedback.error.border,
                  backgroundColor: theme.feedback.error.background,
                }}
              >
                <AppText className="text-xs" style={{ color: theme.feedback.error.text }}>
                  {error}
                </AppText>
                <Pressable accessibilityRole="button" onPress={() => void reload()}>
                  <AppText className="text-xs font-semibold" tone="accent">
                    Reload account details
                  </AppText>
                </Pressable>
              </View>
            ) : null}
            <AccountReadinessCard emailStatus={account.status} kycStatus={account.kycStatus} />
            <ProfileSectionSelect />
            <ProfileCard
              displayName={account.name}
              initials={getAccountInitials(account.name)}
              avatarUrl={account.avatarUrl}
            />
            <DisplayNameCard displayName={account.name} onSave={updateName} />
            <PersonalDetailsCard
              email={account.email}
              legalName={account.legalName}
              dateOfBirth={account.dateOfBirth}
              nationality={account.nationality}
              mobile={account.mobile}
              residentialAddress={account.residentialAddress}
              emirate={account.emirate}
            />
            <PasswordChangeCard />
          </>
        ) : (
          <View
            className="gap-3 rounded-2xl border p-4"
            style={{ backgroundColor: theme.surface, borderColor: theme.border }}
          >
            <AppText className="text-sm" tone="textSecondary">
              {error ?? 'Your account details are unavailable.'}
            </AppText>
            <Button title="Try again" variant="accent" onPress={() => void reload()} />
          </View>
        )}
      </ScrollView>
    </AppShell>
  );
}
