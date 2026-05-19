import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { Database } from '@/src/data/database.types';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. ' +
      'Add them to .env.local and restart the dev server.'
  );
}

/**
 * Session tokens (JWT access + refresh) are secrets. We store them in the
 * platform keychain via expo-secure-store instead of AsyncStorage so they
 * survive app restarts but can't be read by other apps on the device.
 *
 * SecureStore has a 2048-byte per-value limit on Android; long Supabase
 * refresh tokens fit comfortably under that.
 */
const secureStorage = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const supabase: SupabaseClient<Database, 'miterapia'> = createClient<
  Database,
  'miterapia'
>(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  {
    auth: {
      storage: Platform.OS === 'web' ? undefined : secureStorage,
      autoRefreshToken: true,
      persistSession: true,
      // Web: supabase-js parses the #access_token=... fragment after a
      // recovery / OAuth redirect and sets the session automatically.
      // Mobile: the deep link arrives via expo-linking; we'd handle it manually.
      detectSessionInUrl: Platform.OS === 'web',
    },
    db: {
      // All our tables live in this schema — keeps queries readable
      // (supabase.from('journal_entries') → miterapia.journal_entries)
      schema: 'miterapia',
    },
    global: {
      headers: {
        'X-Client-Info': 'miterapia-mobile',
      },
    },
  }
);
