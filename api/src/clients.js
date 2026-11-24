// Client approval flow: questionnaire -> build -> "Send for approval" (admin) -> client approves on
// aafiyahdigital.com/approve -> pays the balance through a Stripe Payment Link -> webhook marks it paid,
// unlocks the partner fee and tells the owner to go live. Daily cron sends reminders on day 7 and day 13.
//
// GET  /clients/view       Authorization: Bearer <approval token>  -> what the approval page shows
// POST /clients/changes    Authorization: Bearer <approval token>  json { text }
// POST /clients/approve    Authorization: Bearer <approval token>  -> { ok, pay } (pay = Stripe link for deposit plans)
// Admin (Bearer ADMIN_TOKEN): listed in GET /partners/admin, actions on POST /partners/admin/client.
//
// Statuses: building -> review (sent for approval) -> approved (deposit plans: approved, balance not paid yet)
//           -> ready (paid in full, go live) -> live.  closed = project closed under terms section 4.

import { shell, button, rows, esc, json, readJson, clean, safeEqual, randomId } from "./partners.js";

const SITE = "https://aafiyahdigital.com";
const DAY = 86400000;
const BALANCE_DAYS = 14; // terms: balance due 14 days after the approval request
const CLOSE_DAYS = 30; // terms: project closed after 30 days, deposit kept
// Stripe Payment Links for the 50% balance. Each must redirect to https://aafiyahdigital.com/approve?paid=1
// after payment. Clients 6-10 pay more: paste their balance link in admin when sending for approval.
const BALANCE_LINKS = {
  growth: "",
  "full-system": "",
};
const PLANS = { starter: ["Starter", false], growth: ["Growth", true], "full-system": ["Full System", true] };

let ready = false;
export async function ensureClients(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY, ref TEXT, name TEXT, business TEXT, email TEXT, phone TEXT, plan TEXT, partner TEXT,
    status TEXT NOT NULL DEFAULT 'building', preview_url TEXT, live_url TEXT, balance_link TEXT, nonce TEXT,
    sent_at INTEGER, reminded INTEGER NOT NULL DEFAULT 0, approved_at INTEGER, paid_at INTEGER, paid_amount INTEGER,
    live_at INTEGER, changes INTEGER NOT NULL DEFAULT 0, last_change TEXT, last_change_at INTEGER, created_at INTEGER NOT NULL)`).run();
  ready = true;
}

function planKey(p) { return String(p || "").toLowerCase().trim().replace(/\s+/g, "-"); }
function planName(c) { return (PLANS[c.plan] || [c.plan || "Website"])[0]; }
function isDeposit(c) { return !!(PLANS[c.plan] && PLANS[c.plan][1]); }
function dateStr(t) { return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" }); }
function first(name) { return esc(String(name || "").split(" ")[0] || "there"); }

/* ---------- tokens: HMAC of id + nonce, so nothing secret is stored and a new nonce revokes old links ---------- */
async function sign(env, id, nonce) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(env.ADMIN_TOKEN || "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`approve:${id}:${nonce}`));
  return [...new Uint8Array(mac)].slice(0, 20).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function approveLink(env, c) { return `${SITE}/approve#t=${c.id}.${await sign(env, c.id, c.nonce)}`; }
async function authClient(request, env) {
  if (!env.ADMIN_TOKEN) return null;
  const t = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const m = /^([a-f0-9]{32})\.([a-f0-9]{40})$/.exec(t);
  if (!m) return null;
  await ensureClients(env);
  const c = await env.DB.prepare("SELECT * FROM clients WHERE id = ?").bind(m[1]).first();
  if (!c || !c.nonce || c.status === "building") return null;
  return safeEqual(m[2], await sign(env, c.id, c.nonce)) ? c : null;
}
function payLink(c) {
  if (!c.balance_link) return "";
  const u = new URL(c.balance_link);
  u.searchParams.set("client_reference_id", `bal-${c.id}`);
  if (c.email) u.searchParams.set("prefilled_email", c.email);
  return u.toString();
}

/* ---------- questionnaire: a paid client becomes a client record ---------- */
export async function recordClient(env, id, d) {
  const plan = planKey(d.plan);
  if (!PLANS[plan]) return;
  await ensureClients(env);
  await env.DB.prepare("INSERT OR IGNORE INTO clients (id, ref, name, business, email, phone, plan, partner, created_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .bind(id, id.slice(0, 8), d.name, d.business, String(d.email).toLowerCase(), d.phone || "", plan, String(d.ref || "").toLowerCase().slice(0, 40), Date.now()).run();
}

/* ---------- client-facing routes ---------- */
export async function handleClients(request, env, url, cors) {
  const p = url.pathname, m = request.method;
  if (!p.startsWith("/clients/")) return null;
  const c = await authClient(request, env);
  if (!c) return json({ ok: false, error: "This link is not valid any more. Message us on WhatsApp and we'll send a new one." }, 401, cors);

  if (m === "GET" && p === "/clients/view") {
    const due = c.sent_at ? c.sent_at + BALANCE_DAYS * DAY : null;
    return json({
      ok: true,
      client: { name: c.name, business: c.business, plan: planName(c), deposit: isDeposit(c), status: c.status, preview: c.preview_url || "", live: c.live_url || "", due, changes: c.changes, lastChange: c.last_change || "", lastChangeAt: c.last_change_at, ref: c.ref, canPay: !!c.balance_link },
    }, 200, { ...cors, "cache-control": "no-store" });
  }

  if (m === "POST" && p === "/clients/changes") {
    if (c.status !== "review") return json({ ok: false, error: "This site has already been approved. Message us on WhatsApp for any changes." }, 400, cors);
    const { text } = await readJson(request);
    const t = clean(text, 4000);
    if (t.length < 3) return json({ ok: false, error: "Tell us what you'd like changed." }, 400, cors);
    await env.DB.prepare("UPDATE clients SET changes = changes + 1, last_change = ?, last_change_at = ? WHERE id = ?").bind(t, Date.now(), c.id).run();
    try {
      await env.SEND(env, { to: env.TO_EMAIL, reply_to: c.email, subject: `Changes requested: ${c.business} (ref ${c.ref})`, html: shell("A client asked for changes", `${esc(c.name)} from ${esc(c.business)} sent change request ${c.changes + 1}. When the changes are done, press "Send again" in admin so they get a fresh 14 days.`, `<div style="margin:0 0 14px;padding:14px 16px;background:#0d0a0c;border-left:2px solid #ff1493;color:#f4f4f5;font:14px/1.6 Arial,sans-serif;white-space:pre-wrap">${esc(t)}</div>${button(`${SITE}/partner-admin`, "Open admin")}`) });
    } catch (e) { console.error("changes email failed", e && e.message); }
    try {
      await env.SEND(env, { to: c.email, reply_to: env.TO_EMAIL, subject: "We've got your changes", html: shell("We've got your changes", `JazakAllah khair ${first(c.name)}. We'll make these changes and email you when your preview is updated, usually within 2 working days.`, `<div style="margin:0 0 14px;padding:14px 16px;background:#0d0a0c;border-left:2px solid #ff1493;color:#f4f4f5;font:14px/1.6 Arial,sans-serif;white-space:pre-wrap">${esc(t)}</div>`) });
    } catch (e) { console.error("changes copy failed", e && e.message); }
    return json({ ok: true }, 200, cors);
  }

  if (m === "POST" && p === "/clients/approve") {
    if (c.status === "review") {
      const next = isDeposit(c) ? "approved" : "ready";
      await env.DB.prepare("UPDATE clients SET status = ?, approved_at = ? WHERE id = ? AND status = 'review'").bind(next, Date.now(), c.id).run();
      if (next === "ready") {
        await notifyReady(env, c, "approved their Starter site (paid in full)");
      } else {
        try { await env.SEND(env, { to: env.TO_EMAIL, reply_to: c.email, subject: `Approved, awaiting balance: ${c.business}`, html: shell("A client approved their site", `${esc(c.name)} from ${esc(c.business)} approved their ${planName(c)} site and is being sent to pay the balance. You'll get another email when the payment lands.`) }); } catch (e) { console.error("approve email failed", e && e.message); }
      }
    }
    const fresh = await env.DB.prepare("SELECT * FROM clients WHERE id = ?").bind(c.id).first();
    return json({ ok: true, status: fresh.status, pay: fresh.status === "approved" ? payLink(fresh) : "" }, 200, cors);
  }
  return json({ ok: false, error: "Not found." }, 404, cors);
}

async function notifyReady(env, c, what) {
  try {
    await env.SEND(env, { to: env.TO_EMAIL, reply_to: c.email, subject: `Go live: ${c.business} (ref ${c.ref})`, html: shell("Ready to go live", `${esc(c.name)} from ${esc(c.business)} ${esc(what)}. Put the site live, then press "Mark live" in admin. That emails them their live link.`, rows({ Plan: planName(c), Preview: c.preview_url, Email: c.email, Phone: c.phone, Partner: c.partner })) });
  } catch (e) { console.error("go-live email failed", e && e.message); }
  try {
    await env.SEND(env, { to: c.email, reply_to: env.TO_EMAIL, subject: "Alhamdulillah, your website is approved", html: shell("Your website is approved", `JazakAllah khair ${first(c.name)}. ${isDeposit(c) ? "We've received your final payment and your" : "Your"} website is now with us to go live, usually within 2 working days. We'll email you the moment it's live, in sha Allah.`) });
  } catch (e) { console.error("approved copy failed", e && e.message); }
}

/* ---------- Stripe: balance payment (client_reference_id = "bal-<client id>") ---------- */
export async function balancePaid(env, id, s) {
  await ensureClients(env);
  const c = await env.DB.prepare("SELECT * FROM clients WHERE id = ?").bind(id).first();
  if (!c) {
    try { await env.SEND(env, { to: env.TO_EMAIL, reply_to: env.TO_EMAIL, subject: "Balance paid for an unknown client", html: shell("Check this payment", "A balance payment came in, but its client reference doesn't match any client. Check it in Stripe.", rows({ "Stripe session": s.id, Reference: `bal-${id}`, Paid: `£${(Number(s.amount_total || 0) / 100).toFixed(2)}` })) }); } catch (e) {}
    return new Response("ok");
  }
  if (c.paid_at) return new Response("ok"); // duplicate delivery
  await env.DB.prepare("UPDATE clients SET status = 'ready', paid_at = ?, paid_amount = ?, approved_at = COALESCE(approved_at, ?) WHERE id = ?").bind(Date.now(), Number(s.amount_total || 0), Date.now(), c.id).run();
  // Unlock the partner fee for this client's deposit sale.
  const payer = String((s.customer_details && s.customer_details.email) || "").toLowerCase();
  const res = await env.DB.prepare("UPDATE referrals SET balance_paid_at = ? WHERE balance_due = 1 AND balance_paid_at IS NULL AND lower(customer_email) IN (?, ?)").bind(Date.now(), c.email, payer || c.email).run();
  const unlocked = res.meta && res.meta.changes;
  await notifyReady(env, c, `paid their balance (£${(Number(s.amount_total || 0) / 100).toFixed(2)})${c.partner && !unlocked ? `. They came through partner "${c.partner}" but no deposit sale matched their email, so press "Balance paid" on the sale in admin by hand` : unlocked ? ". Their partner's fee is now unlocked" : ""}`);
  return new Response("ok");
}

/* ---------- admin ---------- */
export async function adminClients(env) {
  await ensureClients(env);
  const list = (await env.DB.prepare("SELECT * FROM clients ORDER BY created_at DESC LIMIT 300").all()).results || [];
  const now = Date.now();
  return Promise.all(list.map(async (c) => ({
    id: c.id, ref: c.ref, name: c.name, business: c.business, email: c.email, phone: c.phone, plan: c.plan, planName: planName(c), deposit: isDeposit(c),
    partner: c.partner, status: c.status, preview: c.preview_url, live: c.live_url, balanceLink: c.balance_link || BALANCE_LINKS[c.plan] || "",
    created: c.created_at, sent: c.sent_at, approved: c.approved_at, paid: c.paid_at, paidAmount: c.paid_amount, liveAt: c.live_at,
    reminded: c.reminded, changes: c.changes, lastChange: c.last_change, lastChangeAt: c.last_change_at,
    overdue: !!(c.sent_at && ["review", "approved"].includes(c.status) && now - c.sent_at > CLOSE_DAYS * DAY),
    link: c.nonce && c.status !== "building" ? await approveLink(env, c) : "",
  })));
}

export async function adminClientAction(request, env, cors) {
  const { id, action, preview, balanceLink, live } = await readJson(request);
  await ensureClients(env);
  const c = await env.DB.prepare("SELECT * FROM clients WHERE id = ?").bind(String(id || "")).first();
  if (!c) return json({ ok: false, error: "Client not found." }, 404, cors);
  const httpsUrl = (v) => { try { const u = new URL(String(v || "").trim()); return u.protocol === "https:" ? u.toString() : ""; } catch { return ""; } };

  if (action === "send") {
    const pv = httpsUrl(preview);
    if (!pv) return json({ ok: false, error: "Add the preview link (starting https://)." }, 400, cors);
    const bl = isDeposit(c) ? httpsUrl(balanceLink) || BALANCE_LINKS[c.plan] || "" : "";
    if (bl && !/^https:\/\/buy\.stripe\.com\//.test(bl)) return json({ ok: false, error: "The balance link must be a buy.stripe.com Payment Link." }, 400, cors);
    const nonce = c.nonce || randomId();
    const now = Date.now();
    await env.DB.prepare("UPDATE clients SET status = 'review', preview_url = ?, balance_link = ?, nonce = ?, sent_at = ?, reminded = 0, approved_at = NULL WHERE id = ?").bind(pv, bl, nonce, now, c.id).run();
    const fresh = { ...c, preview_url: pv, balance_link: bl, nonce, sent_at: now };
    const link = await approveLink(env, fresh);
    try { await sendReview(env, fresh, c.status === "review" ? "again" : "first"); }
    catch (e) { console.error("review email failed", e && e.message); return json({ ok: false, error: "Saved, but the email didn't send. Copy the client link below and send it on WhatsApp.", link }, 502, cors); }
    return json({ ok: true, link }, 200, cors);
  }
  if (action === "paid") { // balance paid some other way (bank transfer, cash)
    if (c.paid_at) return json({ ok: true }, 200, cors);
    await env.DB.prepare("UPDATE clients SET status = 'ready', paid_at = ?, approved_at = COALESCE(approved_at, ?) WHERE id = ?").bind(Date.now(), Date.now(), c.id).run();
    await env.DB.prepare("UPDATE referrals SET balance_paid_at = ? WHERE balance_due = 1 AND balance_paid_at IS NULL AND lower(customer_email) = ?").bind(Date.now(), c.email).run();
    return json({ ok: true }, 200, cors);
  }
  if (action === "live") {
    const lv = httpsUrl(live) || c.live_url || "";
    await env.DB.prepare("UPDATE clients SET status = 'live', live_at = ?, live_url = ? WHERE id = ?").bind(Date.now(), lv, c.id).run();
    try {
      await env.SEND(env, { to: c.email, reply_to: env.TO_EMAIL, subject: "Alhamdulillah, your website is live", html: shell("Your website is live", `Mabrook ${first(c.name)}! ${esc(c.business)} is now live.${lv ? " Here's your link to share with your clients." : ""} Your first year of hosting is included. Message us any time if you need a hand.`, lv ? button(lv, "Open my website") : "") });
    } catch (e) { console.error("live email failed", e && e.message); }
    return json({ ok: true }, 200, cors);
  }
  if (action === "close") {
    await env.DB.prepare("UPDATE clients SET status = 'closed' WHERE id = ?").bind(c.id).run();
    return json({ ok: true }, 200, cors);
  }
  if (action === "reopen") {
    await env.DB.prepare("UPDATE clients SET status = CASE WHEN sent_at IS NULL THEN 'building' ELSE 'review' END WHERE id = ?").bind(c.id).run();
    return json({ ok: true }, 200, cors);
  }
  if (action === "newlink") { // revoke the old approval link
    await env.DB.prepare("UPDATE clients SET nonce = ? WHERE id = ?").bind(randomId(), c.id).run();
    return json({ ok: true }, 200, cors);
  }
  return json({ ok: false, error: "Bad request." }, 400, cors);
}

async function sendReview(env, c, kind) {
  const link = await approveLink(env, c);
  const due = dateStr(c.sent_at + BALANCE_DAYS * DAY);
  const intro = kind === "again"
    ? `Assalamu alaikum ${first(c.name)}. We've updated your website preview. Please take another look and approve it, or tell us what else to change, by ${due}.`
    : `Assalamu alaikum ${first(c.name)}. Alhamdulillah, your ${esc(planName(c))} website for ${esc(c.business)} is ready for you to review. Please look through every page on your phone and computer, then approve it or tell us what to change, by ${due}.`;
  const after = isDeposit(c) ? "When you approve, you'll pay the other 50% and we put your site live, usually within 2 working days." : "When you approve, we put your site live, usually within 2 working days.";
  await env.SEND(env, { to: c.email, reply_to: env.TO_EMAIL, subject: kind === "again" ? "Your updated website is ready to review" : "Your website is ready to review", html: shell(kind === "again" ? "Your updated preview is ready" : "Your website is ready to review", intro, `<p style="margin:0 0 6px;color:#c4c4cc;font:15px/1.6 Arial,sans-serif">${after} Changes are free during your review.</p>${button(link, "Review my website")}<p style="margin:14px 0 0;color:#a1a1aa;font:13px/1.5 Arial,sans-serif">This link is just for you. Please don't share it.</p>`) });
}

/* ---------- daily reminders (cron) ---------- */
export async function runReminders(env) {
  await ensureClients(env);
  const now = Date.now();
  const list = (await env.DB.prepare("SELECT * FROM clients WHERE status IN ('review', 'approved') AND sent_at IS NOT NULL AND reminded < 2").all()).results || [];
  for (const c of list) {
    const days = (now - c.sent_at) / DAY;
    const step = days >= 13 ? 2 : days >= 7 ? 1 : 0;
    if (step <= c.reminded) continue;
    const link = await approveLink(env, c);
    const due = dateStr(c.sent_at + BALANCE_DAYS * DAY);
    const finalOne = step === 2;
    const what = c.status === "approved" ? "pay your balance so we can put your site live" : isDeposit(c) ? "approve your website and pay your balance" : "approve your website or tell us what to change";
    try {
      await env.SEND(env, { to: c.email, reply_to: env.TO_EMAIL, subject: finalOne ? "Final reminder: your website review" : "Reminder: your website is waiting for you", html: shell(finalOne ? "Final reminder" : "Your website is waiting", `Assalamu alaikum ${first(c.name)}. ${finalOne ? `Your review closes on ${due}.` : `Just a reminder that your preview for ${esc(c.business)} is ready.`} Please ${what} by ${due}.${finalOne ? " If we don't hear from you within 30 days of the review request, the project closes as set out in our terms." : ""} Need more time? Reply to this email.`, button(link, c.status === "approved" ? "Pay my balance" : "Review my website")) });
      await env.DB.prepare("UPDATE clients SET reminded = ? WHERE id = ?").bind(step, c.id).run();
    } catch (e) { console.error("reminder failed", c.id, e && e.message); }
  }
}
