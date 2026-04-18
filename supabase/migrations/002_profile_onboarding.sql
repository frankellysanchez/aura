-- 002_profile_onboarding.sql
-- Track whether the user finished the intro quiz and stash the answers.
--
-- DOWN:
--   ALTER TABLE miterapia.profiles
--     DROP COLUMN onboarding_completed,
--     DROP COLUMN onboarding_data;

ALTER TABLE miterapia.profiles
  ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS onboarding_data JSONB;

-- Backfill: any profile that exists before today doesn't need the quiz
-- (they were created before this feature existed) — left as false so the
-- app asks them to answer it on their next sign-in.

COMMENT ON COLUMN miterapia.profiles.onboarding_data IS
  'Answers from the intro quiz: { mood, reasons[], therapy_experience, preferred_time, voice }';
