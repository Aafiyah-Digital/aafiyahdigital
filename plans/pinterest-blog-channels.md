# Pinterest, blogs and channels without Meta

Written 5 December 2026. Covers both brands: **SunnaHealing UK** (patients, content, directory) and **Aafiyah Digital** (therapists, websites). Why now: SunnaHealing's 88K Instagram was suspended on 2 Dec 2026, so neither brand should depend on Meta.

## The big picture: one loop, two brands

```
Patients:   Pinterest / YouTube / Google  ->  SunnaHealing blog post  ->  Hijama directory  ->  therapist's page (Featured = Aafiyah clients first)
Therapists: Directory "get listed" / Aafiyah Pinterest / Google  ->  /free-listing  ->  email list  ->  /hijama-therapist-website  ->  Starter or Growth
```

SunnaHealing brings the **patients**. More patients on the directory makes a Featured listing (and an Aafiyah website) worth more to therapists. So most content effort goes into SunnaHealing; Aafiyah's content is smaller and aimed at therapists.

---

## 1. Safety rule first (read before pinning anything)

Pinterest, YouTube and Google all have medical-misinformation policies, and they enforce them on health accounts. After the Instagram suspension, a second ban would hurt. **Don't pin, post or advertise these SunnaHealing posts** on any platform (they can stay on the blog):

- vaccinated-vs-unvaccinated-children-outcomes
- post-covid-jab-wellbeing
- ivermectin-parasites-cancer-research
- geoengineering-sun-blocking-health-effects
- project-artichoke-1952-cia-documents
- herbal-medicine-pharma-takeover
- who-moved-the-vitamin-d-goalposts
- laa-adwaa-contagion-germ-theory-prophetic-medicine
- ozempic-glp1-food-industry-cycle (borderline; skip on Pinterest)

For everything else: no "cures", "treats" or "instead of medicine" in pin titles or descriptions. Say "traditionally used for", "research on", "Sunnah of". Hijama pins: no blood close-ups (graphic-content filters). Use cups, hands, calendars, illustrations.

Keep one rule for both accounts: if a pin would make a stranger report it, don't pin it.

---

## 2. Pinterest

Pinterest is a search engine, not a social feed. Pins last months to years, and it doesn't punish health or faith niches the way Meta does if you stay within the rules above. It drives clicks to websites, which Instagram doesn't.

### Setup (both accounts)

- [ ] Business account (not personal) for each.
- [x] Claim aafiyahdigital.com (tag live 5 Dec 2026, click Verify).
- [ ] Claim sunnahealinguk.com: add its `p:domain_verify` tag in that repo's layout (its own chat).
- [ ] Rich Pins: Pinterest reads the blog's `og:` article tags. Check one post with Pinterest's Rich Pins validator after the domain is claimed.
- [ ] Profile: name with keyword ("SunnaHealing UK · Hijama & Prophetic Medicine", "Aafiyah Digital · Websites for Hijama Therapists"), bio with keywords, website link.
- [ ] Every pin link carries UTMs: `?utm_source=pinterest&utm_medium=social&utm_campaign=<board-slug>` so GA4 shows what works.

### Pin format

- 1000 × 1500 (2:3), big readable title, brand colours, logo small at the bottom.
- Make templates in the existing pipeline (`brand/social/posts/_src/build.mjs`, HTML to image): one pin template per brand, plus variants (title, list, calendar, quote).
- Each blog post gets **3 to 5 different pin designs** over time (different headline and image). Pinterest favours fresh images, not repins of the same one.
- Write keyword-rich titles and descriptions (what people type: "hijama sunnah days 2027", "black seed benefits", "hijama aftercare").

### SunnaHealing UK boards (patients)

| Board | Pins point to |
|---|---|
| Hijama Sunnah Days (dates every Hijri month) | monthly Sunnah-days page / directory |
| Hijama: what to expect and aftercare | hijama-basics-for-beginners + new Hijama posts |
| Find a Hijama therapist (UK) | directory, city pages |
| Prophetic Medicine Foods (honey, black seed, olive oil, ghee, pomegranate, Zamzam) | the matching posts |
| Sunnah Recipes (Zamzam elderberry syrup, etc.) | recipe posts |
| Dhikr and Daily Sunnah (Subhanallah, Fajr, Duha, Surah Fatihah for children) | the matching posts |
| Ramadan and Sunnah Fasting | sunnah-fasting-protocol + Ramadan posts |
| Natural Home (fragrance, attar, home chemicals) | those posts |

**The best one: "Sunnah days" pins every month.** The 17th, 19th and 21st of each Hijri month, with Gregorian dates. People search this every month. One pin per month per board, plus a yearly "Hijama Sunnah days 1448" calendar pin.

**Seasonal timing:** Pinterest users plan 1 to 2 months ahead. Ramadan 2027 starts around 8 February 2027, so **start pinning Ramadan content now (mid-December)**. Same for Dhul Hijjah (around May 2027).

### Aafiyah Digital Pinterest (therapists): full strategy

Updated 5 Dec 2026, account created.

**Who it's for:** Hijama therapists (mobile, home clinic, clinic), students on Hijama courses who will set up soon, and later other Islamic wellness practitioners. They come to Pinterest to plan: names, logos, colours, price lists, aftercare cards, Instagram ideas, "how to get clients". So: **be the most useful account for running a Hijama practice**, and the sale follows.

**Three content types:**
1. **Hijama content (yes, post it).** It ranks you for "hijama", and therapists save it to share with patients. Cheapest way: **save SunnaHealing's pins onto an Aafiyah board** (no extra work), plus a few of your own aimed at practitioners.
2. **Business help:** your blog posts, checklists, "how to" pins.
3. **Your work:** demos, mockups, colour palettes, biolink and booking-form screenshots (shows what you build without being an ad).

**Boards (start with 8, each with at least 5 pins before you go wide):**

| Board | What goes on it | Pins point to |
|---|---|---|
| Hijama & Cupping | education, Sunnah points (illustrated), aftercare (saved from SunnaHealing + your own) | SunnaHealing posts |
| Hijama Sunnah Days | monthly 17th/19th/21st calendar pins therapists can share with patients | SunnaHealing Sunnah-days page / directory |
| Hijama Business Tips | marketing blog posts: Google Maps, reviews, pricing, filling Sunnah days | Aafiyah blog posts |
| Get More Hijama Bookings | WhatsApp booking form, Google profile, review routine, biolink | /hijama-therapist-website, /google-demo |
| Hijama Website Design Ideas | demo screenshots in phone/laptop mockups, sisters' and brothers' styles | demos, /work |
| Hijama Branding: Logos, Colours & Names | palettes (e.g. "sisters' clinic: blush and gold", "brothers: emerald and gold"), logo mockups, name ideas | /hijama-therapist-website, /offers |
| Free Templates for Hijama Therapists | aftercare card, price list, Sunnah-days post, booking policy (see lead magnet below) | template sign-up page |
| Instagram & Biolink Ideas for Therapists | bio examples, highlight covers, biolink screenshots | /biolink |

Later (after the non-Hijama demo is finished): "Islamic Wellness Business".

**The best pins to make first:**
- "Hijama aftercare card: free template" (therapists search for this)
- "Hijama price list ideas" (3 designs in one pin)
- "Sunnah days [month]: post this for your patients"
- "5 colour palettes for a sisters' Hijama clinic" / "for brothers"
- "Your Hijama website in a phone" (each demo, 3 designs each)
- "Get on Google Maps as a Hijama therapist: 6 steps"
- "Stop the 10-message WhatsApp back-and-forth" (booking-form screenshot)
- "Free listing in the Hijama directory" → /free-listing
- Short video pins: screen recording of the booking flow and the Sunnah-day countdown (15 to 30 seconds).

**Lead magnet to build for therapists: "Hijama Therapist Starter Kit"** (replaces the shelved Meta-ban checklist). Until it exists, pins go to /free-listing, the therapist landing page and demos. Full plan in section 5 below.

**Keywords for titles and descriptions:** hijama business, hijama therapist, how to start a hijama business, hijama marketing, hijama price list, hijama aftercare, hijama website, cupping therapy business, wellness website design, therapist Instagram bio, sisters' clinic branding.

**Rules:** no blood close-ups, no health claims ("cures", "treats"), max 1 in 5 pins a straight offer. Every link has `?utm_source=pinterest&utm_medium=social&utm_campaign=<board>`.

**Cadence:** 1 fresh pin each weekday + save 2 to 3 SunnaHealing pins a week. Batch monthly (about 20 pins). Each destination gets 3 to 5 different designs over time.

**Measure monthly:** Pinterest outbound clicks per pin, GA4 visits from `utm_source=pinterest`, and free-listing sign-ups whose source is Pinterest. Make more of what gets clicks.

### Cadence (realistic for one person)

- **SunnaHealing:** 1 to 2 fresh pins a day, scheduled in Pinterest's own scheduler. Batch once a month: one afternoon to make about 40 pins with the template script.
- **Aafiyah:** 1 pin each weekday + 2 to 3 saved SunnaHealing pins a week (see the Aafiyah section).
- Check analytics monthly: keep making variants of what gets outbound clicks, drop what doesn't.

---

## 3. Blogs

### SunnaHealing UK blog (patients): fill the Hijama gap

46 posts, but only **one** is about Hijama (hijama-basics-for-beginners). The directory is live, so the blog needs Hijama posts that send readers to it. Every post ends with "Find a Hijama therapist near you" (directory link).

First 10 posts, in order:

1. Hijama Sunnah days 1448: every date this year (update yearly; the most-searched one)
2. What to expect at your first Hijama session
3. Hijama aftercare: what to eat, avoid and do after cupping
4. Who shouldn't have Hijama (safety, medication, pregnancy; "speak to your GP")
5. Finding a female Hijama practitioner (sisters only)
6. Wet vs dry cupping: what's the difference?
7. How much does Hijama cost in the UK?
8. How to choose a safe Hijama therapist (training, hygiene, questions to ask) — naturally points to directory listings
9. Hijama points: what they are, and why only a trained therapist should choose them
10. Hijama in Ramadan: can you have cupping while fasting? (publish by January)

Written in that repo's own chat, using its `WRITING-GUIDE.md` and `ARTICLE-GENERATION-PROMPT.md`. Pin each one 3 to 5 times as it goes live.

### Aafiyah Digital blog (therapists): restart, different first posts

`/blog` is built but shelved (the Meta-ban post stays shelved). Restart with business topics. Each post ends with one CTA: the therapist landing page or the free listing.

1. How to get your Hijama practice on Google Maps (step by step)
2. Getting Google reviews as a Hijama therapist, within Google's rules
3. Stop the ten-message WhatsApp back-and-forth: a booking form that does it for you
4. What to put on a Hijama therapist website (checklist)
5. Filling your Sunnah days: a monthly posting routine
6. Get found on Apple Maps and Bing too, not just Google

To restart: write post 1, put it in `/blog`, change `blog/index.html`, then remove `blog` from `.assetsignore` and add it to the sitemap. One post a fortnight is enough.

---

## 4. Other channels without Meta (ranked)

**Owned, do first**

1. **Email list (listmonk + SES).** Already planned for the free-listing funnel. Nobody can suspend it. SunnaHealing: monthly "Sunnah days this month" email with the dates and directory link. Aafiyah: therapist tips + offers to everyone who reserves a free listing.
2. **Google Business Profile for Aafiyah Digital itself** (service-area business, no address shown). Ask your first clients for reviews there.
3. **SEO on both blogs** (section 3). Slow, but it compounds.

**Maps beyond Google (also sell this to clients)**

4. **Apple Business Connect**: free listing on Apple Maps and Siri. Most UK patients are on iPhone.
5. **Bing Places**: free, and it feeds ChatGPT/Copilot answers. Can import from Google Business in a few clicks.

Add both to the Google Business setup for clients ("Google, Apple Maps and Bing").

**Video**

6. **YouTube + Shorts (SunnaHealing first).** Google-owned, shows up in Google search, long shelf life. Shorts: "Sunnah days this month", "what happens in a Hijama session" (no blood close-ups), Prophetic food explainers. Same safety list as Pinterest; YouTube's medical policy is strict.
7. **TikTok**: big Muslim audience, but Hijama blood gets age-restricted or removed, and health claims get flagged. Only reuse YouTube Shorts here, and treat it as disposable.

**Community and broadcast**

8. **Telegram channel** (SunnaHealing): popular in Muslim communities, no algorithm, no suspension culture. Sunnah-day reminders, new posts, directory. Cheap to run.
9. **LinkedIn** (Aafiyah): already has a company page. For partners (trainers, academies) and the founder story, not patients.
10. **Partners and offline**: Hijama training academies (partner programme), masjid noticeboards and events, Islamic bookshops. A printed "Sunnah days 1448" calendar with a QR code to the directory works well in masjids.

**Skip or low priority:** X/Twitter (low return), Reddit (no self-promotion; only answer questions), Threads and WhatsApp Channels (Meta).

---

## 5. Hijama Therapist Starter Kit (Aafiyah lead magnet)

A free kit therapists get for their email. Mostly **Canva templates** (therapists already use Canva) plus two PDFs.

| Item | Format | Notes |
|---|---|---|
| Aftercare card | Canva template: A6 print + phone (WhatsApp) version | they change colours and logo |
| Price list | Canva template: print + Instagram post | treatment names laid out, prices blank |
| Sunnah-days post | Canva template: Instagram post + story | they change the dates each month |
| Booking policy wording | PDF (or Google Doc) | deposits, late cancellation, sisters/brothers, health questions before booking |
| Google Maps checklist | PDF | Google Business, Bing Places, Apple Maps, step by step |

**Canva rules**
- Share each design as a **template link** (Share → "Template link"): everyone who opens it gets their own copy, the original stays untouched.
- Use **free Canva elements and fonts only**, so it works on a free Canva account with no watermark.
- Add a small **"Template by Aafiyah Digital"** line on the Sunnah-days post and price list. Therapists post these monthly, so it spreads the name. Keep it small so they don't delete it.

**Flow**
1. Sign-up page on aafiyahdigital.com, e.g. `/starter-kit`: first name, email, practice type, optional tips tick, Turnstile. Same API style as `POST /listing`.
2. Saved in R2 + pushed to listmonk (Aafiyah install), list "Starter kit", attributes as for free listings, source from UTM.
3. Email with the link to a download page (`/starter-kit/download`, noindex): "Open in Canva" button per template + the two PDFs.
4. Download page then offers: free directory listing → therapist website (`/hijama-therapist-website`).
5. Follow-up emails (only if they ticked tips): day 2 Google Maps, day 4 reviews, day 6 WhatsApp booking form, day 8 founding price offer.

**Who does what**
- **Claude:** all wording (aftercare text, price-list layout and treatment names, booking policy, Google Maps checklist, Sunnah-days captions), the two PDFs in Aafiyah style, `/starter-kit` + download page, API route, delivery email and follow-ups.
- **User:** design the Canva templates from that wording and paste the template links into the download page.

**Order:** wording first → Canva designs → pages and emails → pins (the "Free Templates for Hijama Therapists" board points here).

- [ ] Wording for all five items
- [ ] PDFs: booking policy, Google Maps checklist
- [ ] Canva: aftercare card, price list, Sunnah-days post (template links)
- [ ] `/starter-kit` + `/starter-kit/download` + API route + listmonk list
- [ ] Delivery email + 4 follow-ups
- [ ] 10 pins pointing at `/starter-kit`

## 6. First month checklist

- [ ] Verify aafiyahdigital.com on Pinterest (tag is live).
- [ ] Add the Pinterest tag to sunnahealinguk.com, verify, check Rich Pins.
- [ ] Set up boards on both accounts (tables above). Profile keywords + website link.
- [ ] Make pin templates (1000 × 1500) for each brand in `brand/social/posts/_src`.
- [ ] SunnaHealing: write "Hijama Sunnah days 1448" + "first Hijama session" + "aftercare" posts; pin each 3 times.
- [ ] SunnaHealing: Ramadan pins scheduled from mid-December.
- [ ] Aafiyah: 10 pins of demos + therapist landing page + free listing.
- [ ] Apple Business Connect + Bing Places for Aafiyah Digital (and add them to the client Google setup).
- [ ] Decide: YouTube Shorts and/or Telegram for SunnaHealing.
- [ ] Aafiyah blog post 1 (Google Maps), then restart `/blog`.


## Decisions, 19 December 2026

- **Hijama study/research pins link to the matching blog post, never straight to the directory or /collabs.** Pinterest ranks pins whose landing page matches the pin. The post ends with the "Find a Hijama therapist near you" box (directory), so the patient still lands there in one click. Separate pins on the "Find a Hijama therapist" board link straight to the directory and city pages (`/directory/hijama/<place>`).
- **/collabs (halal brand collaborations) is not a patient pin destination.** Link it from the SunnaHealing profile bio/website only, or one pin on a "Work with SunnaHealing" board later.
- **Pinterest board collaborators (group boards): no.** Keep every board solo so nobody else can pin something that breaks the safety rules. Therapists save your pins to their own boards instead.
- **Aafiyah business topics (marketing, Google Business, reviews, Apple/Bing Maps): one board, "Hijama Business Tips", to start.** Split into "Google Maps & Reviews for Therapists" once it has 30+ pins.
- **Partner programme:** not a Pinterest board (wrong audience). One pin a month on Hijama Business Tips ("Teach Hijama? Earn when your students get a website") linking to /partners; push it on LinkedIn and by email to trainers.
- **Free listing funnel:** pins on "Get More Hijama Bookings" and "Hijama Business Tips" link to `/free-listing?src=pinterest&utm_source=pinterest&utm_medium=social&utm_campaign=<board>`.

## Open questions

- Who makes the pins each month: you, or a template script that turns post titles into pins automatically?
- Does SunnaHealing get its own email list in listmonk, separate from Aafiyah's?
- Telegram or YouTube first for SunnaHealing?
