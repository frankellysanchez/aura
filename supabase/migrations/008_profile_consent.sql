-- 008_profile_consent.sql
-- Records that a user has explicitly consented to the current Terms and
-- Privacy Policy. Store both the timestamp (legal evidence) and the version
-- of the policy they accepted, so we can invalidate consent if we publish
-- a materially-different version.
--
-- DOWN:
--   ALTER TABLE miterapia.profiles DROP COLUMN consent_accepted_at;
--   ALTER TABLE miterapia.profiles DROP COLUMN consent_version;

ALTER TABLE miterapia.profiles
  ADD COLUMN IF NOT EXISTS consent_accepted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS consent_version    TEXT;

COMMENT ON COLUMN miterapia.profiles.consent_accepted_at IS
  'When the user tapped "Acepto" on the consent gate. NULL means they have not yet consented.';
COMMENT ON COLUMN miterapia.profiles.consent_version IS
  'Which version of the Terms/Privacy Policy the user accepted (e.g. "2026-04-19"). Bump when the policy changes materially.';
