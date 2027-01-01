import { usePathname, useRouter } from 'expo-router';
import { PropsWithChildren, useRef } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/design-system/hooks/use-theme';
import { useAppStore } from '@/store/app-store';
import { getAccountInitials } from '@/features/auth/account-display';
import { useUnreadCount } from '@/features/notification/hooks';

import { AppTopBar } from './AppTopBar';

type AppShellProps = PropsWithChildren<{
  /** Ignored: the badge now comes from the server. Old screens still pass it. */
  unreadCount?: number;
  initials?: string;
}>;

/**
 * Top bar + content area. The bottom nav comes from the Expo Router <Tabs> layout,
 * so the safe area is only applied at the top here.
 */
export function AppShell({ children, initials }: AppShellProps) {
  const unreadCount = useUnreadCount();
  const { theme } = useTheme();
  const user = useAppStore((state) => state.user);
  const router = useRouter();
  const pathname = usePathname();
  const isOpeningRef = useRef(false);

  const openNotifications = () => {
    // Already on the notifications screen, or a tap was just handled: ignore.
    if (pathname === '/notification' || isOpeningRef.current) return;

    isOpeningRef.current = true;
    router.push('/notification');

    // Release the lock once the transition has finished.
    setTimeout(() => {
      isOpeningRef.current = false;
    }, 800);
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.background }}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: theme.surface }}>
        <AppTopBar
          unreadCount={unreadCount}
          initials={getAccountInitials(user?.name) || initials}
          accountName={user?.name}
          onPressNotifications={openNotifications}
          onPressAccount={() => router.push('/settings')}
        />
      </SafeAreaView>

      <View className="flex-1">{children}</View>
    </View>
  );
}
