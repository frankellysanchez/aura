import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { Platform } from 'react-native';

import { supabase } from '@/src/lib/supabase';

/**
 * Handles auth deep links on native (iOS/Android standalone).
 *
 * Supabase sends a recovery email whose link looks like:
 *   https://<project>.supabase.co/auth/v1/verify
 *     ?token=...&type=recovery&redirect_to=miterapia://reset-password
 *
 * After verifying the token, Supabase 302-redirects to
 *   miterapia://reset-password#access_token=...&refresh_token=...&type=recovery
 *
 * The OS opens our app via the custom scheme. This hook intercepts the
 * URL, parses the fragment, sets the session, and routes the user to
 * the right screen.
 *
 * Web is handled by supabase-js itself via `detectSessionInUrl: true`.
 */
export function useAuthDeepLink() {
  const router = useRouter();

  useEffect(() => {
    if (Platform.OS === 'web') return;

    async function handleUrl(url: string | null) {
      if (!url) return;

      const fragment = url.split('#')[1];
      if (!fragment) return;

      const params = new URLSearchParams(fragment);
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      const type = params.get('type');

      if (!accessToken || !refreshToken) return;

      const { error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) return;

      if (type === 'recovery') router.replace('/reset-password');
      else if (type === 'signup') router.replace('/(tabs)');
    }

    Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, [router]);
}
