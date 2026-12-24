import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans';
import { RobotoMono_700Bold } from '@expo-google-fonts/roboto-mono';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import 'react-native-reanimated';
import '../global.css';

import { useSessionBootstrap } from '@/features/auth/use-session-bootstrap';
import { useNotificationRealtime } from '@/features/notification/realtime';
import { useTheme } from '@/shared/design-system/hooks/use-theme';
import { QueryProvider } from '@/providers';

export const unstable_settings = {
  anchor: '(tabs)',
};

void SplashScreen.preventAutoHideAsync();

/** Lives inside the query provider, so live events can refresh the cached notifications. */
function NotificationRealtime() {
  useNotificationRealtime();
  return null;
}

export default function RootLayout() {
  const { navigationTheme, isDark } = useTheme();

  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    PlusJakartaSans_700Bold,
    RobotoMono_700Bold,
  });

  // restores the saved session, so signed-in users do not flash the splash screen
  const sessionReady = useSessionBootstrap();

  const appReady = (fontsLoaded || fontError !== null) && sessionReady;

  useEffect(() => {
    if (appReady) {
      void SplashScreen.hideAsync();
    }
  }, [appReady]);

  if (!appReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryProvider>
        <NotificationRealtime />
        <ThemeProvider value={navigationTheme}>
          <SafeAreaProvider>
            <StatusBar style={isDark ? 'light' : 'dark'} />

            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'default',
              }}
            />
          </SafeAreaProvider>
        </ThemeProvider>
      </QueryProvider>
    </GestureHandlerRootView>
  );
}
