# Launch checklist — MiTerapia

Step-by-step to go from the current repo to a **TestFlight (iOS)** and **Google Play Internal Testing (Android)** build. Everything I cannot automate from this shell is marked 🧑 (action required from you).

---

## Prerequisites

🧑 **Apple Developer Program** membership ($99/year) — required to upload to TestFlight.
🧑 **Google Play Console** account ($25 one-time) — required for Internal Testing.
🧑 **EAS account** (free tier works for initial builds) — `npm install -g eas-cli && eas login`.
🧑 **Sentry account** (optional, recommended) — free tier gives 5k errors/month.

---

## 1. EAS project setup

```bash
cd ~/projects/miterapia
eas whoami          # verify you're logged in
eas init            # creates the EAS project, writes the ID to app.json
```

This writes `extra.eas.projectId` to `app.json`. Commit that change.

### Fill the submit credentials in `eas.json`

Open `eas.json` and replace the placeholders under `submit.production`:

- `ios.appleId` — your Apple Developer account email
- `ios.appleTeamId` — from <https://developer.apple.com/account> → Membership
- `ios.ascAppId` — from App Store Connect after you create the app record (step 3)
- `android.serviceAccountKeyPath` — path to a JSON key for a Google service account with "Release manager" permissions on your Play Console app. Store the JSON outside the repo; the repo default is `../miterapia-secrets/play-service-account.json`.

---

## 2. Environment + secrets

Add these to **EAS secrets** (so they land in production builds without being in git):

```bash
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "https://vzhyjrhytositmixvqww.supabase.co"
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "<your anon key>"
# Optional but strongly recommended
eas secret:create --scope project --name EXPO_PUBLIC_SENTRY_DSN --value "<from sentry.io>"
```

For local dev these already live in `.env.local`.

---

## 3. App Store Connect + Google Play Console records

### Apple — App Store Connect

🧑 Go to <https://appstoreconnect.apple.com> → My Apps → `+` → New App.

- Platform: iOS
- Name: MiTerapia
- Primary language: Spanish (Dominican Republic) or Spanish (Latin America)
- Bundle ID: `com.miterapia.app` (must match `app.json → ios.bundleIdentifier`)
- SKU: `miterapia-ios`

After creation, copy the numeric "Apple ID" into `eas.json → submit.production.ios.ascAppId`.

### Google Play Console

🧑 Go to <https://play.google.com/console> → Create app.

- App name: MiTerapia
- Default language: Spanish
- App or game: App
- Free or paid: Free (for the beta; switch later)
- Declarations: tick both

Package name must match `app.json → android.package`: `com.miterapia.app`.

### Service account for EAS Submit (Android)

🧑 In Google Cloud Console, create a service account with "Service Account User" role, download the JSON key, and in Play Console → Setup → API access, grant it "Release manager".

---

## 4. Sign in with Apple — Supabase wiring

🧑 Needed only if you ship the "Continuar con Apple" button (already enabled in code for iOS).

1. Apple Developer → Identifiers → register a **Services ID** (e.g. `com.miterapia.app.auth`). Enable Sign in with Apple.
2. Apple Developer → Keys → create a **Sign in with Apple key**, download the `.p8`. Note the Key ID + Team ID.
3. Supabase dashboard → Authentication → Providers → Apple → enable. Paste:
   - Services ID (acts as the Client ID): `com.miterapia.app.auth`
   - Team ID
   - Key ID
   - Contents of the `.p8`
4. Add `https://vzhyjrhytositmixvqww.supabase.co/auth/v1/callback` as a return URL on the Services ID config.

After this the `useAppleSignIn` hook already built into the app will work.

---

## 5. Privacy + Data Safety

### App Store privacy nutrition label

🧑 App Store Connect → App Privacy. Disclose what each table corresponds to (Supabase is the data controller but collection is declared by app):

- **Identifiers → User ID**: linked to user, not used for tracking.
- **User Content → Other User Content**: journal entries, mood check-ins, messages to Aura. Linked to user, not used for tracking.
- **Contact Info → Email Address**: for auth. Linked to user, not used for tracking.
- **Health & Fitness → Other Health & Fitness Data**: mood scores, exercise sessions. Declare this one carefully — affects age rating.

### Google Play Data Safety

🧑 Play Console → App content → Data safety.

- Collects: email, user content (journal/mood/chat), app interactions.
- Purposes: App functionality, Personalization.
- **Encrypted in transit**: yes.
- **Users can request deletion**: yes — point to the in-app "Eliminar cuenta" flow.

### Age rating

- Apple: 12+ (mental health content, mild infrequent descriptions of distress)
- Google Play: Teen (IARC questionnaire)

---

## 6. Store listing assets

🧑 You need:

| Asset | Apple | Google |
|---|---|---|
| App icon | 1024×1024 PNG (no transparency) | 512×512 PNG |
| Feature graphic | — | 1024×500 PNG |
| Screenshots | 6.5"/5.5" iPhone (4 min) | Phone (min 2, 1080×1920 recommended) |
| Short description | — | ≤ 80 chars |
| Full description | — | ≤ 4000 chars |
| Promo text | ≤ 170 chars | — |

The current Expo adaptive icons in `assets/images/` work for dev builds. For the stores you want a polished 1024×1024 master.

---

## 7. First build

```bash
# Dev build (install via QR on a physical device / emulator)
eas build --profile development --platform all

# Internal preview (test flight-ready but not public)
eas build --profile preview --platform all

# Production build (what gets submitted)
eas build --profile production --platform all
```

iOS production builds sign with an Apple provisioning profile EAS manages for you on first run — it will prompt for your Apple ID, accept the defaults.

---

## 8. Submit

```bash
# After a production build finishes:
eas submit --platform ios --latest
eas submit --platform android --latest
```

- iOS lands in App Store Connect → TestFlight → Internal Testing. Add testers by email. Apple review for TestFlight external testers takes ~24h.
- Android lands in Play Console → Testing → Internal testing. Add testers by Google Group or email list. Available within ~1h.

---

## 9. Review triggers

The things Apple reviewers commonly flag on mental-wellness apps:

- **4.8 Sign in with Apple**: must be offered when you offer any third-party login (Google counts). ✅ already wired.
- **5.1.1(v) Account deletion**: must be in-app. ✅ `Eliminar cuenta` in Settings.
- **1.4.1 Medical claims**: the app must not claim to diagnose or treat. Review the Terms + Privacy copy already in `app/legal/`.
- **Demo account**: App Review needs a test login. Create a dedicated account and paste the credentials into Review Notes.

Google Play is lighter but will flag:

- Health disclaimer in the listing.
- Data Safety form consistency with privacy policy link.

---

## 10. What's still worth doing before public launch (post-beta)

- Publish `miterapia.ai/privacy` and `miterapia.ai/terms` and swap the in-app screens for WebViews to the hosted versions (easier to update).
- Custom SMTP (SendGrid, Resend) so magic links don't share the Supabase shared rate limit.
- RevenueCat integration for the Plus paywall.
- Streak calculation edge cases (timezone-aware gap detection around DST).
- TTS voice narration for Body Scan and Sleep Relax (currently text-only with haptic cues).
- Full regression pass on a low-end Android device (Pixel 4a class).

---

## Quick status of what this repo ships today

- ✅ EAS profiles configured
- ✅ Real bundle identifiers (`com.miterapia.app`)
- ✅ In-app Terms + Privacy Policy
- ✅ Sentry wired (set `EXPO_PUBLIC_SENTRY_DSN` to activate)
- ✅ Sign in with Apple code (needs Supabase dashboard config)
- ✅ Delete account + Export data flows
- ✅ Accessibility labels on interactive controls
- ✅ 44dp minimum touch targets on taps
- ✅ Loading skeletons on Home + Progress
- ✅ Empty states on Goals + Achievements
- ✅ Explicit column selects (no `select('*')`)
- ✅ Crisis mode, notifications, daily reminders, journal, mood, exercises, stats

Outstanding is external: Apple Developer + Play Console + Sentry account.
