// Named row-type aliases on top of the generated `Database` type
// (lib/database.types.ts, regenerated via `npm run db:types` — never
// hand-edit that file, add aliases here instead).

import type { Tables } from './database.types';

export type Profile = Tables<'profiles'>;
export type Pet = Tables<'pets'>;
export type Weight = Tables<'weights'>;
export type Vaccination = Tables<'vaccinations'>;
export type VetVisit = Tables<'vet_visits'>;
export type Medication = Tables<'medications'>;
export type Doc = Tables<'documents'>;
export type Reminder = Tables<'reminders'>;
export type FoodProfile = Tables<'food_profiles'>;
export type MealLog = Tables<'meal_logs'>;
export type Clinic = Tables<'clinics'>;
export type Appointment = Tables<'appointments'>;
export type AppointmentEvent = Tables<'appointment_events'>;
export type Kitchen = Tables<'kitchens'>;
export type MenuItem = Tables<'menu_items'>;
export type Order = Tables<'orders'>;
