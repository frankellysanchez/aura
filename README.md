# MiTerapia

MiTerapia is an Expo/React Native mental-wellness app for Spanish-speaking users. It includes guided emotional check-ins, journaling, exercises, progress stats, and Aura, an AI companion backed by Supabase Edge Functions.

## Stack

- Expo SDK 54 with Expo Router
- React Native 0.81 / React 19
- Supabase Auth, Postgres, RLS, and Edge Functions
- TanStack Query for client data
- RevenueCat for Plus subscriptions
- Sentry for mobile crash reporting

## Local Setup

```bash
npm install
npx expo start
```

Local environment lives in `.env.local`:

```bash
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
EXPO_PUBLIC_SENTRY_DSN=...
EXPO_PUBLIC_REVENUECAT_IOS_KEY=...
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=...
```

## Validation

Run these before handing off a build:

```bash
npx tsc --noEmit
npm run lint
```

## Supabase

Schema and RLS migrations live in `supabase/migrations`.

Edge functions:

- `aura-chat`: Aura chat proxy, crisis pre-screening, safety filtering, quotas
- `aura-insight`: progress insight generation
- `aura-suggestion`: home exercise suggestion with monthly quota
- `export-data`: GDPR/App Store data export
- `delete-account`: in-app account deletion
- `rc-webhook`: RevenueCat server-to-server plan mirror
- `rc-sync`: client-triggered RevenueCat reconciliation

Required function secrets:

```bash
ANTHROPIC_API_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
RC_WEBHOOK_SECRET=...
REVENUECAT_REST_API_KEY=...
```

Deploy example:

```bash
npx supabase functions deploy aura-chat --project-ref vzhyjrhytositmixvqww
npx supabase functions deploy rc-sync --project-ref vzhyjrhytositmixvqww
```

## Launch

See `LAUNCH.md` for TestFlight, Google Play Internal Testing, store listing, privacy, and submit steps.

Do not commit store credentials. Google Play service account JSON should stay outside this repo, currently expected at:

```text
../miterapia-secrets/play-service-account.json
```
