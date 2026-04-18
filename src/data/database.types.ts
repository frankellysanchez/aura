/**
 * Types for the `miterapia` schema. Hand-written to keep the project building
 * without the supabase CLI. Regenerate with:
 *
 *   npx supabase gen types typescript \
 *     --project-id vzhyjrhytositmixvqww --schema miterapia > src/data/database.types.ts
 *
 * Keep in sync with supabase/migrations/001_init_miterapia_schema.sql.
 */

export type Plan = 'free' | 'plus' | 'pro';
export type Voice = 'warm' | 'direct' | 'gentle' | 'balanced';
export type MessageRole = 'user' | 'aura';
export type GoalCadence = 'Diario' | 'Semanal' | 'Mensual';
export type GoalTone = 'primary' | 'sage' | 'coral';

/** Shape of the intro quiz answers stashed in profiles.onboarding_data. */
export type OnboardingData = {
  mood: string;
  reasons: string[];
  therapy_experience: string;
  preferred_time: string;
  voice: Voice;
};

type Timestamp = string; // ISO 8601, UTC
type UUID = string;

type TableBase<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
};

export type Database = {
  miterapia: {
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
    Tables: {
      profiles: TableBase<
        {
          id: UUID;
          name: string | null;
          pronoun: string | null;
          bio: string | null;
          avatar_url: string | null;
          plan: Plan;
          voice: Voice;
          timezone: string;
          onboarding_completed: boolean;
          onboarding_data: OnboardingData | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          id: UUID;
          name?: string | null;
          pronoun?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          plan?: Plan;
          voice?: Voice;
          timezone?: string;
          onboarding_completed?: boolean;
          onboarding_data?: OnboardingData | null;
        },
        {
          name?: string | null;
          pronoun?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          plan?: Plan;
          voice?: Voice;
          timezone?: string;
          onboarding_completed?: boolean;
          onboarding_data?: OnboardingData | null;
        }
      >;

      journal_entries: TableBase<
        {
          id: UUID;
          user_id: UUID;
          mood: string | null;
          title: string | null;
          body: string;
          tags: string[];
          created_at: Timestamp;
          updated_at: Timestamp;
          deleted_at: Timestamp | null;
        },
        {
          user_id: UUID;
          mood?: string | null;
          title?: string | null;
          body?: string;
          tags?: string[];
        },
        {
          mood?: string | null;
          title?: string | null;
          body?: string;
          tags?: string[];
          deleted_at?: Timestamp | null;
        }
      >;

      mood_checkins: TableBase<
        {
          id: UUID;
          user_id: UUID;
          value: 1 | 2 | 3 | 4 | 5;
          emotions: string[];
          factors: string[];
          note: string | null;
          created_at: Timestamp;
        },
        {
          user_id: UUID;
          value: 1 | 2 | 3 | 4 | 5;
          emotions?: string[];
          factors?: string[];
          note?: string | null;
        },
        {
          value?: 1 | 2 | 3 | 4 | 5;
          emotions?: string[];
          factors?: string[];
          note?: string | null;
        }
      >;

      exercise_sessions: TableBase<
        {
          id: UUID;
          user_id: UUID;
          exercise_id: string;
          cycles_completed: number;
          duration_seconds: number;
          completed_at: Timestamp;
        },
        {
          user_id: UUID;
          exercise_id: string;
          cycles_completed?: number;
          duration_seconds?: number;
        },
        never
      >;

      conversations: TableBase<
        {
          id: UUID;
          user_id: UUID;
          title: string | null;
          last_message_at: Timestamp | null;
          created_at: Timestamp;
          updated_at: Timestamp;
        },
        {
          user_id: UUID;
          title?: string | null;
        },
        {
          title?: string | null;
          last_message_at?: Timestamp | null;
        }
      >;

      messages: TableBase<
        {
          id: UUID;
          conversation_id: UUID;
          role: MessageRole;
          content: string;
          created_at: Timestamp;
        },
        {
          conversation_id: UUID;
          role: MessageRole;
          content: string;
        },
        never
      >;

      goals: TableBase<
        {
          id: UUID;
          user_id: UUID;
          title: string;
          description: string | null;
          cadence: GoalCadence;
          target: number;
          current: number;
          icon: string | null;
          tone: GoalTone;
          active: boolean;
          created_at: Timestamp;
          updated_at: Timestamp;
          deleted_at: Timestamp | null;
        },
        {
          user_id: UUID;
          title: string;
          description?: string | null;
          cadence: GoalCadence;
          target?: number;
          current?: number;
          icon?: string | null;
          tone?: GoalTone;
          active?: boolean;
        },
        {
          title?: string;
          description?: string | null;
          cadence?: GoalCadence;
          target?: number;
          current?: number;
          icon?: string | null;
          tone?: GoalTone;
          active?: boolean;
          deleted_at?: Timestamp | null;
        }
      >;

      achievements_progress: TableBase<
        {
          id: UUID;
          user_id: UUID;
          achievement_id: string;
          progress: number;
          current_value: number | null;
          unlocked_at: Timestamp | null;
          updated_at: Timestamp;
        },
        never,
        never
      >;
    };
  };
};
