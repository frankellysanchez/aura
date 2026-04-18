import { useState } from 'react';
import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';

import { supabase } from '@/src/lib/supabase';

/**
 * Sign in (or sign up) with Apple. iOS-only — on Android the promise
 * rejects with a friendly message so the caller can hide the button.
 *
 * Flow:
 *  1. Generate a raw nonce and a SHA-256 hash of it.
 *  2. Ask Apple for an identity token, embedding the *hashed* nonce.
 *  3. Hand the identity token + *raw* nonce to Supabase, which
 *     re-hashes the raw nonce and checks it matches what's in the
 *     Apple token — replay-attack protection.
 *
 * Apple provider needs to be enabled in the Supabase dashboard
 * (Authentication → Providers → Apple) with the Services ID, key and
 * team ID from your Apple Developer account.
 */
export function useAppleSignIn() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signInWithApple(): Promise<boolean> {
    if (Platform.OS !== 'ios') {
      setError('Apple solo está disponible en iOS');
      return false;
    }
    setLoading(true);
    setError(null);
    try {
      const available = await AppleAuthentication.isAvailableAsync();
      if (!available) {
        setError('Tu dispositivo no soporta Sign in with Apple');
        return false;
      }

      const rawNonce = Crypto.randomUUID();
      const hashedNonce = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        rawNonce
      );

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });

      if (!credential.identityToken) {
        setError('Apple no devolvió un token válido');
        return false;
      }

      const { error: authErr } = await supabase.auth.signInWithIdToken({
        provider: 'apple',
        token: credential.identityToken,
        nonce: rawNonce,
      });
      if (authErr) {
        setError(authErr.message);
        return false;
      }

      // If the user gave us a full name on first sign-in, stash it on
      // the profile so the greeting isn't empty. Apple only returns the
      // name the very first time — future sign-ins won't include it.
      if (credential.fullName?.givenName) {
        const name = [
          credential.fullName.givenName,
          credential.fullName.familyName,
        ]
          .filter(Boolean)
          .join(' ');
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user && name) {
          await supabase
            .from('profiles')
            .update({ name })
            .eq('id', user.id);
        }
      }

      return true;
    } catch (err) {
      // User cancelled → quietly return false, don't show an error
      const code = (err as { code?: string })?.code;
      if (code === 'ERR_REQUEST_CANCELED') return false;
      const message = err instanceof Error ? err.message : 'apple_error';
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { signInWithApple, loading, error, clearError: () => setError(null) };
}
