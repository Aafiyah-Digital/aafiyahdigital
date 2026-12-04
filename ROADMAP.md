# Aafiyah Digital: master roadmap

Written 21 November 2026. This is the one page that ties everything together: the main website, the partner programme, Stripe, the clinic dashboard, hijama.bio (comment-to-DM) and WhatsApp. Each part has its own detailed plan in [plans/](plans/). Business details, prices, the client tracker and onboarding are in [business/](business/). **Every plan lives in this repo**; code lives in each part's own repo. Work on each part in **its own chat, opened in its own repo**, and point that chat at its plan here.

| Part | Repo | Detailed plan |
|---|---|---|
| Main site, partner programme, sales Stripe links | `~/Repositories/aafiyahdigital` (this repo: site, and `api/` for api.aafiyahdigital.com) | This file, section 2 |
| Clinic dashboard (Full System) | `~/Repositories/aafiyah-clinic-dashboard` | [plans/clinic-dashboard.md](plans/clinic-dashboard.md) |
| hijama.bio: biolink, comment-to-DM, Meta App Review | `~/Repositories/aafiyah-platform/hijama-frontend` and `aafiyah-backend` | [plans/hijama-bio.md](plans/hijama-bio.md) |
| Lead magnet (Meta ban checklist), blog, FREE directory listing page | `~/Repositories/aafiyahdigital` (+ small change in `client-sites/sunnahealing-uk-blog`) | [plans/lead-magnet-and-free-listing.md](plans/lead-magnet-and-free-listing.md) |
| Client sites | `~/Repositories/aafiyah-clients` | [business/onboarding.md](business/onboarding.md), tracker [business/CLIENTS.md](business/CLIENTS.md) |

---

## 1. Who owns what (so nothing clashes)

Each system has one job and owns its own data. Nothing shares a database.

| Thing | Owned by | Not in |
|---|---|---|
| Bookings, clients, health notes, payments, email and WhatsApp messages | **Clinic dashboard** (Cloudflare D1) | hijama.bio Supabase, aafiyah-dashboard |
| Instagram/Facebook connection, comment-to-DM, biolink | **hijama.bio** (Supabase + Lambda webhook) | Clinic dashboard |
| WhatsApp Business connection (later) | **Clinic dashboard** | hijama.bio |
| Partner sign-ups, clicks, referrals, fees | **api.aafiyahdigital.com** (D1 `aafiyah-partners`) | Anywhere else |
| Selling plans (Stripe Payment Links) | **Aafiyah's own Stripe account** | Clients' Stripe |
| Client deposits | **Each clinic's own Stripe account** | Aafiyah's Stripe |

**One Meta app** (the existing app, named "Aafiyah Digital", used by hijama.bio) is used for everything Meta-related, with permissions added in stages. Never create a second Meta app.

**The link between them:** comment-to-DM sends a booking link. The booking always lands in the clinic dashboard (`POST /api/book/{clinic-slug}`), whichever site it came from (client website, biolink, hijama.bio).

`~/Repositories/aafiyah-dashboard` is an old scaffold. Don't use it. Retire it once the clinic dashboard is live.

---

## 2. Partner programme + Stripe: go-live steps

The code is built and hidden from the live site (commit `e5a71f1`). The API at api.aafiyahdigital.com is already live for forms. These steps add the partner part.

### 2a. Decision first: deposits and partner fees

Growth and Full System are paid as a **50% deposit** through Stripe (£112 and £187 at launch prices). The balance is paid later. The webhook currently:
- works out the plan from the amount paid. Both deposits are under £199, so **both would be logged as Starter**. This must be fixed.
- pays 15% of **what Stripe took**, so a partner would only get 15% of the deposit.

**Decided 21 November 2026 and built:** the webhook identifies the plan from the Payment Link amount (a price table, `PRICES`, at the top of `api/src/partners.js`), and the fee is 15% of the **full plan price**. For Growth and Full System the fee waits until you click **Balance paid** in `/partner-admin`, and then the 14-day revision period. Starter becomes payable 14 days after payment. An amount not in the table is logged as "Unknown amount (check)" and flagged in your email. **Whenever you make new Payment Links (clients 6 to 10, full price), update `PRICES` to match.**

### 2b. Set up the database (you run these, in `~/Repositories/aafiyahdigital/api`)

```
npx wrangler d1 create aafiyah-partners
```
Copy the `database_id` it prints into `api/wrangler.jsonc` (replace `PASTE_DATABASE_ID_HERE`). Then:
```
npx wrangler d1 execute aafiyah-partners --remote --file=schema.sql
```

### 2c. Stripe webhook (Stripe Dashboard)

1. Test first. Turn on **Test mode**, then go to **Developers → Webhooks → Add endpoint**.
   - Endpoint URL: `https://api.aafiyahdigital.com/stripe/webhook`
   - Event: `checkout.session.completed` only.
2. Copy the endpoint's **signing secret** (starts `whsec_`).
3. Never paste it into chat. Store it:
   ```
   npx wrangler secret put STRIPE_WEBHOOK_SECRET
   ```
4. Create the admin password for `/partner-admin`:
   ```
   openssl rand -hex 32
   npx wrangler secret put ADMIN_TOKEN
   ```
   Keep it in your password manager.
5. Deploy the API: `npx wrangler deploy` (in `api/`).

### 2d. Test end to end (test mode)

1. Open the partners preview link, sign up as a test partner (trainer type, so it's active straight away), log in through the email link.
2. In Stripe test mode, make a test Payment Link for £74 (or use the Stripe CLI: `stripe trigger checkout.session.completed --add checkout_session:client_reference_id=<your-test-slug>`).
3. Pay with card `4242 4242 4242 4242`, any future date, any CVC.
4. Check: the sale appears in the test partner's dashboard and in `/partner-admin`, both emails arrive, the fee is right, and paying again with the same session doesn't double-count.
5. Self-referral check: paying with the partner's own email gives £0 fee.

### 2e. Switch to live

1. In Stripe **live mode**, add the same webhook endpoint, copy its live signing secret, and run `npx wrangler secret put STRIPE_WEBHOOK_SECRET` again.
2. Delete the test data: `npx wrangler d1 execute aafiyah-partners --remote --command "DELETE FROM referrals; DELETE FROM clicks; DELETE FROM tokens; DELETE FROM partners;"`
3. Launch the pages: everything partner-related (pages, footer link, homepage section, sitemap, llms.txt) sits on the `partners-preview` branch. From the repo root: `git switch site-redesign`, `git merge partners-preview`, then `npx wrangler deploy`.
4. Turn on **Allow promotion codes** on each live Payment Link if partners' students get a discount later.

### 2f. Running it each month

- When a Growth or Full System client pays the balance, click **Balance paid** on their row in `/partner-admin`.
- At the start of each month, open `/partner-admin`, download the Wise or PayPal payout file, upload it there to pay every owed fee at once, then click **Mark all paid**. Partners choose PayPal or Wise (Stripe payouts removed until Stripe Connect is set up).
- If a client gets a refund, mark that referral **void** before paying.
- When launch pricing ends: swap the Payment Links (6–10 links, then full price), regenerate the partner banners (they say "£74 limited time"), and turn on the student discount with `prefilled_promo_code`.

---

## 3. Stripe: everything in one place

| Use | Stripe account | Status |
|---|---|---|
| Selling plans: Starter in full, Growth and Full System deposits | Aafiyah's | **Live.** Payment Links limited to 5 payments each |
| Balances (other 50%) for Growth and Full System | Aafiyah's | Send a Stripe **invoice** when the client approves the site |
| Partner tracking | Aafiyah's (webhook) | Section 2 |
| Partner payouts | Aafiyah's (Stripe option), or PayPal / Wise | Partner picks Stripe, PayPal or Wise. **Stripe payouts need Stripe Connect (Express)**: you invite the partner by email, Stripe collects and keeps their bank details, and you send each fee as a transfer. Stripe charges a small fee per connected account and payout; check Connect pricing. Until it's set up, pay Stripe-choosing partners by hand. We never collect or store bank details |
| Hosting and care plans (monthly) | Aafiyah's | To do: a **subscription** Payment Link per care plan, before the first client's free hosting year ends |
| Clinic deposits (dashboard) | **Each clinic's own** | Version 1: clinic pastes its own Payment Link, plus "mark paid" by hand. Version 2: **Stripe Connect (Standard)**, so a clinic clicks "Connect Stripe" and paid deposits update the dashboard automatically |

---

## 4. Clinic dashboard (Full System)

Full plan: [plans/clinic-dashboard.md](plans/clinic-dashboard.md). Summary:

1. **Version 1 (email only, no Meta).** Cloudflare Workers + D1, magic-link login, bookings from client website forms, AWS SES emails (confirmation, 24-hour reminder, aftercare, check-in, review request), payments by link and "mark paid", Sunnah-day calendar. This is what is sold as "Clinic dashboard in early access".
2. **Proof:** dummy clinic + dummy one-page site + Stripe test card + SES sandbox. Tick the checklist in the dashboard plan.
3. **First real client** on it. Update the Offers page only if something changed.
4. **Version 2:** Connect Stripe (Stripe Connect), Connect WhatsApp (section 6), bookings from hijama.bio.

**AWS SES** is set up once for `aafiyahdigital.com`, in eu-west-2 (London), with a send-only IAM user. Steps are in the dashboard plan.

---

## 5. hijama.bio: comment-to-DM and Meta App Review

Full plan: [plans/hijama-bio.md](plans/hijama-bio.md). Summary:

1. **Back up** the uncommitted Meta connect work and export the Supabase schema.
2. **Check the connections** before changing code (Supabase paused? AWS login, page token, webhook settings, SES).
3. **Close the security gaps** (open email relay, unprotected Complete/Delete).
4. **Comment-to-DM per clinic** (needs your OK before any `handler.js` change).
5. **App Review with the minimum permissions** for comment-to-DM only. Test in **development mode** first with your own accounts (anyone with a role on the app).
6. **The DM's booking link** points to the clinic's booking page, and that booking lands in the clinic dashboard.

hijama.bio keeps its own small bookings dashboard for now. Clinics on the Full System use the clinic dashboard. Later, hijama.bio's booking pages send their bookings to the clinic dashboard too, so there is one bookings list.

---

## 6. WhatsApp automations (later, after both of the above)

**How it works:**
- A client messages the clinic, which opens a 24-hour window where any reply is free-form.
- Outside that window, only **pre-approved templates** can be sent:
  - **Utility** templates for reminders, confirmations and aftercare.
  - **Marketing** templates, such as "Sunnah days are open", cost more and need the client's consent.
- Meta charges **per template message**, a few pence each. Build that into the Full System or care plan price. Check Meta's current UK rate card before pricing.
- In the dashboard, WhatsApp is a second channel next to email: the same scheduled job sends the message, and delivery and read receipts come back by webhook.

**Testing on your own phone (free, no review):**
1. In the hijama.bio Meta app, add the **WhatsApp** product.
2. Meta gives you a free **test number**. Add up to **5 phone numbers** that can receive messages (yours plus a spare).
3. Send the default `hello_world` template, then create your own reminder template and send it from the dashboard.

**Going live for clinics:**
- Business verification of Aafiyah Digital in Meta Business Manager, if not already done.
- A **second App Review** in the same Meta app, for `whatsapp_business_messaging` and `whatsapp_business_management`. Keep it separate from the comment-to-DM review.
- In dashboard Settings, a **"Connect WhatsApp"** button opens Meta's Embedded Signup popup. This is a Facebook login used only to connect the account, not to log in to the dashboard. The clinic picks its number, and the dashboard stores the token.
- **Coexistence:** a clinic can keep using the WhatsApp Business app on the same number while the API sends automations. Confirm Meta's current rules at build time.

**Dashboard login stays as an email link.** Facebook is only used for "Connect" buttons, so a clinic without Facebook can still use the dashboard, and a Meta outage never locks anyone out.

---

## 7. Professional WhatsApp setup (do now, free, by hand)

This is sold as "WhatsApp quick replies & away messages set up". Do it for Aafiyah's own number and for each client. Use the **WhatsApp Business app** on a number that isn't anyone's personal number.

- [ ] **Profile:** business name, logo, category Health/Medical, short description (treatments, area, sisters or brothers), address or service area, hours, email, website, Instagram.
- [ ] **Greeting message:** "Assalamu alaikum, thank you for messaging [Clinic]. Send the treatment and date you'd like and [name] will reply the same day, in sha Allah."
- [ ] **Away message** for outside hours: "JazakAllah khair for your message. We're closed right now and will reply in the morning, in sha Allah."
- [ ] **Quick replies:** `/prices`, `/book`, `/aftercare`, `/location`, `/health` (pre-session health questions).
- [ ] **Labels:** New enquiry, Booked, Deposit paid, Follow up, Review asked.
- [ ] **Catalogue:** each treatment with its price and duration.
- [ ] **Short link and QR code:** `wa.me/44…` with a pre-filled message, for the site, biolink, cards and flyers.
- [ ] Optional: Meta Verified (paid monthly) for a verified badge.

---

## 8. Order of work

| # | What | Where | Who |
|---|---|---|---|
| 1 | ~~Decide the deposit/fee rule (2a), fix the webhook~~ Done | `aafiyahdigital/api` | Done |
| 2 | Partner DB, Stripe webhook, secrets, test, go live (2b–2e) | `aafiyahdigital/api` | You run, Claude guides |
| 3 | Professional WhatsApp for Aafiyah and Zaytoon (7) | Phone | You |
| 4 | hijama.bio steps 0–2: back up, check connections, security fixes | `hijama-frontend` chat | Claude, with your OK per step |
| 5 | Dashboard decisions, then build steps 1–3 (login, bookings in, SES email) | `aafiyah-clinic-dashboard` chat | Claude, you do AWS/Cloudflare clicks |
| 6 | hijama.bio comment-to-DM per clinic, test in development mode | `hijama-frontend` chat | Claude, OK before `handler.js` |
| 7 | Dashboard build steps 4–7 and the full proof checklist | `aafiyah-clinic-dashboard` chat | Claude |
| 8 | Submit hijama.bio App Review (minimum permissions) | Meta | You, Claude preps the recordings and notes |
| 9 | First Full System client on the dashboard | All | Both |
| 10 | Version 2: Stripe Connect, WhatsApp test number, then WhatsApp review | `aafiyah-clinic-dashboard` + Meta | Both |

Steps 3, 4 and 5 can run side by side in separate chats.

## 9. Future: book-now.bio (white-label, not now)

Added 28 November 2026. **Right now there is only hijama.bio, and the goal is to launch it.** Nothing below is to be built yet.

- The long-term idea: the hijama.bio app becomes **book-now.bio**, a platform for service businesses. **hijama.bio is the first white-label brand on it.** Later brands could be, for example, `dentists.bio` or `oxford.bio`.
- The Meta app is named **Aafiyah Digital**, which is brand-neutral, so it can serve future brands without a rename.
- It's fine if white-label takes extra work later. Don't slow down the hijama.bio launch or Meta App Review for it.
- Cheap habit for new code: where it costs nothing extra, avoid hard-coding "hijama" into new tables, routes and text.
- Still to decide later: who runs each brand (Aafiyah only, or partners), and whether the clinic dashboard becomes the book-now.bio back office.

## Rules that apply everywhere

- Never paste keys or secrets into chat or code. Use `npx wrangler secret put`.
- Don't edit `aafiyah-backend/aafiyah-meta-webhook/handler.js` without an explicit OK.
- `/privacy`, `/terms`, `/data-deletion` URLs never move. They are the URLs given to Meta.
- Health notes are UK GDPR special category data. Bank details are never collected or stored.

## Client approval flow (built 2026-11-24)
- Paid questionnaire creates a client in /partner-admin (Clients). Build, paste preview link, Send for approval.
- Client reviews at /approve (private link): request changes, or approve (+ pay 50% balance via Stripe Payment Link, client_reference_id=bal-<id>).
- Webhook marks paid, unlocks partner fee, emails "Go live". Mark live in admin emails the client their live link.
- Cron 09:00 UTC: reminders day 7 and day 13; admin flags 30+ days (close under terms).
- TODO: balance Payment Links (Growth £112, Full System £187; later £149.50/£249.50), redirect to https://aafiyahdigital.com/approve?paid=1, then add to BALANCE_LINKS in api/src/clients.js.
- Approval links are signed with ADMIN_TOKEN: rotating it cancels all open links (use Send again).
