# listmonk on the Contabo server (with SES)

Written 3 December 2026. listmonk holds the email list (every free-listing sign-up, with all their details as attributes, exportable as CSV) and sends through **AWS SES** (account already in production, domain verified). **Resend stays for client emails only** (questionnaire, approvals, partners), so marketing can never use up its limits.

The site's API (`api/src/index.js`, route `POST /listing`) already pushes sign-ups to listmonk as soon as the settings in step 7 exist. Until then every sign-up is still saved in R2 (`listing-leads/`) and emailed to you.

---

## 1. Run listmonk next to Forgejo (Docker Compose)

```bash
mkdir -p ~/listmonk && cd ~/listmonk
curl -LO https://raw.githubusercontent.com/knadh/listmonk/master/docker-compose.yml
```

Edit `docker-compose.yml` before starting:
- **Pin the image** to a release (`listmonk/listmonk:vX.Y.Z` from github.com/knadh/listmonk/releases), not `latest`.
- **Bind the app to localhost only**: `ports: ["127.0.0.1:9000:9000"]`, so it's only reachable through your reverse proxy.
- **Change the database password** (both the `db` service and the app's `LISTMONK_db__password`).
- Set `LISTMONK_app__root_url` (or set it later in Settings) to `https://lists.aafiyahdigital.com`.

```bash
docker compose up -d
docker compose logs -f app   # first run installs the database; create the admin user when the web UI asks
```

## 2. Domain + HTTPS

DNS (Cloudflare): `lists.aafiyahdigital.com` → A record to the Contabo IP. Proxied (orange cloud) is fine.

Add it to whatever reverse proxy already serves Forgejo:

**Caddy**
```
lists.aafiyahdigital.com {
    reverse_proxy 127.0.0.1:9000
}
```

**nginx** (then `certbot --nginx -d lists.aafiyahdigital.com`)
```nginx
server {
    server_name lists.aafiyahdigital.com;
    location / { proxy_pass http://127.0.0.1:9000; proxy_set_header Host $host; proxy_set_header X-Forwarded-For $remote_addr; proxy_set_header X-Forwarded-Proto $scheme; }
}
```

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

Nightly `pg_dump` of the listmonk database to somewhere off the server (e.g. R2 or S3), e.g. a cron job:
```bash
docker compose -f ~/listmonk/docker-compose.yml exec -T db pg_dump -U listmonk listmonk | gzip > ~/backups/listmonk-$(date +\%F).sql.gz
```
Then copy `~/backups` off-server (rclone to R2 works well).

## Later
- Follow-up emails (day 2 / 4 / 7 / 10) for confirmed "Aafiyah tips" subscribers: the API's daily cron can pick who's due by `signed_up` and send each step through listmonk's transactional API. Not built yet.
