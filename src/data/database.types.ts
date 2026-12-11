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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      building_floors: {
        Row: {
          building_id: string
          id: number
          label: string | null
          level: number
        }
        ComputedFields: never
        Insert: {
          building_id: string
          id?: never
          label?: string | null
          level: number
        }
        Update: {
          building_id?: string
          id?: never
          label?: string | null
          level?: number
        }
        Relationships: [
          {
            foreignKeyName: "building_floors_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "building_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "building_floors_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
        ]
      }
      buildings: {
        Row: {
          address: string | null
          campus_id: string
          id: string
          location: unknown
          map_color_dark: string | null
          map_color_light: string | null
          map_label: string | null
          map_x: number | null
          map_y: number | null
          name: string
          photo_path: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          campus_id: string
          id: string
          location?: unknown
          map_color_dark?: string | null
          map_color_light?: string | null
          map_label?: string | null
          map_x?: number | null
          map_y?: number | null
          name: string
          photo_path?: string | null
        }
        Update: {
          address?: string | null
          campus_id?: string
          id?: string
          location?: unknown
          map_color_dark?: string | null
          map_color_light?: string | null
          map_label?: string | null
          map_x?: number | null
          map_y?: number | null
          name?: string
          photo_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buildings_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      campuses: {
        Row: {
          address: string | null
          id: string
          map_dark_path: string | null
          map_height: number | null
          map_light_path: string | null
          map_width: number | null
          name: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          id: string
          map_dark_path?: string | null
          map_height?: number | null
          map_light_path?: string | null
          map_width?: number | null
          name: string
        }
        Update: {
          address?: string | null
          id?: string
          map_dark_path?: string | null
          map_height?: number | null
          map_light_path?: string | null
          map_width?: number | null
          name?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          icon: string | null
          id: string
          is_active: boolean
          label_en: string
          label_it: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          icon?: string | null
          id: string
          is_active?: boolean
          label_en: string
          label_it: string
          sort_order?: number
        }
        Update: {
          icon?: string | null
          id?: string
          is_active?: boolean
          label_en?: string
          label_it?: string
          sort_order?: number
        }
        Relationships: []
      }
      event_subscriptions: {
        Row: {
          created_at: string
          event_id: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          profile_id?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_subscriptions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_subscriptions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "my_upcoming_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_subscriptions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          building_id: string | null
          campus_id: string
          created_at: string
          created_by: string | null
          description: string | null
          ends_at: string | null
          id: string
          is_published: boolean
          place_id: string | null
          spot: string | null
          starts_at: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          building_id?: string | null
          campus_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_published?: boolean
          place_id?: string | null
          spot?: string | null
          starts_at: string
          title: string
          updated_at?: string
        }
        Update: {
          building_id?: string | null
          campus_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          ends_at?: string | null
          id?: string
          is_published?: boolean
          place_id?: string | null
          spot?: string | null
          starts_at?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "building_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      places: {
        Row: {
          building_id: string
          category_id: string
          created_at: string
          description: string | null
          entered_by: string | null
          floor: number | null
          floor_id: number | null
          id: string
          is_verified: boolean
          location: unknown
          name: string
          photo_path: string | null
          room_code: string | null
          source: string | null
          step_free: boolean | null
          updated_at: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          building_id: string
          category_id: string
          created_at?: string
          description?: string | null
          entered_by?: string | null
          floor?: number | null
          floor_id?: number | null
          id?: string
          is_verified?: boolean
          location?: unknown
          name: string
          photo_path?: string | null
          room_code?: string | null
          source?: string | null
          step_free?: boolean | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          building_id?: string
          category_id?: string
          created_at?: string
          description?: string | null
          entered_by?: string | null
          floor?: number | null
          floor_id?: number | null
          id?: string
          is_verified?: boolean
          location?: unknown
          name?: string
          photo_path?: string | null
          room_code?: string | null
          source?: string | null
          step_free?: boolean | null
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "places_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "building_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_search_stats"
            referencedColumns: ["category_id"]
          },
          {
            foreignKeyName: "places_entered_by_fkey"
            columns: ["entered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_floor_fkey"
            columns: ["floor_id", "building_id", "floor"]
            isOneToOne: false
            referencedRelation: "building_floors"
            referencedColumns: ["id", "building_id", "level"]
          },
          {
            foreignKeyName: "places_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          campus_id: string | null
          created_at: string
          display_name: string | null
          id: string
          language: string
          notify_by_email: boolean
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campus_id?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          language?: string
          notify_by_email?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          campus_id?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          language?: string
          notify_by_email?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
        ]
      }
      route_steps: {
        Row: {
          instruction_en: string
          instruction_it: string | null
          photo_path: string | null
          route_id: string
          setting: Database["public"]["Enums"]["route_setting"]
          step_number: number
        }
        ComputedFields: never
        Insert: {
          instruction_en: string
          instruction_it?: string | null
          photo_path?: string | null
          route_id: string
          setting: Database["public"]["Enums"]["route_setting"]
          step_number: number
        }
        Update: {
          instruction_en?: string
          instruction_it?: string | null
          photo_path?: string | null
          route_id?: string
          setting?: Database["public"]["Enums"]["route_setting"]
          step_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "route_steps_route_id_fkey"
            columns: ["route_id"]
            isOneToOne: false
            referencedRelation: "routes"
            referencedColumns: ["id"]
          },
        ]
      }
      routes: {
        Row: {
          created_at: string
          destination_building_id: string | null
          destination_place_id: string | null
          id: string
          is_published: boolean
          start_building_id: string | null
          start_label: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destination_building_id?: string | null
          destination_place_id?: string | null
          id?: string
          is_published?: boolean
          start_building_id?: string | null
          start_label?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          destination_building_id?: string | null
          destination_place_id?: string | null
          id?: string
          is_published?: boolean
          start_building_id?: string | null
          start_label?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "routes_destination_building_id_fkey"
            columns: ["destination_building_id"]
            isOneToOne: false
            referencedRelation: "building_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routes_destination_building_id_fkey"
            columns: ["destination_building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routes_destination_place_id_fkey"
            columns: ["destination_place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routes_start_building_id_fkey"
            columns: ["start_building_id"]
            isOneToOne: false
            referencedRelation: "building_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routes_start_building_id_fkey"
            columns: ["start_building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
        ]
      }
      search_events: {
        Row: {
          building_id: string | null
          category_id: string
          created_at: string
          id: number
          place_id: string | null
        }
        ComputedFields: never
        Insert: {
          building_id?: string | null
          category_id: string
          created_at?: string
          id?: never
          place_id?: string | null
        }
        Update: {
          building_id?: string | null
          category_id?: string
          created_at?: string
          id?: never
          place_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "search_events_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "building_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "search_events_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "search_events_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "search_events_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "category_search_stats"
            referencedColumns: ["category_id"]
          },
          {
            foreignKeyName: "search_events_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      building_locations: {
        Row: {
          address: string | null
          id: string | null
          latitude: number | null
          longitude: number | null
          name: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          id?: string | null
          latitude?: never
          longitude?: never
          name?: string | null
        }
        Update: {
          address?: string | null
          id?: string | null
          latitude?: never
          longitude?: never
          name?: string | null
        }
        Relationships: []
      }
      category_search_stats: {
        Row: {
          category_id: string | null
          label_en: string | null
          last_search: string | null
          place_cards_opened: number | null
          searches: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      my_upcoming_events: {
        Row: {
          building_id: string | null
          campus_id: string | null
          description: string | null
          ends_at: string | null
          id: string | null
          place_id: string | null
          starts_at: string | null
          subscribed_at: string | null
          title: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "events_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "building_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      set_user_role: {
        Args: {
          new_role: Database["public"]["Enums"]["user_role"]
          target_user: string
        }
        Returns: undefined
      }
      verify_place: {
        Args: { target_place: string; verified?: boolean }
        Returns: undefined
      }
    }
    Enums: {
      route_setting: "indoor" | "outdoor"
      user_role: "student" | "moderator" | "admin"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      route_setting: ["indoor", "outdoor"],
      user_role: ["student", "moderator", "admin"],
    },
  },
} as const
