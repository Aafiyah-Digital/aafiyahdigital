# SunnaHealing UK Hijama directory: Aafiyah tie-in

The directory code lives in `~/Repositories/client-sites/sunnahealing-uk-blog` and is edited in that repo's own chat. This file is the plan.

## What SunnaHealing UK is now
Hijama content (blog, social media, digital products) and a worldwide Hijama directory. No longer sells Prophetic medicine.

## The perk
- Every Aafiyah Digital website client gets their **first year Featured** (founding price £69 a year).
- Featured listings show **first**, with a gold badge, Book now and WhatsApp buttons linking to the client's Aafiyah site.
- SunnaHealing UK posts the directory and the Sunnah dates all month: a Sunnah-day post every month, and every Hijama post links to the directory.

## Done on aafiyahdigital.com (shown as "Coming soon")
- [x] Homepage: gold directory band under the plans.
- [x] Offers: band under the brothers band, plus "Featured directory listing, year 1 · Soon" on every plan.
- [x] About, llms.txt, BUSINESS.md: SunnaHealing UK described as content + directory.
- [x] Partners page (partners-preview branch): trainers card says graduates get the listing.
- [ ] When the directory opens: remove the "Coming soon" tags and link the band to the directory.

## Still to decide
- [ ] Zaytoon freebie site: include the Featured year? (Suggested: yes.)
- [ ] After year one: £69 founding price for life, or free while on a care plan?
- [ ] Partner-referred graduates: same perk (yes by default, since they buy a website).

## Paste-in prompt for the sunnahealing-uk-blog chat

```
Context: Aafiyah Digital (my web studio) now advertises "first year Featured in the SunnaHealing UK Hijama directory" for every website client, shown as Coming soon. SunnaHealing UK is now Hijama content (blog, social, digital products) plus the directory. Please make these changes in this repo, one at a time, and show me each before committing:

1. Courses / training pages: add a block "Finished your training? Get listed" linking to /directory/early-access. Under it: "Need a website too? Aafiyah Digital clients get their first year Featured free" linking to https://aafiyahdigital.com/offers.
2. Remove or redirect /directory/get-listed (it still shows old prices £5/mo, £40/yr, £75 lifetime). Only the founding prices should show: Standard £29/yr (later £59), Featured £69/yr (later £99), 50 founding places.
3. Early-access page: make the promotion promise specific. Replace "A monthly social media shoutout" with: "Featured listings show first. We post the directory and the Sunnah dates all month on our blog and socials: a Sunnah-day post every month, and every Hijama post links to the directory."
4. Check every Hijama blog post template has a "Find a Hijama therapist near you" link to /directory.
5. Keep DIRECTORY_ENABLED = false until I say it opens.
```
