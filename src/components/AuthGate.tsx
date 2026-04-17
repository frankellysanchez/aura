import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter, useSegments } from 'expo-router';

import { useAuthSession } from '@/src/lib/auth';
import { useTheme } from '@/src/theme/ThemeContext';

/**
 * Redirects the user based on session state:
 *   - No session + inside protected area → /signin
 *   - Has session + on auth screens      → /(tabs)
 *
 * Public routes (the onboarding sequence) stay accessible while signed out.
 * While Supabase hydrates the persisted session we render a blank bg so the
 * app doesn't flash the wrong route.
 */

/** Routes that never require auth (splash, onboarding, auth flow). */
const PUBLIC_SEGMENTS = new Set<string>([
  'index',
  'welcome',
  'aura-intro',
  'signin',
  'signup',
  'forgot-password',
  'check-email',
  'verify-email',
  'reset-password',
  'quiz',
]);

/** Auth-only routes — user with active session landing here should bounce home. */
const AUTH_ONLY = new Set<string>([
  'signin',
  'signup',
  'forgot-password',
  'check-email',
  'verify-email',
  'reset-password',
]);

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuthSession();
  const { t } = useTheme();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const top = segments[0] ?? 'index';
    const isPublic = PUBLIC_SEGMENTS.has(top);

    if (!session && !isPublic) {
      // Signed-out user trying to hit a protected route
      router.replace('/signin');
    } else if (session && AUTH_ONLY.has(top)) {
      // Already signed in but standing on a sign-in / recovery screen
      router.replace('/(tabs)');
    }
  }, [session, loading, segments, router]);

  if (loading) {
    return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  }

  return <>{children}</>;
}
