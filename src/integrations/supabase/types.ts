export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          achievement_type: string
          description: string | null
          icon: string | null
          id: string
          points: number | null
          title: string
          unlocked_at: string
          user_id: string
        }
        Insert: {
          achievement_type: string
          description?: string | null
          icon?: string | null
          id?: string
          points?: number | null
          title: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_type?: string
          description?: string | null
          icon?: string | null
          id?: string
          points?: number | null
          title?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: []
      }
      collaboration_history: {
        Row: {
          action: string
          id: string
          metadata: Json | null
          object_affected: string | null
          timestamp: string
          user_id: string
          whiteboard_id: string
        }
        Insert: {
          action: string
          id?: string
          metadata?: Json | null
          object_affected?: string | null
          timestamp?: string
          user_id: string
          whiteboard_id: string
        }
        Update: {
          action?: string
          id?: string
          metadata?: Json | null
          object_affected?: string | null
          timestamp?: string
          user_id?: string
          whiteboard_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collaboration_history_whiteboard_id_fkey"
            columns: ["whiteboard_id"]
            isOneToOne: false
            referencedRelation: "quantum_whiteboards"
            referencedColumns: ["id"]
          },
        ]
      }
      drawing_objects: {
        Row: {
          created_at: string
          created_by: string
          id: string
          layer_index: number | null
          object_data: Json
          object_id: string
          updated_at: string
          whiteboard_id: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          layer_index?: number | null
          object_data: Json
          object_id: string
          updated_at?: string
          whiteboard_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          layer_index?: number | null
          object_data?: Json
          object_id?: string
          updated_at?: string
          whiteboard_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "drawing_objects_whiteboard_id_fkey"
            columns: ["whiteboard_id"]
            isOneToOne: false
            referencedRelation: "quantum_whiteboards"
            referencedColumns: ["id"]
          },
        ]
      }
      focus_sessions: {
        Row: {
          created_at: string
          distraction_count: number | null
          duration_minutes: number | null
          end_time: string | null
          environment_type: string | null
          focus_score: number | null
          goal_id: string | null
          id: string
          pomodoro_session_id: string | null
          start_time: string
          user_id: string
        }
        Insert: {
          created_at?: string
          distraction_count?: number | null
          duration_minutes?: number | null
          end_time?: string | null
          environment_type?: string | null
          focus_score?: number | null
          goal_id?: string | null
          id?: string
          pomodoro_session_id?: string | null
          start_time?: string
          user_id: string
        }
        Update: {
          created_at?: string
          distraction_count?: number | null
          duration_minutes?: number | null
          end_time?: string | null
          environment_type?: string | null
          focus_score?: number | null
          goal_id?: string | null
          id?: string
          pomodoro_session_id?: string | null
          start_time?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "focus_sessions_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "study_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "focus_sessions_pomodoro_session_id_fkey"
            columns: ["pomodoro_session_id"]
            isOneToOne: false
            referencedRelation: "pomodoro_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      mood_entries: {
        Row: {
          created_at: string
          energy_level: number | null
          id: string
          journal_entry: string | null
          mood_label: string
          mood_score: number
          stress_level: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          energy_level?: number | null
          id?: string
          journal_entry?: string | null
          mood_label: string
          mood_score: number
          stress_level?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          energy_level?: number | null
          id?: string
          journal_entry?: string | null
          mood_label?: string
          mood_score?: number
          stress_level?: number | null
          user_id?: string
        }
        Relationships: []
      }
      pomodoro_sessions: {
        Row: {
          break_duration: number
          completed_at: string | null
          created_at: string
          cycles_completed: number
          goal_id: string | null
          id: string
          mood_after: number | null
          mood_before: number | null
          notes: string | null
          session_type: string | null
          total_focus_time: number
          user_id: string
          work_duration: number
        }
        Insert: {
          break_duration?: number
          completed_at?: string | null
          created_at?: string
          cycles_completed?: number
          goal_id?: string | null
          id?: string
          mood_after?: number | null
          mood_before?: number | null
          notes?: string | null
          session_type?: string | null
          total_focus_time?: number
          user_id: string
          work_duration?: number
        }
        Update: {
          break_duration?: number
          completed_at?: string | null
          created_at?: string
          cycles_completed?: number
          goal_id?: string | null
          id?: string
          mood_after?: number | null
          mood_before?: number | null
          notes?: string | null
          session_type?: string | null
          total_focus_time?: number
          user_id?: string
          work_duration?: number
        }
        Relationships: [
          {
            foreignKeyName: "pomodoro_sessions_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "study_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          daily_goal_hours: number | null
          full_name: string | null
          id: string
          preferred_break_duration: number | null
          preferred_study_duration: number | null
          timezone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          daily_goal_hours?: number | null
          full_name?: string | null
          id?: string
          preferred_break_duration?: number | null
          preferred_study_duration?: number | null
          timezone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          daily_goal_hours?: number | null
          full_name?: string | null
          id?: string
          preferred_break_duration?: number | null
          preferred_study_duration?: number | null
          timezone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quantum_whiteboards: {
        Row: {
          ar_vr_enabled: boolean | null
          background_type: string | null
          canvas_data: Json | null
          collaboration_mode: string | null
          created_at: string
          current_state_id: string | null
          id: string
          is_public: boolean | null
          max_participants: number | null
          name: string
          physics_enabled: boolean | null
          room_id: string
          settings: Json | null
          theme: string | null
          updated_at: string
        }
        Insert: {
          ar_vr_enabled?: boolean | null
          background_type?: string | null
          canvas_data?: Json | null
          collaboration_mode?: string | null
          created_at?: string
          current_state_id?: string | null
          id?: string
          is_public?: boolean | null
          max_participants?: number | null
          name?: string
          physics_enabled?: boolean | null
          room_id: string
          settings?: Json | null
          theme?: string | null
          updated_at?: string
        }
        Update: {
          ar_vr_enabled?: boolean | null
          background_type?: string | null
          canvas_data?: Json | null
          collaboration_mode?: string | null
          created_at?: string
          current_state_id?: string | null
          id?: string
          is_public?: boolean | null
          max_participants?: number | null
          name?: string
          physics_enabled?: boolean | null
          room_id?: string
          settings?: Json | null
          theme?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      study_goals: {
        Row: {
          category: string | null
          created_at: string
          deadline: string | null
          description: string | null
          id: string
          priority: number | null
          progress_percentage: number | null
          status: string | null
          target_hours: number | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          priority?: number | null
          progress_percentage?: number | null
          status?: string | null
          target_hours?: number | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          priority?: number | null
          progress_percentage?: number | null
          status?: string | null
          target_hours?: number | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      study_streaks: {
        Row: {
          best_count: number | null
          created_at: string
          current_count: number | null
          id: string
          last_activity_date: string | null
          streak_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          best_count?: number | null
          created_at?: string
          current_count?: number | null
          id?: string
          last_activity_date?: string | null
          streak_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          best_count?: number | null
          created_at?: string
          current_count?: number | null
          id?: string
          last_activity_date?: string | null
          streak_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          ai_insights_enabled: boolean | null
          ambient_sounds: Json | null
          calendar_integration: Json | null
          color_scheme: string | null
          created_at: string
          dashboard_layout: Json | null
          id: string
          notification_settings: Json | null
          sound_enabled: boolean | null
          theme: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_insights_enabled?: boolean | null
          ambient_sounds?: Json | null
          calendar_integration?: Json | null
          color_scheme?: string | null
          created_at?: string
          dashboard_layout?: Json | null
          id?: string
          notification_settings?: Json | null
          sound_enabled?: boolean | null
          theme?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_insights_enabled?: boolean | null
          ambient_sounds?: Json | null
          calendar_integration?: Json | null
          color_scheme?: string | null
          created_at?: string
          dashboard_layout?: Json | null
          id?: string
          notification_settings?: Json | null
          sound_enabled?: boolean | null
          theme?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      whiteboard_ai_suggestions: {
        Row: {
          confidence: number | null
          content: Json
          created_at: string | null
          id: string
          status: string | null
          suggestion_type: string
          user_id: string
          whiteboard_id: string
        }
        Insert: {
          confidence?: number | null
          content: Json
          created_at?: string | null
          id?: string
          status?: string | null
          suggestion_type: string
          user_id: string
          whiteboard_id: string
        }
        Update: {
          confidence?: number | null
          content?: Json
          created_at?: string | null
          id?: string
          status?: string | null
          suggestion_type?: string
          user_id?: string
          whiteboard_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whiteboard_ai_suggestions_whiteboard_id_fkey"
            columns: ["whiteboard_id"]
            isOneToOne: false
            referencedRelation: "quantum_whiteboards"
            referencedColumns: ["id"]
          },
        ]
      }
      whiteboard_cursors: {
        Row: {
          avatar_url: string | null
          color: string
          created_at: string | null
          id: string
          is_drawing: boolean | null
          last_seen: string | null
          position: Json
          tool: string | null
          updated_at: string | null
          user_id: string
          username: string
          whiteboard_id: string
        }
        Insert: {
          avatar_url?: string | null
          color?: string
          created_at?: string | null
          id?: string
          is_drawing?: boolean | null
          last_seen?: string | null
          position?: Json
          tool?: string | null
          updated_at?: string | null
          user_id: string
          username: string
          whiteboard_id: string
        }
        Update: {
          avatar_url?: string | null
          color?: string
          created_at?: string | null
          id?: string
          is_drawing?: boolean | null
          last_seen?: string | null
          position?: Json
          tool?: string | null
          updated_at?: string | null
          user_id?: string
          username?: string
          whiteboard_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whiteboard_cursors_whiteboard_id_fkey"
            columns: ["whiteboard_id"]
            isOneToOne: false
            referencedRelation: "quantum_whiteboards"
            referencedColumns: ["id"]
          },
        ]
      }
      whiteboard_states: {
        Row: {
          action_type: string
          description: string | null
          id: string
          state_data: Json
          timestamp: string
          user_id: string
          whiteboard_id: string
        }
        Insert: {
          action_type: string
          description?: string | null
          id?: string
          state_data: Json
          timestamp?: string
          user_id: string
          whiteboard_id: string
        }
        Update: {
          action_type?: string
          description?: string | null
          id?: string
          state_data?: Json
          timestamp?: string
          user_id?: string
          whiteboard_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whiteboard_states_whiteboard_id_fkey"
            columns: ["whiteboard_id"]
            isOneToOne: false
            referencedRelation: "quantum_whiteboards"
            referencedColumns: ["id"]
          },
        ]
      }
      whiteboard_templates: {
        Row: {
          category: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_public: boolean | null
          name: string
          preview_url: string | null
          template_data: Json
          usage_count: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          name: string
          preview_url?: string | null
          template_data: Json
          usage_count?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          name?: string
          preview_url?: string | null
          template_data?: Json
          usage_count?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  public: {
    Enums: {},
  },
} as const
