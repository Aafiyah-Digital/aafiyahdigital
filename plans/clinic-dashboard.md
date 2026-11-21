# Aafiyah Clinic Dashboard: plan

Written 21 November 2026. Nothing is built yet. The code goes in `~/Repositories/aafiyah-clinic-dashboard`; this plan lives in the master repo (`~/Repositories/aafiyahdigital/plans/`), so tick the boxes here. This is the plan to build the clinic dashboard sold on aafiyahdigital.com as part of the "Full System" plan, and to prove it works end to end before any client uses it.

## What it is, and what it is not

- **It is** the clinic's own back office: bookings, clients, payments, automatic emails and settings. It's what the demo at https://dashboard.aafiyahdigital.com shows.
- **It is not** the hijama.bio app (`~/Repositories/aafiyah-platform/hijama-frontend`). That app handles Instagram/Facebook comment-to-DM and goes through Meta App Review. This dashboard uses **no Meta permissions**, so it **never needs Meta App Review**. It can be built and tested completely on our own accounts.
- **Separate code and separate database.** Nothing here touches the hijama.bio code, its Supabase or the webhook. Later the two link up by clinic slug: a comment-to-DM sends the person a booking link, and that booking lands in this dashboard.
- **Not `~/Repositories/aafiyah-dashboard`.** That is an older general scaffold. Leave it alone and retire it later.

## What we have promised (must match the website)

From the Offers page, the Services page and the demo:

| Promise | Where it's promised | In this build |
|---|---|---|
| Every booking in one place, with Sunnah-day slots you open and close yourself | Services | Yes |
| Client records: visit history, health notes, aftercare | Services | Yes |
| Payments: deposits, paid and unpaid at a glance, payment reminders | Services | Yes |
| Automatic email confirmations, 24-hour reminders, aftercare, Google review requests | Offers (Full System), Services | Yes |
| Branded with the clinic's logo and colours, works on phone and laptop | Services | Yes |
| Treatments and prices, availability | Demo (Settings) | Yes |
| WhatsApp quick replies and away messages set up | Offers | Done by hand in the client's WhatsApp Business app, not in code |
| Automatic WhatsApp messages | Offers: "Soon" | **Not in this build** |
| Instagram/Facebook comment-to-DM | Offers: "Soon" | **Not here.** It belongs to the hijama.bio app. |
| "Clinic dashboard in early access" | Offers | This build is the early-access version |

The demo shows two extra automations: a "check-in next morning" email and a "Sunnah days are open" email to past clients. Include the check-in. The "Sunnah days open" email is marketing, so it may only go to clients who ticked a consent box. Build it last, or leave it out of version 1.

## Recommended stack (confirm before building)

Everything else Aafiyah runs is on Cloudflare, so this uses the same stack:

- **Cloudflare Workers.** One Worker serves the dashboard pages and the API, at `app.aafiyahdigital.com` or `clinic.aafiyahdigital.com` (to decide).
- **Cloudflare D1** (SQLite) as the database. It's free at this size and doesn't pause like Supabase's free tier.
- **Cloudflare Cron Triggers** run every 15 minutes to send the emails that are due (reminders, aftercare, check-ins, review requests).
- **AWS SES** sends the email. The Worker calls the SES v2 API, signed with `aws4fetch`, using an IAM user that can **only** send email. Its keys are stored with `wrangler secret put`.
- **Login** is a magic link by email, the same pattern as the partner dashboard in `~/Repositories/aafiyahdigital/api/src/partners.js`. There are no passwords to store.
- **Payments** use the clinic's own Stripe Payment Links for deposits. A Stripe webhook marks a booking paid. The clinic can also mark paid by hand for cash or bank transfer.
- **Frontend:** plain HTML and JS, or a small framework, with the clinic's colours applied from settings, built mobile first.

## Health data (UK GDPR): must be right from day one

Health notes are "special category" data.

- The clinic is the **controller** and Aafiyah Digital is the **processor**. Sign a short data processing agreement with each Full System client.
- Store as little as possible. Health notes are only visible to the logged-in clinic owner.
- Every query is filtered by `clinic_id` taken from the session, never from the request.
- Keep an audit log of logins and data exports.
- The booking form shows a privacy notice and a consent tick box.
- Delete or export on request; this links to the existing /data-deletion process.
- Back up D1 (Time Travel, plus a weekly export).

## Data model (first draft)

- `clinics`: id, slug, name, owner email, brand colours, logo, timezone, sender name, reply-to email, Google review link, Stripe link
- `users`: id, clinic_id, email, role (owner). `sessions`, `login_tokens`: hashed tokens, like the partner system
- `treatments`: id, clinic_id, name, minutes, price, active
- `availability`: clinic_id, weekday hours, plus open and closed dates (Sunnah days and others)
- `clients`: id, clinic_id, name, phone, email, consent flags, created_at
- `bookings`: id, clinic_id, client_id, treatment_id, date, time, sunnah_day (yes/no), status (requested, confirmed, completed, cancelled, no-show), deposit status, amount, source (website, biolink, manual, hijama.bio), cancel token
- `health_notes`: id, clinic_id, client_id, booking_id, text, created_at
- `messages`: id, clinic_id, booking_id, type (confirmation, reminder, aftercare, check-in, review, payment reminder), send_at, sent_at, status, error
- `templates`: clinic_id, type, subject, body. Defaults are provided; the clinic can edit them.
- `audit_log`

## How bookings get in

1. **Client website form** (the Astro sites in `~/Repositories/aafiyah-clients`). The site sends the booking to `POST /api/book/{clinic-slug}`, with rate limiting, a honeypot and validation. The booking appears in the dashboard, and the confirmation email goes out. The WhatsApp option stays as well: Starter sites keep WhatsApp only, and Full System sites get the form plus WhatsApp.
2. **Manual entry** in the dashboard, for phone and WhatsApp bookings.
3. **Later:** biolink and hijama.bio booking links.

## Build order

1. **Foundation:** repo, Worker, D1 schema, magic-link login, one clinic, Settings (treatments, hours, brand).
2. **Bookings in:** a public booking endpoint plus a **dummy test site** (a copy of the one-page template pointing at a test clinic). A booking from the dummy form shows up in the dashboard.
3. **Email:** set up SES (below), then send the confirmation on booking, plus cancel and add-to-calendar links.
4. **Scheduled emails:** a cron job sends the 24-hour reminder, aftercare after the session, the next-morning check-in and the Google review request. Each email is logged in `messages`.
5. **Dashboard screens:** Today, Bookings (list and Sunnah-day calendar, open and close days), Clients (history, notes), Payments, Automations (turn each on or off, edit text, preview, log), Settings.
6. **Payments:** a Stripe deposit link, a webhook that marks the booking paid, an unpaid filter and a payment-reminder email.
7. **Hardening:** checks that each clinic only sees its own data, rate limits, the audit log, backups, error alerts to the owner's email.
8. **Swap the demo:** dashboard.aafiyahdigital.com keeps the static demo, and the sales copy is updated if anything changed.

## AWS SES setup (owner does the clicks, Claude guides)

1. Pick a region, eu-west-2 (London), the same as the webhook.
2. Verify the domain `aafiyahdigital.com` in SES, add the DKIM records in Cloudflare DNS, and set up SPF and DMARC.
3. Choose a sender, for example `bookings@aafiyahdigital.com`, with the display name set to the clinic's name and reply-to set to the clinic's own email.
4. New SES accounts start in the **sandbox**, where they can only send to verified addresses. That's fine for testing: verify your own test inboxes.
5. Request **production access**: say the emails are transactional only (booking confirmations, reminders, aftercare), sent to people who booked, with bounce and complaint handling.
6. Create an IAM user with only `ses:SendEmail` permission, and store its keys as Worker secrets.
7. Set up an SNS topic for bounces and complaints, so that bad addresses are marked and not emailed again.

## Proof it works: test plan with a dummy clinic

Use a test clinic ("Aafiyah Test Clinic"), the dummy test site, Stripe **test mode** (card 4242 4242 4242 4242) and SES sandbox inboxes. Tick every item before a real client goes on it.

**Login and safety**
- [ ] The magic link logs in; the link only works once and expires after 30 minutes.
- [ ] With 2 test clinics, clinic A cannot see clinic B's bookings, clients or notes, even by changing IDs in the URL or API.
- [ ] Logged out, every dashboard page and API sends you to the login page.

**Booking**
- [ ] Booking on the dummy site on a Sunnah day appears in the dashboard within seconds, with the treatment, date, time and source "website".
- [ ] A booking on "another day" also works. A closed day can't be booked.
- [ ] The spam honeypot and rate limit block a flood of fake submissions.
- [ ] A manual booking added in the dashboard works.

**Emails** (check the real inbox for each)
- [ ] The confirmation arrives straight away, with the clinic's name, date, time and a cancel link.
- [ ] The cancel link cancels the booking, and the dashboard shows it as cancelled.
- [ ] The 24-hour reminder arrives. Test by booking for tomorrow, or with a test-only "run scheduled emails now" button.
- [ ] Aftercare is sent after the booking is marked completed.
- [ ] The next-morning check-in arrives.
- [ ] The review request arrives with the clinic's Google review link.
- [ ] Turning an automation off stops it; edited email text is used.
- [ ] Every email shows in the Automations log as sent or failed, with the reason.
- [ ] A bounce (SES simulator address `bounce@simulator.amazonses.com`) is recorded and that address is not emailed again.

**Payments**
- [ ] Paying the deposit with the Stripe test card marks the booking paid.
- [ ] Unpaid bookings show in Payments, and the payment reminder email sends.

**Phone and branding**
- [ ] Every screen works at phone width.
- [ ] Changing the clinic's colours and logo shows up in the dashboard and in the emails.

**Recovery**
- [ ] A D1 backup restores.
- [ ] An error alert reaches the owner's email.

## How this fits with Meta App Review

- This dashboard **does not need App Review**. Build and test it completely now.
- In the hijama.bio Meta app, comment-to-DM can be tested in **development mode** with your own accounts (anyone with a role on the app: admins, developers, testers) before review. App Review is only needed for **other people's** pages.
- Only once both work on your own accounts: submit hijama.bio for review with the minimum permissions, then link comment-to-DM to this dashboard's booking link.
- Automatic WhatsApp is later. It needs its own Meta review, business verification and per-message costs. It would be added here as another message type next to email.

## Version 2: Connect buttons (after version 1 is proven)

Login always stays as an email link. Facebook is only used for "Connect" buttons in Settings, so a clinic without Facebook can still use the dashboard.

- **Connect Stripe** with Stripe Connect (Standard). The clinic links its own Stripe account, and one platform webhook marks deposits paid for every clinic.
- **Connect WhatsApp** with Meta's Embedded Signup, using the **existing hijama.bio Meta app** (never a second app). The dashboard stores the WhatsApp token, encrypted, per clinic.
  - Test first with Meta's free test number and up to 5 of your own phone numbers. That needs no review.
  - Templates: utility templates for reminder, confirmation and aftercare; marketing templates (with consent) for "Sunnah days are open".
  - Going live needs a second App Review for `whatsapp_business_messaging` and `whatsapp_business_management`, separate from the comment-to-DM review.
- **Instagram/Facebook stays in hijama.bio.** Its comment-to-DM sends a booking link, and the booking arrives here through `POST /api/book/{clinic-slug}` with source `hijama.bio`.

The full map of who owns what is in `~/Repositories/aafiyahdigital/ROADMAP.md`.

## Decisions needed from the owner

1. The stack above (Cloudflare Workers + D1 + SES), or something else?
2. The address: `app.aafiyahdigital.com` or `clinic.aafiyahdigital.com`?
3. Should emails come from `bookings@aafiyahdigital.com` with the clinic's name and reply-to (simple), or from each clinic's own domain (more setup per client)?
4. Should version 1 include the "Sunnah days are open" email to past clients, which needs consent, or leave it for later?
