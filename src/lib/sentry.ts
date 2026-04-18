import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';

/**
 * Initialize Sentry only when a DSN is configured. Without a DSN the
 * SDK is a no-op — safe to ship without blocking the build.
 *
 * Set EXPO_PUBLIC_SENTRY_DSN in .env.local or via EAS secrets.
 */
const DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

export function initSentry() {
  if (!DSN) return;
  Sentry.init({
    dsn: DSN,
    // Lower in production to control event volume; bump in development
    // to see every crash/error while we iterate.
    tracesSampleRate: __DEV__ ? 1.0 : 0.2,
    debug: __DEV__,
    // Attach the build identity so multiple beta versions don't pile
    // into the same issue.
    release:
      Constants.expoConfig?.version ??
      Constants.manifest2?.extra?.expoClient?.version,
    environment: __DEV__ ? 'development' : 'production',
  });
}

export { Sentry };
