import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';

/**
 * Initialize Sentry only when a DSN is configured. Without a DSN the
 * SDK is a no-op — safe to ship without blocking the build.
 *
 * Set EXPO_PUBLIC_SENTRY_DSN in .env.local or via EAS secrets.
 */
const DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;
const REDACTED = '[redacted]';

const SENSITIVE_KEYS = new Set([
  'authorization',
  'access_token',
  'refresh_token',
  'token',
  'password',
  'new_password',
  'email',
  'phone',
  'body',
  'content',
  'message_content',
  'note',
  'journal',
  'messages',
  'mood',
  'mood_note',
  'onboarding_data',
  'raw_user_meta_data',
  'identity_token',
  'nonce',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function scrubString(value: string): string {
  return value
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, REDACTED)
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+\b/gi, `Bearer ${REDACTED}`)
    .replace(
      /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
      REDACTED
    )
    .replace(
      /\b(access_token|refresh_token|password|token|authorization)=([^&\s]+)/gi,
      `$1=${REDACTED}`
    );
}

function sanitizeValue(value: unknown, keyHint?: string): unknown {
  const key = keyHint?.toLowerCase();
  if (key && SENSITIVE_KEYS.has(key)) return REDACTED;
  if (typeof value === 'string') return scrubString(value);
  if (Array.isArray(value)) return value.map((item) => sanitizeValue(item));
  if (!isPlainObject(value)) return value;

  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [k, sanitizeValue(v, k)])
  );
}

function sanitizeEvent<T extends Sentry.Event>(event: T): T {
  const sanitized: Sentry.Event = {
    ...event,
    message:
      typeof event.message === 'string' ? scrubString(event.message) : event.message,
    user: event.user?.id ? { id: String(event.user.id) } : undefined,
    extra: sanitizeValue(event.extra) as Sentry.Event['extra'],
    contexts: sanitizeValue(event.contexts) as Sentry.Event['contexts'],
    tags: sanitizeValue(event.tags) as Sentry.Event['tags'],
    request: event.request
      ? {
          ...event.request,
          cookies: undefined,
          data: sanitizeValue(event.request.data),
          headers: sanitizeValue(event.request.headers) as Record<string, string>,
          query_string:
            typeof event.request.query_string === 'string'
              ? scrubString(event.request.query_string)
              : event.request.query_string,
        }
      : undefined,
    breadcrumbs: event.breadcrumbs?.map((breadcrumb) => ({
      ...breadcrumb,
      message:
        typeof breadcrumb.message === 'string'
          ? scrubString(breadcrumb.message)
          : breadcrumb.message,
      data: sanitizeValue(breadcrumb.data) as Record<string, unknown>,
    })),
  };

  if (sanitized.exception?.values) {
    sanitized.exception = {
      ...sanitized.exception,
      values: sanitized.exception.values.map((exception) => ({
        ...exception,
        value:
          typeof exception.value === 'string'
            ? scrubString(exception.value)
            : exception.value,
      })),
    };
  }

  return sanitized as T;
}

export function initSentry() {
  if (!DSN) return;
  Sentry.init({
    dsn: DSN,
    sendDefaultPii: false,
    beforeSend: (event) => sanitizeEvent(event),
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
