-- 005_profile_reminders.sql
-- Opt-in daily check-in reminder configuration on profiles.
--   reminders_enabled — toggle from Settings
--   reminder_hour     — 0..23 local hour; default 20 (8pm)
--
-- DOWN:
--   ALTER TABLE miterapia.profiles DROP COLUMN reminders_enabled;
--   ALTER TABLE miterapia.profiles DROP COLUMN reminder_hour;

BEGIN;

ALTER TABLE miterapia.profiles
  ADD COLUMN IF NOT EXISTS reminders_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS reminder_hour     SMALLINT NOT NULL DEFAULT 20
    CHECK (reminder_hour BETWEEN 0 AND 23);

COMMIT;
