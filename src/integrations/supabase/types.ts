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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      adverts: {
        Row: {
          active: boolean
          body: string | null
          clicks: number
          created_at: string
          ends_at: string | null
          id: string
          image_url: string | null
          impressions: number
          placement: Database["public"]["Enums"]["advert_placement"]
          starts_at: string | null
          target_url: string
          title: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          body?: string | null
          clicks?: number
          created_at?: string
          ends_at?: string | null
          id?: string
          image_url?: string | null
          impressions?: number
          placement?: Database["public"]["Enums"]["advert_placement"]
          starts_at?: string | null
          target_url: string
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          body?: string | null
          clicks?: number
          created_at?: string
          ends_at?: string | null
          id?: string
          image_url?: string | null
          impressions?: number
          placement?: Database["public"]["Enums"]["advert_placement"]
          starts_at?: string | null
          target_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      deal_appraisals: {
        Row: {
          ai_summary: string | null
          created_at: string
          id: string
          inputs: Json
          name: string
          property_id: string | null
          results: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_summary?: string | null
          created_at?: string
          id?: string
          inputs?: Json
          name?: string
          property_id?: string | null
          results?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_summary?: string | null
          created_at?: string
          id?: string
          inputs?: Json
          name?: string
          property_id?: string | null
          results?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_appraisals_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          organisation: string | null
          phone: string | null
          preferred_contact: string
          property_id: string
          role: string | null
          sender_id: string | null
          status: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          organisation?: string | null
          phone?: string | null
          preferred_contact?: string
          property_id: string
          role?: string | null
          sender_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          organisation?: string | null
          phone?: string | null
          preferred_contact?: string
          property_id?: string
          role?: string | null
          sender_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiries_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      favourites: {
        Row: {
          created_at: string
          id: string
          property_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          property_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          property_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favourites_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          environment: string
          id: string
          package: string
          price_id: string
          property_id: string | null
          status: string
          stripe_session_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount?: number
          created_at?: string
          currency?: string
          environment?: string
          id?: string
          package: string
          price_id: string
          property_id?: string | null
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          environment?: string
          id?: string
          package?: string
          price_id?: string
          property_id?: string | null
          status?: string
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_payments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          created_at: string
          enquiry_id: string
          id: string
          read_at: string | null
          sender_id: string | null
          sender_name: string | null
        }
        Insert: {
          body: string
          created_at?: string
          enquiry_id: string
          id?: string
          read_at?: string | null
          sender_id?: string | null
          sender_name?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          enquiry_id?: string
          id?: string
          read_at?: string | null
          sender_id?: string | null
          sender_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string | null
          segment: string
          source: string | null
          subscribed: boolean
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name?: string | null
          segment?: string
          source?: string | null
          subscribed?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string | null
          segment?: string
          source?: string | null
          subscribed?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"]
          admin_notes: string | null
          companies_house: string | null
          created_at: string
          first_name: string | null
          full_name: string | null
          id: string
          last_name: string | null
          membership: Database["public"]["Enums"]["membership_plan"]
          membership_expires_at: string | null
          organisation: string | null
          phone: string | null
          regions: string[]
          updated_at: string
          verified: boolean
        }
        Insert: {
          account_type?: Database["public"]["Enums"]["account_type"]
          admin_notes?: string | null
          companies_house?: string | null
          created_at?: string
          first_name?: string | null
          full_name?: string | null
          id: string
          last_name?: string | null
          membership?: Database["public"]["Enums"]["membership_plan"]
          membership_expires_at?: string | null
          organisation?: string | null
          phone?: string | null
          regions?: string[]
          updated_at?: string
          verified?: boolean
        }
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"]
          admin_notes?: string | null
          companies_house?: string | null
          created_at?: string
          first_name?: string | null
          full_name?: string | null
          id?: string
          last_name?: string | null
          membership?: Database["public"]["Enums"]["membership_plan"]
          membership_expires_at?: string | null
          organisation?: string | null
          phone?: string | null
          regions?: string[]
          updated_at?: string
          verified?: boolean
        }
        Relationships: []
      }
      properties: {
        Row: {
          annex: boolean
          availability_confirmed_at?: string | null
          availability_confirmed_source?: string | null
          availability_flag_reason?: string | null
          availability_reminder_sent_at?: string | null
          availability_status?: "available" | "under_offer" | "let_or_sold" | "unconfirmed"
          bathrooms: number
          bedrooms: number
          c2_status: Database["public"]["Enums"]["c2_status"]
          capacity: number | null
          county: string | null
          cover_image_url: string | null
          created_at: string
          description: string | null
          epc_available: boolean
          expires_at: string | null
          featured: boolean
          first_published_at?: string | null
          floor_area_sqft: number | null
          floorplan_available: boolean
          garden: boolean
          id: string
          is_demo: boolean
          local_authority: string | null
          outward_postcode: string
          owner_id: string | null
          parking: boolean
          planning_docs_available: boolean
          planning_reference: string | null
          price: number | null
          property_type: string
          region: string
          rent_pcm: number | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          slug: string
          staff_accommodation: boolean
          status: Database["public"]["Enums"]["listing_status"]
          summary: string | null
          title: string
          town: string
          transaction: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
          vacant_possession: boolean
        }
        Insert: {
          annex?: boolean
          availability_confirmed_at?: string | null
          availability_confirmed_source?: string | null
          availability_flag_reason?: string | null
          availability_reminder_sent_at?: string | null
          availability_status?: "available" | "under_offer" | "let_or_sold" | "unconfirmed"
          bathrooms?: number
          bedrooms?: number
          c2_status: Database["public"]["Enums"]["c2_status"]
          capacity?: number | null
          county?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          epc_available?: boolean
          expires_at?: string | null
          featured?: boolean
          first_published_at?: string | null
          floor_area_sqft?: number | null
          floorplan_available?: boolean
          garden?: boolean
          id?: string
          is_demo?: boolean
          local_authority?: string | null
          outward_postcode: string
          owner_id?: string | null
          parking?: boolean
          planning_docs_available?: boolean
          planning_reference?: string | null
          price?: number | null
          property_type?: string
          region: string
          rent_pcm?: number | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug: string
          staff_accommodation?: boolean
          status?: Database["public"]["Enums"]["listing_status"]
          summary?: string | null
          title: string
          town: string
          transaction: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          vacant_possession?: boolean
        }
        Update: {
          annex?: boolean
          availability_confirmed_at?: string | null
          availability_confirmed_source?: string | null
          availability_flag_reason?: string | null
          availability_reminder_sent_at?: string | null
          availability_status?: "available" | "under_offer" | "let_or_sold" | "unconfirmed"
          bathrooms?: number
          bedrooms?: number
          c2_status?: Database["public"]["Enums"]["c2_status"]
          capacity?: number | null
          county?: string | null
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          epc_available?: boolean
          expires_at?: string | null
          featured?: boolean
          first_published_at?: string | null
          floor_area_sqft?: number | null
          floorplan_available?: boolean
          garden?: boolean
          id?: string
          is_demo?: boolean
          local_authority?: string | null
          outward_postcode?: string
          owner_id?: string | null
          parking?: boolean
          planning_docs_available?: boolean
          planning_reference?: string | null
          price?: number | null
          property_type?: string
          region?: string
          rent_pcm?: number | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          slug?: string
          staff_accommodation?: boolean
          status?: Database["public"]["Enums"]["listing_status"]
          summary?: string | null
          title?: string
          town?: string
          transaction?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          vacant_possession?: boolean
        }
        Relationships: []
      }
      property_images: {
        Row: {
          alt: string | null
          created_at: string
          id: string
          property_id: string
          public_url: string | null
          sort_order: number
          storage_path: string
        }
        Insert: {
          alt?: string | null
          created_at?: string
          id?: string
          property_id: string
          public_url?: string | null
          sort_order?: number
          storage_path: string
        }
        Update: {
          alt?: string | null
          created_at?: string
          id?: string
          property_id?: string
          public_url?: string | null
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_images_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_requests: {
        Row: {
          areas: string | null
          bedrooms_min: number | null
          budget_max: number | null
          capacity_min: number | null
          created_at: string
          details: string | null
          display_name: string | null
          headline: string
          id: string
          property_type: string | null
          region: string | null
          status: string
          transaction: Database["public"]["Enums"]["transaction_type"]
          updated_at: string
          user_id: string
        }
        Insert: {
          areas?: string | null
          bedrooms_min?: number | null
          budget_max?: number | null
          capacity_min?: number | null
          created_at?: string
          details?: string | null
          display_name?: string | null
          headline: string
          id?: string
          property_type?: string | null
          region?: string | null
          status?: string
          transaction?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          user_id: string
        }
        Update: {
          areas?: string | null
          bedrooms_min?: number | null
          budget_max?: number | null
          capacity_min?: number | null
          created_at?: string
          details?: string | null
          display_name?: string | null
          headline?: string
          id?: string
          property_type?: string | null
          region?: string | null
          status?: string
          transaction?: Database["public"]["Enums"]["transaction_type"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      service_enquiries: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          provider_id: string
          sender_id: string | null
          status: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          provider_id: string
          sender_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          provider_id?: string
          sender_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_enquiries_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      service_providers: {
        Row: {
          category: Database["public"]["Enums"]["service_category"]
          company_name: string
          created_at: string
          description: string | null
          email: string | null
          featured: boolean
          id: string
          logo_url: string | null
          owner_id: string | null
          phone: string | null
          regions: string[]
          services: string[]
          slug: string
          status: Database["public"]["Enums"]["directory_status"]
          tagline: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          category?: Database["public"]["Enums"]["service_category"]
          company_name: string
          created_at?: string
          description?: string | null
          email?: string | null
          featured?: boolean
          id?: string
          logo_url?: string | null
          owner_id?: string | null
          phone?: string | null
          regions?: string[]
          services?: string[]
          slug: string
          status?: Database["public"]["Enums"]["directory_status"]
          tagline?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["service_category"]
          company_name?: string
          created_at?: string
          description?: string | null
          email?: string | null
          featured?: boolean
          id?: string
          logo_url?: string | null
          owner_id?: string | null
          phone?: string | null
          regions?: string[]
          services?: string[]
          slug?: string
          status?: Database["public"]["Enums"]["directory_status"]
          tagline?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string | null
          product_id: string | null
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string | null
          product_id?: string | null
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string | null
          product_id?: string | null
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_list_members: {
        Args: never
        Returns: {
          account_type: Database["public"]["Enums"]["account_type"]
          admin_notes: string
          created_at: string
          email: string
          first_name: string
          full_name: string
          id: string
          is_admin: boolean
          last_name: string
          last_sign_in_at: string
          membership: Database["public"]["Enums"]["membership_plan"]
          membership_expires_at: string
          organisation: string
          phone: string
          verified: boolean
        }[]
      }
      admin_listing_owners: {
        Args: never
        Returns: {
          email: string
          id: string
        }[]
      }
      can_access_enquiry: {
        Args: { _enquiry_id: string; _user_id: string }
        Returns: boolean
      }
      founding_slots_used: { Args: never; Returns: number }
      has_active_subscription: {
        Args: { check_env?: string; user_uuid: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      account_type: "operator" | "advertiser"
      advert_placement: "homepage" | "search" | "listing" | "directory"
      app_role: "admin" | "operator" | "advertiser"
      c2_status:
        | "c2_approved"
        | "c2_potential"
        | "planning_submitted"
        | "former_childrens_home"
        | "former_care_home"
        | "existing_operational"
      directory_status:
        | "draft"
        | "pending"
        | "published"
        | "rejected"
        | "archived"
      listing_status:
        | "draft"
        | "pending"
        | "changes_requested"
        | "published"
        | "paused"
        | "expired"
        | "rejected"
        | "archived"
      membership_plan:
        | "free"
        | "starter"
        | "professional"
        | "complimentary"
        | "connect"
        | "pro_insights"
        | "seller_professional"
        | "seller_unlimited"
        | "professional_directory"
      service_category:
        | "solicitor"
        | "planning_consultant"
        | "architect"
        | "finance_broker"
        | "surveyor"
        | "accountant"
        | "insurance"
        | "compliance"
        | "other"
      transaction_type: "sale" | "lease"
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
      account_type: ["operator", "advertiser"],
      advert_placement: ["homepage", "search", "listing", "directory"],
      app_role: ["admin", "operator", "advertiser"],
      c2_status: [
        "c2_approved",
        "c2_potential",
        "planning_submitted",
        "former_childrens_home",
        "former_care_home",
        "existing_operational",
      ],
      directory_status: [
        "draft",
        "pending",
        "published",
        "rejected",
        "archived",
      ],
      listing_status: [
        "draft",
        "pending",
        "changes_requested",
        "published",
        "paused",
        "expired",
        "rejected",
        "archived",
      ],
      membership_plan: [
        "free",
        "starter",
        "professional",
        "complimentary",
        "connect",
        "pro_insights",
        "seller_professional",
        "seller_unlimited",
        "professional_directory",
      ],
      service_category: [
        "solicitor",
        "planning_consultant",
        "architect",
        "finance_broker",
        "surveyor",
        "accountant",
        "insurance",
        "compliance",
        "other",
      ],
      transaction_type: ["sale", "lease"],
    },
  },
} as const
