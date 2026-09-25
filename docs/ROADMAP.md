# Roadmap — from this scaffold to the store

Ordered by what unblocks the most.

## 1. Finish the data screens (1–2 weeks)
- Pet **edit** form (name, dob, sex, microchip, licence, insurance) → `updatePet`.
- Photo upload: `expo-image-picker` → resize → `supabase.storage.from('pet-photos').upload` → save public URL on `pets.photo_url`. Same for `documents` into the private `pet-docs` bucket (signed URLs to read).
- Documents vault screen (list + add).
- Manual reminders CRUD (add/complete) on Today + More.
- Food: 10-day switch tracker (`food_profiles.new_food` / `transition_start`), delivery subscription pause/cancel (`updateOrderStatus`).

## 2. Push notifications (3–4 days)
- `expo-notifications`: ask permission after onboarding.
- On write of a `reminders` row (or a vaccination `next_due`), schedule a local notification for `due_at`.
- Server-side option: a Supabase Edge Function on a cron that pushes via Expo Push API for reminders due tomorrow — needed so notifications fire when the app is closed and after a vet adds a follow-up from the dashboard. Store the Expo push token on `profiles`.

## 3. Real types + hardening (2–3 days)
- `npm run db:types`, delete the hand-written `lib/database.types.ts`.
- Replace ad-hoc `useState`/`useEffect` loads with **@tanstack/react-query** (caching, retries, `invalidateQueries` after writes). Optional but pays off fast.
- Error boundary + toast component instead of `Alert.alert` everywhere.
- Sentry (`@sentry/react-native`).

## 4. Auth for the stores (2–3 days)
- Add **Apple Sign In** (`expo-apple-authentication`) — Apple requires it if you offer Google/any social login.
- Add Google sign-in.
- Turn on email confirmation; configure SMTP in Supabase (Resend/Postmark).
- Deep-link the confirmation + password-reset flows (`scheme: pugpassport`).

## 5. Subscriptions — RevenueCat (1 week)
- `react-native-purchases` + RevenueCat project; products in App Store Connect and Play Console (auto-renewable, AED 24.99/mo, AED 199/yr, 7-day trial).
- Entitlement `premium`; gate: vet finder, delivery, document scans, heat guidance, printable summary, multi-pet.
- RevenueCat webhook → Supabase Edge Function → write `subscriptions` (add the table) so the dashboards and server logic can see entitlement too.
- Apple/Google take 15% under $1M/yr (enrol in Apple Small Business Program).
- Do **not** bill the subscription through Stripe/Airwallex on iOS — Apple requires IAP. Stripe/Airwallex are for the marketing site and kitchen payouts.

## 6. Content credibility (parallel)
- Get 1–2 licensed GCC vets to review `constants/knowledge.ts` and put their names in the app.
- Replace sample clinics/kitchens with verified real ones (or onboard them via the Partners dashboard).

## 7. Ship (1–2 weeks)
- App icon + splash (`assets/`), `expo prebuild` → `eas build` → TestFlight + Play internal testing with 20–30 pug owners.
- App Store privacy nutrition labels (email, pet data, coarse location for vet finder).
- Store listing: name, subtitle, keywords, screenshots. Lead with heat safety + never-lose-records + relocation.
- Company: UAE free-zone licence; Apple Developer org (needs a D-U-N-S number — request early); Google Play ($25 once).

## 8. Partners dashboard as real code
Port the HTML prototype to React + Vite + `@supabase/supabase-js` (or Next.js).
Same Supabase project, `profiles.role in ('vet','kitchen')`, RLS already covers it.
See `docs/ARCHITECTURE.md` for the exact tables each role writes.
