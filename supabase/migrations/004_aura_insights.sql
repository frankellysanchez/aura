-- 004_aura_insights.sql
-- Per-user cache for the Progress tab's "Insight de Aura" card. One row per
-- user; the Edge Function upserts and reads it. Stored as plain text because
-- the content is a short Spanish observation, not structured data.
--
-- DOWN:
--   DROP TABLE miterapia.aura_insights;

BEGIN;

CREATE TABLE IF NOT EXISTS miterapia.aura_insights (
  user_id       UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  content       TEXT NOT NULL,
  generated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE miterapia.aura_insights ENABLE ROW LEVEL SECURITY;

-- Read-only for authenticated users. The Edge Function writes using
-- service_role which bypasses RLS by design.
CREATE POLICY "insight_read_own"
  ON miterapia.aura_insights
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT ON miterapia.aura_insights TO authenticated;
GRANT ALL ON miterapia.aura_insights TO service_role;

COMMIT;
