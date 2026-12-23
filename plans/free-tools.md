# Free Hijama tools for therapists (aafiyahdigital.com/tools)

Written 23 December 2026. Nothing built yet. Free tools for Hijama therapists that bring in emails (listmonk) and lead to paid websites, Featured listings and later the clinic dashboard.

## The idea in one line

Free tools therapists use every month, with no login and no patient data. Their email gets them extras. Later, the clinic dashboard gets a free tier that does the client tracking.

## What is in it, and what is not

| Part | In? | Why |
|---|---|---|
| Sunnah days planner (17/19/21, moon-sighting offset, fasting days) | Yes, phase 1 | Used every month, best Pinterest topic, no data |
| Sunnah days graphic maker (Story, post, pin) | Yes, phase 1 | Spreads the Aafiyah name every month |
| WhatsApp message templates (copy + open in WhatsApp) | Yes, phase 1 | Daily use, no data, becomes part of the Starter Kit |
| Starter Kit (Canva templates + 2 PDFs) | Yes, phase 2 | Already planned in pinterest-blog-channels.md section 5 |
| Client list / "due for Hijama" alerts | Later | This is the clinic dashboard's free tier, not a separate app. Health data. |
| Body points chart with benefits | No | Health-claims risk, hadith grading arguments |
| Ruqyah / adhkar reader | No | Belongs on SunnaHealing or the Hijama & Ruqyah pack |
| Featured listing unlocks app features | No | Keeps the directory and software prices separate |

## Phase 1: the tools (small build)

Static pages on the existing site, same CSS and JS. No database, no login. Settings are saved in the therapist's own browser (localStorage).

### 1. Sunnah days planner: `/tools/sunnah-days`

- Next 3 months of Hijama Sunnah days (17th, 19th, 21st), with the weekday and the Gregorian date.
- Moon-sighting toggle: -1 / 0 / +1 day. Default 0 (Umm al-Qura calendar, the same one the site already uses in `site.js`). Remembered in the browser.
- Countdown to the next Sunnah day.
- Optional layer: Sunnah fasting days (Mondays, Thursdays, 13th/14th/15th). Shown as information only, no health advice.
- "Add to my calendar" (.ics file download with the dates).
- Public page, indexed, so Pinterest and Google can send people to it. A month page per Hijri month is possible later (`/tools/sunnah-days/rajab-1448`) for "Hijama Sunnah days [month]" searches.

### 2. Sunnah days graphic maker (on the same page)

- Therapist types: clinic name, area, WhatsApp number or booking link, and picks a colour (or one of 4 presets: pink, emerald and gold, olive, black and gold).
- Makes 3 sizes in the browser (canvas, nothing uploaded): Instagram Story 1080×1920, post 1080×1350, Pinterest pin 1000×1500.
- Free download has a small "Made with Aafiyah Digital" line at the bottom.
- **Email unlock:** enter email to get the clean version (no line) **and** a monthly email "Your Sunnah days graphic for [month] is ready" with a link back to the tool. This is the main email hook and brings them back every month.

### 3. WhatsApp templates: `/tools/whatsapp-templates`

- Therapist fills their details once (clinic name, address, parking note, deposit and cancellation policy, Google review link). Saved in the browser.
- Templates by group, with the details filled in. Client name, date and time typed when used:
  - Booking confirmed
  - 24-hour reminder
  - Before your session (light meal, water, loose clothing)
  - Aftercare (general, no medical claims)
  - Next-day check-in
  - Review request
  - Sunnah days are open (for clients who asked to hear about them)
- Buttons: **Copy** and **Open in WhatsApp** (`https://wa.me/?text=...`, or `wa.me/<number>?text=` if a client number is typed). Nothing is sent automatically and no client data is stored.
- Bottom of the page: "Tired of sending these one by one? The Full System sends reminders, aftercare and review requests for you" leading to /offers.
- Wording is reviewed by the user before going live.

### Email capture (all tools)

- One small form: first name, email, optional tips tick (same wording style as the free listing), Turnstile.
- New API route `POST /tools-signup` in `api/src/index.js`, copying the `POST /listing` pattern: R2 backup + listmonk subscribe.
- listmonk list: **"Tools users"** (single opt-in, they asked for the graphic and monthly email). Tips tick also adds them to "Aafiyah tips" (double opt-in).
- Attributes: tool used, clinic name, area, practice type, source/UTM.
- After sign-up, offer the free directory listing (`/free-listing`).

### Monthly email (listmonk campaign)

- Sent a few days before the 17th each Hijri month to "Tools users".
- Content: the 3 dates, link to make this month's graphic, 1 booking tip, 1 small offer (free listing, Featured, or website).
- Written once as a template; the user sends it monthly (or Claude prepares it each month).

## Phase 2: Starter Kit

As planned in `plans/pinterest-blog-channels.md` section 5. The WhatsApp templates from phase 1 become the "booking policy wording" and aftercare pieces. Download page links to the tools.

## Phase 3 (later): free tier of the clinic dashboard

Only after the paid dashboard (`plans/clinic-dashboard.md`) works. Free tier = up to ~20 clients, visit dates, "due for Hijama" list (30/60/90 days) with an "Open in WhatsApp" invite button. No health notes on the free tier. Upgrade = full dashboard with automatic reminders. Needs login, database, data agreement, so it is a big build. Not now.

## Funnel

1. Pinterest / Threads / LinkedIn / Google: "Hijama Sunnah days [month]", "Hijama aftercare message", "Hijama WhatsApp templates".
2. Tool page, used free.
3. Email for the clean graphic and monthly reminder, into listmonk.
4. Thank-you step: free directory listing.
5. Monthly email: dates + tip + offer (Featured £49, website from £74).
6. Template page banner: Full System for automatic reminders.

## Pinterest

- Boards: Aafiyah "Hijama Sunnah Days" and "Free Templates for Hijama Therapists" link to the tools. "Hijama Business Tips" gets the WhatsApp templates pin.
- Pins: "Hijama Sunnah days [month] 1448 + free graphic maker", "7 WhatsApp messages every Hijama therapist needs", "Free Sunnah days Instagram Story for your clinic".
- Links use `?utm_source=pinterest&utm_medium=social&utm_campaign=<board>`.

## Rules

- No patient data stored on our side in phase 1. Everything typed stays in the therapist's browser.
- No health claims in templates or pins (same as the do-not-pin list).
- Fasting days shown as dates only.
- Moon sighting: say clearly that dates follow Umm al-Qura and the toggle is for local sighting.

## Size

- Phase 1 is small: 2 static pages, a canvas graphic maker, 1 API route, 1 listmonk list, 1 email template. Roughly 2–4 working sessions with Claude, plus the user's review of wording.
- Phase 2 depends on the user's Canva work.
- Phase 3 is big (it is the dashboard).

## Checklist

- [ ] listmonk live (lists, templates, API vars)
- [ ] Wording: WhatsApp templates (user reviews)
- [ ] `/tools/sunnah-days` planner + offset + fasting layer + .ics
- [ ] Graphic maker (3 sizes, 4 presets, watermark)
- [ ] `/tools/whatsapp-templates`
- [ ] `POST /tools-signup` + "Tools users" list + clean-graphic unlock
- [ ] Monthly Sunnah days email template
- [ ] Add `/tools` to nav/footer, sitemap.xml, llms.txt
- [ ] Pins: 3 to start
- [ ] Starter Kit (phase 2)
- [ ] Dashboard free tier (phase 3, after dashboard)
