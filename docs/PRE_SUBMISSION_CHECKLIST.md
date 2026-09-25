# Pre-submission checklist

Work top to bottom. Each phase ends with a ✋ checkpoint — finish it, then continue.

---

## Phase 0 — Accounts (start now, they verify slowly)

- [ ] Apple Developer Program paid & "Membership: Active" (developer.apple.com) — $99/yr
      - Individual = fast. Company = needs a D-U-N-S number first (request at developer.apple.com/enroll → 1–2 weeks).
- [ ] Google Play Console account paid & identity verified (play.google.com/console) — $25 once
- [ ] Expo account created (expo.dev) — free
- [ ] Domain purchased (Cloudflare Registrar / Namecheap / Porkbun) — ~$12/yr
- [ ] A business email you can receive: `support@<yourdomain>` and `review@pugpassport.app` (or use `@<yourdomain>`)

✋ **Checkpoint 0:** all four accounts exist and the domain is bought.

---

## Phase 1 — Website live

- [ ] `pug-passport-site.html` deployed to Cloudflare Pages or Vercel (free)
- [ ] Custom domain attached; HTTPS working
- [ ] These URLs load: `https://<yourdomain>/` , `/privacy` , `/terms` , `/support`
- [ ] In the privacy policy & terms: replaced `[COMPANY]`, `[EMAIL]`, `[JURISDICTION]`, `[DATE]`
- [ ] `support@<yourdomain>` inbox works (test it)

✋ **Checkpoint 1:** send yourself the three URLs; they all open.

---

## Phase 2 — App is submission-ready

- [ ] `assets/icon.png` looks right (open it) — replace with a designed one if you want
- [ ] `npx expo start` runs; sign up, add a pug, click through every tab with no red screen
- [ ] Supabase → Authentication → **"Confirm email" turned ON**
- [ ] Supabase → Authentication → SMTP configured (Resend free tier) so confirmation emails send
- [ ] Supabase → Authentication → **Site URL** = `pugpassport://` and Redirect URLs include `pugpassport://*`
- [ ] Ran `supabase/migrations/0001_init.sql` on this project (done) — and `seed.sql` if you want sample clinics
- [ ] Created the **reviewer demo account** in the app: sign up as `review@pugpassport.app`, add a pug named "Demo", link the sample clinic, add a couple of records. Put the password in `docs/STORE_LISTING.md`.
- [ ] `app.json` → `version` is `1.0.0` (bump from 0.1.0)
- [ ] Decided final bundle ID / package (currently `com.pugpassport.app`) — cannot change after first submit

✋ **Checkpoint 2:** the demo account shows data on every screen.

---

## Phase 3 — Build

- [ ] `npm i -g eas-cli`
- [ ] `eas login`
- [ ] `eas init` (writes the Expo projectId into app.json)
- [ ] `eas env:create --environment production --name EXPO_PUBLIC_SUPABASE_URL --value "https://fbongfrsbvtlhkidbank.supabase.co"`
- [ ] `eas env:create --environment production --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "<the eyJ... key>"`
- [ ] `eas build --platform all --profile production` → let EAS create signing keys → wait 20–40 min
- [ ] Both builds show "finished" on expo.dev

✋ **Checkpoint 3:** you have an iOS build and an Android build on expo.dev.

---

## Phase 4 — Test on devices

- [ ] `eas submit --platform ios --latest` → appears in App Store Connect → TestFlight
- [ ] `eas submit --platform android --latest` → appears in Play Console → Internal testing
- [ ] Installed on your own phone via TestFlight / Play internal link
- [ ] Invited 5–20 pug owners; collected feedback for ~1 week
- [ ] Fixed issues → `eas build` again → re-submitted

✋ **Checkpoint 4:** at least 3 people other than you have used it and nothing is broken.

---

## Phase 5 — Store listings + submit

**App Store Connect**
- [ ] New app created (name, bundle ID, SKU, primary language)
- [ ] Screenshots uploaded: 6.7" iPhone (1290×2796) required; 6.5" (1242×2688) recommended; 12.9" iPad if `supportsTablet`
- [ ] Description, subtitle, promotional text, keywords, category (Lifestyle)
- [ ] Support URL, Marketing URL, Privacy Policy URL
- [ ] Age rating questionnaire done
- [ ] App Privacy labels filled (see STORE_LISTING.md)
- [ ] Build attached, "Sign-In required" → reviewer notes + demo account pasted
- [ ] **Submit for Review**

**Google Play Console**
- [ ] App created; store listing text + screenshots (phone: min 2, 1080×1920+; 7" + 10" tablet optional)
- [ ] Feature graphic 1024×500
- [ ] Content rating questionnaire done
- [ ] Data safety form done (see STORE_LISTING.md)
- [ ] Privacy Policy URL added
- [ ] Target audience & content set
- [ ] Countries selected (UAE, KSA, QA, KW, BH, OM)
- [ ] Promote internal build → **Production** → **Send for review**

✋ **Checkpoint 5:** both stores say "In Review" / "Pending review".

---

## Phase 6 — Review → live

- [ ] Apple result (24–72h). If rejected: read Resolution Center, fix, reply or resubmit.
- [ ] Google result (few hours – 7 days for a new account).
- [ ] Approved → choose "Release now".
- [ ] Both listings public; download links work.
- [ ] Update the website with the real App Store / Play badges + links.

🎉 **Live.**

---

## After launch (not blockers)
- Photo upload screens · push notifications (Supabase Edge Function + Expo Push) · RevenueCat paywall · Sentry · analytics · Arabic/RTL. See `docs/ROADMAP.md`.
