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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      ad_xp_receipts: {
        Row: {
          attempt_id: string
          created_at: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          created_at?: string
          session_id: string
        }
        Update: {
          attempt_id?: string
          created_at?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_xp_receipts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "player_xp"
            referencedColumns: ["session_id"]
          },
        ]
      }
      admin_activity_archive: {
        Row: {
          day: string
          device_id: string
          played: boolean
        }
        ComputedFields: never
        Insert: {
          day: string
          device_id: string
          played?: boolean
        }
        Update: {
          day?: string
          device_id?: string
          played?: boolean
        }
        Relationships: []
      }
      admin_match_archive: {
        Row: {
          activity_at: string
          forfeited_by: string | null
          forfeited_by_session_id: string | null
          game_id: string
          source: string
          status: string
        }
        ComputedFields: never
        Insert: {
          activity_at: string
          forfeited_by?: string | null
          forfeited_by_session_id?: string | null
          game_id: string
          source: string
          status: string
        }
        Update: {
          activity_at?: string
          forfeited_by?: string | null
          forfeited_by_session_id?: string | null
          game_id?: string
          source?: string
          status?: string
        }
        Relationships: []
      }
      admin_match_archive_players: {
        Row: {
          game_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          game_id: string
          session_id: string
        }
        Update: {
          game_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_match_archive_players_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "admin_match_archive"
            referencedColumns: ["game_id"]
          },
          {
            foreignKeyName: "admin_match_archive_players_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "session_owners"
            referencedColumns: ["session_id"]
          },
        ]
      }
      admin_stats_cache: {
        Row: {
          computed_at: string
          data: NonNullable<Json>
          id: number
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          data: NonNullable<Json>
          id: number
        }
        Update: {
          computed_at?: string
          data?: NonNullable<Json>
          id?: number
        }
        Relationships: []
      }
      admin_suspect_reviews: {
        Row: {
          decided_at: string
          decision: string
          device_id: string
        }
        ComputedFields: never
        Insert: {
          decided_at?: string
          decision: string
          device_id: string
        }
        Update: {
          decided_at?: string
          decision?: string
          device_id?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          app_version: string | null
          auth_user_id: string | null
          created_at: string
          delivery_event_id: string | null
          device_id: string | null
          event_name: string
          game_id: string | null
          game_mode: string | null
          id: string
          local_user_id: string | null
          metadata: Json | null
          platform: string | null
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          auth_user_id?: string | null
          created_at?: string
          delivery_event_id?: string | null
          device_id?: string | null
          event_name: string
          game_id?: string | null
          game_mode?: string | null
          id?: string
          local_user_id?: string | null
          metadata?: Json | null
          platform?: string | null
          session_id?: string | null
        }
        Update: {
          app_version?: string | null
          auth_user_id?: string | null
          created_at?: string
          delivery_event_id?: string | null
          device_id?: string | null
          event_name?: string
          game_id?: string | null
          game_mode?: string | null
          id?: string
          local_user_id?: string | null
          metadata?: Json | null
          platform?: string | null
          session_id?: string | null
        }
        Relationships: []
      }
      analytics_sessions: {
        Row: {
          app_version: string | null
          device_id: string | null
          duration_seconds: number | null
          ended_at: string | null
          id: string
          last_seen_at: string
          platform: string | null
          started_at: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          device_id?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          id: string
          last_seen_at?: string
          platform?: string | null
          started_at?: string
        }
        Update: {
          app_version?: string | null
          device_id?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          last_seen_at?: string
          platform?: string | null
          started_at?: string
        }
        Relationships: []
      }
      dice_designs: {
        Row: {
          available_until: string | null
          id: string
          price: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          available_until?: string | null
          id: string
          price: number
          sort_order?: number
        }
        Update: {
          available_until?: string | null
          id?: string
          price?: number
          sort_order?: number
        }
        Relationships: []
      }
      dice_preferences: {
        Row: {
          prefer_white: boolean
          session_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          prefer_white?: boolean
          session_id: string
          updated_at?: string
        }
        Update: {
          prefer_white?: boolean
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      dice_progress: {
        Row: {
          session_id: string
          tier: string
          updated_at: string
          yatzy_matches: number
        }
        ComputedFields: never
        Insert: {
          session_id: string
          tier?: string
          updated_at?: string
          yatzy_matches?: number
        }
        Update: {
          session_id?: string
          tier?: string
          updated_at?: string
          yatzy_matches?: number
        }
        Relationships: []
      }
      dice_roll_log: {
        Row: {
          created_at: string
          dice: number[]
          game_id: string
          id: number
          locked: boolean[]
          player_index: number
          roll_no: number
          round: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dice: number[]
          game_id: string
          id?: number
          locked: boolean[]
          player_index: number
          roll_no: number
          round: number
        }
        Update: {
          created_at?: string
          dice?: number[]
          game_id?: string
          id?: number
          locked?: boolean[]
          player_index?: number
          roll_no?: number
          round?: number
        }
        Relationships: [
          {
            foreignKeyName: "dice_roll_log_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      excluded_stat_devices: {
        Row: {
          created_at: string
          device_id: string
          label: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          label?: string
        }
        Update: {
          created_at?: string
          device_id?: string
          label?: string
        }
        Relationships: []
      }
      friend_match_results: {
        Row: {
          created_at: string
          finished_at: string | null
          game_id: string | null
          game_mode: string
          id: string
          player_1_id: string
          player_1_name: string
          player_1_score: number | null
          player_2_id: string
          player_2_name: string
          player_2_score: number | null
          status: string
          winner_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          finished_at?: string | null
          game_id?: string | null
          game_mode?: string
          id?: string
          player_1_id: string
          player_1_name: string
          player_1_score?: number | null
          player_2_id: string
          player_2_name: string
          player_2_score?: number | null
          status?: string
          winner_id?: string | null
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          game_id?: string | null
          game_mode?: string
          id?: string
          player_1_id?: string
          player_1_name?: string
          player_1_score?: number | null
          player_2_id?: string
          player_2_name?: string
          player_2_score?: number | null
          status?: string
          winner_id?: string | null
        }
        Relationships: []
      }
      friend_requests: {
        Row: {
          created_at: string
          from_name: string
          from_session_id: string
          id: string
          responded_at: string | null
          status: string
          to_name: string
          to_session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_name: string
          from_session_id: string
          id?: string
          responded_at?: string | null
          status?: string
          to_name: string
          to_session_id: string
        }
        Update: {
          created_at?: string
          from_name?: string
          from_session_id?: string
          id?: string
          responded_at?: string | null
          status?: string
          to_name?: string
          to_session_id?: string
        }
        Relationships: []
      }
      game_invites: {
        Row: {
          created_at: string
          expires_at: string
          from_name: string
          from_session_id: string
          game_id: string | null
          id: string
          lobby_invite: boolean
          responded_at: string | null
          status: Database["public"]["Enums"]["invite_status"]
          to_name: string
          to_session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          from_name: string
          from_session_id: string
          game_id?: string | null
          id?: string
          lobby_invite?: boolean
          responded_at?: string | null
          status?: Database["public"]["Enums"]["invite_status"]
          to_name: string
          to_session_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          from_name?: string
          from_session_id?: string
          game_id?: string | null
          id?: string
          lobby_invite?: boolean
          responded_at?: string | null
          status?: Database["public"]["Enums"]["invite_status"]
          to_name?: string
          to_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_invites_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      game_players: {
        Row: {
          away: boolean
          game_id: string
          id: string
          is_bot: boolean
          joined_at: string
          last_active_at: string
          player_index: number
          player_name: string
          scores: NonNullable<Json>
          session_id: string
          yatzy_by_computer: boolean
        }
        ComputedFields: never
        Insert: {
          away?: boolean
          game_id: string
          id?: string
          is_bot?: boolean
          joined_at?: string
          last_active_at?: string
          player_index: number
          player_name: string
          scores?: NonNullable<Json>
          session_id: string
          yatzy_by_computer?: boolean
        }
        Update: {
          away?: boolean
          game_id?: string
          id?: string
          is_bot?: boolean
          joined_at?: string
          last_active_at?: string
          player_index?: number
          player_name?: string
          scores?: NonNullable<Json>
          session_id?: string
          yatzy_by_computer?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "game_players_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          created_at: string
          current_player_index: number
          dice: number[]
          forfeited_by: string | null
          forfeited_by_session_id: string | null
          game_code: string
          id: string
          is_quick_match: boolean
          is_rolling: boolean
          locked_dice: boolean[]
          max_players: number
          rolls_left: number
          round: number
          status: Database["public"]["Enums"]["game_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_player_index?: number
          dice?: number[]
          forfeited_by?: string | null
          forfeited_by_session_id?: string | null
          game_code: string
          id?: string
          is_quick_match?: boolean
          is_rolling?: boolean
          locked_dice?: boolean[]
          max_players?: number
          rolls_left?: number
          round?: number
          status?: Database["public"]["Enums"]["game_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_player_index?: number
          dice?: number[]
          forfeited_by?: string | null
          forfeited_by_session_id?: string | null
          game_code?: string
          id?: string
          is_quick_match?: boolean
          is_rolling?: boolean
          locked_dice?: boolean[]
          max_players?: number
          rolls_left?: number
          round?: number
          status?: Database["public"]["Enums"]["game_status"]
          updated_at?: string
        }
        Relationships: []
      }
      leaderboard_excluded_sessions: {
        Row: {
          created_at: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          session_id: string
        }
        Update: {
          created_at?: string
          session_id?: string
        }
        Relationships: []
      }
      lobby_join_queue: {
        Row: {
          created_at: string
          game_id: string
          id: number
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id: string
          id?: number
          session_id: string
        }
        Update: {
          created_at?: string
          game_id?: string
          id?: number
          session_id?: string
        }
        Relationships: []
      }
      match_report_receipts: {
        Row: {
          created_at: string
          match_key: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          match_key: string
          session_id: string
        }
        Update: {
          created_at?: string
          match_key?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_report_receipts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "session_owners"
            referencedColumns: ["session_id"]
          },
        ]
      }
      matchmaking_queue: {
        Row: {
          created_at: string
          matched_game_id: string | null
          player_name: string
          session_id: string
          updated_at: string
          wanted_players: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          matched_game_id?: string | null
          player_name: string
          session_id: string
          updated_at?: string
          wanted_players?: number
        }
        Update: {
          created_at?: string
          matched_game_id?: string | null
          player_name?: string
          session_id?: string
          updated_at?: string
          wanted_players?: number
        }
        Relationships: [
          {
            foreignKeyName: "matchmaking_queue_matched_game_id_fkey"
            columns: ["matched_game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      multiplayer_request_timings: {
        Row: {
          attempt_id: string
          db_action_ms: number | null
          db_entry_ms: number | null
          db_statement_ms: number | null
          operation: string
          recorded_at: string
          request_id: string
          server_ms: number
          session_id: string
          success: boolean
        }
        ComputedFields: never
        Insert: {
          attempt_id: string
          db_action_ms?: number | null
          db_entry_ms?: number | null
          db_statement_ms?: number | null
          operation: string
          recorded_at?: string
          request_id?: string
          server_ms: number
          session_id: string
          success: boolean
        }
        Update: {
          attempt_id?: string
          db_action_ms?: number | null
          db_entry_ms?: number | null
          db_statement_ms?: number | null
          operation?: string
          recorded_at?: string
          request_id?: string
          server_ms?: number
          session_id?: string
          success?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "multiplayer_request_timings_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "session_owners"
            referencedColumns: ["session_id"]
          },
        ]
      }
      notification_log: {
        Row: {
          delivered: boolean
          game_id: string
          id: string
          kind: string
          metadata: Json | null
          opened_at: string | null
          player_index: number | null
          recipient_device_id: string | null
          recipient_session_id: string
          round: number | null
          sent_at: string
        }
        ComputedFields: never
        Insert: {
          delivered?: boolean
          game_id: string
          id?: string
          kind: string
          metadata?: Json | null
          opened_at?: string | null
          player_index?: number | null
          recipient_device_id?: string | null
          recipient_session_id: string
          round?: number | null
          sent_at?: string
        }
        Update: {
          delivered?: boolean
          game_id?: string
          id?: string
          kind?: string
          metadata?: Json | null
          opened_at?: string | null
          player_index?: number | null
          recipient_device_id?: string | null
          recipient_session_id?: string
          round?: number | null
          sent_at?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          device_id: string
          lang: string | null
          play_reminders: boolean
          reminder_notifications: boolean
          timezone: string | null
          turn_notifications: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          device_id: string
          lang?: string | null
          play_reminders?: boolean
          reminder_notifications?: boolean
          timezone?: string | null
          turn_notifications?: boolean
          updated_at?: string
        }
        Update: {
          device_id?: string
          lang?: string | null
          play_reminders?: boolean
          reminder_notifications?: boolean
          timezone?: string | null
          turn_notifications?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      online_match_scores: {
        Row: {
          finished_at: string
          game_id: string
          players: number
          session_id: string
          source: string
          top: number
          total: number
        }
        ComputedFields: never
        Insert: {
          finished_at: string
          game_id: string
          players: number
          session_id: string
          source: string
          top: number
          total: number
        }
        Update: {
          finished_at?: string
          game_id?: string
          players?: number
          session_id?: string
          source?: string
          top?: number
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "online_match_scores_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "session_owners"
            referencedColumns: ["session_id"]
          },
        ]
      }
      perf_snapshots: {
        Row: {
          calls: number
          id: number
          max_ms: number
          mean_ms: number
          query: string
          taken_at: string
          total_ms: number
        }
        ComputedFields: never
        Insert: {
          calls: number
          id?: number
          max_ms: number
          mean_ms: number
          query: string
          taken_at?: string
          total_ms: number
        }
        Update: {
          calls?: number
          id?: number
          max_ms?: number
          mean_ms?: number
          query?: string
          taken_at?: string
          total_ms?: number
        }
        Relationships: []
      }
      play_reminder_state: {
        Row: {
          device_id: string
          last_sent_at: string | null
          reminders_sent: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          device_id: string
          last_sent_at?: string | null
          reminders_sent?: number
          updated_at?: string
        }
        Update: {
          device_id?: string
          last_sent_at?: string | null
          reminders_sent?: number
          updated_at?: string
        }
        Relationships: []
      }
      player_avatars: {
        Row: {
          image: string
          session_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          image: string
          session_id: string
          updated_at?: string
        }
        Update: {
          image?: string
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      player_country_stats: {
        Row: {
          country: string
          created_at: string
          games_played: number
          session_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country: string
          created_at?: string
          games_played?: number
          session_id: string
          updated_at?: string
        }
        Update: {
          country?: string
          created_at?: string
          games_played?: number
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      player_designs: {
        Row: {
          bought_at: string
          design_id: string
          price_paid: number
          session_id: string
        }
        ComputedFields: never
        Insert: {
          bought_at?: string
          design_id: string
          price_paid: number
          session_id: string
        }
        Update: {
          bought_at?: string
          design_id?: string
          price_paid?: number
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "player_designs_design_id_fkey"
            columns: ["design_id"]
            isOneToOne: false
            referencedRelation: "dice_designs"
            referencedColumns: ["id"]
          },
        ]
      }
      player_games_history: {
        Row: {
          day: string
          games_played: number
          session_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          games_played?: number
          session_id: string
        }
        Update: {
          day?: string
          games_played?: number
          session_id?: string
        }
        Relationships: []
      }
      player_names: {
        Row: {
          name: string
          name_key: string
          session_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          name: string
          name_key: string
          session_id: string
          updated_at?: string
        }
        Update: {
          name?: string
          name_key?: string
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      player_xp: {
        Row: {
          earned_day: string
          earned_today: number
          last_earned_at: string | null
          selected_celebration: string | null
          selected_design: string | null
          selected_frame: string | null
          session_id: string
          updated_at: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          earned_day?: string
          earned_today?: number
          last_earned_at?: string | null
          selected_celebration?: string | null
          selected_design?: string | null
          selected_frame?: string | null
          session_id: string
          updated_at?: string
          xp?: number
        }
        Update: {
          earned_day?: string
          earned_today?: number
          last_earned_at?: string | null
          selected_celebration?: string | null
          selected_design?: string | null
          selected_frame?: string | null
          session_id?: string
          updated_at?: string
          xp?: number
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          device_id: string
          enabled: boolean
          id: string
          platform: string
          session_id: string | null
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          enabled?: boolean
          id?: string
          platform: string
          session_id?: string | null
          token: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          device_id?: string
          enabled?: boolean
          id?: string
          platform?: string
          session_id?: string | null
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          key: string
          last_request_at: string
        }
        ComputedFields: never
        Insert: {
          key: string
          last_request_at?: string
        }
        Update: {
          key?: string
          last_request_at?: string
        }
        Relationships: []
      }
      referral_clicks: {
        Row: {
          created_at: string
          id: string
          inviter_session_id: string
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inviter_session_id: string
          ip_hash: string
        }
        Update: {
          created_at?: string
          id?: string
          inviter_session_id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          session_id: string
        }
        Update: {
          code?: string
          created_at?: string
          session_id?: string
        }
        Relationships: []
      }
      referral_credits: {
        Row: {
          created_at: string
          game_id: string | null
          invitee_session_id: string
          inviter_session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id?: string | null
          invitee_session_id: string
          inviter_session_id: string
        }
        Update: {
          created_at?: string
          game_id?: string | null
          invitee_session_id?: string
          inviter_session_id?: string
        }
        Relationships: []
      }
      referral_rewards: {
        Row: {
          friends_count: number
          gold_until: string
          session_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          friends_count?: number
          gold_until: string
          session_id: string
          updated_at?: string
        }
        Update: {
          friends_count?: number
          gold_until?: string
          session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      session_owners: {
        Row: {
          created_at: string
          device_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          session_id: string
        }
        Update: {
          created_at?: string
          device_id?: string
          session_id?: string
        }
        Relationships: []
      }
      turn_push_queue: {
        Row: {
          created_at: string
          game_id: string
          id: number
          sender_session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id: string
          id?: never
          sender_session_id: string
        }
        Update: {
          created_at?: string
          game_id?: string
          id?: never
          sender_session_id?: string
        }
        Relationships: []
      }
      waiting_room_expiry_notices: {
        Row: {
          created_at: string
          id: string
          player_names: string
          seat_id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          player_names?: string
          seat_id: string
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          player_names?: string
          seat_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waiting_room_expiry_notices_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "session_owners"
            referencedColumns: ["session_id"]
          },
        ]
      }
      waiting_room_push_queue: {
        Row: {
          delivered: boolean | null
          dispatched_at: string | null
          expires_at: string
          id: string
          seat_id: string
        }
        ComputedFields: never
        Insert: {
          delivered?: boolean | null
          dispatched_at?: string | null
          expires_at: string
          id: string
          seat_id: string
        }
        Update: {
          delivered?: boolean | null
          dispatched_at?: string | null
          expires_at?: string
          id?: string
          seat_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waiting_room_push_queue_seat_id_fkey"
            columns: ["seat_id"]
            isOneToOne: false
            referencedRelation: "waiting_room_seats"
            referencedColumns: ["id"]
          },
        ]
      }
      waiting_room_seats: {
        Row: {
          expires_at: string
          game_id: string | null
          id: string
          joined_at: string
          last_seen_at: string
          matched_at: string | null
          notify_enabled: boolean
          player_name: string
          present: boolean
          ready: boolean
          recall_id: string | null
          recall_until: string | null
          seat: number
          session_id: string
          solo_until: string | null
        }
        ComputedFields: never
        Insert: {
          expires_at?: string
          game_id?: string | null
          id?: string
          joined_at?: string
          last_seen_at?: string
          matched_at?: string | null
          notify_enabled?: boolean
          player_name: string
          present?: boolean
          ready?: boolean
          recall_id?: string | null
          recall_until?: string | null
          seat: number
          session_id: string
          solo_until?: string | null
        }
        Update: {
          expires_at?: string
          game_id?: string | null
          id?: string
          joined_at?: string
          last_seen_at?: string
          matched_at?: string | null
          notify_enabled?: boolean
          player_name?: string
          present?: boolean
          ready?: boolean
          recall_id?: string | null
          recall_until?: string | null
          seat?: number
          session_id?: string
          solo_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waiting_room_seats_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      waiting_room_state: {
        Row: {
          countdown_at: string | null
          id: number
          revision: number
        }
        ComputedFields: never
        Insert: {
          countdown_at?: string | null
          id?: number
          revision?: number
        }
        Update: {
          countdown_at?: string | null
          id?: number
          revision?: number
        }
        Relationships: []
      }
      weekly_game_completions: {
        Row: {
          completed_at: string
          id: number
          session_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: never
          session_id: string
        }
        Update: {
          completed_at?: string
          id?: never
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_game_completions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "session_owners"
            referencedColumns: ["session_id"]
          },
        ]
      }
      weekly_game_tracking: {
        Row: {
          id: number
          started_at: string
        }
        ComputedFields: never
        Insert: {
          id: number
          started_at?: string
        }
        Update: {
          id?: number
          started_at?: string
        }
        Relationships: []
      }
      weekly_hall_of_fame: {
        Row: {
          best_at: string
          best_score: number
          country: string | null
          first_name: string
          games_played: number
          session_id: string
          updated_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          best_at?: string
          best_score?: number
          country?: string | null
          first_name: string
          games_played?: number
          session_id: string
          updated_at?: string
          week_start: string
        }
        Update: {
          best_at?: string
          best_score?: number
          country?: string | null
          first_name?: string
          games_played?: number
          session_id?: string
          updated_at?: string
          week_start?: string
        }
        Relationships: []
      }
      weekly_reminder_log: {
        Row: {
          delivered: boolean
          device_id: string
          id: string
          sent_at: string
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          delivered?: boolean
          device_id: string
          id?: string
          sent_at?: string
          session_id?: string | null
        }
        Update: {
          delivered?: boolean
          device_id?: string
          id?: string
          sent_at?: string
          session_id?: string | null
        }
        Relationships: []
      }
      weekly_reward_periods: {
        Row: {
          settled_at: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          settled_at?: string
          week_start: string
        }
        Update: {
          settled_at?: string
          week_start?: string
        }
        Relationships: []
      }
      weekly_xp_rewards: {
        Row: {
          acknowledged_at: string | null
          awarded_at: string
          list: string
          rank: number
          session_id: string
          week_start: string
          xp: number
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          awarded_at?: string
          list: string
          rank: number
          session_id: string
          week_start: string
          xp: number
        }
        Update: {
          acknowledged_at?: string | null
          awarded_at?: string
          list?: string
          rank?: number
          session_id?: string
          week_start?: string
          xp?: number
        }
        Relationships: [
          {
            foreignKeyName: "weekly_xp_rewards_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "player_xp"
            referencedColumns: ["session_id"]
          },
          {
            foreignKeyName: "weekly_xp_rewards_week_start_fkey"
            columns: ["week_start"]
            isOneToOne: false
            referencedRelation: "weekly_reward_periods"
            referencedColumns: ["week_start"]
          },
        ]
      }
      world_leaders_cache: {
        Row: {
          data: NonNullable<Json>
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data: NonNullable<Json>
          id?: number
          updated_at?: string
        }
        Update: {
          data?: NonNullable<Json>
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      yatzy_match_log: {
        Row: {
          created_at: string
          match_key: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          match_key: string
          session_id: string
        }
        Update: {
          created_at?: string
          match_key?: string
          session_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invite: {
        Args: { p_invite_id: string; p_session_id: string }
        Returns: Json
      }
      ack_waiting_room_expiry: {
        Args: { p_device_id: string; p_notice_id: string; p_session_id: string }
        Returns: boolean
      }
      ack_weekly_xp_rewards: {
        Args: {
          p_device_id: string
          p_session_id: string
          p_week_start: string
        }
        Returns: boolean
      }
      admin_best_times: { Args: { _start: string }; Returns: Json }
      admin_daily_extra_stats: {
        Args: { _start?: string }
        Returns: {
          day: string
          issue_devices: number
          new_players: number
          post_match_opportunities: number
          post_match_shown: number
          referral_new_players: number
        }[]
      }
      admin_daily_returning_players: {
        Args: { _start?: string }
        Returns: {
          day: string
          returning_played: number
        }[]
      }
      admin_daily_stats: {
        Args: { _days?: number }
        Returns: {
          android: number
          day: string
          devices: number
          forfeits: number
          ios: number
          issues: number
          online_finished: number
          played: number
          quick_devices: number
          quick_online: number
          quick_started: number
        }[]
      }
      admin_daily_stats_v2: {
        Args: { _days?: number }
        Returns: {
          android: number
          cpu_finished: number
          day: string
          devices: number
          forfeits: number
          ios: number
          issues: number
          online_finished: number
          played: number
        }[]
      }
      admin_daily_stats_v3: {
        Args: { _start?: string }
        Returns: {
          android: number
          cpu_finished: number
          day: string
          devices: number
          forfeits: number
          ios: number
          issues: number
          online_finished: number
          played: number
        }[]
      }
      admin_daily_stats_v4: {
        Args: { _start?: string }
        Returns: {
          android: number
          avg_app_age_days: number
          cpu_finished: number
          day: string
          devices: number
          forfeits: number
          ios: number
          issues: number
          online_finished: number
          played: number
        }[]
      }
      admin_daily_stats_v5: {
        Args: { _start?: string }
        Returns: {
          android: number
          avg_app_age_days: number
          cpu_finished: number
          day: string
          devices: number
          forfeits: number
          ios: number
          issues: number
          median_app_age_days: number
          online_finished: number
          played: number
        }[]
      }
      admin_daily_stats_v6: {
        Args: { _start?: string }
        Returns: {
          android: number
          avg_app_age_days: number
          cpu_finished: number
          day: string
          devices: number
          forfeits: number
          incomplete_columns: string[]
          ios: number
          issues: number
          median_app_age_days: number
          online_finished: number
          played: number
        }[]
      }
      admin_daily_stats_v7: {
        Args: { _start?: string }
        Returns: {
          android: number
          avg_app_age_days: number
          cpu_finished: number
          day: string
          devices: number
          forfeits: number
          incomplete_columns: string[]
          ios: number
          issue_devices: number
          issues: number
          median_app_age_days: number
          new_players: number
          online_finished: number
          played: number
          post_match_opportunities: number
          post_match_shown: number
          referral_new_players: number
        }[]
      }
      admin_daily_stats_v8: {
        Args: { _start?: string }
        Returns: {
          android: number
          avg_app_age_days: number
          cpu_finished: number
          day: string
          devices: number
          forfeits: number
          incomplete_columns: string[]
          ios: number
          issue_devices: number
          issues: number
          median_app_age_days: number
          new_players: number
          online_finished: number
          played: number
          post_match_opportunities: number
          post_match_shown: number
          referral_new_players: number
          returning_played: number
        }[]
      }
      admin_is_app_activity_event: {
        Args: { _event: string }
        Returns: boolean
      }
      admin_is_significant_issue: {
        Args: { _metadata: Json }
        Returns: boolean
      }
      admin_issue_release: { Args: { _version: string }; Returns: number[] }
      admin_mean_app_age: {
        Args: { _day: string; _first_days: string[] }
        Returns: number
      }
      admin_median_app_age: {
        Args: { _day: string; _first_days: string[] }
        Returns: number
      }
      admin_review_suspect: {
        Args: { _decision: string; _device_id: string }
        Returns: undefined
      }
      admin_suspect_players: { Args: { _days?: number }; Returns: Json }
      award_ad_xp: {
        Args: { p_device_id: string; p_session_id: string }
        Returns: Json
      }
      award_ad_xp_receipted: {
        Args: {
          p_attempt_id: string
          p_device_id: string
          p_session_id: string
        }
        Returns: Json
      }
      buy_dice_design: {
        Args: { p_design_id: string; p_device_id: string; p_session_id: string }
        Returns: Json
      }
      cancel_friend_request: {
        Args: { p_device_id: string; p_id: string; p_session_id: string }
        Returns: Json
      }
      cancel_lobby: {
        Args: { p_device_id: string; p_game_id: string; p_session_id: string }
        Returns: Json
      }
      check_rate_limit: {
        Args: { p_key: string; p_min_interval_seconds: number }
        Returns: boolean
      }
      claim_play_reminder_targets: {
        Args: Record<PropertyKey, never>
        Returns: {
          device_id: string
          lang: string
          platform: string
          session_id: string
          token: string
        }[]
      }
      claim_session: {
        Args: { p_device_id: string; p_session_id: string }
        Returns: boolean
      }
      cleanup_abandoned_matches: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      cleanup_unjoined_lobbies: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      client_roll: {
        Args: {
          p_device_id: string
          p_game_id: string
          p_locked: boolean[]
          p_session_id: string
        }
        Returns: Json
      }
      client_roll_diagnosed: {
        Args: {
          p_attempt_id: string
          p_device_id: string
          p_expected_rolls_left?: number
          p_game_id: string
          p_locked: boolean[]
          p_session_id: string
        }
        Returns: Json
      }
      client_set_locks: {
        Args: {
          p_device_id: string
          p_game_id: string
          p_locked: boolean[]
          p_session_id: string
        }
        Returns: Json
      }
      client_set_locks_diagnosed: {
        Args: {
          p_attempt_id: string
          p_device_id: string
          p_expected_player_index: number
          p_expected_rolls_left: number
          p_expected_round: number
          p_game_id: string
          p_locked: boolean[]
          p_session_id: string
        }
        Returns: Json
      }
      client_set_locks_guarded: {
        Args: {
          p_device_id: string
          p_expected_player_index: number
          p_expected_rolls_left: number
          p_expected_round: number
          p_game_id: string
          p_locked: boolean[]
          p_session_id: string
        }
        Returns: Json
      }
      client_start_game: {
        Args: { p_device_id: string; p_game_id: string; p_session_id: string }
        Returns: Json
      }
      client_submit_score: {
        Args: {
          p_category_id: string
          p_device_id: string
          p_expected_dice: number[]
          p_game_id: string
          p_session_id: string
        }
        Returns: Json
      }
      client_submit_score_diagnosed: {
        Args: {
          p_attempt_id: string
          p_category_id: string
          p_device_id: string
          p_expected_dice: number[]
          p_game_id: string
          p_session_id: string
        }
        Returns: Json
      }
      create_game_with_code: {
        Args: { p_player_name: string; p_session_id: string }
        Returns: Json
      }
      decline_invite: {
        Args: { p_invite_id: string; p_session_id: string }
        Returns: Json
      }
      delete_player_data: {
        Args: { p_device_id: string; p_session_id: string }
        Returns: Json
      }
      expire_match: { Args: { p_game_id: string }; Returns: Json }
      expire_stale_matches: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      finalize_matchmaking: { Args: { p_session_id: string }; Returns: Json }
      find_or_join_match: {
        Args: {
          p_player_name: string
          p_players?: number
          p_session_id: string
        }
        Returns: Json
      }
      friend_request_exists: {
        Args: { p_game_id: string; p_session_id: string; p_to_index: number }
        Returns: boolean
      }
      friend_request_state: {
        Args: { p_game_id: string; p_session_id: string; p_to_index: number }
        Returns: string
      }
      friend_request_status: {
        Args: { p_other_session_ids: string[]; p_session_id: string }
        Returns: Json
      }
      get_accepted_friend_matches: {
        Args: { p_device_id: string; p_session_id: string }
        Returns: Json
      }
      get_avatars: { Args: { p_session_ids: string[] }; Returns: Json }
      get_country_rank: { Args: { p_session_id: string }; Returns: Json }
      get_dice_profiles: { Args: { p_game_id: string }; Returns: Json }
      get_dice_shop: { Args: { p_session_id: string }; Returns: Json }
      get_dice_skins: { Args: { p_session_ids: string[] }; Returns: Json }
      get_frames_for_sessions: {
        Args: { p_session_ids: string[] }
        Returns: {
          frame: string
          session_id: string
        }[]
      }
      get_game_avatars: { Args: { p_game_id: string }; Returns: Json }
      get_gold_dice: { Args: { p_session_id: string }; Returns: Json }
      get_gold_players: { Args: { p_session_ids: string[] }; Returns: string[] }
      get_my_hof_rank: { Args: { p_session_id: string }; Returns: number }
      get_my_year_games: { Args: { p_session_id: string }; Returns: number }
      get_player_card: { Args: { p_session_id: string }; Returns: Json }
      get_player_stats: { Args: { p_game_id: string }; Returns: Json }
      get_referral_code: {
        Args: { p_device_id: string; p_session_id: string }
        Returns: string
      }
      get_top_countries: {
        Args: { p_limit?: number; p_period?: string }
        Returns: Json
      }
      get_weekly_games_24h: { Args: { p_session_ids: string[] }; Returns: Json }
      get_weekly_hall_of_fame: { Args: { p_limit?: number }; Returns: Json }
      get_weekly_most_games: { Args: { p_limit?: number }; Returns: Json }
      get_weekly_rank: { Args: { p_session_id: string }; Returns: Json }
      get_weekly_reminder_targets: {
        Args: Record<PropertyKey, never>
        Returns: {
          device_id: string
          lang: string
          platform: string
          session_id: string
          token: string
        }[]
      }
      get_weekly_xp_rewards: {
        Args: { p_device_id: string; p_session_id: string }
        Returns: Json
      }
      get_world_leader: { Args: Record<PropertyKey, never>; Returns: Json }
      get_world_leaders: { Args: Record<PropertyKey, never>; Returns: Json }
      get_world_rank: { Args: { p_session_id: string }; Returns: Json }
      get_year_ranks: { Args: { p_session_id: string }; Returns: Json }
      heartbeat: {
        Args: { p_game_id: string; p_session_id: string }
        Returns: undefined
      }
      internal_add_yatzy_match: {
        Args: { p_key: string; p_session: string }
        Returns: boolean
      }
      internal_anon_number: { Args: { p_session: string }; Returns: number }
      internal_award_referral: {
        Args: { p_game: string; p_invitee: string; p_inviter: string }
        Returns: boolean
      }
      internal_cleanup_diagnostics: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      internal_create_quick_match: {
        Args: { p_names: string[]; p_sessions: string[]; p_size: number }
        Returns: string
      }
      internal_database_timing: {
        Args: { p_entered: string; p_result: Json }
        Returns: Json
      }
      internal_grant_referral: {
        Args: { p_invitee: string; p_inviter: string }
        Returns: boolean
      }
      internal_hof_rank: { Args: { p_session_id: string }; Returns: number }
      internal_hof_week: { Args: Record<PropertyKey, never>; Returns: string }
      internal_is_valid_timezone: { Args: { _tz: string }; Returns: boolean }
      internal_local_match_scores: {
        Args: { p_session_id: string }
        Returns: {
          total: number
        }[]
      }
      internal_record_friend_match: {
        Args: { p_game_id: string }
        Returns: undefined
      }
      internal_record_request_timing: {
        Args: {
          p_attempt_id: string
          p_device_id: string
          p_operation: string
          p_result: Json
          p_session_id: string
        }
        Returns: undefined
      }
      internal_score_total: { Args: { p: Json }; Returns: number }
      internal_secret_matches: { Args: { p_secret: string }; Returns: boolean }
      internal_send_lobby_invites: {
        Args: {
          p_device_id: string
          p_game_id: string
          p_recipients: string[]
          p_session_id: string
        }
        Returns: Json
      }
      internal_settle_weekly_rewards: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      internal_snapshot_perf: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      internal_tier_for: { Args: { p_n: number }; Returns: string }
      internal_tier_rank: { Args: { p_tier: string }; Returns: number }
      internal_waiting_room_reconcile: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      internal_waiting_room_take_push: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      internal_warm_ping: { Args: { p_copies?: number }; Returns: undefined }
      join_game: {
        Args: {
          p_game_code: string
          p_player_name: string
          p_session_id: string
        }
        Returns: Json
      }
      leave_matchmaking: { Args: { p_session_id: string }; Returns: Json }
      list_friend_requests: {
        Args: { p_device_id: string; p_session_id: string }
        Returns: Json
      }
      list_invites_for_session: {
        Args: { p_session_id: string }
        Returns: {
          created_at: string
          expires_at: string
          from_name: string
          from_session_id: string
          game_id: string | null
          id: string
          lobby_invite: boolean
          responded_at: string | null
          status: Database["public"]["Enums"]["invite_status"]
          to_name: string
          to_session_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "game_invites"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      log_analytics_events: {
        Args: { p_device_id: string; p_events: Json }
        Returns: undefined
      }
      log_analytics_session: {
        Args: {
          p_app_version: string
          p_device_id: string
          p_id: string
          p_platform: string
          p_started_at?: string
        }
        Returns: undefined
      }
      maybe_create_ongoing_friend_match: {
        Args: { p_game_id: string }
        Returns: undefined
      }
      perform_forfeit: {
        Args: { p_game_id: string; p_session_id: string }
        Returns: Json
      }
      perform_forfeit_authed: {
        Args: { p_device_id: string; p_game_id: string; p_session_id: string }
        Returns: Json
      }
      perform_lock_and_roll_authed: {
        Args: {
          p_device_id: string
          p_game_id: string
          p_locked: boolean[]
          p_session_id: string
        }
        Returns: Json
      }
      perform_roll_dice:
        | { Args: { p_game_id: string; p_session_id: string }; Returns: Json }
        | {
            Args: {
              p_client_dice?: number[]
              p_game_id: string
              p_session_id: string
            }
            Returns: Json
          }
      perform_roll_dice_authed: {
        Args: {
          p_client_dice: number[]
          p_device_id: string
          p_game_id: string
          p_session_id: string
        }
        Returns: Json
      }
      perform_set_locks: {
        Args: { p_game_id: string; p_locked: boolean[]; p_session_id: string }
        Returns: Json
      }
      perform_set_locks_authed: {
        Args: {
          p_device_id: string
          p_game_id: string
          p_locked: boolean[]
          p_session_id: string
        }
        Returns: Json
      }
      perform_start_game: {
        Args: { p_game_id: string; p_session_id: string }
        Returns: Json
      }
      perform_start_game_authed: {
        Args: { p_device_id: string; p_game_id: string; p_session_id: string }
        Returns: Json
      }
      perform_submit_score: {
        Args: { p_category_id: string; p_game_id: string; p_session_id: string }
        Returns: Json
      }
      perform_submit_score_authed: {
        Args: {
          p_category_id: string
          p_device_id: string
          p_expected_dice: number[]
          p_game_id: string
          p_session_id: string
        }
        Returns: Json
      }
      perform_toggle_lock: {
        Args: { p_dice_index: number; p_game_id: string; p_session_id: string }
        Returns: Json
      }
      perform_toggle_lock_authed: {
        Args: {
          p_device_id: string
          p_dice_index: number
          p_game_id: string
          p_session_id: string
        }
        Returns: Json
      }
      period_country_games: {
        Args: { p_since: string }
        Returns: {
          country: string
          games: number
          session_id: string
        }[]
      }
      period_start: { Args: { p_period: string }; Returns: string }
      record_friend_match: {
        Args: { p_game_id: string; p_session_id: string }
        Returns: Json
      }
      record_local_yatzy_match: {
        Args: { p_device_id: string; p_match_key: string; p_session_id: string }
        Returns: Json
      }
      report_weekly_score: {
        Args: {
          p_country?: string
          p_device_id: string
          p_name: string
          p_score: number
          p_session_id: string
        }
        Returns: boolean
      }
      report_weekly_score_ranked: {
        Args: {
          p_country?: string
          p_device_id: string
          p_name: string
          p_score: number
          p_session_id: string
        }
        Returns: Json
      }
      report_weekly_score_receipted: {
        Args: {
          p_completed_at: string
          p_country?: string
          p_device_id: string
          p_match_key: string
          p_name: string
          p_score: number
          p_session_id: string
        }
        Returns: Json
      }
      reserve_player_name: {
        Args: { p_device_id: string; p_name: string; p_session_id: string }
        Returns: string
      }
      respond_friend_request: {
        Args: {
          p_accept: boolean
          p_device_id: string
          p_id: string
          p_session_id: string
        }
        Returns: Json
      }
      select_cosmetic: {
        Args: {
          p_device_id: string
          p_id: string
          p_session_id: string
          p_slot: string
        }
        Returns: boolean
      }
      select_dice_design: {
        Args: { p_design_id: string; p_device_id: string; p_session_id: string }
        Returns: boolean
      }
      send_friend_request: {
        Args: {
          p_device_id: string
          p_game_id: string
          p_session_id: string
          p_to_index: number
        }
        Returns: Json
      }
      set_away: {
        Args: { p_game_id: string; p_session_id: string }
        Returns: undefined
      }
      set_dice_prefer_white: {
        Args: {
          p_device_id: string
          p_prefer_white: boolean
          p_session_id: string
        }
        Returns: boolean
      }
      set_player_avatar: {
        Args: { p_device_id: string; p_image: string; p_session_id: string }
        Returns: boolean
      }
      skip_inactive_turn: {
        Args: { p_game_id: string; p_timeout_seconds?: number }
        Returns: Json
      }
      trusted_country_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          country: string
          games_played: number
          session_id: string
        }[]
      }
      update_analytics_session: {
        Args: {
          p_device_id: string
          p_duration_seconds?: number
          p_ended_at?: string
          p_id: string
          p_last_seen_at?: string
        }
        Returns: undefined
      }
      upsert_player_country_stats: {
        Args: {
          p_country: string
          p_device_id?: string
          p_games_played: number
          p_session_id: string
        }
        Returns: undefined
      }
      validate_friend_match: {
        Args: { p_game_id: string; p_p1_id: string; p_p2_id: string }
        Returns: boolean
      }
      validate_game_session: {
        Args: { p_game_id: string; p_session_id: string }
        Returns: Json
      }
      waiting_room_action: {
        Args: {
          p_action?: string
          p_device_id: string
          p_name?: string
          p_notify?: boolean
          p_ready?: boolean
          p_seat_id?: string
          p_session_id: string
        }
        Returns: Json
      }
      waiting_room_count: { Args: { p_session_id: string }; Returns: number }
    }
    Enums: {
      game_status: "waiting" | "playing" | "finished"
      invite_status:
        | "pending"
        | "accepted"
        | "declined"
        | "cancelled"
        | "expired"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      game_status: ["waiting", "playing", "finished"],
      invite_status: [
        "pending",
        "accepted",
        "declined",
        "cancelled",
        "expired",
      ],
    },
  },
} as const
