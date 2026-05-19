-- 013_app_owners.sql
-- Allowlist of email addresses that should always have full Plus access
-- regardless of RevenueCat state (founders, contractors, internal QA).
-- A trigger upgrades their plan to 'pro' on profile insert AND every plan
-- update, so rc-webhook can't accidentally downgrade them.
--
-- DOWN:
--   DROP TRIGGER IF EXISTS profiles_bootstrap_owner_plan ON miterapia.profiles;
--   DROP FUNCTION IF EXISTS miterapia.bootstrap_owner_plan();
--   DROP TABLE miterapia.app_owners;

CREATE TABLE IF NOT EXISTS miterapia.app_owners (
  email     TEXT PRIMARY KEY,
  added_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  note      TEXT
);

ALTER TABLE miterapia.app_owners ENABLE ROW LEVEL SECURITY;
-- No policies → only service_role can read or write this table.

COMMENT ON TABLE miterapia.app_owners IS
  'Allowlist of email addresses that always get plan=pro. The trigger bootstrap_owner_plan upgrades their plan whenever a profile row is inserted or its plan column changes. Service-role only — no client policies.';

INSERT INTO miterapia.app_owners (email, note)
VALUES ('frankellysanchez1202@gmail.com', 'Founder')
ON CONFLICT (email) DO NOTHING;

-- Whenever a profile row is created or its plan is updated, look up the
-- owning user's email and force plan='pro' if they are in app_owners.
-- SECURITY DEFINER so the function can read auth.users even when invoked
-- in a context (e.g. rc-webhook) that wouldn't otherwise have access.
CREATE OR REPLACE FUNCTION miterapia.bootstrap_owner_plan()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = miterapia, public, auth
AS $$
DECLARE
  user_email TEXT;
BEGIN
  SELECT email INTO user_email FROM auth.users WHERE id = NEW.id;
  IF user_email IS NULL THEN
    RETURN NEW;
  END IF;
  IF EXISTS (
    SELECT 1 FROM miterapia.app_owners
    WHERE LOWER(email) = LOWER(user_email)
  ) THEN
    NEW.plan := 'pro';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_bootstrap_owner_plan ON miterapia.profiles;
-- Alphabetical ordering matters: 'profiles_bootstrap_owner_plan' fires
-- BEFORE 'profiles_set_plan_updated_at' (b < s), so plan_updated_at sees
-- the final plan value when it computes whether to bump the timestamp.
CREATE TRIGGER profiles_bootstrap_owner_plan
  BEFORE INSERT OR UPDATE OF plan ON miterapia.profiles
  FOR EACH ROW EXECUTE FUNCTION miterapia.bootstrap_owner_plan();

-- Backfill existing owners (e.g. Frank, whose profile predates this table).
UPDATE miterapia.profiles p
SET plan = 'pro'
FROM auth.users u, miterapia.app_owners o
WHERE p.id = u.id
  AND LOWER(u.email) = LOWER(o.email)
  AND p.plan IS DISTINCT FROM 'pro';
