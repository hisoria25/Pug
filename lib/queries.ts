import { supabase } from './supabase';
import type {
  Appointment, Clinic, Doc, FoodProfile, Kitchen, MealLog, MenuItem, Order,
  Pet, Profile, Reminder, Vaccination, Weight,
} from './types';

/* ----------------------------- profile / pets ----------------------------- */

export async function getMyProfile(): Promise<Profile | null> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data, error } = await supabase.from('profiles').select('*').eq('id', u.user.id).single();
  if (error) throw error;
  return data;
}

export async function listPets(): Promise<Pet[]> {
  const { data, error } = await supabase
    .from('pets').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createPet(input: Partial<Pet>): Promise<Pet> {
  const { data: u } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('pets')
    .insert({ ...input, owner_id: u.user!.id })
    .select('*').single();
  if (error) throw error;
  return data;
}

export async function updatePet(id: string, patch: Partial<Pet>) {
  const { error } = await supabase.from('pets').update(patch).eq('id', id);
  if (error) throw error;
}

/* ------------------------------- weights -------------------------------- */

export async function listWeights(petId: string): Promise<Weight[]> {
  const { data, error } = await supabase
    .from('weights').select('*').eq('pet_id', petId).order('date', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addWeight(petId: string, kg: number, date: string, bcs?: number | null) {
  const { error } = await supabase
    .from('weights').insert({ pet_id: petId, kg, date, body_condition_score: bcs ?? null });
  if (error) throw error;
}

/* ----------------------------- vaccinations ---------------------------- */

export async function listVaccinations(petId: string): Promise<Vaccination[]> {
  const { data, error } = await supabase
    .from('vaccinations').select('*').eq('pet_id', petId).order('date_given', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addVaccination(v: Partial<Vaccination>): Promise<Vaccination> {
  const { data, error } = await supabase.from('vaccinations').insert(v).select('*').single();
  if (error) throw error;
  return data;
}

/* ------------------------------- reminders ---------------------------- */

/** Stored reminders + ones derived from vaccination due-dates and licence expiry. */
export async function upcomingReminders(pet: Pet): Promise<
  (Pick<Reminder, 'id' | 'kind' | 'title' | 'due_at' | 'done'> & { manual: boolean })[]
> {
  const [{ data: stored }, { data: vax }] = await Promise.all([
    supabase.from('reminders').select('*').eq('pet_id', pet.id).eq('done', false),
    supabase.from('vaccinations').select('id,name,next_due').eq('pet_id', pet.id).not('next_due', 'is', null),
  ]);

  const list: (Pick<Reminder, 'id' | 'kind' | 'title' | 'due_at' | 'done'> & { manual: boolean })[] = [];
  (stored ?? []).forEach((r) =>
    list.push({ id: r.id, kind: r.kind, title: r.title, due_at: r.due_at, done: r.done, manual: true }),
  );
  (vax ?? []).forEach((v: any) =>
    list.push({
      id: `vax_${v.id}`, kind: 'vaccine', title: `${v.name} booster due`,
      due_at: `${v.next_due}T09:00:00Z`, done: false, manual: false,
    }),
  );
  if (pet.license_expiry) {
    list.push({
      id: `lic_${pet.id}`, kind: 'licence', title: 'Pet licence renewal',
      due_at: `${pet.license_expiry}T09:00:00Z`, done: false, manual: false,
    });
  }
  return list.sort((a, b) => (a.due_at < b.due_at ? -1 : 1));
}

export async function addReminder(r: Partial<Reminder>): Promise<Reminder> {
  const { data, error } = await supabase.from('reminders').insert(r).select('*').single();
  if (error) throw error;
  return data;
}
export async function completeReminder(id: string) {
  const { error } = await supabase.from('reminders').update({ done: true }).eq('id', id);
  if (error) throw error;
}

/* --------------------------------- food ------------------------------- */

export async function getFoodProfile(petId: string): Promise<FoodProfile | null> {
  const { data, error } = await supabase
    .from('food_profiles').select('*').eq('pet_id', petId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertFoodProfile(petId: string, patch: Partial<FoodProfile>) {
  const { error } = await supabase
    .from('food_profiles').upsert({ pet_id: petId, ...patch }, { onConflict: 'pet_id' });
  if (error) throw error;
}

export async function todaysMeals(petId: string): Promise<MealLog[]> {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('meal_logs').select('*').eq('pet_id', petId).eq('date', today)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function logMeal(m: Partial<MealLog>) {
  const { error } = await supabase.from('meal_logs').insert(m);
  if (error) throw error;
}

/* --------------------------- care plan progress ----------------------- */

export async function getCarePlanProgress(petId: string): Promise<Record<string, boolean>> {
  const { data, error } = await supabase
    .from('care_plan_progress').select('item_key,done').eq('pet_id', petId);
  if (error) throw error;
  const map: Record<string, boolean> = {};
  (data ?? []).forEach((r: any) => (map[r.item_key] = r.done));
  return map;
}

export async function toggleCarePlanItem(petId: string, key: string, done: boolean) {
  const { error } = await supabase
    .from('care_plan_progress')
    .upsert({ pet_id: petId, item_key: key, done }, { onConflict: 'pet_id,item_key' });
  if (error) throw error;
}

/* -------------------------------- clinics --------------------------- */

export async function listClinics(city?: string): Promise<Clinic[]> {
  let q = supabase.from('clinics').select('*').eq('active', true).order('name');
  if (city) q = q.eq('city', city);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function linkedClinicIds(petId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('clinic_links').select('clinic_id').eq('pet_id', petId).eq('status', 'linked');
  if (error) throw error;
  return (data ?? []).map((r: any) => r.clinic_id);
}

export async function linkClinic(clinicId: string, petId: string) {
  const { data: u } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('clinic_links')
    .upsert(
      { clinic_id: clinicId, pet_id: petId, owner_id: u.user!.id, status: 'linked' },
      { onConflict: 'clinic_id,pet_id' },
    );
  if (error) throw error;
}

/* ------------------------------ appointments ------------------------- */

export async function listAppointments(petId: string): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments').select('*').eq('pet_id', petId).order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function requestAppointment(input: {
  petId: string; clinicId: string; reason: string; preferredWindow: string;
}): Promise<Appointment> {
  const { data: u } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('appointments')
    .insert({
      pet_id: input.petId, clinic_id: input.clinicId, owner_id: u.user!.id,
      requested_by: u.user!.id, reason: input.reason,
      preferred_window: input.preferredWindow, status: 'requested',
    })
    .select('*').single();
  if (error) throw error;
  await supabase.from('appointment_events').insert({
    appointment_id: data.id, actor_profile_id: u.user!.id,
    type: 'requested', payload: { reason: input.reason },
  });
  return data;
}

export async function appointmentTimeline(appointmentId: string) {
  const { data, error } = await supabase
    .from('appointment_events').select('*')
    .eq('appointment_id', appointmentId).order('created_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

/** The shared clinical record a vet writes after a visit. */
export async function visitForAppointment(appointmentId: string) {
  const { data, error } = await supabase
    .from('vet_visits').select('*').eq('appointment_id', appointmentId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function cancelAppointment(id: string) {
  const { data: u } = await supabase.auth.getUser();
  const { error } = await supabase.from('appointments').update({ status: 'cancelled' }).eq('id', id);
  if (error) throw error;
  await supabase.from('appointment_events').insert({
    appointment_id: id, actor_profile_id: u.user!.id, type: 'note',
    payload: { text: 'Cancelled by owner' },
  });
}

/* -------------------------------- kitchens -------------------------- */

export async function listKitchens(city?: string): Promise<Kitchen[]> {
  let q = supabase.from('kitchens').select('*').eq('active', true).order('name');
  if (city) q = q.eq('city', city);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function listMenu(kitchenId: string): Promise<MenuItem[]> {
  const { data, error } = await supabase
    .from('menu_items').select('*').eq('kitchen_id', kitchenId).eq('active', true).order('name');
  if (error) throw error;
  return data ?? [];
}

export async function myOrders(petId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders').select('*').eq('pet_id', petId).order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function placeOrder(input: {
  petId: string; kitchenId: string; menuItemId: string;
  gramsPerDay: number; priceTotal: number; type: 'one_off' | 'subscription';
  cadence: 'weekly' | 'fortnightly' | null; deliveryArea: string; packs: number; gramsEach: number;
  unitPrice: number; currency: string;
}): Promise<Order> {
  const { data: u } = await supabase.auth.getUser();
  const next = new Date();
  next.setDate(next.getDate() + 2);
  const { data, error } = await supabase
    .from('orders')
    .insert({
      pet_id: input.petId, owner_id: u.user!.id, kitchen_id: input.kitchenId,
      status: 'placed', type: input.type, cadence: input.cadence,
      grams_per_day: input.gramsPerDay, price_total: input.priceTotal, currency: input.currency,
      delivery_area: input.deliveryArea,
      next_delivery: input.type === 'subscription' ? next.toISOString().slice(0, 10) : null,
      delivery_date: input.type === 'one_off' ? next.toISOString().slice(0, 10) : null,
    })
    .select('*').single();
  if (error) throw error;
  await supabase.from('order_items').insert({
    order_id: data.id, menu_item_id: input.menuItemId,
    qty: input.packs, grams_each: input.gramsEach, unit_price: input.unitPrice,
  });
  return data;
}

export async function updateOrderStatus(id: string, status: string) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  if (error) throw error;
}

/* ------------------------------ reminders (extra) --------------------- */

export async function deleteReminder(id: string) {
  const { error } = await supabase.from('reminders').delete().eq('id', id);
  if (error) throw error;
}

/* -------------------------------- documents -------------------------- */

export async function listDocuments(petId: string): Promise<Doc[]> {
  const { data, error } = await supabase
    .from('documents').select('*').eq('pet_id', petId).order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addDocument(doc: Partial<Doc>) {
  const { error } = await supabase.from('documents').insert(doc);
  if (error) throw error;
}

export async function deleteDocument(id: string) {
  const { error } = await supabase.from('documents').delete().eq('id', id);
  if (error) throw error;
}

/* ----------------------------- push token ---------------------------- */

export async function updatePushToken(token: string) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  const { error } = await supabase
    .from('profiles').update({ expo_push_token: token }).eq('id', u.user.id);
  if (error) throw error;
}
