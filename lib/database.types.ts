/**
 * Minimal hand-written types so the app compiles before you run codegen.
 * Replace this whole file with the real output of:
 *
 *   npm run db:types
 *   # = supabase gen types typescript --project-id <ref> --schema public
 *
 * The Tables<'x'> helper below matches the shape the generated file exports.
 */

export type UserRole = 'owner' | 'vet' | 'kitchen';

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile> };
      pets: { Row: Pet; Insert: Partial<Pet>; Update: Partial<Pet> };
      weights: { Row: Weight; Insert: Partial<Weight>; Update: Partial<Weight> };
      vaccinations: { Row: Vaccination; Insert: Partial<Vaccination>; Update: Partial<Vaccination> };
      vet_visits: { Row: VetVisit; Insert: Partial<VetVisit>; Update: Partial<VetVisit> };
      medications: { Row: Medication; Insert: Partial<Medication>; Update: Partial<Medication> };
      documents: { Row: Doc; Insert: Partial<Doc>; Update: Partial<Doc> };
      reminders: { Row: Reminder; Insert: Partial<Reminder>; Update: Partial<Reminder> };
      care_plan_progress: { Row: CarePlanProgress; Insert: Partial<CarePlanProgress>; Update: Partial<CarePlanProgress> };
      food_profiles: { Row: FoodProfile; Insert: Partial<FoodProfile>; Update: Partial<FoodProfile> };
      meal_logs: { Row: MealLog; Insert: Partial<MealLog>; Update: Partial<MealLog> };
      clinics: { Row: Clinic; Insert: Partial<Clinic>; Update: Partial<Clinic> };
      clinic_links: { Row: ClinicLink; Insert: Partial<ClinicLink>; Update: Partial<ClinicLink> };
      appointments: { Row: Appointment; Insert: Partial<Appointment>; Update: Partial<Appointment> };
      appointment_events: { Row: AppointmentEvent; Insert: Partial<AppointmentEvent>; Update: Partial<AppointmentEvent> };
      kitchens: { Row: Kitchen; Insert: Partial<Kitchen>; Update: Partial<Kitchen> };
      delivery_zones: { Row: DeliveryZone; Insert: Partial<DeliveryZone>; Update: Partial<DeliveryZone> };
      menu_items: { Row: MenuItem; Insert: Partial<MenuItem>; Update: Partial<MenuItem> };
      orders: { Row: Order; Insert: Partial<Order>; Update: Partial<Order> };
      order_items: { Row: OrderItem; Insert: Partial<OrderItem>; Update: Partial<OrderItem> };
    };
  };
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type InsertDto<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

export interface Profile { id: string; role: UserRole; full_name: string | null; phone: string | null; city: string | null; country: string | null; locale: string | null; created_at: string; }
export interface Pet { id: string; owner_id: string; name: string; species: string; breed: string; sex: string | null; dob: string | null; dob_is_estimate: boolean; neutered: boolean; colour: string | null; microchip_no: string | null; photo_url: string | null; insurance: string | null; license_no: string | null; license_expiry: string | null; created_at: string; }
export interface Weight { id: string; pet_id: string; date: string; kg: number; body_condition_score: number | null; }
export interface Vaccination { id: string; pet_id: string; name: string; kind: string | null; date_given: string; next_due: string | null; vet_name: string | null; clinic_id: string | null; batch_no: string | null; doc_url: string | null; note: string | null; created_at: string; }
export interface VetVisit { id: string; pet_id: string; clinic_id: string | null; appointment_id: string | null; date: string; reason: string | null; diagnosis: string | null; notes: string | null; cost: number | null; currency: string | null; created_by: string | null; created_at: string; }
export interface Medication { id: string; pet_id: string; vet_visit_id: string | null; name: string; dose: string | null; route: string | null; frequency: string | null; start_date: string | null; end_date: string | null; active: boolean; created_by: string | null; created_at: string; }
export interface Doc { id: string; pet_id: string; kind: string; title: string | null; file_url: string | null; issued_date: string | null; expiry_date: string | null; created_at: string; }
export interface Reminder { id: string; pet_id: string; kind: string; title: string; body: string | null; due_at: string; repeat_rule: string | null; source_type: string | null; source_id: string | null; done: boolean; created_by: string | null; created_at: string; }
export interface CarePlanProgress { id: string; pet_id: string; item_key: string; done: boolean; updated_at: string; }
export interface FoodProfile { id: string; pet_id: string; brand: string | null; food_type: string | null; kcal_per_kg: number | null; meals_per_day: number | null; activity: string | null; target_kg: number | null; allergies: string | null; new_food: string | null; transition_start: string | null; updated_at: string; }
export interface MealLog { id: string; pet_id: string; date: string; kind: string; item: string | null; grams: number | null; kcal: number | null; fed_by: string | null; created_at: string; }
export interface Clinic { id: string; owner_profile_id: string | null; name: string; area: string | null; city: string | null; country: string | null; lat: number | null; lng: number | null; phone: string | null; whatsapp: string | null; email: string | null; hours: string | null; services: string[]; specialties: string | null; is_24h: boolean; brachy_experienced: boolean; blurb: string | null; photo_url: string | null; verified: boolean; active: boolean; created_at: string; }
export interface ClinicLink { id: string; clinic_id: string; pet_id: string; owner_id: string; status: string; created_at: string; }
export interface Appointment { id: string; pet_id: string; owner_id: string; clinic_id: string; requested_by: string; status: 'requested' | 'approved' | 'scheduled' | 'declined' | 'completed' | 'cancelled'; reason: string | null; preferred_window: string | null; scheduled_for: string | null; created_at: string; updated_at: string; }
export interface AppointmentEvent { id: string; appointment_id: string; actor_profile_id: string; type: string; payload: Record<string, unknown>; created_at: string; }
export interface Kitchen { id: string; owner_profile_id: string | null; name: string; city: string | null; delivery_promise: string | null; badges: string[]; story: string | null; photo_url: string | null; commission_pct: number; active: boolean; created_at: string; }
export interface DeliveryZone { id: string; kitchen_id: string; area: string; days: string | null; min_order: number | null; active: boolean; }
export interface MenuItem { id: string; kitchen_id: string; name: string; description: string | null; protein: string | null; kcal_per_kg: number | null; allergens: string | null; life_stage: string | null; price_per_100g: number | null; contact_note: string | null; active: boolean; created_at: string; }
export interface Order { id: string; pet_id: string; owner_id: string; kitchen_id: string; status: string; type: string; cadence: string | null; grams_per_day: number | null; price_total: number | null; currency: string | null; delivery_area: string | null; delivery_date: string | null; next_delivery: string | null; notes: string | null; created_at: string; updated_at: string; }
export interface OrderItem { id: string; order_id: string; menu_item_id: string; qty: number; grams_each: number | null; unit_price: number | null; }
