# listmonk on the Contabo server (Coolify + SES)

Written 3 December 2026. listmonk holds the email list (every free-listing sign-up, with all their details as attributes, exportable as CSV) and sends through **AWS SES** (account already in production, domain verified). **Resend stays for client emails only** (questionnaire, approvals, partners), so marketing can never use up its limits.

The site's API (`api/src/index.js`, route `POST /listing`) already pushes sign-ups to listmonk as soon as the settings in step 7 exist. Until then every sign-up is still saved in R2 (`listing-leads/`) and emailed to you.

---

## 1. Install listmonk in Coolify

Coolify runs its own proxy (Traefik) on ports 80/443 and gets the HTTPS certificate itself, so **don't add Caddy or nginx** on a Coolify server. Forgejo isn't involved: listmonk is a ready-made app, not code from a repo.

1. **DNS first** (Cloudflare): `lists.aafiyahdigital.com` → A record → the IP of the server Coolify deploys to. Set it to **DNS only (grey cloud)** for now, so Coolify can get its certificate.
2. Coolify → your project → **+ New** → **Services** → search **listmonk** → choose the server → it adds listmonk + its own Postgres database.
3. Before deploying:
   - **Domains** (on the listmonk app inside the service): `https://lists.aafiyahdigital.com:9000` (the `:9000` tells Coolify which port inside the container to send traffic to; visitors still use plain https).
   - **Environment variables**: Coolify fills in the database password itself. If there are admin user/password variables, set a strong password and save it in your password manager.
   - **Pin the version**: Edit Compose File → change `listmonk/listmonk:latest` to a release tag from github.com/knadh/listmonk/releases, so an update never surprises you.
4. **Deploy**. Watch the logs: the first run sets up the database.
5. Open `https://lists.aafiyahdigital.com`, create the admin user if it asks, then Settings → General → Root URL `https://lists.aafiyahdigital.com`.
6. Optional, once HTTPS works: switch the DNS record to **Proxied (orange cloud)** and set Cloudflare SSL/TLS to **Full (strict)**.

**Not using Coolify on that server?** Then use plain Docker Compose: download `docker-compose.yml` from github.com/knadh/listmonk, pin the image, bind to `127.0.0.1:9000`, change the DB password, `docker compose up -d`, and point Forgejo's existing reverse proxy (Caddy/nginx) at `127.0.0.1:9000`.

## 2. Lock down the admin

- Strong admin password + listmonk's 2FA if your version has it.
- Settings → Security: turn on the CAPTCHA for public subscription forms (or disable public forms: the API adds people, not a form on listmonk).

## 3. SES sending

1. **Sending address on a subdomain**: verify `mail.aafiyahdigital.com` in SES (eu-west-2) with Easy DKIM, add the DKIM CNAMEs in Cloudflare, and set a custom MAIL FROM (e.g. `bounce.mail.aafiyahdigital.com`). Keeps marketing reputation separate from the main domain.
2. **SMTP credentials**: SES → SMTP settings → Create SMTP credentials (these are NOT your normal access keys).
3. listmonk → Settings → SMTP:
   - Host `email-smtp.eu-west-2.amazonaws.com`, port `587`, TLS `STARTTLS`, auth `login`, the SMTP username/password.
   - Max connections ~5. Settings → Performance: set the message rate under your SES per-second limit (SES console → Account dashboard).
4. Settings → General: From `Aafiyah Digital <hello@mail.aafiyahdigital.com>`.

## 4. Bounces and complaints (SES requires this)

1. SES → Configuration set (e.g. `listmonk`) → event destination **SNS** for Bounce + Complaint → new SNS topic.
2. SNS topic → subscription → **HTTPS** → `https://lists.aafiyahdigital.com/webhooks/service/ses`.
3. listmonk → Settings → Bounces: enable bounce processing and **SES**; set actions (hard bounce → blocklist, complaint → blocklist).
4. In listmonk SMTP settings add the header `X-SES-CONFIGURATION-SET: listmonk`.

## 5. Lists

| List | Type | Opt-in | Who |
|---|---|---|---|
| Free listing leads | Private | **Single** | Everyone who reserves a listing. Only emails about their listing. |
| Aafiyah tips | Public | **Double** | Only people who ticked the optional box. listmonk sends the confirm email. |
| SunnaHealing | Private | Single | Your existing few-hundred list (CSV import). SunnaHealing emails only, never Aafiyah offers. |

Note each list's **ID** (shown in the Lists table).

Edit the **opt-in confirmation template** (Campaigns → Templates) so it looks like Aafiyah and says what they're confirming.

## 6. "Listing reserved" email (transactional template)

Campaigns → Templates → New → type **Transactional**, name "Listing reserved", subject `Your free Hijama directory listing is reserved`. Body (use the Aafiyah look):

```html
<p>JazakAllah khair {{ .Tx.Data.first_name }}.</p>
<p>Your free listing for <b>{{ .Tx.Data.practice }}</b> is reserved. One last step: finish it on the SunnaHealing UK Hijama Directory form (about 2 minutes). We check every listing before it goes live.</p>
<p><a href="{{ .Tx.Data.finish_url }}" style="display:inline-block;padding:14px 22px;background:#ff1493;color:#fff;font-weight:700;text-decoration:none">Finish my free listing</a></p>
<p>Want to be seen first? Every Aafiyah website includes your Featured listing free for the first year: <a href="https://aafiyahdigital.com/offers">see the plans</a>.</p>
```

Note its **template ID**.

## 7. Connect the site's API

1. listmonk → Users → New → **API user** with a role that can manage subscribers, view lists and send transactional email. Copy the token.
2. In `api/`:
   ```bash
   npx wrangler secret put LISTMONK_TOKEN     # paste the API token
   ```
   and add to `api/wrangler.jsonc` → `vars`:
   ```jsonc
   "LISTMONK_URL": "https://lists.aafiyahdigital.com",
   "LISTMONK_USER": "<api user name>",
   "LISTMONK_LIST_LEADS": "<Free listing leads ID>",
   "LISTMONK_LIST_TIPS": "<Aafiyah tips ID>",
   "LISTMONK_TX_RESERVED": "<Listing reserved template ID>"
   ```
3. `cd api && npx wrangler deploy`, then reserve a test listing with your own email and check: subscriber appears with all attributes, confirm email arrives if ticked, "reserved" email arrives.

Without `LISTMONK_TX_RESERVED` the API falls back to sending the "reserved" email through Resend (one email per sign-up).

## 8. CSV

Subscribers → filter by list (or query, e.g. `subscribers.attribs->>'funnel' = 'free-listing'`) → **Export**. Each row includes the attributes: practice, city, country, treats, practice_type, phone, website, instagram, source, ref, signed_up, tips_consent.

## 9. Backups

Coolify → the listmonk service → the **Postgres** database → **Backups** → add a schedule (e.g. daily at 03:00). For off-server copies, first add an S3 destination in Coolify → **Storages**: Cloudflare R2 works (S3-compatible: endpoint `https://<account-id>.r2.cloudflarestorage.com`, an R2 API token's key + secret, a bucket like `aafiyah-backups`). Then tick "save to S3" on the backup schedule. Test one restore before you rely on it.

## Later
- Follow-up emails (day 2 / 4 / 7 / 10) for confirmed "Aafiyah tips" subscribers: the API's daily cron can pick who's due by `signed_up` and send each step through listmonk's transactional API. Not built yet.
