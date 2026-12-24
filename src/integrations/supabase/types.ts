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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          updated_at: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          value?: string | null
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: string | null
        }
        Relationships: []
      }
      banners: {
        Row: {
          button_link: string | null
          button_text: string | null
          created_at: string | null
          id: string
          image_url: string | null
          is_active: boolean
          sort_order: number
          subtitle: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          sort_order?: number
          subtitle?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          button_link?: string | null
          button_text?: string | null
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          sort_order?: number
          subtitle?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          color: string | null
          created_at: string | null
          created_by_seller: string | null
          icon: string | null
          id: string
          is_active: boolean
          label: string
          slug: string
          sort_order: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          created_by_seller?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          label: string
          slug: string
          sort_order?: number
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          created_by_seller?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          label?: string
          slug?: string
          sort_order?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_created_by_seller_fkey"
            columns: ["created_by_seller"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_payments: {
        Row: {
          admin_note: string | null
          amount: number
          created_at: string | null
          id: string
          note: string | null
          reference: string | null
          reviewed_at: string | null
          screenshot_url: string
          seller_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          created_at?: string | null
          id?: string
          note?: string | null
          reference?: string | null
          reviewed_at?: string | null
          screenshot_url: string
          seller_id: string
          status?: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          created_at?: string | null
          id?: string
          note?: string | null
          reference?: string | null
          reviewed_at?: string | null
          screenshot_url?: string
          seller_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "commission_payments_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      guest_carts: {
        Row: {
          items: NonNullable<Json>
          token_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          items?: NonNullable<Json>
          token_hash: string
          updated_at?: string
        }
        Update: {
          items?: NonNullable<Json>
          token_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean
          message: string
          seller_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean
          message: string
          seller_id?: string | null
          title: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean
          message?: string
          seller_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string | null
          free_delivery: boolean
          id: string
          measurement_unit: string | null
          order_id: string
          product_id: string | null
          product_image: string | null
          product_name: string
          quantity: number
          selected_color: string | null
          selected_length: number | null
          selected_size: string | null
          selected_size_system: string | null
          selected_variant_id: string | null
          selected_width: number | null
          seller_id: string
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          free_delivery?: boolean
          id?: string
          measurement_unit?: string | null
          order_id: string
          product_id?: string | null
          product_image?: string | null
          product_name: string
          quantity?: number
          selected_color?: string | null
          selected_length?: number | null
          selected_size?: string | null
          selected_size_system?: string | null
          selected_variant_id?: string | null
          selected_width?: number | null
          seller_id: string
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string | null
          free_delivery?: boolean
          id?: string
          measurement_unit?: string | null
          order_id?: string
          product_id?: string | null
          product_image?: string | null
          product_name?: string
          quantity?: number
          selected_color?: string | null
          selected_length?: number | null
          selected_size?: string | null
          selected_size_system?: string | null
          selected_variant_id?: string | null
          selected_width?: number | null
          seller_id?: string
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          cancellation_details: string | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          commission_paid: boolean
          confirmed_at: string | null
          created_at: string | null
          customer_address: string
          customer_location: string
          customer_name: string
          customer_phone: string
          delivered_at: string | null
          district: string | null
          id: string
          management_token_hash: string | null
          map_url: string | null
          municipality: string | null
          notes: string | null
          order_number: string
          payment_method: string
          processing_at: string | null
          promo_code: string | null
          promo_discount: number
          province: string | null
          seller_id: string
          status: string
          subtotal: number
          total: number
          updated_at: string | null
          ward_number: number | null
        }
        ComputedFields: never
        Insert: {
          cancellation_details?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          commission_paid?: boolean
          confirmed_at?: string | null
          created_at?: string | null
          customer_address: string
          customer_location: string
          customer_name: string
          customer_phone: string
          delivered_at?: string | null
          district?: string | null
          id?: string
          management_token_hash?: string | null
          map_url?: string | null
          municipality?: string | null
          notes?: string | null
          order_number?: string
          payment_method?: string
          processing_at?: string | null
          promo_code?: string | null
          promo_discount?: number
          province?: string | null
          seller_id: string
          status?: string
          subtotal: number
          total: number
          updated_at?: string | null
          ward_number?: number | null
        }
        Update: {
          cancellation_details?: string | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          commission_paid?: boolean
          confirmed_at?: string | null
          created_at?: string | null
          customer_address?: string
          customer_location?: string
          customer_name?: string
          customer_phone?: string
          delivered_at?: string | null
          district?: string | null
          id?: string
          management_token_hash?: string | null
          map_url?: string | null
          municipality?: string | null
          notes?: string | null
          order_number?: string
          payment_method?: string
          processing_at?: string | null
          promo_code?: string | null
          promo_discount?: number
          province?: string | null
          seller_id?: string
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string | null
          ward_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_codes: {
        Row: {
          attempts: number
          code: string
          created_at: string | null
          expires_at: string
          id: string
          phone: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code: string
          created_at?: string | null
          expires_at: string
          id?: string
          phone: string
          verified?: boolean
        }
        Update: {
          attempts?: number
          code?: string
          created_at?: string | null
          expires_at?: string
          id?: string
          phone?: string
          verified?: boolean
        }
        Relationships: []
      }
      products: {
        Row: {
          avg_rating: number
          categories: string[] | null
          category: string
          created_at: string | null
          cut_price: number | null
          description: string | null
          free_delivery: boolean
          id: string
          image_urls: string[]
          is_active: boolean
          measurement_unit: string
          name: string
          product_type: string
          real_price: number
          review_count: number
          seller_id: string
          size_system: string
          stock: number
          updated_at: string | null
          variants: NonNullable<Json>
          video_data: string | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          avg_rating?: number
          categories?: string[] | null
          category?: string
          created_at?: string | null
          cut_price?: number | null
          description?: string | null
          free_delivery?: boolean
          id?: string
          image_urls?: string[]
          is_active?: boolean
          measurement_unit?: string
          name: string
          product_type?: string
          real_price: number
          review_count?: number
          seller_id: string
          size_system?: string
          stock?: number
          updated_at?: string | null
          variants?: NonNullable<Json>
          video_data?: string | null
          video_url?: string | null
        }
        Update: {
          avg_rating?: number
          categories?: string[] | null
          category?: string
          created_at?: string | null
          cut_price?: number | null
          description?: string | null
          free_delivery?: boolean
          id?: string
          image_urls?: string[]
          is_active?: boolean
          measurement_unit?: string
          name?: string
          product_type?: string
          real_price?: number
          review_count?: number
          seller_id?: string
          size_system?: string
          stock?: number
          updated_at?: string | null
          variants?: NonNullable<Json>
          video_data?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      promo_codes: {
        Row: {
          code: string
          created_at: string | null
          discount_percent: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_usage: number | null
          seller_id: string | null
          usage_count: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          discount_percent: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_usage?: number | null
          seller_id?: string | null
          usage_count?: number
        }
        Update: {
          code?: string
          created_at?: string | null
          discount_percent?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_usage?: number | null
          seller_id?: string | null
          usage_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "promo_codes_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string
          product_id: string
          rating: number
          reviewer_name: string
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string
          product_id: string
          rating: number
          reviewer_name: string
          seller_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string
          product_id?: string
          rating?: number
          reviewer_name?: string
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
      sellers: {
        Row: {
          business_license_url: string | null
          business_name: string
          citizenship_back_url: string | null
          citizenship_front_url: string | null
          commission_rate: number
          created_at: string | null
          delivery_provinces: string[]
          district: string | null
          document_url: string | null
          email: string
          face_image_url: string | null
          full_name: string
          id: string
          instagram: string | null
          map_url: string | null
          municipality: string | null
          pan_vat_url: string | null
          password_hash: string
          phone: string
          policies_accepted_at: string | null
          policy_version: string | null
          province: string | null
          refund_policy_agreed: boolean
          self_delivery: boolean
          shop_banner_url: string | null
          shop_description: string | null
          shop_location: string
          shop_logo_url: string | null
          shop_registration_url: string | null
          shop_slug: string | null
          status: string
          terms_agreed: boolean
          terms_business_agreed: boolean
          terms_legal_agreed: boolean
          tiktok: string | null
          updated_at: string | null
          ward_number: number | null
          wearza_private_seller_json: Json | null
          wearza_public_seller_json: Json | null
        }
        ComputedFields:
          | "wearza_private_seller_json"
          | "wearza_public_seller_json"
        Insert: {
          business_license_url?: string | null
          business_name: string
          citizenship_back_url?: string | null
          citizenship_front_url?: string | null
          commission_rate?: number
          created_at?: string | null
          delivery_provinces?: string[]
          district?: string | null
          document_url?: string | null
          email: string
          face_image_url?: string | null
          full_name: string
          id?: string
          instagram?: string | null
          map_url?: string | null
          municipality?: string | null
          pan_vat_url?: string | null
          password_hash: string
          phone: string
          policies_accepted_at?: string | null
          policy_version?: string | null
          province?: string | null
          refund_policy_agreed?: boolean
          self_delivery?: boolean
          shop_banner_url?: string | null
          shop_description?: string | null
          shop_location?: string
          shop_logo_url?: string | null
          shop_registration_url?: string | null
          shop_slug?: string | null
          status?: string
          terms_agreed?: boolean
          terms_business_agreed?: boolean
          terms_legal_agreed?: boolean
          tiktok?: string | null
          updated_at?: string | null
          ward_number?: number | null
        }
        Update: {
          business_license_url?: string | null
          business_name?: string
          citizenship_back_url?: string | null
          citizenship_front_url?: string | null
          commission_rate?: number
          created_at?: string | null
          delivery_provinces?: string[]
          district?: string | null
          document_url?: string | null
          email?: string
          face_image_url?: string | null
          full_name?: string
          id?: string
          instagram?: string | null
          map_url?: string | null
          municipality?: string | null
          pan_vat_url?: string | null
          password_hash?: string
          phone?: string
          policies_accepted_at?: string | null
          policy_version?: string | null
          province?: string | null
          refund_policy_agreed?: boolean
          self_delivery?: boolean
          shop_banner_url?: string | null
          shop_description?: string | null
          shop_location?: string
          shop_logo_url?: string | null
          shop_registration_url?: string | null
          shop_slug?: string | null
          status?: string
          terms_agreed?: boolean
          terms_business_agreed?: boolean
          terms_legal_agreed?: boolean
          tiktok?: string | null
          updated_at?: string | null
          ward_number?: number | null
        }
        Relationships: []
      }
      wearza_admin_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          token_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          token_hash?: string
        }
        Relationships: []
      }
      wearza_seller_sessions: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          seller_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          seller_id: string
          token_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          seller_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "wearza_seller_sessions_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "sellers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      wearza_add_review: {
        Args: {
          _comment: string
          _product_id: string
          _rating: number
          _reviewer_name: string
        }
        Returns: Json
      }
      wearza_admin_login: {
        Args: { _email: string; _password: string }
        Returns: Json
      }
      wearza_can_sell: { Args: Record<PropertyKey, never>; Returns: boolean }
      wearza_cancel_customer_order: {
        Args: {
          _details?: string
          _order_id: string
          _reason: string
          _token: string
        }
        Returns: Json
      }
      wearza_change_seller_password: {
        Args: { _password: string }
        Returns: boolean
      }
      wearza_check_promo: { Args: { _code: string }; Returns: Json }
      wearza_commission_qr: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      wearza_find_order: {
        Args: { _order_number: string; _phone: string }
        Returns: Json
      }
      wearza_guest_cart: {
        Args: { _items?: Json; _token: string }
        Returns: Json
      }
      wearza_logout: { Args: Record<PropertyKey, never>; Returns: boolean }
      wearza_make_slug: {
        Args: { _id: string; _name: string }
        Returns: string
      }
      wearza_place_order: {
        Args: {
          _customer: Json
          _items: Json
          _promo_code?: string
          _seller_id: string
          _token_hash: string
        }
        Returns: Json
      }
      wearza_private_seller_json: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["sellers"]["Row"],
            Database["public"]["Tables"]["sellers"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      wearza_public_products: { Args: { _seller_id?: string }; Returns: Json }
      wearza_public_reviews: { Args: { _seller_id: string }; Returns: Json }
      wearza_public_seller_json: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["sellers"]["Row"],
            Database["public"]["Tables"]["sellers"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      wearza_public_sellers: { Args: Record<PropertyKey, never>; Returns: Json }
      wearza_request_token: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      wearza_seller_login: {
        Args: { _email: string; _password: string }
        Returns: Json
      }
      wearza_session_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      wearza_session_seller: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      wearza_signup_seller: {
        Args: { _password: string; _profile: Json }
        Returns: Json
      }
      wearza_tracked_order: {
        Args: { _order_id: string; _token: string }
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
    Enums: {},
  },
} as const
