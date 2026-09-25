-- ============================================================================
-- Pug Passport — initial schema
-- Three roles share one database:
--   owner   -> the pet owner using the mobile app
--   vet     -> a clinic account using the Partners dashboard
--   kitchen -> a fresh-food kitchen account using the Partners dashboard
--
-- The design rule: an OWNER has full control of their pets and every child
-- record. A VET or KITCHEN can only see a pet / order when the owner has
-- explicitly linked to them (clinic_links) or ordered from them (orders).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Helper: updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.tg_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ===========================================================================
-- profiles  (1:1 with auth.users)
-- ===========================================================================
create type public.user_role as enum ('owner', 'vet', 'kitchen');

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        public.user_role not null default 'owner',
  full_name   text,
  phone       text,
  city        text,
  country     text default 'AE',
  locale      text default 'en',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger set_updated_at before update on public.profiles
  for each row execute function public.tg_set_updated_at();

-- create a profile row automatically on sign-up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, full_name)
  values (
    new.id,
    coalesce((new.raw_user_meta_data ->> 'role')::public.user_role, 'owner'),
    new.raw_user_meta_data ->> 'full_name'
  )
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===========================================================================
-- pets  + clinical child tables (owner-controlled)
-- ===========================================================================
create table public.pets (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null references public.profiles (id) on delete cascade,
  name             text not null,
  species          text not null default 'dog',
  breed            text not null default 'pug',
  sex              text,
  dob              date,
  dob_is_estimate  boolean not null default false,
  neutered         boolean not null default false,
  colour           text,
  microchip_no     text,
  photo_url        text,
  insurance        text,
  license_no       text,
  license_expiry   date,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index on public.pets (owner_id);
create trigger set_updated_at before update on public.pets
  for each row execute function public.tg_set_updated_at();

create table public.weights (
  id     uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  date   date not null default current_date,
  kg     numeric(5,2) not null,
  body_condition_score int
);
create index on public.weights (pet_id, date desc);

create table public.vaccinations (
  id        uuid primary key default gen_random_uuid(),
  pet_id    uuid not null references public.pets (id) on delete cascade,
  name      text not null,
  kind      text default 'core',
  date_given date not null default current_date,
  next_due  date,
  vet_name  text,
  clinic_id uuid,                         -- set when logged by a linked clinic
  batch_no  text,
  doc_url   text,
  note      text,
  created_at timestamptz not null default now()
);
create index on public.vaccinations (pet_id, date_given desc);

create table public.vet_visits (
  id             uuid primary key default gen_random_uuid(),
  pet_id         uuid not null references public.pets (id) on delete cascade,
  clinic_id      uuid,
  appointment_id uuid,                    -- links a completed visit to its appointment
  date           date not null default current_date,
  reason         text,
  diagnosis      text,                    -- the shared clinical record the owner sees
  notes          text,
  cost           numeric(10,2),
  currency       text default 'AED',
  created_by     uuid references public.profiles (id),
  created_at     timestamptz not null default now()
);
create index on public.vet_visits (pet_id, date desc);

create table public.medications (
  id            uuid primary key default gen_random_uuid(),
  pet_id        uuid not null references public.pets (id) on delete cascade,
  vet_visit_id  uuid references public.vet_visits (id) on delete set null,
  name          text not null,
  dose          text,
  route         text,
  frequency     text,
  start_date    date default current_date,
  end_date      date,
  active        boolean not null default true,
  created_by    uuid references public.profiles (id),
  created_at    timestamptz not null default now()
);
create index on public.medications (pet_id) where active;

create table public.documents (
  id            uuid primary key default gen_random_uuid(),
  pet_id        uuid not null references public.pets (id) on delete cascade,
  kind          text not null,
  title         text,
  file_url      text,
  issued_date   date,
  expiry_date   date,
  created_at    timestamptz not null default now()
);
create index on public.documents (pet_id);

create table public.reminders (
  id           uuid primary key default gen_random_uuid(),
  pet_id       uuid not null references public.pets (id) on delete cascade,
  kind         text not null default 'custom',   -- vaccine | medication | appointment | licence | grooming | custom
  title        text not null,
  body         text,
  due_at       timestamptz not null,
  repeat_rule  text,
  source_type  text,                             -- vaccination | medication | appointment | manual
  source_id    uuid,
  done         boolean not null default false,
  created_by   uuid references public.profiles (id),
  created_at   timestamptz not null default now()
);
create index on public.reminders (pet_id, due_at) where not done;

create table public.care_plan_progress (
  id         uuid primary key default gen_random_uuid(),
  pet_id     uuid not null references public.pets (id) on delete cascade,
  item_key   text not null,
  done       boolean not null default true,
  updated_at timestamptz not null default now(),
  unique (pet_id, item_key)
);

-- ===========================================================================
-- food
-- ===========================================================================
create table public.food_profiles (
  id               uuid primary key default gen_random_uuid(),
  pet_id           uuid not null unique references public.pets (id) on delete cascade,
  brand            text,
  food_type        text,
  kcal_per_kg      int,
  meals_per_day    int default 2,
  activity         text default 'normal',   -- weightloss | low | normal | active
  target_kg        numeric(5,2),
  allergies        text,
  new_food         text,
  transition_start date,
  updated_at       timestamptz not null default now()
);
create trigger set_updated_at before update on public.food_profiles
  for each row execute function public.tg_set_updated_at();

create table public.meal_logs (
  id      uuid primary key default gen_random_uuid(),
  pet_id  uuid not null references public.pets (id) on delete cascade,
  date    date not null default current_date,
  kind    text not null default 'meal',      -- meal | treat
  item    text,
  grams   numeric(7,1),
  kcal    int,
  fed_by  text,
  created_at timestamptz not null default now()
);
create index on public.meal_logs (pet_id, date desc);

-- ===========================================================================
-- clinics  (managed by a vet account) + owner links + appointments
-- ===========================================================================
create table public.clinics (
  id                 uuid primary key default gen_random_uuid(),
  -- null = an unclaimed sample/seed listing (read-only until a vet account claims it)
  owner_profile_id   uuid references public.profiles (id) on delete set null,
  name               text not null,
  area               text,
  city               text,
  country            text default 'AE',
  lat                numeric(9,6),
  lng                numeric(9,6),
  phone              text,
  whatsapp           text,
  email              text,
  hours              text,
  services           text[] default '{}',
  specialties        text,
  is_24h             boolean not null default false,
  brachy_experienced boolean not null default false,
  blurb              text,
  photo_url          text,
  verified           boolean not null default false,
  active             boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index on public.clinics (city) where active;
create trigger set_updated_at before update on public.clinics
  for each row execute function public.tg_set_updated_at();

-- an owner links a pet to a clinic; this is what grants the vet read access
create table public.clinic_links (
  id         uuid primary key default gen_random_uuid(),
  clinic_id  uuid not null references public.clinics (id) on delete cascade,
  pet_id     uuid not null references public.pets (id) on delete cascade,
  owner_id   uuid not null references public.profiles (id) on delete cascade,
  status     text not null default 'linked',   -- linked | pending | removed
  created_at timestamptz not null default now(),
  unique (clinic_id, pet_id)
);
create index on public.clinic_links (clinic_id) where status = 'linked';
create index on public.clinic_links (pet_id)    where status = 'linked';

create table public.appointments (
  id              uuid primary key default gen_random_uuid(),
  pet_id          uuid not null references public.pets (id) on delete cascade,
  owner_id        uuid not null references public.profiles (id) on delete cascade,
  clinic_id       uuid not null references public.clinics (id) on delete cascade,
  requested_by    uuid not null references public.profiles (id),
  status          text not null default 'requested',
                  -- requested | approved | scheduled | declined | completed | cancelled
  reason          text,
  preferred_window text,
  scheduled_for   timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on public.appointments (clinic_id, status);
create index on public.appointments (owner_id, created_at desc);
create trigger set_updated_at before update on public.appointments
  for each row execute function public.tg_set_updated_at();

-- immutable timeline of what happened to an appointment (who approved, notes…)
create table public.appointment_events (
  id               uuid primary key default gen_random_uuid(),
  appointment_id   uuid not null references public.appointments (id) on delete cascade,
  actor_profile_id uuid not null references public.profiles (id),
  type             text not null,   -- requested | approved | declined | rescheduled | note | completed
  payload          jsonb not null default '{}',
  created_at       timestamptz not null default now()
);
create index on public.appointment_events (appointment_id, created_at);

-- ===========================================================================
-- kitchens (managed by a kitchen account) + menu + orders
-- ===========================================================================
create table public.kitchens (
  id               uuid primary key default gen_random_uuid(),
  -- null = an unclaimed sample/seed listing (read-only until a kitchen account claims it)
  owner_profile_id uuid references public.profiles (id) on delete set null,
  name             text not null,
  city             text,
  delivery_promise text,
  badges           text[] default '{}',
  story            text,
  photo_url        text,
  commission_pct   numeric(5,2) not null default 15,
  active           boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index on public.kitchens (city) where active;
create trigger set_updated_at before update on public.kitchens
  for each row execute function public.tg_set_updated_at();

create table public.delivery_zones (
  id         uuid primary key default gen_random_uuid(),
  kitchen_id uuid not null references public.kitchens (id) on delete cascade,
  area       text not null,
  days       text,
  min_order  numeric(10,2) default 0,
  active     boolean not null default true
);
create index on public.delivery_zones (kitchen_id) where active;

create table public.menu_items (
  id             uuid primary key default gen_random_uuid(),
  kitchen_id     uuid not null references public.kitchens (id) on delete cascade,
  name           text not null,          -- "the name of the food"
  description    text,
  protein        text,
  kcal_per_kg    int,                    -- drives the portion the owner is shown
  allergens      text default '—',
  life_stage     text default 'All life stages',
  price_per_100g numeric(10,2),
  contact_note   text,                   -- "the contact" — how to reach the kitchen about this
  active         boolean not null default true,
  created_at     timestamptz not null default now()
);
create index on public.menu_items (kitchen_id) where active;

create table public.orders (
  id            uuid primary key default gen_random_uuid(),
  pet_id        uuid not null references public.pets (id) on delete cascade,
  owner_id      uuid not null references public.profiles (id) on delete cascade,
  kitchen_id    uuid not null references public.kitchens (id) on delete cascade,
  status        text not null default 'placed',
                -- placed | confirmed | preparing | out_for_delivery | delivered | cancelled
  type          text not null default 'one_off',   -- one_off | subscription
  cadence       text,                              -- weekly | fortnightly | null
  grams_per_day int,
  price_total   numeric(10,2),
  currency      text default 'AED',
  delivery_area text,
  delivery_date date,
  next_delivery date,
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index on public.orders (kitchen_id, status);
create index on public.orders (owner_id, created_at desc);
create trigger set_updated_at before update on public.orders
  for each row execute function public.tg_set_updated_at();

create table public.order_items (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid not null references public.menu_items (id),
  qty          int not null default 1,
  grams_each   int,
  unit_price   numeric(10,2)
);
create index on public.order_items (order_id);

-- ===========================================================================
-- Access helpers
-- ===========================================================================
create or replace function public.my_role()
returns public.user_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

-- true when the current vet user manages a clinic that this pet is linked to
create or replace function public.vet_can_see_pet(p_pet uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.clinic_links cl
    join public.clinics c on c.id = cl.clinic_id
    where cl.pet_id = p_pet
      and cl.status = 'linked'
      and c.owner_profile_id = auth.uid()
  );
$$;

-- true when the current kitchen user has an order for this pet
create or replace function public.kitchen_can_see_pet(p_pet uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.orders o
    join public.kitchens k on k.id = o.kitchen_id
    where o.pet_id = p_pet
      and k.owner_profile_id = auth.uid()
  );
$$;

-- ===========================================================================
-- Row Level Security
-- ===========================================================================
alter table public.profiles            enable row level security;
alter table public.pets                enable row level security;
alter table public.weights             enable row level security;
alter table public.vaccinations        enable row level security;
alter table public.vet_visits          enable row level security;
alter table public.medications         enable row level security;
alter table public.documents           enable row level security;
alter table public.reminders           enable row level security;
alter table public.care_plan_progress  enable row level security;
alter table public.food_profiles       enable row level security;
alter table public.meal_logs           enable row level security;
alter table public.clinics             enable row level security;
alter table public.clinic_links        enable row level security;
alter table public.appointments        enable row level security;
alter table public.appointment_events  enable row level security;
alter table public.kitchens            enable row level security;
alter table public.delivery_zones      enable row level security;
alter table public.menu_items          enable row level security;
alter table public.orders              enable row level security;
alter table public.order_items         enable row level security;

-- profiles: you can read & edit your own; anyone authenticated can read basic
-- vet/kitchen profile info is exposed through clinics/kitchens, not here.
create policy "profiles self read"   on public.profiles for select using (id = auth.uid());
create policy "profiles self write"  on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- pets: owner full control; vet/kitchen read-only when linked
create policy "pets owner all" on public.pets
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "pets vet read" on public.pets
  for select using (public.vet_can_see_pet(id));
create policy "pets kitchen read" on public.pets
  for select using (public.kitchen_can_see_pet(id));

-- generic pattern for owner-controlled child tables
do $$
declare t text;
begin
  foreach t in array array[
    'weights','vaccinations','vet_visits','medications','documents',
    'reminders','care_plan_progress','food_profiles','meal_logs'
  ] loop
    execute format($f$
      create policy "%1$s owner all" on public.%1$s
        for all
        using (exists (select 1 from public.pets p where p.id = %1$s.pet_id and p.owner_id = auth.uid()))
        with check (exists (select 1 from public.pets p where p.id = %1$s.pet_id and p.owner_id = auth.uid()));
    $f$, t);
  end loop;
end $$;

-- vets can READ + WRITE the clinical records of pets linked to their clinic
create policy "vaccinations vet rw" on public.vaccinations
  for all using (public.vet_can_see_pet(pet_id)) with check (public.vet_can_see_pet(pet_id));
create policy "vet_visits vet rw" on public.vet_visits
  for all using (public.vet_can_see_pet(pet_id)) with check (public.vet_can_see_pet(pet_id));
create policy "medications vet rw" on public.medications
  for all using (public.vet_can_see_pet(pet_id)) with check (public.vet_can_see_pet(pet_id));
create policy "reminders vet rw" on public.reminders
  for all using (public.vet_can_see_pet(pet_id)) with check (public.vet_can_see_pet(pet_id));
create policy "weights vet read" on public.weights
  for select using (public.vet_can_see_pet(pet_id));

-- clinics: public read of active ones; vet owner writes their own
create policy "clinics public read" on public.clinics
  for select using (active);
create policy "clinics owner write" on public.clinics
  for all using (owner_profile_id = auth.uid()) with check (owner_profile_id = auth.uid());

-- clinic_links: the owner creates/removes; the vet can read links for their clinic
create policy "links owner all" on public.clinic_links
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "links vet read" on public.clinic_links
  for select using (exists (select 1 from public.clinics c where c.id = clinic_id and c.owner_profile_id = auth.uid()));

-- appointments: owner sees/creates own; vet sees/updates those for their clinic
create policy "appts owner all" on public.appointments
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "appts vet rw" on public.appointments
  for all
  using  (exists (select 1 from public.clinics c where c.id = clinic_id and c.owner_profile_id = auth.uid()))
  with check (exists (select 1 from public.clinics c where c.id = clinic_id and c.owner_profile_id = auth.uid()));

create policy "appt events read" on public.appointment_events
  for select using (
    exists (select 1 from public.appointments a
            where a.id = appointment_id
              and (a.owner_id = auth.uid()
                   or exists (select 1 from public.clinics c where c.id = a.clinic_id and c.owner_profile_id = auth.uid())))
  );
create policy "appt events insert" on public.appointment_events
  for insert with check (
    actor_profile_id = auth.uid()
    and exists (select 1 from public.appointments a
                where a.id = appointment_id
                  and (a.owner_id = auth.uid()
                       or exists (select 1 from public.clinics c where c.id = a.clinic_id and c.owner_profile_id = auth.uid())))
  );

-- kitchens & menu: public read of active; kitchen owner writes their own
create policy "kitchens public read" on public.kitchens for select using (active);
create policy "kitchens owner write" on public.kitchens
  for all using (owner_profile_id = auth.uid()) with check (owner_profile_id = auth.uid());

create policy "zones public read" on public.delivery_zones for select using (active);
create policy "zones owner write" on public.delivery_zones
  for all
  using  (exists (select 1 from public.kitchens k where k.id = kitchen_id and k.owner_profile_id = auth.uid()))
  with check (exists (select 1 from public.kitchens k where k.id = kitchen_id and k.owner_profile_id = auth.uid()));

create policy "menu public read" on public.menu_items for select using (active);
create policy "menu owner write" on public.menu_items
  for all
  using  (exists (select 1 from public.kitchens k where k.id = kitchen_id and k.owner_profile_id = auth.uid()))
  with check (exists (select 1 from public.kitchens k where k.id = kitchen_id and k.owner_profile_id = auth.uid()));

-- orders: owner full on their own; kitchen owner reads/updates orders for their kitchen
create policy "orders owner all" on public.orders
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "orders kitchen rw" on public.orders
  for all
  using  (exists (select 1 from public.kitchens k where k.id = kitchen_id and k.owner_profile_id = auth.uid()))
  with check (exists (select 1 from public.kitchens k where k.id = kitchen_id and k.owner_profile_id = auth.uid()));

create policy "order_items read" on public.order_items
  for select using (
    exists (select 1 from public.orders o
            where o.id = order_id
              and (o.owner_id = auth.uid()
                   or exists (select 1 from public.kitchens k where k.id = o.kitchen_id and k.owner_profile_id = auth.uid())))
  );
create policy "order_items owner write" on public.order_items
  for all
  using  (exists (select 1 from public.orders o where o.id = order_id and o.owner_id = auth.uid()))
  with check (exists (select 1 from public.orders o where o.id = order_id and o.owner_id = auth.uid()));

-- ===========================================================================
-- Storage buckets (run once; safe to re-run)
-- ===========================================================================
insert into storage.buckets (id, name, public)
values ('pet-photos', 'pet-photos', true), ('pet-docs', 'pet-docs', false)
on conflict (id) do nothing;

create policy "pet-photos read"  on storage.objects for select using (bucket_id = 'pet-photos');
create policy "pet-photos write" on storage.objects for insert
  with check (bucket_id = 'pet-photos' and auth.uid() is not null);
create policy "pet-docs owner"   on storage.objects for all
  using (bucket_id = 'pet-docs' and owner = auth.uid())
  with check (bucket_id = 'pet-docs' and owner = auth.uid());
