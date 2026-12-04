# Lead magnet, blog and FREE directory listing page

Written 3 December 2026, after Meta suspended the SunnaHealing UK Instagram (88K) and its Threads went with it. Aafiyah Digital's own Meta accounts (separate business portfolio) are now the healthy ones, so everything we post there must link to aafiyahdigital.com, not sunnahealinguk.com.

Order (changed 3 Dec): **FREE listing funnel first.** The lead magnet is **shelved**: the founder felt talking about bans this early could put clients off. Its files stay in the repo (`blog/`, `guides/`, `brand/guides/`, API `/guide`) but `blog` and `guides` are in `.assetsignore` and out of the sitemap, so they never deploy. To revive: remove those two lines and re-add the sitemap entries.

---

## 1. Lead magnet: "Keep your Hijama account safe" (Meta ban checklist) · SHELVED

**Why first:** every therapist is worried about Meta bans right now, the founder lived it, and it fills the Aafiyah email list while the directory grows. Best hook for Aafiyah's Threads and LinkedIn.

**Pieces**
- Blog post: `/blog/meta-ban-checklist` (first post, starts the blog). Hook: "Low reach might not be the algorithm. It might be your captions." Always *might*: nobody can prove what Meta's filters do.
- Blog index: `/blog`.
- PDF checklist (2 pages, A4, Aafiyah black/pink, Poppins + Inter): `/guides/meta-ban-checklist.pdf`, built from `brand/guides/meta-ban-checklist.html` with `node brand/guides/build.mjs`. Noindexed.
- Sign-up form on the post: first name, email, optional unticked "Send me tips and offers from Aafiyah Digital", Turnstile + honeypot.
- API: `POST /guide` saves the sign-up to R2 (`guide-leads/`), emails the owner, emails the reader a download link. `GET /guide/confirm` (signed link) marks the email confirmed (double opt-in) and sends them to the PDF.

**Content (Hijama-specific, not copied from search results)**
1. Blood and cup-mark photos (biggest Hijama risk): use clean set-ups, the room, gloved hands, cups before use.
2. "Say this, not that" wording table: no "cures/treats/heals [condition]". Also a UK ASA/CAP Code issue, not just Meta.
3. Check the link in your bio: Meta reads the page you link to.
4. No before-and-after body photos.
5. AI images: label realistic AI content with Meta's AI info label, or use real photos.
6. Separate your accounts: different business portfolios, few admins, 2FA everywhere.
7. Old posts: archive the ones with health claims or graphic images.
8. Own your audience: email list, website, directory listing.
9. If you're banned: appeal in the app only; ignore "unban" services (scams).

**Before publishing:** the founder reads every claim; nothing states Meta policy more firmly than Meta's own help pages do.

**Later:** move sign-ups from R2 into an email tool (choose one), add a welcome sequence (3 emails: checklist → Sunnah-day booking tip → booking page offer).

---

## 2. FREE directory listing page on Aafiyah

**Why:** posts on Aafiyah's Threads link to aafiyahdigital.com, never straight to sunnahealinguk.com. Aafiyah keeps the email; SunnaHealing keeps the listing.

**What already exists (checked read-only 3 Dec):** sunnahealing-uk-blog has a full free listing form (`FreeListingDialog`, `#list-free`) posting to `/api/directory/free-listing`, which emails the application to the directory inbox to add by hand. Two required ticks (publish + Directory Terms), Turnstile, honeypot, same-origin check (other sites can't post to it). `DIRECTORY_ENABLED = true` since 30 Nov. No marketing opt-in.

**BUILT 3 Dec (site-redesign, not deployed)**
- `free-listing.html` → `/free-listing`: hero + Basic perks, form (first name, practice, email, town, country, who you treat, type of practice, optional WhatsApp/website/Instagram), required "reserve" tick + optional unticked Aafiyah tips tick, Turnstile, honeypot, `source` from `?src=`/`utm_source`, partner `ref` from the existing `ad_ref`. Then how it works, Featured-free-with-a-website band, FAQ. In the sitemap.
- `free-listing/next.html` → `/free-listing/next` (noindex): "reserved" + **Finish my free listing** (new tab, pre-filled SunnaHealing link) + the three plan cards with the live Stripe links (partner codes still pass through).
- API `POST /listing`: validates, keeps a backup in R2 `listing-leads/`, pushes to listmonk (all details as attributes; tips → double opt-in list), sends "listing reserved" (listmonk template, else Resend), emails the owner. Tested with mocks. Setup: [listmonk-setup.md](listmonk-setup.md).
- Use `?src=threads` (or linkedin, email, outreach) on links you share, so the CSV shows where each sign-up came from.

**Still to do:** follow-up emails (day 2/4/7/10) via the daily cron once listmonk is live; SunnaHealing pre-fill (prompt below); deploy (API first, then site).

**Consent rules**
- Listing ticks (publish + terms) are required: they are the service.
- Aafiyah marketing tick is always optional and unticked (UK GDPR + PECR: most therapists are sole traders). Never "by clicking you agree to emails".
- Double opt-in: anyone who ticks it gets a confirm link.
- Update Aafiyah privacy page (directory + sharing with SunnaHealing UK) and SunnaHealing's.

**Open:** URL (`/free-listing`?), whether WhatsApp is shown publicly, launch wording.

---

## 3. SunnaHealing repo
**Pre-fill + cookie-notice skip DONE 3 Dec** (FreeListingDialog.tsx `prefillFromUrl`, CookieBanner.tsx `fromListingFunnel`; uncommitted in that repo). Still to do there: Basic-is-free wording check, remove Instagram shoutout promises. Original prompt, for reference: paste into a chat opened in `~/Repositories/client-sites/sunnahealing-uk-blog`:

> In `components/site/FreeListingDialog.tsx`, pre-fill the free practitioner form (`#list-free`) from the page URL. aafiyahdigital.com/free-listing sends people to `/directory/early-access?name=&email=&city=&country=&treats=&practiceType=&phone=&website=&utm_source=aafiyahdigital&utm_medium=free-listing#list-free` (`name` is the practice name). In `ListingApplicationForm`, when the plan is the free practitioner plan, read `window.location.search` once on mount and merge these keys into the initial `values` (keep `payerEmail` taking priority for email). Whitelist only those keys, trim and cap each at 200 characters, and only accept `treats` if it is one of the existing options ("Everyone", "Sisters only", "Brothers only") and `practiceType` if it is one of ("Practitioner", "Mobile practitioner", "Home clinic", "Clinic"). Never pre-tick the consent boxes. Make sure the Field/Select components show the pre-filled values (they read `values`). Also, in `components/site/CookieBanner.tsx`, don't show the cookie notice when the URL has `utm_medium=free-listing` (people arriving from the Aafiyah free-listing funnel already saw Aafiyah's notice), the same way it's skipped on the bio link page. Do NOT set any consent value for them: consent stays unset, so `TrackingScripts` loads nothing and the Google map stays click-to-load. Only skip the banner on that landing (check `window.location.search` on the client); if they browse on to other pages without that parameter, the notice shows as normal. Also: check every directory page says Basic is free (the old `/directory/get-listed` page showed £5/mo, £40/yr, £75 lifetime), and remove any promise of Instagram shoutouts (the SunnaHealing Instagram was suspended).
- Make sure every page says Basic is free (older `/directory/get-listed` showed £5/mo, £40/yr, £75 lifetime).
- Remove promises of Instagram shoutouts.

**4 Dec:** live. No required ticks (pressing Reserve is the listing agreement; tips tick optional). Listing preview shows on mobile, above the form. `/free-listing/next` upsells Featured (£49 founding / £79 later, live SunnaHealing Stripe link, email pre-filled) under "Finish my free listing", then the website plans ("Or get Featured free").
**Featured pre-fill after payment:** SunnaHealing commit "Featured from the Aafiyah funnel" adds `?go=featured` (keeps their details in the browser, then goes to Stripe) and pre-fills the Featured form from them. Once that is deployed on sunnahealinguk.com, set `VIA_DIRECTORY = true` in `free-listing/next.html`.

## Copy fixes on aafiyahdigital
- DONE 4 Dec: Home and Offers say Featured is £49 a year (£79 after the founding places), "blog" instead of "blog and socials", and the "Coming soon"/"Soon" labels on the Featured listing are gone.
- Add Blog to the nav/footer once there are 2–3 posts.
