-- 009_profile_plan_updated_at.sql
-- Tracks when profiles.plan last changed, driven by the rc-webhook edge
-- function. Useful for auditing churn, detecting stale sync (e.g. webhook
-- outage), and backfilling state from RevenueCat if we ever need to.
--
-- DOWN:
--   DROP TRIGGER IF EXISTS profiles_set_plan_updated_at ON miterapia.profiles;
--   DROP FUNCTION IF EXISTS miterapia.set_plan_updated_at();
--   ALTER TABLE miterapia.profiles DROP COLUMN plan_updated_at;

ALTER TABLE miterapia.profiles
  ADD COLUMN IF NOT EXISTS plan_updated_at TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION miterapia.set_plan_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.plan IS DISTINCT FROM OLD.plan THEN
    NEW.plan_updated_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_plan_updated_at ON miterapia.profiles;
CREATE TRIGGER profiles_set_plan_updated_at
  BEFORE UPDATE ON miterapia.profiles
  FOR EACH ROW EXECUTE FUNCTION miterapia.set_plan_updated_at();

COMMENT ON COLUMN miterapia.profiles.plan_updated_at IS
  'Last time profiles.plan changed, maintained by a trigger. Updated by rc-webhook on RevenueCat events.';
