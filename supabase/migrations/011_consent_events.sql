-- 011_consent_events.sql
-- Append-only consent audit log. profiles keeps the current accepted version
-- for fast gating; this table preserves historical evidence when Terms or
-- Privacy are accepted again after a material update.
--
-- DOWN: DROP TABLE miterapia.consent_events;

CREATE TABLE IF NOT EXISTS miterapia.consent_events (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  version      TEXT NOT NULL,
  accepted_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  source       TEXT NOT NULL DEFAULT 'app' CHECK (source IN ('app', 'admin', 'migration'))
);

CREATE INDEX IF NOT EXISTS consent_events_user_accepted_idx
  ON miterapia.consent_events (user_id, accepted_at DESC);

ALTER TABLE miterapia.consent_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "consent_events_read_own"
  ON miterapia.consent_events
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "consent_events_insert_own"
  ON miterapia.consent_events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

COMMENT ON TABLE miterapia.consent_events IS
  'Append-only audit trail for Terms/Privacy consent acceptances.';
