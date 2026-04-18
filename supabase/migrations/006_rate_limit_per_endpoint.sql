-- 006_rate_limit_per_endpoint.sql
-- aura_rate_limits originally tracked a single counter per user (used by
-- aura-chat). aura-insight and aura-suggestion also call Claude, so they
-- need their own counters — otherwise they'd share chat's quota.
--
-- Adds an `endpoint` discriminator and makes the PK composite
-- (user_id, endpoint). Existing rows default to 'chat' so aura-chat
-- keeps working without a rewrite.
--
-- DOWN:
--   ALTER TABLE miterapia.aura_rate_limits
--     DROP CONSTRAINT aura_rate_limits_pkey,
--     DROP COLUMN endpoint,
--     ADD CONSTRAINT aura_rate_limits_pkey PRIMARY KEY (user_id);

BEGIN;

ALTER TABLE miterapia.aura_rate_limits
  ADD COLUMN IF NOT EXISTS endpoint TEXT NOT NULL DEFAULT 'chat';

ALTER TABLE miterapia.aura_rate_limits
  DROP CONSTRAINT IF EXISTS aura_rate_limits_pkey;

ALTER TABLE miterapia.aura_rate_limits
  ADD CONSTRAINT aura_rate_limits_pkey PRIMARY KEY (user_id, endpoint);

COMMIT;
