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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      appointment_events: {
        Row: {
          actor_profile_id: string
          appointment_id: string
          created_at: string
          id: string
          payload: NonNullable<Json>
          type: string
        }
        ComputedFields: never
        Insert: {
          actor_profile_id: string
          appointment_id: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          type: string
        }
        Update: {
          actor_profile_id?: string
          appointment_id?: string
          created_at?: string
          id?: string
          payload?: NonNullable<Json>
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_events_actor_profile_id_fkey"
            columns: ["actor_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointment_events_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          clinic_id: string
          created_at: string
          id: string
          owner_id: string
          pet_id: string
          preferred_window: string | null
          reason: string | null
          requested_by: string
          scheduled_for: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          id?: string
          owner_id: string
          pet_id: string
          preferred_window?: string | null
          reason?: string | null
          requested_by: string
          scheduled_for?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          id?: string
          owner_id?: string
          pet_id?: string
          preferred_window?: string | null
          reason?: string | null
          requested_by?: string
          scheduled_for?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      care_plan_progress: {
        Row: {
          done: boolean
          id: string
          item_key: string
          pet_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          done?: boolean
          id?: string
          item_key: string
          pet_id: string
          updated_at?: string
        }
        Update: {
          done?: boolean
          id?: string
          item_key?: string
          pet_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "care_plan_progress_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_links: {
        Row: {
          clinic_id: string
          created_at: string
          id: string
          owner_id: string
          pet_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          id?: string
          owner_id: string
          pet_id: string
          status?: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          id?: string
          owner_id?: string
          pet_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_links_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinic_links_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinic_links_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      clinics: {
        Row: {
          active: boolean
          area: string | null
          blurb: string | null
          brachy_experienced: boolean
          city: string | null
          country: string | null
          created_at: string
          email: string | null
          hours: string | null
          id: string
          is_24h: boolean
          lat: number | null
          lng: number | null
          name: string
          owner_profile_id: string | null
          phone: string | null
          photo_url: string | null
          services: string[] | null
          specialties: string | null
          updated_at: string
          verified: boolean
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          area?: string | null
          blurb?: string | null
          brachy_experienced?: boolean
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          hours?: string | null
          id?: string
          is_24h?: boolean
          lat?: number | null
          lng?: number | null
          name: string
          owner_profile_id?: string | null
          phone?: string | null
          photo_url?: string | null
          services?: string[] | null
          specialties?: string | null
          updated_at?: string
          verified?: boolean
          whatsapp?: string | null
        }
        Update: {
          active?: boolean
          area?: string | null
          blurb?: string | null
          brachy_experienced?: boolean
          city?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          hours?: string | null
          id?: string
          is_24h?: boolean
          lat?: number | null
          lng?: number | null
          name?: string
          owner_profile_id?: string | null
          phone?: string | null
          photo_url?: string | null
          services?: string[] | null
          specialties?: string | null
          updated_at?: string
          verified?: boolean
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clinics_owner_profile_id_fkey"
            columns: ["owner_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_zones: {
        Row: {
          active: boolean
          area: string
          days: string | null
          id: string
          kitchen_id: string
          min_order: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          area: string
          days?: string | null
          id?: string
          kitchen_id: string
          min_order?: number | null
        }
        Update: {
          active?: boolean
          area?: string
          days?: string | null
          id?: string
          kitchen_id?: string
          min_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_zones_kitchen_id_fkey"
            columns: ["kitchen_id"]
            isOneToOne: false
            referencedRelation: "kitchens"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          created_at: string
          expiry_date: string | null
          file_url: string | null
          id: string
          issued_date: string | null
          kind: string
          pet_id: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expiry_date?: string | null
          file_url?: string | null
          id?: string
          issued_date?: string | null
          kind: string
          pet_id: string
          title?: string | null
        }
        Update: {
          created_at?: string
          expiry_date?: string | null
          file_url?: string | null
          id?: string
          issued_date?: string | null
          kind?: string
          pet_id?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      food_profiles: {
        Row: {
          activity: string | null
          allergies: string | null
          brand: string | null
          food_type: string | null
          id: string
          kcal_per_kg: number | null
          meals_per_day: number | null
          new_food: string | null
          pet_id: string
          target_kg: number | null
          transition_start: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity?: string | null
          allergies?: string | null
          brand?: string | null
          food_type?: string | null
          id?: string
          kcal_per_kg?: number | null
          meals_per_day?: number | null
          new_food?: string | null
          pet_id: string
          target_kg?: number | null
          transition_start?: string | null
          updated_at?: string
        }
        Update: {
          activity?: string | null
          allergies?: string | null
          brand?: string | null
          food_type?: string | null
          id?: string
          kcal_per_kg?: number | null
          meals_per_day?: number | null
          new_food?: string | null
          pet_id?: string
          target_kg?: number | null
          transition_start?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "food_profiles_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: true
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      kitchens: {
        Row: {
          active: boolean
          badges: string[] | null
          city: string | null
          commission_pct: number
          created_at: string
          currency: string
          delivery_promise: string | null
          id: string
          name: string
          owner_profile_id: string | null
          photo_url: string | null
          story: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          badges?: string[] | null
          city?: string | null
          commission_pct?: number
          created_at?: string
          currency?: string
          delivery_promise?: string | null
          id?: string
          name: string
          owner_profile_id?: string | null
          photo_url?: string | null
          story?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          badges?: string[] | null
          city?: string | null
          commission_pct?: number
          created_at?: string
          currency?: string
          delivery_promise?: string | null
          id?: string
          name?: string
          owner_profile_id?: string | null
          photo_url?: string | null
          story?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kitchens_owner_profile_id_fkey"
            columns: ["owner_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      meal_logs: {
        Row: {
          created_at: string
          date: string
          fed_by: string | null
          grams: number | null
          id: string
          item: string | null
          kcal: number | null
          kind: string
          pet_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string
          fed_by?: string | null
          grams?: number | null
          id?: string
          item?: string | null
          kcal?: number | null
          kind?: string
          pet_id: string
        }
        Update: {
          created_at?: string
          date?: string
          fed_by?: string | null
          grams?: number | null
          id?: string
          item?: string | null
          kcal?: number | null
          kind?: string
          pet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meal_logs_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      medications: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          dose: string | null
          end_date: string | null
          frequency: string | null
          id: string
          name: string
          pet_id: string
          route: string | null
          start_date: string | null
          vet_visit_id: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          dose?: string | null
          end_date?: string | null
          frequency?: string | null
          id?: string
          name: string
          pet_id: string
          route?: string | null
          start_date?: string | null
          vet_visit_id?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          dose?: string | null
          end_date?: string | null
          frequency?: string | null
          id?: string
          name?: string
          pet_id?: string
          route?: string | null
          start_date?: string | null
          vet_visit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medications_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medications_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medications_vet_visit_id_fkey"
            columns: ["vet_visit_id"]
            isOneToOne: false
            referencedRelation: "vet_visits"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          active: boolean
          allergens: string | null
          contact_note: string | null
          created_at: string
          description: string | null
          id: string
          kcal_per_kg: number | null
          kitchen_id: string
          life_stage: string | null
          name: string
          price_per_100g: number | null
          protein: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          allergens?: string | null
          contact_note?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kcal_per_kg?: number | null
          kitchen_id: string
          life_stage?: string | null
          name: string
          price_per_100g?: number | null
          protein?: string | null
        }
        Update: {
          active?: boolean
          allergens?: string | null
          contact_note?: string | null
          created_at?: string
          description?: string | null
          id?: string
          kcal_per_kg?: number | null
          kitchen_id?: string
          life_stage?: string | null
          name?: string
          price_per_100g?: number | null
          protein?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_kitchen_id_fkey"
            columns: ["kitchen_id"]
            isOneToOne: false
            referencedRelation: "kitchens"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          grams_each: number | null
          id: string
          menu_item_id: string
          order_id: string
          qty: number
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          grams_each?: number | null
          id?: string
          menu_item_id: string
          order_id: string
          qty?: number
          unit_price?: number | null
        }
        Update: {
          grams_each?: number | null
          id?: string
          menu_item_id?: string
          order_id?: string
          qty?: number
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_menu_item_id_fkey"
            columns: ["menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          cadence: string | null
          created_at: string
          currency: string | null
          delivery_area: string | null
          delivery_date: string | null
          grams_per_day: number | null
          id: string
          kitchen_id: string
          next_delivery: string | null
          notes: string | null
          owner_id: string
          pet_id: string
          price_total: number | null
          status: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cadence?: string | null
          created_at?: string
          currency?: string | null
          delivery_area?: string | null
          delivery_date?: string | null
          grams_per_day?: number | null
          id?: string
          kitchen_id: string
          next_delivery?: string | null
          notes?: string | null
          owner_id: string
          pet_id: string
          price_total?: number | null
          status?: string
          type?: string
          updated_at?: string
        }
        Update: {
          cadence?: string | null
          created_at?: string
          currency?: string | null
          delivery_area?: string | null
          delivery_date?: string | null
          grams_per_day?: number | null
          id?: string
          kitchen_id?: string
          next_delivery?: string | null
          notes?: string | null
          owner_id?: string
          pet_id?: string
          price_total?: number | null
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_kitchen_id_fkey"
            columns: ["kitchen_id"]
            isOneToOne: false
            referencedRelation: "kitchens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      pets: {
        Row: {
          breed: string
          colour: string | null
          created_at: string
          dob: string | null
          dob_is_estimate: boolean
          id: string
          insurance: string | null
          license_expiry: string | null
          license_no: string | null
          microchip_no: string | null
          name: string
          neutered: boolean
          owner_id: string
          photo_url: string | null
          qr_enabled: boolean
          sex: string | null
          species: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          breed?: string
          colour?: string | null
          created_at?: string
          dob?: string | null
          dob_is_estimate?: boolean
          id?: string
          insurance?: string | null
          license_expiry?: string | null
          license_no?: string | null
          microchip_no?: string | null
          name: string
          neutered?: boolean
          owner_id: string
          photo_url?: string | null
          qr_enabled?: boolean
          sex?: string | null
          species?: string
          updated_at?: string
        }
        Update: {
          breed?: string
          colour?: string | null
          created_at?: string
          dob?: string | null
          dob_is_estimate?: boolean
          id?: string
          insurance?: string | null
          license_expiry?: string | null
          license_no?: string | null
          microchip_no?: string | null
          name?: string
          neutered?: boolean
          owner_id?: string
          photo_url?: string | null
          qr_enabled?: boolean
          sex?: string | null
          species?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pets_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          expo_push_token: string | null
          full_name: string | null
          id: string
          locale: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          expo_push_token?: string | null
          full_name?: string | null
          id: string
          locale?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          expo_push_token?: string | null
          full_name?: string | null
          id?: string
          locale?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      reminders: {
        Row: {
          body: string | null
          created_at: string
          created_by: string | null
          done: boolean
          due_at: string
          id: string
          kind: string
          pet_id: string
          repeat_rule: string | null
          source_id: string | null
          source_type: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          created_by?: string | null
          done?: boolean
          due_at: string
          id?: string
          kind?: string
          pet_id: string
          repeat_rule?: string | null
          source_id?: string | null
          source_type?: string | null
          title: string
        }
        Update: {
          body?: string | null
          created_at?: string
          created_by?: string | null
          done?: boolean
          due_at?: string
          id?: string
          kind?: string
          pet_id?: string
          repeat_rule?: string | null
          source_id?: string | null
          source_type?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          expires_at: string | null
          id: string
          owner_id: string
          platform: string | null
          product_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string | null
          id?: string
          owner_id: string
          platform?: string | null
          product_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          expires_at?: string | null
          id?: string
          owner_id?: string
          platform?: string | null
          product_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vaccinations: {
        Row: {
          batch_no: string | null
          clinic_id: string | null
          created_at: string
          date_given: string
          doc_url: string | null
          id: string
          kind: string | null
          name: string
          next_due: string | null
          note: string | null
          pet_id: string
          vet_name: string | null
        }
        ComputedFields: never
        Insert: {
          batch_no?: string | null
          clinic_id?: string | null
          created_at?: string
          date_given?: string
          doc_url?: string | null
          id?: string
          kind?: string | null
          name: string
          next_due?: string | null
          note?: string | null
          pet_id: string
          vet_name?: string | null
        }
        Update: {
          batch_no?: string | null
          clinic_id?: string | null
          created_at?: string
          date_given?: string
          doc_url?: string | null
          id?: string
          kind?: string | null
          name?: string
          next_due?: string | null
          note?: string | null
          pet_id?: string
          vet_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vaccinations_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      vet_visits: {
        Row: {
          appointment_id: string | null
          clinic_id: string | null
          cost: number | null
          created_at: string
          created_by: string | null
          currency: string | null
          date: string
          diagnosis: string | null
          id: string
          notes: string | null
          pet_id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          clinic_id?: string | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          date?: string
          diagnosis?: string | null
          id?: string
          notes?: string | null
          pet_id: string
          reason?: string | null
        }
        Update: {
          appointment_id?: string | null
          clinic_id?: string | null
          cost?: number | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          date?: string
          diagnosis?: string | null
          id?: string
          notes?: string | null
          pet_id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vet_visits_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vet_visits_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
      weights: {
        Row: {
          body_condition_score: number | null
          date: string
          id: string
          kg: number
          pet_id: string
        }
        ComputedFields: never
        Insert: {
          body_condition_score?: number | null
          date?: string
          id?: string
          kg: number
          pet_id: string
        }
        Update: {
          body_condition_score?: number | null
          date?: string
          id?: string
          kg?: number
          pet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weights_pet_id_fkey"
            columns: ["pet_id"]
            isOneToOne: false
            referencedRelation: "pets"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_pet_tag: {
        Args: { p_pet_id: string }
        Returns: {
          name: string
          owner_phone: string
        }[]
      }
      kitchen_can_see_pet: { Args: { p_pet: string }; Returns: boolean }
      my_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      vet_can_see_pet: { Args: { p_pet: string }; Returns: boolean }
    }
    Enums: {
      user_role: "owner" | "vet" | "kitchen"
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
      user_role: ["owner", "vet", "kitchen"],
    },
  },
} as const
