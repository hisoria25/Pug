-- ============================================================================
-- Optional demo content: two sample clinics and one sample kitchen with a menu.
-- owner_profile_id is left NULL, so these are read-only listings the owner app
-- can show. A real vet / kitchen account "claims" a listing later by setting
-- owner_profile_id (or you delete these and let them create their own).
-- Safe to skip entirely in production.
-- ============================================================================

insert into public.clinics
  (name, area, city, hours, services, specialties, is_24h, brachy_experienced, blurb, verified)
values
 ('Sample — Jumeirah Vet Clinic', 'Jumeirah, Dubai', 'Dubai',
  'Sun–Thu 9:00–21:00 · Fri 16:00–21:00 · Sat 10:00–18:00',
  array['Consultations','Vaccinations','Surgery','Dentistry','Diagnostics & imaging'],
  'Ophthalmology referral, brachycephalic airway (BOAS) assessment', false, true,
  'Small-animal clinic with an interest in flat-faced breeds.', true),
 ('Sample — 24h Pet Hospital', 'Al Quoz, Dubai', 'Dubai',
  'Open 24 hours',
  array['Emergency','Hospitalisation','Surgery','Diagnostics & imaging'],
  'Emergency and critical care', true, true,
  'Round-the-clock emergency hospital.', true);

insert into public.kitchens (id, name, city, delivery_promise, badges, story)
values ('00000000-0000-0000-0000-0000000000f1',
  'Sample — Fresh Bowl Kitchen', 'Dubai', 'Next-day delivery, Sun–Fri.',
  array['Vet-formulated','Human-grade ingredients'],
  'Gently cooked meals in small batches, portioned to each dog''s calories.')
on conflict (id) do nothing;

insert into public.delivery_zones (kitchen_id, area, days, min_order)
values
 ('00000000-0000-0000-0000-0000000000f1', 'Dubai Marina & JBR', 'Sun, Tue, Thu', 120),
 ('00000000-0000-0000-0000-0000000000f1', 'Jumeirah & Umm Suqeim', 'Sun–Fri', 100);

insert into public.menu_items
  (kitchen_id, name, description, protein, kcal_per_kg, allergens, life_stage, price_per_100g, contact_note)
values
 ('00000000-0000-0000-0000-0000000000f1', 'Chicken & pumpkin',
  'Chicken thigh, pumpkin, carrot, rice, salmon oil, vitamin & mineral mix.',
  'Chicken', 1250, '—', 'All life stages', 1.90, 'WhatsApp orders: +971 5X XXX XXXX'),
 ('00000000-0000-0000-0000-0000000000f1', 'Beef & sweet potato',
  'Beef, sweet potato, courgette, lentils, sunflower oil, vitamin & mineral mix.',
  'Beef', 1400, '—', 'Adult', 2.10, 'WhatsApp orders: +971 5X XXX XXXX'),
 ('00000000-0000-0000-0000-0000000000f1', 'White fish & potato',
  'Pollock, potato, peas, spinach, fish oil, vitamin & mineral mix.',
  'White fish', 1180, 'fish', 'All life stages', 2.40, 'WhatsApp orders: +971 5X XXX XXXX');

-- ============================================================================
-- Egypt (Cairo) sample listings — same pattern, EGP pricing.
-- ============================================================================

insert into public.clinics
  (name, area, city, country, hours, services, specialties, is_24h, brachy_experienced, blurb, verified)
values
 ('Sample — Zamalek Vet Clinic', 'Zamalek, Cairo', 'Cairo', 'EG',
  'Sat–Thu 9:00–20:00 · Fri closed',
  array['Consultations','Vaccinations','Surgery','Dentistry','Diagnostics & imaging'],
  'Brachycephalic airway (BOAS) assessment', false, true,
  'Small-animal clinic with an interest in flat-faced breeds.', true),
 ('Sample — Cairo 24h Pet Hospital', 'Maadi, Cairo', 'Cairo', 'EG',
  'Open 24 hours',
  array['Emergency','Hospitalisation','Surgery','Diagnostics & imaging'],
  'Emergency and critical care', true, true,
  'Round-the-clock emergency hospital.', true);

insert into public.kitchens (id, name, city, currency, delivery_promise, badges, story)
values ('00000000-0000-0000-0000-0000000000f2',
  'Sample — Cairo Fresh Bowl', 'Cairo', 'EGP', 'Next-day delivery, Sat–Thu.',
  array['Vet-formulated','Human-grade ingredients'],
  'Gently cooked meals in small batches, portioned to each dog''s calories.')
on conflict (id) do nothing;

insert into public.delivery_zones (kitchen_id, area, days, min_order)
values
 ('00000000-0000-0000-0000-0000000000f2', 'Zamalek & Downtown', 'Sat, Mon, Wed', 400),
 ('00000000-0000-0000-0000-0000000000f2', 'Maadi & New Cairo', 'Sat–Thu', 350);

insert into public.menu_items
  (kitchen_id, name, description, protein, kcal_per_kg, allergens, life_stage, price_per_100g, contact_note)
values
 ('00000000-0000-0000-0000-0000000000f2', 'Chicken & rice',
  'Chicken thigh, rice, carrot, courgette, sunflower oil, vitamin & mineral mix.',
  'Chicken', 1250, '—', 'All life stages', 35, 'WhatsApp orders: +20 1X XXX XXXX'),
 ('00000000-0000-0000-0000-0000000000f2', 'Beef & sweet potato',
  'Beef, sweet potato, peas, lentils, sunflower oil, vitamin & mineral mix.',
  'Beef', 1400, '—', 'Adult', 42, 'WhatsApp orders: +20 1X XXX XXXX');
