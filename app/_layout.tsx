import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';
import { View } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';

import { useFonts } from 'expo-font';
import {
  Fraunces_400Regular_Italic,
  Fraunces_500Medium_Italic,
} from '@expo-google-fonts/fraunces';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';

import { ThemeProvider, useTheme } from '@/src/theme/ThemeContext';
import { queryClient } from '@/src/lib/queryClient';
import { AuthGate } from '@/src/components/AuthGate';
import { useAuthDeepLink } from '@/src/features/auth/useAuthDeepLink';
import { initSentry, Sentry } from '@/src/lib/sentry';

export const unstable_settings = {
  anchor: '(tabs)',
};

// No-op when EXPO_PUBLIC_SENTRY_DSN isn't set — safe to always call.
initSentry();

function RootLayoutInner() {
  useAuthDeepLink();
  const [fontsLoaded] = useFonts({
    Fraunces_400Regular_Italic,
    Fraunces_500Medium_Italic,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthGate>
            <ThemedShell />
          </AuthGate>
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

function ThemedShell() {
  const { t, dark } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="aura-intro" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="signin" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="check-email" />
        <Stack.Screen name="verify-email" />
        <Stack.Screen name="reset-password" />
        <Stack.Screen name="consent" />
        <Stack.Screen name="quiz" />
        <Stack.Screen name="mood" />
        <Stack.Screen name="journal" />
        <Stack.Screen name="journal/new" />
        <Stack.Screen name="journal/[id]" />
        <Stack.Screen name="exercise/[id]" />
        <Stack.Screen name="exercise/play" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="settings/edit-profile" />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
        <Stack.Screen name="crisis" options={{ presentation: 'modal' }} />
        <Stack.Screen name="achievements" />
        <Stack.Screen name="goals" />
        {/* Swipe-right on iOS pops the current stack screen. The tabs are
            one of those screens, so swiping from inside a tab was popping
            (tabs) off and dumping the user onto whatever was behind it
            (welcome / signin). Disable the gesture here so only the real
            sub-screens (settings, goals, journal, etc.) keep the
            swipe-back behaviour. */}
        <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
      </Stack>
      <StatusBar style={dark ? 'light' : 'dark'} />
    </View>
  );
}

// Wrap the root with Sentry's error boundary so JS crashes show up in
// the dashboard. The wrap is a no-op if Sentry.init() didn't fire.
const RootLayout = Sentry.wrap(RootLayoutInner);
export default RootLayout;
