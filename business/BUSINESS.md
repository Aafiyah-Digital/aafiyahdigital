# Aafiyah Digital: how the business works

Everything about the business in one place: what we sell, to whom, at what price, how we build it and the rules we keep. Read this before starting any client work. Update it when something changes.

Last updated: 21 November 2026.

## What we are

Aafiyah Digital builds websites, Sunnah-day booking systems, WhatsApp booking forms and clinic dashboards for Hijama therapists and Islamic wellness businesses. Sites are fast, SEO-ready and built in the client's own colours, fonts and photos. They are not off-the-shelf templates.

- Website: https://aafiyahdigital.com
- Email: hello@aafiyahdigital.com
- WhatsApp: +44 7581 047296
- Instagram: @aafiyahdigital
- Based in the UK. Clients in the UK, USA and Europe only.

## Who we sell to

The launch focus is Hijama, for both sisters and brothers (female and male practitioners):

- mobile Hijama therapists who travel to clients;
- Hijama and cupping clinics;
- Islamic wellness and Prophetic medicine businesses.

We broaden to all Islamic wellness practices once there are 3 to 5 real client sites to show.

## Why clients pick us

- **The founder knows the trade.** They were a mobile Hijama therapist and teacher. For over 13 years they ran SunnaHealing UK, selling Prophetic medicine worldwide through Amazon, Etsy, eBay and its own store. SunnaHealing UK now makes Hijama content (blog, social media, digital products) and is building a worldwide Hijama directory. They are also a full-stack developer and marketer, and AWS certified.
- **Sunnah-day booking.** Booking is built around the 17th, 19th and 21st of the Hijri month. Dates are worked out from the Umm al-Qura calendar, and the site shows the current Hijri month only, because moon sighting decides the next one.
- **Bookings arrive ready.** A WhatsApp booking form opens WhatsApp with the client's name, treatment, Sunnah day, time and health notes already written.
- **Their brand, not a template.** Their colours, fonts and photos. Brothers' sites and sisters' sites are styled differently.
- **Fast turnaround.**

## Plans and prices (GBP)

| Plan | What's in it | First 5 clients | Clients 6 to 10 | Full price | Turnaround |
|---|---|---|---|---|---|
| Starter | One-page site, WhatsApp booking, branded biolink | £74 | £99 | £199 | 3 to 5 working days |
| Growth | Up to 6 pages, calendar booking with confirmations and reminders, Google Business setup, biolink | £224 | £299 | £599 | 7 to 10 working days |
| Full System | Everything in Growth, plus a clinic dashboard and automatic email reminders, aftercare and review requests | £374 | £499 | £999 | 2 to 3 weeks |

- **Launch pricing.** The first 10 clients pay half price. The first 5 get a further 25% off, in return for a Google review, a testimonial and permission to use their site as a case study. There is no end date: the site says "launch pricing, ends soon", and the founder ends it when she decides.
- **Payment.** Starter is paid in full upfront. Growth and Full System take a 50% deposit, with the other 50% due when the client approves the finished site. Sites go live only after final approval.
- **Revisions.** Unlimited on the agreed pages, during the build and for 14 days after the first preview.
- **Turnaround** starts when we have the client's content.
- **Biolink** is always included with a website. It is never sold on its own.
- **SunnaHealing UK directory:** every website client gets their first year as a Featured listing (founding price £69 a year) in the SunnaHealing UK Hijama directory. Featured listings show first. SunnaHealing UK posts the directory and the Sunnah dates all month on its blog and socials. Shown as "Coming soon" on the site until the directory opens. Still to decide: the Zaytoon freebie, and the price after year one.
- **Google Business setup** is free with Growth and Full System, and £49 with Starter.

### Stripe payment links (first-5 prices)

- Starter £74, paid in full: https://buy.stripe.com/5kQ5kF7aM2uAcXg7WO0x200
- Growth £112 deposit: https://buy.stripe.com/8x214p66I5GM6ySb900x201
- Full System £187 deposit: https://buy.stripe.com/9B68wRdza9X2f5oelc0x202

Each link is limited to 5 payments. After paying, the client is sent to aafiyahdigital.com/start?plan=… to fill in the questionnaire. Their answers are emailed to us, and the last step opens WhatsApp.

### Hosting and care plans

- **Hosting:** the first year is free, then £5 a month, paid yearly. The client pays for their own domain, about £10 to £15 a year.
- **Care plan (optional, Starter and Growth):** £15 a month. It includes hosting, 2 changes a month, a monthly Google Business post and checks.
- **Full System care plan:** £29 a month and required. It keeps the dashboard, automations and booking system running and supported.
- **One-off changes** outside a care plan: £25 each.

## What we can deliver today, and what is coming

We only sell what we can deliver.

| Item | Status | How we deliver it |
|---|---|---|
| One-page and multi-page sites | Ready | Astro template in `templates/onepage`. Multi-page template still to come. |
| WhatsApp booking form (prefilled message) | Ready | Built into the template |
| Sunnah-day countdown and Hijri dates | Ready | Built into the template |
| Branded biolink | Ready | Demo at bio.aafiyahdigital.com |
| Calendar booking, confirmations, reminders (Growth) | Ready | Cal.com or Google Calendar booking pages, connected to the site |
| Card deposits (card, Apple Pay, Google Pay, PayPal) | Ready | Stripe |
| Google Business Profile setup | Ready | Done by hand, with a "Book online" button linked to the site |
| Email reminders, aftercare and review requests (Full System) | Being built | Cloudflare Worker and Resend |
| Clinic dashboard (Full System) | Early access, being built | Starting point: the `aafiyah-dashboard` repo |
| WhatsApp quick replies and away messages | Ready | Set up in the client's free WhatsApp Business app |
| Fully automatic WhatsApp messages | Coming soon | Needs the WhatsApp Business API: Meta verifies each business, approves message templates and charges per message |
| Instagram and Facebook comment-to-DM | Coming soon | hijama.bio Meta app, waiting for Meta App Review |

## Partner programme

Hijama trainers, academies, cupping suppliers, Islamic wellness educators, bloggers and creators can all refer clients.

- **Fee:** partners earn 15% of what each referred client pays, rounded to the nearest pound. At launch prices that is about £11, £34 or £56. At full price it is £30, £90 or £150.
- **Students:** referred students get 10% off, but only once launch pricing ends. A partner can choose to pass their fee on instead, which gives their students 20% off.
- **Approval:** trainers and businesses are approved instantly. Bloggers and creators are approved by hand in /partner-admin.
- **Rules:** partners must say they earn a fee (#ad or "affiliate link") and must make no health claims. Bank details are never collected on the site.
- **Pages:** aafiyahdigital.com/partners, /partner-dashboard, /partner-admin.
- **Tracking:** `?ref=slug` is remembered for 90 days and sent to Stripe as `client_reference_id`.

## Live demos

All demos are `noindex`.

- Multi-page sisters' site (Umm Aishah Hijama): https://hijama.aafiyahdigital.com
- One-page sisters' site: https://onepage.aafiyahdigital.com
- Brothers' one-page site (Abu Hamza Hijama, emerald and gold): https://brothers.aafiyahdigital.com. Its source is `templates/onepage` in this repo.
- Branded biolink: https://bio.aafiyahdigital.com
- Clinic dashboard: https://dashboard.aafiyahdigital.com
- Google Business demo: https://aafiyahdigital.com/google-demo

## How we build

- **Stack.** Client sites are static Astro, deployed as Cloudflare Workers static assets. We do not use Vercel: its free plan bans commercial use.
- **Hosting account.** Client sites are hosted on the separate Aafiyah client Cloudflare account. A client can move to their own account for free at any time.
- **Clinic data.** Full System dashboards keep every clinic's data separate in a shared, secure database.
- **One settings file.** The template reads everything from `src/site.config.ts`: text, colours, fonts, prices, WhatsApp number, Sunnah days, reviews and FAQ. Set `style: 'bold'` for brothers' sites (heavy condensed caps, sharp corners) or `style: 'elegant'` for sisters' sites (soft serif italics, arches).
- **Brothers' sites** have no arches. They use a sharp, masculine look.

## Process: from sale to launch

See [onboarding.md](onboarding.md). In short:

1. The client pays, then fills in the questionnaire.
2. We collect their content and photos.
3. We build and share a preview link.
4. They request revisions.
5. They approve the site.
6. We connect their domain and go live.
7. We set up Google Business.
8. We ask for their review and testimonial.

## Brand rules (Aafiyah Digital itself)

- **Colours:** black and pink (#ff1493). Elegant and premium, with dark surfaces and fine pink borders. No big solid pink blocks.
- **Type:** Poppins Bold for headings and Inter for body text. No serif fonts on the main site.
- **Shapes and calls to action:** no arches on the main site, because arches belong to the Hijama demos. Calls to action should sell ("Claim founding price", "Start my site"). WhatsApp is a small secondary link.
- **Writing:** plain, honest copy. No health claims about Hijama.

## Things we never do

- Never put API keys or secrets in code or chat. Use `npx wrangler secret put …`. `.env` and `.dev.vars` stay in `.gitignore`.
- Never store clients' patients' health data anywhere it does not need to be.
- Never collect bank details on a website.
- Never advertise a feature we cannot deliver yet. Label it "Soon".
- Never make health claims for a client. Describe Hijama as a Sunnah and part of Prophetic medicine, not as a cure.
