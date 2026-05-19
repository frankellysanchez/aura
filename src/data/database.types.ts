export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  miterapia: {
    Tables: {
      achievements_progress: {
        Row: {
          achievement_id: string
          current_value: number | null
          id: string
          progress: number
          unlocked_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          achievement_id: string
          current_value?: number | null
          id?: string
          progress?: number
          unlocked_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          current_value?: number | null
          id?: string
          progress?: number
          unlocked_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      aura_insights: {
        Row: {
          content: string
          generated_at: string
          user_id: string
        }
        Insert: {
          content: string
          generated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          generated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      aura_rate_limits: {
        Row: {
          endpoint: string
          request_count: number
          user_id: string
          window_start: string
        }
        Insert: {
          endpoint?: string
          request_count?: number
          user_id: string
          window_start?: string
        }
        Update: {
          endpoint?: string
          request_count?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      aura_usage_monthly: {
        Row: {
          endpoint: string
          period_start: string
          request_count: number
          user_id: string
        }
        Insert: {
          endpoint: string
          period_start: string
          request_count?: number
          user_id: string
        }
        Update: {
          endpoint?: string
          period_start?: string
          request_count?: number
          user_id?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      consent_events: {
        Row: {
          accepted_at: string
          id: string
          source: string
          user_id: string
          version: string
        }
        Insert: {
          accepted_at?: string
          id?: string
          source?: string
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          id?: string
          source?: string
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      exercise_sessions: {
        Row: {
          completed_at: string
          cycles_completed: number
          duration_seconds: number
          exercise_id: string
          id: string
          user_id: string
        }
        Insert: {
          completed_at?: string
          cycles_completed?: number
          duration_seconds?: number
          exercise_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed_at?: string
          cycles_completed?: number
          duration_seconds?: number
          exercise_id?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          active: boolean
          cadence: string
          created_at: string
          current: number
          deleted_at: string | null
          description: string | null
          icon: string | null
          id: string
          target: number
          title: string
          tone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          cadence: string
          created_at?: string
          current?: number
          deleted_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          target?: number
          title: string
          tone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          cadence?: string
          created_at?: string
          current?: number
          deleted_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          target?: number
          title?: string
          tone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          body: string
          created_at: string
          deleted_at: string | null
          id: string
          mood: string | null
          tags: string[]
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          body?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          mood?: string | null
          tags?: string[]
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          deleted_at?: string | null
          id?: string
          mood?: string | null
          tags?: string[]
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      mood_checkins: {
        Row: {
          created_at: string
          emotions: string[]
          factors: string[]
          id: string
          note: string | null
          user_id: string
          value: number
        }
        Insert: {
          created_at?: string
          emotions?: string[]
          factors?: string[]
          id?: string
          note?: string | null
          user_id: string
          value: number
        }
        Update: {
          created_at?: string
          emotions?: string[]
          factors?: string[]
          id?: string
          note?: string | null
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          consent_accepted_at: string | null
          consent_version: string | null
          created_at: string
          id: string
          name: string | null
          onboarding_completed: boolean
          onboarding_data: Json | null
          plan: string
          plan_updated_at: string | null
          pronoun: string | null
          reminder_hour: number
          reminders_enabled: boolean
          timezone: string
          updated_at: string
          voice: string
          voice_narration_enabled: boolean
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          consent_accepted_at?: string | null
          consent_version?: string | null
          created_at?: string
          id: string
          name?: string | null
          onboarding_completed?: boolean
          onboarding_data?: Json | null
          plan?: string
          plan_updated_at?: string | null
          pronoun?: string | null
          reminder_hour?: number
          reminders_enabled?: boolean
          timezone?: string
          updated_at?: string
          voice?: string
          voice_narration_enabled?: boolean
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          consent_accepted_at?: string | null
          consent_version?: string | null
          created_at?: string
          id?: string
          name?: string | null
          onboarding_completed?: boolean
          onboarding_data?: Json | null
          plan?: string
          plan_updated_at?: string | null
          pronoun?: string | null
          reminder_hour?: number
          reminders_enabled?: boolean
          timezone?: string
          updated_at?: string
          voice?: string
          voice_narration_enabled?: boolean
        }
        Relationships: []
      }
      risk_events: {
        Row: {
          action_taken: string
          conversation_id: string | null
          created_at: string
          detected_keywords: string[]
          id: string
          message_content: string
          user_id: string
        }
        Insert: {
          action_taken?: string
          conversation_id?: string | null
          created_at?: string
          detected_keywords: string[]
          id?: string
          message_content: string
          user_id: string
        }
        Update: {
          action_taken?: string
          conversation_id?: string | null
          created_at?: string
          detected_keywords?: string[]
          id?: string
          message_content?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "risk_events_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      miterapia_bump_usage_monthly: {
        Args: {
          p_endpoint: string
          p_period_start: string
          p_user_id: string
        }
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  miterapia: {
    Enums: {},
  },
} as const

// -----------------------------------------------------------------------
// Hand-maintained value unions layered on top of the generated Row types.
// -----------------------------------------------------------------------

export type Plan = 'free' | 'plus' | 'pro';
export type Voice =
  | 'warm'
  | 'direct'
  | 'gentle'
  | 'balanced'
  | 'mentora'   // Plus only — coach firme y motivadora
  | 'poetica';  // Plus only — contemplativa, casi poética
export type MessageRole = 'user' | 'aura';
export type GoalCadence = 'Diario' | 'Semanal' | 'Mensual';
export type GoalTone = 'primary' | 'sage' | 'coral';

export type OnboardingData = {
  mood: string;
  reasons: string[];
  therapy_experience: string;
  preferred_time: string;
  voice: Voice;
};
