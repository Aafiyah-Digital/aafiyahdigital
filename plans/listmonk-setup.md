# listmonk on the Contabo server (Coolify + Cloudflare Tunnel + SES)

Written 3 December 2026. listmonk holds the email list (every free-listing sign-up, with all their details as attributes, exportable as CSV) and sends through **AWS SES** (account already in production, domain verified). **Resend stays for client emails only** (questionnaire, approvals, partners), so marketing can never use up its limits.

The site's API (`api/src/index.js`, route `POST /listing`) already pushes sign-ups to listmonk as soon as the settings in step 7 exist. Until then every sign-up is still saved in R2 (`listing-leads/`) and emailed to you.

---

## 1. Install listmonk in Coolify (same server as Forgejo)

Same path as everything else on the VPS: **Cloudflare Tunnel → Coolify's proxy → listmonk**. No open ports, no Let's Encrypt, nothing new on the firewall. Forgejo isn't involved: listmonk is a ready-made image, not code from a repo.

1. Coolify → your project → **+ New** → **Services** → search **listmonk** → same server. It adds listmonk + its own Postgres.
2. Before deploying:
   - **Domain** on the listmonk app: copy the format your **Forgejo** service uses in Coolify (open Forgejo → its domain field). If Forgejo is `http://git.…` (TLS ends at Cloudflare), use `http://lists.aafiyahdigital.com:9000`; if it's `https://…`, use `https://lists.aafiyahdigital.com:9000`. The `:9000` is only the port inside the container.
   - **Pin the version**: Edit Compose File → `listmonk/listmonk:latest` → a release tag from github.com/knadh/listmonk/releases.
   - **No published ports**: if the compose file has `ports: - "9000:9000"`, delete it (Coolify's proxy reaches it on the internal network; a published port would bypass the tunnel).
   - Secrets: Coolify generates the DB password. If you keep secrets in **Infisical**, store the listmonk admin password there too.
3. **Deploy**, watch the logs (first run sets up the database).
4. **Tunnel**: Cloudflare → Zero Trust → Networks → Tunnels → your tunnel → **Public hostname → Add**: `lists.aafiyahdigital.com` → **the same service URL your Forgejo hostname uses** (it points at Coolify's proxy, not at listmonk directly). Cloudflare creates the DNS record itself; don't add an A record.
5. Open `https://lists.aafiyahdigital.com`, create the admin user, then Settings → General → Root URL `https://lists.aafiyahdigital.com`.
6. Check from the server: `curl -I -H 'Host: lists.aafiyahdigital.com' http://127.0.0.1` should answer from listmonk (proves Coolify's routing, separately from the tunnel).

## 2. Lock it with Cloudflare Access

The admin should only open for you. Three paths need care: the API (the Worker calls it) and the SES webhook (Amazon calls it).

1. Zero Trust → Access → **Service auth → Service tokens → Create** `aafiyah-api-listmonk`. Copy the Client ID + Secret, then:
   ```bash
   cd api
   npx wrangler secret put CF_ACCESS_CLIENT_ID
   npx wrangler secret put CF_ACCESS_CLIENT_SECRET
   ```
   (The API already sends these headers whenever they exist.)
2. Access → **Applications → Add → Self-hosted**, domain `lists.aafiyahdigital.com`:
   - Policy **Allow**: your email(s), with one-time PIN or Google login.
   - Policy **Service Auth**: the `aafiyah-api-listmonk` token.
3. Second application for `lists.aafiyahdigital.com/webhooks/service/ses` with a **Bypass** policy (Everyone). Amazon SNS can't log in; listmonk checks the SNS signature itself.
4. Public subscribe/unsubscribe pages: unsubscribe links in emails go to `lists.aafiyahdigital.com/subscription/...` and the opt-in confirm link to `/subscription/optin/...`. Add a **Bypass** application for `lists.aafiyahdigital.com/subscription` and `/link` (click tracking) and `/campaign` (view in browser), or recipients can't unsubscribe (that is a legal requirement).
5. Test: private window → `https://lists.aafiyahdigital.com/admin` asks you to log in; an unsubscribe link from a test email works without logging in.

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
| Tools users | Private | **Single** | Free tools sign-ups (clean Sunnah days graphic + monthly "your graphic is ready" email). See [free-tools.md](free-tools.md). |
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

Your Restic job already sends the server to R2 encrypted. Make sure it covers the listmonk Postgres: either its Docker volume is inside what Restic backs up, or (simpler to restore) add a nightly dump that Restic picks up:
```bash
docker exec <listmonk-postgres-container> pg_dump -U <db user> listmonk | gzip > /var/backups/listmonk/listmonk-$(date +\%F).sql.gz
```
Or use Coolify → the service's Postgres → **Backups** (scheduled, to an S3/R2 destination). Test one restore before relying on it.

## Later
- Follow-up emails (day 2 / 4 / 7 / 10) for confirmed "Aafiyah tips" subscribers: the API's daily cron can pick who's due by `signed_up` and send each step through listmonk's transactional API. Not built yet.
