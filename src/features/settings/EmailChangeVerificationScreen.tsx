import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { getMe, verifyEmailChange } from '@/features/auth/api';
import { AppText } from '@/shared/components/ui/AppText';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { AppShell } from '@/shared/components/ui/layout/AppShell';
import { getAccountInitials } from '@/features/auth/account-display';
import { getAccountActionError } from '@/features/settings/utils';
import { saveSessionUser } from '@/lib/auth-token-store';
import { useAppStore } from '@/store/app-store';
import { useTheme } from '@/shared/design-system/hooks/use-theme';

type VerificationState = 'loading' | 'success' | 'error';

export default function EmailChangeVerificationScreen() {
  const { token: rawToken } = useLocalSearchParams<{ token?: string }>();
  const token = typeof rawToken === 'string' ? rawToken : '';
  const { theme } = useTheme();
  const router = useRouter();
  const [state, setState] = useState<VerificationState>(token ? 'loading' : 'error');
  const [message, setMessage] = useState(
    token ? 'Confirming your new email address…' : 'This confirmation link is invalid or expired.',
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    void verifyEmailChange({ token })
      .then(async (result) => {
        const current = useAppStore.getState().user;
        if (current) {
          let nextUser = result.email ? { ...current, email: result.email } : current;
          try {
            const me = await getMe();
            nextUser = {
              ...nextUser,
              userId: me.userId,
              name: me.name,
              email: me.email,
              status: me.status,
              role: me.role,
              ...(me.kycStatus ? { kycStatus: me.kycStatus } : {}),
            };
          } catch {
            // The token confirmation is already successful; keep any email returned by it.
          }
          useAppStore.getState().setUser(nextUser);
          await saveSessionUser(nextUser);
        }
        if (!active) return;
        setState('success');
        setMessage(result.message || 'Your email address has been updated.');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState('error');
        setMessage(getAccountActionError(error, 'email'));
      });

    return () => {
      active = false;
    };
  }, [token]);

  const user = useAppStore((store) => store.user);

  return (
    <AppShell initials={getAccountInitials(user?.name)}>
      <View className="flex-1 justify-center px-5">
        <Card>
          <View className="items-center gap-4 py-3">
            {state === 'loading' ? <ActivityIndicator color={theme.accent} /> : null}
            <AppText accessibilityRole="header" className="text-lg font-body-bold">
              {state === 'loading'
                ? 'Confirming email'
                : state === 'success'
                  ? 'Email updated'
                  : 'Email not updated'}
            </AppText>
            <AppText
              className="text-center text-sm leading-5"
              tone={state === 'error' ? 'error' : 'textSecondary'}
            >
              {message}
            </AppText>
            {state !== 'loading' ? (
              <Button
                title="Back to Settings"
                variant="accent"
                onPress={() => router.replace('/settings')}
              />
            ) : null}
          </View>
        </Card>
      </View>
    </AppShell>
  );
}
