-- 003_aura_rate_limits.sql
-- Simple per-user sliding-window counter the aura-chat edge function uses
-- to cap requests. No RLS — only service_role writes from the function.
--
-- DOWN:  DROP TABLE miterapia.aura_rate_limits;

CREATE TABLE IF NOT EXISTS miterapia.aura_rate_limits (
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  window_start  TIMESTAMPTZ NOT NULL DEFAULT now(),
  request_count INTEGER NOT NULL DEFAULT 0,

  PRIMARY KEY (user_id)
);

ALTER TABLE miterapia.aura_rate_limits ENABLE ROW LEVEL SECURITY;
-- No policies → authenticated users cannot read or write from the client.
-- The edge function runs with service_role which bypasses RLS.
