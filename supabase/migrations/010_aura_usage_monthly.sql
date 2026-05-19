-- 010_aura_usage_monthly.sql
-- Monthly usage counters for Aura endpoints. Used to enforce the free-tier
-- quota (30 chat messages / 3 insights per month). Plus users skip this
-- check entirely, so the table is effectively the "free tier meter."
--
-- The per-minute counter in aura_rate_limits is a burst control; this is
-- the monthly budget. Both coexist: a Plus user with no monthly cap still
-- hits the per-minute rate limit.
--
-- DOWN:  DROP TABLE miterapia.aura_usage_monthly;

CREATE TABLE IF NOT EXISTS miterapia.aura_usage_monthly (
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint      TEXT NOT NULL,
  period_start  DATE NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,

  PRIMARY KEY (user_id, endpoint, period_start)
);

ALTER TABLE miterapia.aura_usage_monthly ENABLE ROW LEVEL SECURITY;
-- No policies → only service_role (edge functions) read or write this.

COMMENT ON TABLE miterapia.aura_usage_monthly IS
  'Monthly Aura usage counters per user per endpoint. period_start is the first day of the UTC month.';

-- Atomic increment helper. Called from edge functions after a successful
-- LLM response. Using an RPC over a client-side read-modify-write avoids
-- the race where two concurrent requests both see count=N and both write
-- count=N+1 (resulting in N+1 instead of N+2).
CREATE OR REPLACE FUNCTION public.miterapia_bump_usage_monthly(
  p_user_id      UUID,
  p_endpoint     TEXT,
  p_period_start DATE
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = miterapia, public
AS $$
DECLARE
  new_count INTEGER;
BEGIN
  INSERT INTO miterapia.aura_usage_monthly (user_id, endpoint, period_start, request_count)
  VALUES (p_user_id, p_endpoint, p_period_start, 1)
  ON CONFLICT (user_id, endpoint, period_start)
  DO UPDATE SET request_count = miterapia.aura_usage_monthly.request_count + 1
  RETURNING request_count INTO new_count;
  RETURN new_count;
END;
$$;

-- Allow the edge functions (running as service_role) to call this.
GRANT EXECUTE ON FUNCTION public.miterapia_bump_usage_monthly(UUID, TEXT, DATE)
  TO service_role;
