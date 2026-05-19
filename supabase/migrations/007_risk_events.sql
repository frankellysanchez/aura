-- 007_risk_events.sql
-- Audit trail for messages that triggered Aura's crisis pre-screening.
-- Every time the aura-chat edge function detects a crisis keyword in the
-- user's input, a row is written here so we have defensible, timestamped
-- evidence of detection + action taken. No RLS policies: clients cannot
-- read this. The function runs with service_role and bypasses RLS.
--
-- DOWN:  DROP TABLE miterapia.risk_events;

CREATE TABLE IF NOT EXISTS miterapia.risk_events (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id    UUID REFERENCES miterapia.conversations(id) ON DELETE SET NULL,
  message_content    TEXT NOT NULL,
  detected_keywords  TEXT[] NOT NULL,
  action_taken       TEXT NOT NULL DEFAULT 'crisis_response_sent'
                     CHECK (action_taken IN (
                       'crisis_response_sent',  -- user input matched crisis pattern
                       'reply_filtered',        -- Aura's LLM reply matched an unsafe pattern and was replaced
                       'escalated',
                       'ignored'
                     )),
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS risk_events_user_id_created_at_idx
  ON miterapia.risk_events (user_id, created_at DESC);

ALTER TABLE miterapia.risk_events ENABLE ROW LEVEL SECURITY;
-- No policies → clients have no access. Only service_role (edge function) writes.
