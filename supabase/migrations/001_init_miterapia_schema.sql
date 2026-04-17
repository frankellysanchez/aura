-- 001_init_miterapia_schema.sql
-- MiTerapia AI — isolated schema on the shared Supabase project.
-- Shares the auth.users table but keeps all domain tables under schema `miterapia`
-- so it doesn't collide with the whatsapp-agent tables living in `public`.
--
-- Conventions (skill-data_systems):
--   • UUID primary keys (gen_random_uuid), never serial
--   • All timestamps TIMESTAMPTZ stored in UTC; convert to America/Santo_Domingo at render time
--   • updated_at trigger on every mutable table
--   • Soft delete with deleted_at on user content (journal, goals) — never hard DELETE
--   • user_id FK → auth.users(id) ON DELETE CASCADE
--   • RLS enabled on every table; policies restrict to auth.uid() = user_id
--
-- DOWN (rollback):
--   DROP SCHEMA miterapia CASCADE;

BEGIN;

CREATE SCHEMA IF NOT EXISTS miterapia;
GRANT USAGE ON SCHEMA miterapia TO authenticated, anon, service_role;

-- Shared updated_at helper (schema-local so it doesn't interfere with other apps)
CREATE OR REPLACE FUNCTION miterapia.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =========================================================================
-- 1. profiles — 1:1 with auth.users, created via trigger on signup
-- =========================================================================
CREATE TABLE miterapia.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name          TEXT,
  pronoun       TEXT,
  bio           TEXT,
  avatar_url    TEXT,
  plan          TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'plus', 'pro')),
  voice         TEXT NOT NULL DEFAULT 'warm' CHECK (voice IN ('warm', 'direct', 'gentle', 'balanced')),
  timezone      TEXT NOT NULL DEFAULT 'America/Santo_Domingo',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON miterapia.profiles
  FOR EACH ROW EXECUTE FUNCTION miterapia.set_updated_at();

-- Auto-create a profile row when a new auth user is created
CREATE OR REPLACE FUNCTION miterapia.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = miterapia, public
AS $$
BEGIN
  INSERT INTO miterapia.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NULL));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS miterapia_on_auth_user_created ON auth.users;
CREATE TRIGGER miterapia_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION miterapia.handle_new_auth_user();

-- =========================================================================
-- 2. journal_entries
-- =========================================================================
CREATE TABLE miterapia.journal_entries (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mood        TEXT,
  title       TEXT,
  body        TEXT NOT NULL DEFAULT '',
  tags        TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);

CREATE INDEX idx_journal_user_created
  ON miterapia.journal_entries (user_id, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE TRIGGER journal_set_updated_at
  BEFORE UPDATE ON miterapia.journal_entries
  FOR EACH ROW EXECUTE FUNCTION miterapia.set_updated_at();

-- =========================================================================
-- 3. mood_checkins
-- =========================================================================
CREATE TABLE miterapia.mood_checkins (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  value       SMALLINT NOT NULL CHECK (value BETWEEN 1 AND 5),
  emotions    TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  factors     TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_mood_user_created
  ON miterapia.mood_checkins (user_id, created_at DESC);

-- =========================================================================
-- 4. exercise_sessions
-- =========================================================================
CREATE TABLE miterapia.exercise_sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_id       TEXT NOT NULL,          -- slug: '4-7-8', 'body-scan', etc
  cycles_completed  INTEGER NOT NULL DEFAULT 0,
  duration_seconds  INTEGER NOT NULL DEFAULT 0,
  completed_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_exercise_user_completed
  ON miterapia.exercise_sessions (user_id, completed_at DESC);

-- =========================================================================
-- 5. conversations (Aura chat threads)
-- =========================================================================
CREATE TABLE miterapia.conversations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT,
  last_message_at TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_conversations_user_last_msg
  ON miterapia.conversations (user_id, last_message_at DESC NULLS LAST);

CREATE TRIGGER conversations_set_updated_at
  BEFORE UPDATE ON miterapia.conversations
  FOR EACH ROW EXECUTE FUNCTION miterapia.set_updated_at();

-- =========================================================================
-- 6. messages (Aura chat messages)
-- =========================================================================
CREATE TABLE miterapia.messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES miterapia.conversations(id) ON DELETE CASCADE,
  role            TEXT NOT NULL CHECK (role IN ('user', 'aura')),
  content         TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_messages_conv_created
  ON miterapia.messages (conversation_id, created_at);

-- =========================================================================
-- 7. goals
-- =========================================================================
CREATE TABLE miterapia.goals (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  cadence     TEXT NOT NULL CHECK (cadence IN ('Diario', 'Semanal', 'Mensual')),
  target      INTEGER NOT NULL DEFAULT 1,
  current     INTEGER NOT NULL DEFAULT 0,
  icon        TEXT,
  tone        TEXT NOT NULL DEFAULT 'primary' CHECK (tone IN ('primary', 'sage', 'coral')),
  active      BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ
);

CREATE INDEX idx_goals_user_active
  ON miterapia.goals (user_id, active)
  WHERE deleted_at IS NULL;

CREATE TRIGGER goals_set_updated_at
  BEFORE UPDATE ON miterapia.goals
  FOR EACH ROW EXECUTE FUNCTION miterapia.set_updated_at();

-- =========================================================================
-- 8. achievements_progress
-- =========================================================================
CREATE TABLE miterapia.achievements_progress (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id  TEXT NOT NULL,
  progress        NUMERIC(4,3) NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 1),
  current_value   INTEGER,
  unlocked_at     TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (user_id, achievement_id)
);

CREATE TRIGGER achievements_set_updated_at
  BEFORE UPDATE ON miterapia.achievements_progress
  FOR EACH ROW EXECUTE FUNCTION miterapia.set_updated_at();

-- =========================================================================
-- RLS — defensa en profundidad (skill-security_review)
-- Every table: authenticated users can only touch their own rows.
-- service_role bypasses RLS automatically and is the only key that should
-- ever run on the server (never ship service_role to the mobile client).
-- =========================================================================

ALTER TABLE miterapia.profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE miterapia.journal_entries       ENABLE ROW LEVEL SECURITY;
ALTER TABLE miterapia.mood_checkins         ENABLE ROW LEVEL SECURITY;
ALTER TABLE miterapia.exercise_sessions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE miterapia.conversations         ENABLE ROW LEVEL SECURITY;
ALTER TABLE miterapia.messages              ENABLE ROW LEVEL SECURITY;
ALTER TABLE miterapia.goals                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE miterapia.achievements_progress ENABLE ROW LEVEL SECURITY;

-- profiles: users see/update only their own row
CREATE POLICY "profiles_self_read"   ON miterapia.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_self_update" ON miterapia.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
-- No direct insert/delete — insert handled by the auth trigger, delete by CASCADE

-- Generic owner-only CRUD macro, applied to every per-user table
-- journal_entries
CREATE POLICY "journal_read"   ON miterapia.journal_entries FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "journal_insert" ON miterapia.journal_entries FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "journal_update" ON miterapia.journal_entries FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "journal_delete" ON miterapia.journal_entries FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- mood_checkins
CREATE POLICY "mood_read"   ON miterapia.mood_checkins FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "mood_insert" ON miterapia.mood_checkins FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "mood_update" ON miterapia.mood_checkins FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "mood_delete" ON miterapia.mood_checkins FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- exercise_sessions
CREATE POLICY "exercise_read"   ON miterapia.exercise_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "exercise_insert" ON miterapia.exercise_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
-- No update/delete from client — completed sessions are immutable records

-- conversations
CREATE POLICY "conv_read"   ON miterapia.conversations FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "conv_insert" ON miterapia.conversations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "conv_update" ON miterapia.conversations FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "conv_delete" ON miterapia.conversations FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- messages — ownership via the parent conversation
CREATE POLICY "msg_read"   ON miterapia.messages FOR SELECT TO authenticated USING (
  conversation_id IN (SELECT id FROM miterapia.conversations WHERE user_id = auth.uid())
);
CREATE POLICY "msg_insert" ON miterapia.messages FOR INSERT TO authenticated WITH CHECK (
  conversation_id IN (SELECT id FROM miterapia.conversations WHERE user_id = auth.uid())
);
-- No update/delete — messages are an append-only log

-- goals
CREATE POLICY "goals_read"   ON miterapia.goals FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "goals_insert" ON miterapia.goals FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "goals_update" ON miterapia.goals FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "goals_delete" ON miterapia.goals FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- achievements_progress — reads only from client; writes happen server-side
CREATE POLICY "ach_read" ON miterapia.achievements_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
-- No insert/update policies: service_role (server) is the only writer

COMMIT;
