import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter, useSegments } from 'expo-router';

import { useAuthSession } from '@/src/lib/auth';
import { useTheme } from '@/src/theme/ThemeContext';
import { useProfile } from '@/src/features/profile/useProfile';
import { CURRENT_CONSENT_VERSION } from '@/src/lib/consent';

/**
 * Route guard that watches the auth session + profile and redirects:
 *
 *   no session + protected route    →  /signin
 *   session + on an auth screen     →  /(tabs)
 *   session + onboarding not done   →  /quiz   (unless already there)
 *
 * Public onboarding pages (splash, welcome, aura-intro, auth flow, quiz)
 * stay accessible to signed-out users so the normal marketing funnel works.
 * While Supabase hydrates the session from SecureStore we render a blank
 * bg so the app doesn't flash the wrong route.
 */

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

const AUTH_ONLY = new Set<string>([
  'signin',
  'signup',
  'forgot-password',
  'check-email',
  'verify-email',
  'reset-password',
  'consent',
]);

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuthSession();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { t } = useTheme();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const top = segments[0] ?? 'index';
    const isPublic = PUBLIC_SEGMENTS.has(top);

    if (!session) {
      if (!isPublic) router.replace('/signin');
      return;
    }

    // Signed in — wait for the profile to load so we can check onboarding.
    if (profileLoading) return;

    const needsConsent =
      profile &&
      (!profile.consent_accepted_at ||
        profile.consent_version !== CURRENT_CONSENT_VERSION);

    if (needsConsent) {
      if (top !== 'consent') router.replace('/consent');
      return;
    }

    const needsOnboarding = profile && !profile.onboarding_completed;

    if (needsOnboarding) {
      if (top !== 'quiz') router.replace('/quiz');
      return;
    }

    if (AUTH_ONLY.has(top) || top === 'quiz' || top === 'consent') {
      router.replace('/(tabs)');
    }
  }, [session, loading, profile, profileLoading, segments, router]);

  if (loading) {
    return <View style={{ flex: 1, backgroundColor: t.bg }} />;
  }

  return <>{children}</>;
}
