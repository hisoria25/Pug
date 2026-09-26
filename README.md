# Pug Passport — owner app (Expo + Supabase)

The mobile app pug owners use. Companion to the **Partners** dashboard that vet
clinics and fresh-food kitchens use — both talk to the same Supabase project.

- Expo SDK 52 · Expo Router v4 · React Native 0.76 · TypeScript
- Supabase for auth, Postgres, storage and row-level security
- No paid services required to run it locally

---

## 1. Create the Supabase project

1. Go to <https://supabase.com> → **New project** (pick a region close to the
   Gulf — e.g. `eu-central-1` Frankfurt or `ap-south-1` Mumbai).
2. When it is ready: **SQL Editor → New query**, paste the contents of
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql), run it.
3. (Optional demo content) run [`supabase/seed.sql`](supabase/seed.sql) the same way.
4. **Project Settings → API** — copy the `Project URL` and the `anon` `public` key.
5. **Authentication → Providers → Email**: for quick local testing, turn
   **"Confirm email"** off. Turn it back on before launch.

### Using the Supabase CLI instead (recommended once you are moving fast)

```bash
brew install supabase/tap/supabase
supabase link --project-ref <your-ref>
supabase db push          # applies everything in supabase/migrations
npm run db:types          # regenerates lib/database.types.ts from the live schema
```

## 2. Configure and run the app

```bash
cd pug-passport-app
cp .env.example .env
#   edit .env — paste your Project URL and anon key
npm install
npx expo start
```

Press `i` (iOS simulator), `a` (Android emulator), or scan the QR code with the
**Expo Go** app on your phone.

First launch: create an account → add your pug → you land on the tabs.

## 3. What is built

| Area | Status |
| --- | --- |
| Email/password auth, session persistence | ✅ working |
| Onboarding (first pet + city) | ✅ |
| **Today** – reminders, heat card, food summary, appointments entry | ✅ |
| **Passport** – profile, weight log, vaccination records | ✅ (add) |
| **Health** – age-based care plan (saved per pet), test glossary, heat-safety & toxic-foods | ✅ |
| **Food** – feeding calculator, meal/treat log vs calorie target, feeding details | ✅ |
| **Food delivery** – browse kitchens, menu (name + contact + price), place a one-off or weekly order portioned for the dog | ✅ |
| **Vets** – clinic list, link a clinic to a pet, emergency call | ✅ |
| **Appointments** – request → clinic approves in the dashboard → shared diagnosis, medicines and follow-up reminders flow back | ✅ owner side |
| Photo upload (pet + documents) | ⬜ wired for Storage buckets; screen hooks TODO |
| Push notifications for reminders | ⬜ `expo-notifications` installed; scheduling TODO |
| Subscriptions / paywall (RevenueCat) | ⬜ see `docs/ROADMAP.md` |
| Arabic / RTL | ⬜ |

## 4. How the three apps connect

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Short version: one Supabase
project, one `profiles.role` per account (`owner` / `vet` / `kitchen`), and RLS
that only lets a vet or kitchen see a pet when the owner has **linked** to their
clinic (`clinic_links`) or **ordered** from their kitchen (`orders`).

## 5. Project layout

```
app/                      Expo Router routes
  (auth)/sign-in.tsx
  (onboarding)/index.tsx
  (tabs)/                  Today · Passport · Health · Food · Vets · More
  food/[kitchenId].tsx    kitchen menu + ordering
  appointments/           list · book · [id] detail
components/ui.tsx          shared primitives (Card, Button, Chip, Field…)
constants/knowledge.ts     care plan, tests, heat, toxic-foods content
lib/
  supabase.ts             client
  database.types.ts        REPLACE with `npm run db:types` output
  queries.ts              all data access
  feeding.ts              portion / calorie calculator
  auth.tsx  pet.tsx  dates.ts
supabase/
  migrations/0001_init.sql
  seed.sql
theme.ts                   design tokens (light + dark)
```

## 6. Before you ship

- Run `npm run db:types` and delete the hand-written `lib/database.types.ts`.
- Turn email confirmation back on; add a real email sender (Supabase → Auth → SMTP).
- Add Apple Sign In (required by Apple if you offer any social login).
- Move `EXPO_PUBLIC_*` values into EAS secrets for builds.
- Read `docs/ROADMAP.md` for push, RevenueCat, storage screens and store submission.

> Educational tool, not veterinary advice. Confirm schedules and licensing with a
> vet and your local authority.
