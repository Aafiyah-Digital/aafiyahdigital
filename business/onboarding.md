# Client onboarding: sale to launch

Tick each step off in the client's `clients/<slug>/NOTES.md`.

## 1. Sale

- [ ] Client has paid through the Stripe link: in full for Starter, or the 50% deposit for Growth and Full System. For a freebie, the free-site agreement is confirmed in writing instead (see [freebie-onepager.md](freebie-onepager.md)).
- [ ] Questionnaire answers have arrived by email.
- [ ] Add the client to [CLIENTS.md](CLIENTS.md).

## 2. Content we need from the client

- [ ] Business name and the practitioner's name (or kunya, such as Umm Aishah or Abu Hamza).
- [ ] Sisters only, brothers only, or both.
- [ ] Town, and the areas they cover if they're mobile.
- [ ] WhatsApp number, email and opening hours.
- [ ] Treatments, each with a price and how long it takes.
- [ ] Logo, if they have one, and the colours they want.
- [ ] Photos: one of the practitioner (optional, many prefer none), the treatment room and cups. If they have no photos, we use illustrations.
- [ ] Qualifications and training, and who trained them.
- [ ] Reviews, if they have any, and their Google Business link.
- [ ] Domain: do they own one, or should we buy one in their name?

## 3. Build

- [ ] Run `scripts/new-client.sh <slug>`.
- [ ] Fill in `clients/<slug>/src/site.config.ts`.
- [ ] Set `style` to `'bold'` for brothers or `'elegant'` for sisters.
- [ ] Check the page at phone width (390px) and at desktop width.
- [ ] Remove all demo text: "(demo)" phone numbers, made-up reviews and placeholder links.

## 4. Preview and revisions

- [ ] Deploy the preview with `npm run deploy`. Until a domain is added, it lives on `*.workers.dev`.
- [ ] Send the preview link and note the date. The 14-day revision window starts now.
- [ ] Make the revisions.

## 5. Go live

- [ ] Client approves in writing, by WhatsApp or email.
- [ ] Take the 50% balance (Growth and Full System only).
- [ ] Add the custom domain in `wrangler.jsonc` with `routes`, then `npm run deploy`.
- [ ] Check the page has no `noindex` tag and the footer doesn't say "Demo site". `new-client.sh` sets `demo: false` for you.
- [ ] Submit the sitemap in Google Search Console.

## 6. After launch

- [ ] Set up Google Business Profile with a "Book online" button linked to the site.
- [ ] Set up the WhatsApp Business app: greeting message, away message and quick replies.
- [ ] Set up the biolink.
- [ ] Ask the first-5 clients for their Google review, testimonial and case-study permission.
- [ ] Set a reminder for when the free hosting year ends.
