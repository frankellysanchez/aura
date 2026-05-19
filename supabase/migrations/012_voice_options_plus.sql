-- 012_voice_options_plus.sql
-- Extends the voice CHECK constraint on profiles to include two new
-- Plus-only voices: 'mentora' (firm, motivational coach) and 'poetica'
-- (contemplative, almost poetic). The plan-based gating happens client-side
-- and inside the aura-chat / aura-suggestion edge functions; the column
-- itself just allows the new values.
--
-- DOWN:
--   ALTER TABLE miterapia.profiles DROP CONSTRAINT profiles_voice_check;
--   ALTER TABLE miterapia.profiles
--     ADD CONSTRAINT profiles_voice_check
--     CHECK (voice = ANY (ARRAY['warm', 'direct', 'gentle', 'balanced']));

ALTER TABLE miterapia.profiles
  DROP CONSTRAINT IF EXISTS profiles_voice_check;

ALTER TABLE miterapia.profiles
  ADD CONSTRAINT profiles_voice_check
  CHECK (voice = ANY (ARRAY['warm', 'direct', 'gentle', 'balanced', 'mentora', 'poetica']));
