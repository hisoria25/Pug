# Architecture — one backend, three apps

```
                    ┌──────────────────────────┐
                    │   Supabase project       │
                    │   Postgres + Auth + RLS  │
                    │   + Storage              │
                    └────────────┬─────────────┘
        owner role   ┌───────────┼───────────┐   vet / kitchen role
                     │           │           │
             ┌───────▼──────┐    │    ┌───────▼────────────┐
             │ Pug Passport │    │    │ Pug Passport       │
             │ owner app    │    │    │ Partners dashboard │
             │ (this repo,  │    │    │ (web)              │
             │  Expo)       │    │    │                    │
             └──────────────┘    │    └────────────────────┘
                                 │
                     app-store billing (owner subs)
                     payment provider payouts (kitchens)
```

## Roles

`profiles.role` is one of `owner`, `vet`, `kitchen`, set from sign-up metadata by
the `handle_new_user()` trigger. One role per account for v1. A future
`clinic_staff` / `kitchen_staff` join table can let several logins share one
business.

## The core access rule

An **owner** has full CRUD on their `pets` and every child row
(`weights`, `vaccinations`, `vet_visits`, `medications`, `documents`,
`reminders`, `food_profiles`, `meal_logs`, `care_plan_progress`).

A **vet** gains access to a pet's clinical rows **only** through an active row in
`clinic_links` (created by the owner in the Vets tab). Policy helper:
`vet_can_see_pet(pet_id)`.

A **kitchen** gains read access to a pet **only** through a row in `orders`.
Policy helper: `kitchen_can_see_pet(pet_id)`.

`clinics`, `kitchens`, `menu_items`, `delivery_zones` are world-readable when
`active` so the owner app can list them; writes are restricted to the business's
own account.

## Two flows added for this milestone

### In-app fresh-food ordering

```
owner app: Food ▸ kitchen ▸ menu_items (name, description, contact_note, price)
   └─ picks recipe ▸ portion = feedPlan(pet).kcalPerDay / (kcal_per_kg/1000)
       └─ orders row (type one_off | subscription) + order_items row
kitchen dashboard: reads orders where kitchen.owner_profile_id = auth.uid()
   └─ advances status: placed ▸ confirmed ▸ preparing ▸ out_for_delivery ▸ delivered
owner app: sees status on the Food tab
```

`menu_items.kcal_per_kg` is the single source of truth for portion size — the
kitchen keeps it accurate in their dashboard, the owner app reads it.

### Appointment lifecycle (owner ⇄ vet)

```
owner app  ▸ appointments (status = requested)  + appointment_events(type=requested)
vet dash   ▸ approves  → appointments.status = approved/scheduled, scheduled_for set
                        + appointment_events(type=approved)
           ▸ after the visit, "complete":
                - appointments.status = completed
                - INSERT vet_visits (pet_id, appointment_id, diagnosis, notes)   ← shared record
                - INSERT medications (vet_visit_id, name, dose, frequency)        ← "medicine to buy"
                - INSERT reminders   (source_type='appointment', source_id=appt,  ← "next visit"
                                      title, due_at)
owner app  ▸ appointments/[id] renders the timeline + the vet_visits row +
             linked medications + linked reminders; the reminders also surface
             on the Today tab and (once wired) as push notifications.
```

RLS for `appointments` / `appointment_events` allows both the owner and the
owning clinic to read and append; `vet_visits` / `medications` / `reminders`
carry the `*_vet_rw` policies so a linked clinic can write them.

## What the Partners dashboard needs to implement against this schema

- Vet: list `appointments` for `clinic_id in (my clinics)`; `update` status +
  insert `appointment_events`; on completion insert `vet_visits` + `medications`
  + `reminders` for the pet.
- Kitchen: list `orders` for my kitchens; `update` status; CRUD `menu_items`,
  `delivery_zones`; read `order_items`.
- Both: CRUD their own `clinics` / `kitchens` row (this is the listing the owner
  app shows).

The HTML prototype at the Partners artifact URL mirrors these screens; port it to
React + `@supabase/supabase-js` with the same policies.
