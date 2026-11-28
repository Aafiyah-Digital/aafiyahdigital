# hijama.bio: next steps

Written 21 November 2026. This is the plan for getting the hijama.bio app through Meta App Review. The code lives in `~/Repositories/aafiyah-platform/hijama-frontend` and `aafiyah-backend`. This plan lives in the master repo (`~/Repositories/aafiyahdigital/plans/`): tick the boxes here.

## Ground rules

1. **Don't break what works.** The comment-to-DM webhook (`~/Repositories/aafiyah-platform/aafiyah-backend/aafiyah-meta-webhook`) and the booking flow were working. When something fails, check the connection first: Supabase, AWS, tokens and env vars. Only change code once you have shown it is a code problem.
2. **No edits to `~/Repositories/aafiyah-platform/aafiyah-backend/aafiyah-meta-webhook/handler.js`** without the owner's explicit OK for that change.
3. **One step at a time.** Finish a step, show the result, and get the owner's OK before starting the next.
4. **Never paste secrets** (keys, tokens, `.env.local` values) into chat, code or commits.
5. **Keep app review small.** Ask Meta only for the permissions comment-to-DM needs. WhatsApp is a separate, later review.

## What exists today

| Part | Where | Status |
|---|---|---|
| Login and sign-up (Supabase auth, one clinic per user) | `app/login`, `app/signup` | Working |
| Bookings dashboard: table of name, phone, service, date, time, status, with Complete and Delete | `app/dashboard/page.tsx` | Working, very basic |
| Settings: Connect Facebook/Instagram, which saves the page token to `clinic_meta_connections` | `app/dashboard/settings`, `app/api/meta/*`, `app/lib/meta.ts` | Built. Committed on branch `meta-connect` (pushed to Forgejo, not merged to `main`) |
| Demo clinic booking site | `app/green-hijama/*` (hard-coded) | Working |
| Booking emails: confirmation, cancel link, add to calendar (.ics) | `app/api/bookings/*`, `app/lib/send-email.ts` (AWS SES) | Working |
| Supabase keep-alive Worker | `keepalive-worker/` | On branch `supabase-keepalive-worker` (pushed, not merged to `main`) |
| Comment-to-DM webhook (AWS Lambda, eu-west-2, Serverless v4) | `~/Repositories/aafiyah-platform/aafiyah-backend/aafiyah-meta-webhook` | Working for **one** page only. It uses a single `FB_PAGE_ACCESS_TOKEN` env var. |
| Multi-clinic routing `/[clinic]` | Not started (only `app/clinic/`, which is empty) | To do |

Supabase tables in use: `clinics`, `bookings`, `services`, `clinic_meta_connections`. There are no SQL migrations in the repo, so the schema only exists inside Supabase.

## Step 0: Back up what isn't saved

- [x] Create a branch, for example `meta-connect`, and commit the untracked Meta connect work (`app/api/meta/`, `app/dashboard/settings/`, `app/lib/meta.ts`, `keepalive-worker/`) and the change to `app/dashboard/page.tsx`. Check that no `.env*` file or `.wrangler/` folder is staged. *Done 21 Nov 2026: commit `aa3a516` on `meta-connect`, pushed to Forgejo. `keepalive-worker/` was already on its own branch; its `node_modules` and `.wrangler` are now in `.gitignore`. Branches `backup-current-broken`, `fix/fb-open-in-browser`, `ui/premium-biolink` and `stable-calendar` also pushed.*
- [x] `aafiyah-backend`: `aafiyah-meta-webhook/serverless.yml` has an uncommitted change. Review it with the owner, then commit it on a branch and push it to Forgejo. *Done 28 Nov 2026: the change was the Lambda runtime `nodejs20.x` → `nodejs22.x` (AWS is retiring Node 20). Commit `ee97d2a` on branch `node22-runtime`, pushed. **Not deployed**: check in Step 1 which runtime the live Lambda uses.*
- [ ] Export the Supabase schema (tables, RLS policies, functions) into `supabase/schema.sql` so it is version-controlled. Schema only, no data.

## Step 1: Check the connections (no code changes)

Work through these in order and write down what you find before fixing anything.

- [ ] **Supabase project status.** Free projects pause after about a week of no use. Is it active, paused or gone? If it is paused, restore it from the dashboard.
- [ ] **Keep-alive Worker.** Is it deployed and running on schedule?
- [ ] **AWS access for the webhook.** Do the AWS credentials on this machine still work (`aws sts get-caller-identity`)? Is the Serverless Framework v4 login still valid (`serverless login`)?
- [ ] **Lambda health.** In CloudWatch, look at the logs for the latest webhook calls and any errors. Make one real test comment and check whether the DM arrives.
- [ ] **Facebook page token.** Check `FB_PAGE_ACCESS_TOKEN` with Meta's Access Token Debugger: is it valid, when does it expire, and what scopes does it have? Changing your password or app settings cancels page tokens.
- [ ] **Meta app settings.** In developer settings, check that the webhook callback URL, the verify token and the subscribed fields (comments, messages) still match the deployed Lambda.
- [ ] **AWS SES.** Is the account still in production mode (not sandbox)? Is the sender address or domain still verified?
- [ ] **Where the frontend is hosted.** Find out which host serves app.hijama.bio, and whether all its env vars are set there. If it is Vercel's free (Hobby) plan, note that the plan doesn't allow commercial use, and plan a move to Cloudflare later.

Result of this step: a short list saying, for each item, either "works" or "broken because X".

## Step 2: Close the security gaps (small changes, before app review)

- [ ] `app/api/bookings/[id]/complete` and `[id]/delete` use the service-role key with no login or ownership check. **Add:** require a logged-in user, and check the booking's `clinic_id` belongs to that user's clinic.
- [ ] `app/api/bookings/create` sends an SES email to whatever address and text the request body contains, with no auth. Anyone can use it to send spam from your account. **Change it to:** take only a booking id or cancel token, look the booking up in Supabase, and send the email using the data stored there.
- [ ] Check that `app/api/bookings/[id]/ics` reveals only what the customer needs. It is reached by booking id, so that is acceptable for now.
- [ ] Check that RLS is on for every table, and that only the server code uses the service-role key.

## Step 3: Make comment-to-DM work per clinic

Do this with care. It touches the webhook, and needs the owner's OK before any `handler.js` change.

- [ ] Agree the design first. When a comment arrives, the webhook looks up the clinic by `page_id` / `ig_business_account_id` in `clinic_meta_connections`, and replies using that clinic's page token. The current env token stays as a fallback for the owner's own page.
- [ ] Decide how the Lambda reads Supabase: a service-role key stored as a Lambda env var, or a small read-only API on the frontend.
- [ ] Test with the owner's page plus one test page before review.

## Step 4: Meta App Review (minimum permissions)

- [ ] Check the permissions in `app/lib/meta.ts` against Meta's **current** review requirements, because Meta changed its Instagram rules. Confirm whether this app should use Instagram API with Facebook Login (`instagram_basic`, `instagram_manage_comments`, `instagram_manage_messages`, `pages_show_list`, `pages_read_engagement`, `pages_messaging`) or the newer Instagram Login permissions. Keep only what comment-to-DM needs.
- [ ] Make sure the privacy policy, terms and data deletion URLs are live and given in the app settings: https://aafiyahdigital.com/privacy, /terms, /data-deletion. Never move these URLs.
- [ ] Finish business verification if Meta asks for it.
- [ ] Record one screen recording per permission: log in, connect Facebook, comment on a post, receive the DM, disconnect.
- [ ] Write reviewer instructions and set up a test login with a clinic that has sample data.
- [ ] **Freeze the reviewed version.** While the review is open, deploy nothing that changes the login, connect or DM flow.

## Step 5: While Meta reviews (on a separate branch)

- [ ] **`/[clinic]` booking pages.** Turn `green-hijama` into a template driven by the `clinics` and `services` rows, so new clinics need no new code.
- [ ] **The DM's booking link.** For clinics on the Aafiyah Full System, the comment-to-DM link points to the clinic's own booking page, and the booking goes to the clinic dashboard (`POST /api/book/{clinic-slug}` on the clinic dashboard, source `hijama.bio`).

**Changed 21 November 2026:** the Full System clinic dashboard (client list, deposits, Sunnah-day calendar, email reminders, aftercare, review requests) and the booking endpoint for client websites are being built in a **separate repo**, `~/Repositories/aafiyah-clinic-dashboard` (plan: `~/Repositories/aafiyahdigital/plans/clinic-dashboard.md`). They are **not** built here. hijama.bio keeps its small bookings dashboard and owns the Instagram/Facebook connection and comment-to-DM. The overall map is in `~/Repositories/aafiyahdigital/ROADMAP.md`.

## Step 6: After approval

- [ ] Merge the step 5 branch and deploy.
- [ ] Connect the first paying client site to it. Aafiyah Digital sells this as "Clinic dashboard in early access".

## Later (not now)

- **Automatic WhatsApp messages.** This needs the WhatsApp Business Platform: business verification, message template approval and per-message costs. It is a separate Meta review in the same Meta app. The WhatsApp connection and messages live in the clinic dashboard, not here. Only the Meta app itself is shared.
- **Retire `~/Repositories/aafiyah-dashboard`.** It is an older, general scaffold with different tables. Don't connect it to this Supabase project, because its `bookings` table would clash.

## Related

- Aafiyah Digital business details, prices and what is promised to clients: `~/Repositories/aafiyahdigital/business/BUSINESS.md`
- Marketing site and client demo (dashboard.aafiyahdigital.com): `~/Repositories/aafiyahdigital`
