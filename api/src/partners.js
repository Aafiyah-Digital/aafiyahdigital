// Partner programme: sign-up, email-link login, dashboard data, click + sale tracking, admin.
// Storage: D1 (binding DB). Schema in api/schema.sql.
//
// POST /partners/signup     form: name, org, email, type, students, site, option, sq_trap
// POST /partners/login      json: { email }            -> emails a one-time login link
// POST /partners/session    json: { token }            -> swaps login link token for a 30-day session
// GET  /partners/me         Authorization: Bearer <session>
// POST /partners/logout     Authorization: Bearer <session>  -> ends that session on the server
// POST /partners/click      json: { ref }
// POST /stripe/webhook      Stripe checkout.session.completed (client_reference_id = partner slug)
// GET  /partners/admin      Authorization: Bearer <ADMIN_TOKEN>
// POST /partners/admin/update  json: { id, status: "paid" | "void" | "pending" | "balance" }  ("balance" = client paid the other 50%)

import { balancePaid, adminClients, adminClientAction } from "./clients.js";

const SITE = "https://aafiyahdigital.com";
const DAY = 86400000;
const LOGIN_TTL = 30 * 60 * 1000; // login link: 30 minutes
const SESSION_TTL = 30 * DAY; // session: 30 days
const HOLD_DAYS = 14; // fee becomes payable after the 14-day revision window
const RATE = 0.15; // partner earns 15% of the full plan price the client pays, rounded to the nearest pound
// Stripe Payment Link amounts (pence, before discounts) -> plan, full plan price, and whether it is a 50% deposit.
// Growth and Full System are paid as a 50% deposit, so the fee is worked out on the full price and only becomes
// payable once the balance is marked paid in /partner-admin. UPDATE THIS TABLE WHENEVER THE PAYMENT LINKS CHANGE.
const PRICES = {
  7400: ["starter", 7400, false], 9900: ["starter", 9900, false], 19900: ["starter", 19900, false],
  11200: ["growth", 22400, true], 14950: ["growth", 29900, true], 29950: ["growth", 59900, true],
  22400: ["growth", 22400, false], 29900: ["growth", 29900, false], 59900: ["growth", 59900, false],
  18700: ["full-system", 37400, true], 24950: ["full-system", 49900, true], 49950: ["full-system", 99900, true],
  37400: ["full-system", 37400, false], 49900: ["full-system", 49900, false], 99900: ["full-system", 99900, false],
};
const PLAN_NAMES = { starter: "Starter", growth: "Growth", "full-system": "Full System", other: "Unknown amount (check)" };
const RESERVED = new Set(["admin", "aafiyah", "aafiyahdigital", "test", "partners", "partner", "api", "www"]);

export async function handlePartners(request, env, url, cors) {
  const p = url.pathname, m = request.method;
  if (m === "POST" && p === "/partners/signup") return signup(request, env, cors);
  if (m === "POST" && p === "/partners/login") return login(request, env, cors);
  if (m === "POST" && p === "/partners/session") return session(request, env, cors);
  if (m === "GET" && p === "/partners/me") return me(request, env, cors);
  if (m === "POST" && p === "/partners/logout") return logout(request, env, cors);
  if (m === "POST" && p === "/partners/click") return click(request, env, cors);
  if (m === "POST" && p === "/partners/payout") return payout(request, env, cors);
  if (m === "POST" && p === "/stripe/webhook") return stripeWebhook(request, env);
  if (m === "GET" && p === "/partners/admin") return admin(request, env, cors);
  if (m === "POST" && p === "/partners/admin/update") return adminUpdate(request, env, cors);
  if (m === "POST" && p === "/partners/admin/partner") return adminPartner(request, env, cors);
  if (m === "POST" && p === "/partners/admin/client") return isAdmin(request, env) ? adminClientAction(request, env, cors) : json({ ok: false, error: "Not allowed." }, 401, cors);
  return null;
}

/* ---------- sign-up ---------- */
async function signup(request, env, cors) {
  const f = await request.formData();
  if (String(f.get("sq_trap") || "").trim()) return json({ ok: true, slug: "", link: "" }, 200, cors);
  if (!(await env.HUMAN(request, env, f.get("cf-turnstile-response")))) return json({ ok: false, error: "Please wait for the security check to finish, then try again." }, 400, cors);
  const d = {
    name: clean(f.get("name"), 120), org: clean(f.get("org"), 160), email: clean(f.get("email"), 200).toLowerCase(),
    type: clean(f.get("type"), 80), students: clean(f.get("students"), 40), site: clean(f.get("site"), 200),
    option: clean(f.get("option"), 40) === "students" ? "students" : "commission",
    kind: clean(f.get("kind"), 20) === "creator" ? "creator" : "trainer",
    audience: clean(f.get("audience"), 300),
    terms: clean(f.get("terms"), 10) === "yes",
  };
  if (!d.name || !d.org) return json({ ok: false, error: "Add your name and your academy or business." }, 400, cors);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return json({ ok: false, error: "Please add a valid email so we can send your dashboard login." }, 400, cors);
  if (d.kind === "creator" && !d.audience) return json({ ok: false, error: "Tell us where you post, so we can review your application." }, 400, cors);
  if (!d.terms) return json({ ok: false, error: "Please accept the partner terms to continue." }, 400, cors);

  const existing = await env.DB.prepare("SELECT slug, status FROM partners WHERE email = ?").bind(d.email).first();
  if (existing) {
    if (existing.status === "pending") return json({ ok: true, pending: true, existing: true }, 200, cors);
    if (existing.status !== "active") return json({ ok: false, error: "This email can't join the programme right now. Message us on WhatsApp if you think that's a mistake." }, 400, cors);
    await sendLoginLink(env, d.email);
    // Never return the existing partner's link here: anyone could type their email. The link is in their dashboard.
    return json({ ok: true, existing: true }, 200, cors);
  }

  const slug = await uniqueSlug(env, d.org || d.name);
  const id = randomId();
  const status = d.kind === "creator" ? "pending" : "active";
  await env.DB.prepare("INSERT INTO partners (id, slug, name, org, email, type, students, site, option, kind, audience, status, terms_at, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
    .bind(id, slug, d.name, d.org, d.email, d.type, d.students, d.site, d.option, d.kind, d.audience, status, Date.now(), Date.now()).run();

  const link = refLink(slug);
  if (status === "active") {
    await sendWelcome(env, { id, slug, name: d.name, email: d.email, option: d.option });
  } else {
    try {
      await env.SEND(env, { to: d.email, reply_to: env.TO_EMAIL, subject: "We've got your partner application", html: shell("Application received", `JazakAllah khair ${esc(d.name.split(" ")[0])}. We review every creator application by hand, usually within two working days. Once you're approved, we'll email your partner link, your banner kit and a login for your dashboard.`) });
    } catch (e) { console.error("creator ack failed", e && e.message); }
  }
  try {
    await env.SEND(env, {
      to: env.TO_EMAIL, reply_to: d.email, subject: status === "pending" ? `Creator to approve: ${d.org} (${slug})` : `New partner: ${d.org} (${slug})`,
      html: shell(status === "pending" ? "A creator wants to join" : "New partner sign-up", status === "pending" ? `${esc(d.name)} applied as a creator. Approve or reject them in your partner admin: ${SITE}/partner-admin` : `${esc(d.name)} from ${esc(d.org)} joined the partner programme.`,
        rows({ Type: d.kind === "creator" ? "Creator" : "Trainer / business", Name: d.name, "Academy / business / brand": d.org, Email: d.email, "What they do": d.type, "Where they post": d.audience, "Students a year": d.students, "Website / Instagram": d.site, Option: d.option === "students" ? "Give it to students (20% off)" : "Earn commission", Link: link })),
    });
  } catch (e) { console.error("partner owner email failed", e && e.message); }
  return status === "pending" ? json({ ok: true, pending: true }, 200, cors) : json({ ok: true, slug, link }, 200, cors);
}

async function sendWelcome(env, p) {
  const link = refLink(p.slug);
  const loginUrl = await createLoginLink(env, p.id);
  try {
    await env.SEND(env, {
      to: p.email, reply_to: env.TO_EMAIL, subject: "Your Aafiyah Digital partner link",
      html: shell("Welcome to the partner programme", `JazakAllah khair ${esc(String(p.name).split(" ")[0])}. Your link is live. Share it, and every sign-up through it is logged to you.`,
        `${box("Your partner link", `<a href="${esc(link)}" style="color:#ffd6ea;word-break:break-all">${esc(link)}</a>`)}
         ${box("What you earn", p.option === "students" ? "You chose to pass your fee on: your students get 20% off when launch pricing ends." : "15% of what each person pays, paid monthly. At launch prices that's about £11 for Starter, £34 for Growth and £56 for Full System, rising to £30, £90 and £150 at full price.")}
         ${box("Message you can share", esc(studentMessage(link)).replace(/\n/g, "<br>"))}
         ${box("One rule", "Say you earn a fee when you share your link, for example #ad or \"affiliate link\". UK advertising rules require this. You're an independent partner, so what you post is your own and your responsibility.")}
         ${button(loginUrl, "Open my partner dashboard")}
         <p style="margin:14px 0 0;color:#a1a1aa;font:13px/1.5 Arial,sans-serif">Your dashboard has banners, captions and your stats. This login button works once, for 30 minutes. You can request a new one any time at ${SITE}/partner-dashboard</p>`),
    });
  } catch (e) { console.error("partner welcome failed", e && e.message); }
}

async function uniqueSlug(env, base) {
  let s = String(base).toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "partner";
  if (RESERVED.has(s)) s += "-partner";
  for (let i = 0; i < 50; i++) {
    const c = i ? `${s}-${i + 1}` : s;
    const row = await env.DB.prepare("SELECT 1 FROM partners WHERE slug = ?").bind(c).first();
    if (!row) return c;
  }
  return `${s}-${randomId().slice(0, 6)}`;
}

/* ---------- login ---------- */
async function login(request, env, cors) {
  const { email, cf } = await readJson(request);
  if (!(await env.HUMAN(request, env, cf))) return json({ ok: false, error: "Please wait for the security check to finish, then try again." }, 400, cors);
  const e = clean(email, 200).toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) await sendLoginLink(env, e);
  // Same answer either way, so the form can't be used to discover who is a partner.
  return json({ ok: true }, 200, cors);
}

async function sendLoginLink(env, email) {
  const p = await env.DB.prepare("SELECT id, name FROM partners WHERE email = ? AND status = 'active'").bind(email).first();
  if (!p) return;
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM tokens WHERE partner_id = ? AND kind = 'link' AND created_at > ?").bind(p.id, Date.now() - 10 * 60 * 1000).first();
  if (recent && recent.n >= 3) return; // max 3 links per 10 minutes
  const url = await createLoginLink(env, p.id);
  try {
    await env.SEND(env, { to: email, reply_to: env.TO_EMAIL, subject: "Your partner dashboard login", html: shell("Log in to your dashboard", `Assalamu alaikum ${esc(String(p.name).split(" ")[0])}. Tap below to open your partner dashboard. The button works once, for 30 minutes.`, button(url, "Open my dashboard")) });
  } catch (e) { console.error("login email failed", e && e.message); }
}

async function createLoginLink(env, partnerId) {
  const token = randomId() + randomId();
  await env.DB.prepare("INSERT INTO tokens (hash, partner_id, kind, created_at, expires_at) VALUES (?, ?, 'link', ?, ?)").bind(await sha256(token), partnerId, Date.now(), Date.now() + LOGIN_TTL).run();
  return `${SITE}/partner-dashboard#t=${token}`;
}

async function session(request, env, cors) {
  const { token } = await readJson(request);
  if (!/^[a-f0-9]{64}$/.test(String(token || ""))) return json({ ok: false, error: "This login link is not valid. Request a new one." }, 401, cors);
  const h = await sha256(token);
  const row = await env.DB.prepare("SELECT partner_id, expires_at FROM tokens WHERE hash = ? AND kind = 'link'").bind(h).first();
  await env.DB.prepare("DELETE FROM tokens WHERE hash = ?").bind(h).run();
  if (!row || row.expires_at < Date.now()) return json({ ok: false, error: "This login link has expired or was already used. Request a new one." }, 401, cors);
  const s = randomId() + randomId();
  await env.DB.prepare("INSERT INTO tokens (hash, partner_id, kind, created_at, expires_at) VALUES (?, ?, 'session', ?, ?)").bind(await sha256(s), row.partner_id, Date.now(), Date.now() + SESSION_TTL).run();
  await env.DB.prepare("DELETE FROM tokens WHERE expires_at < ?").bind(Date.now()).run();
  return json({ ok: true, session: s }, 200, cors);
}

async function authPartner(request, env) {
  const t = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!/^[a-f0-9]{64}$/.test(t)) return null;
  const row = await env.DB.prepare("SELECT p.* FROM tokens t JOIN partners p ON p.id = t.partner_id WHERE t.hash = ? AND t.kind = 'session' AND t.expires_at > ? AND p.status = 'active'").bind(await sha256(t), Date.now()).first();
  return row || null;
}

async function logout(request, env, cors) {
  const t = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (/^[a-f0-9]{64}$/.test(t)) await env.DB.prepare("DELETE FROM tokens WHERE hash = ? AND kind = 'session'").bind(await sha256(t)).run();
  return json({ ok: true }, 200, cors);
}

/* ---------- dashboard data ---------- */
async function me(request, env, cors) {
  const p = await authPartner(request, env);
  if (!p) return json({ ok: false, error: "Please log in again." }, 401, cors);
  const since = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10);
  const clicks30 = await env.DB.prepare("SELECT COALESCE(SUM(count),0) AS n FROM clicks WHERE slug = ? AND day >= ?").bind(p.slug, since).first();
  const clicksAll = await env.DB.prepare("SELECT COALESCE(SUM(count),0) AS n FROM clicks WHERE slug = ?").bind(p.slug).first();
  const { results } = await env.DB.prepare("SELECT id, plan, fee, status, customer, created_at, paid_at, balance_due, balance_paid_at FROM referrals WHERE slug = ? ORDER BY created_at DESC LIMIT 200").bind(p.slug).all();
  const refs = (results || []).map((r) => ({ ...r, status: liveStatus(r) }));
  const sum = (s) => refs.filter((r) => r.status === s).reduce((a, r) => a + r.fee, 0);
  return json({
    ok: true,
    partner: { name: p.name, org: p.org, email: p.email, slug: p.slug, option: p.option, kind: p.kind, payout: p.payout, payoutContact: p.payout_contact, link: refLink(p.slug), since: p.created_at },
    stats: { clicks30: clicks30.n, clicksAll: clicksAll.n, signups: refs.filter((r) => r.status !== "void").length, pending: sum("pending"), ready: sum("ready"), paid: sum("paid") },
    referrals: refs.map((r) => ({ plan: PLAN_NAMES[r.plan] || r.plan, fee: r.fee, status: r.status, customer: r.customer, date: r.created_at, payableFrom: r.created_at + HOLD_DAYS * DAY, awaitingBalance: !!(r.balance_due && !r.balance_paid_at), paidAt: r.paid_at })),
    message: studentMessage(refLink(p.slug)),
  }, 200, cors);
}

function liveStatus(r) {
  const settled = !r.balance_due || !!r.balance_paid_at; // deposit plans wait for the other 50%
  if (r.status === "pending" && settled && Date.now() >= r.created_at + HOLD_DAYS * DAY) return "ready";
  return r.status;
}

/* ---------- click tracking ---------- */
async function click(request, env, cors) {
  const { ref } = await readJson(request);
  const slug = String(ref || "").toLowerCase();
  if (!/^[a-z0-9-]{1,40}$/.test(slug)) return json({ ok: true }, 200, cors);
  const p = await env.DB.prepare("SELECT 1 FROM partners WHERE slug = ? AND status = 'active'").bind(slug).first();
  if (p) {
    const day = new Date().toISOString().slice(0, 10);
    await env.DB.prepare("INSERT INTO clicks (slug, day, count) VALUES (?, ?, 1) ON CONFLICT(slug, day) DO UPDATE SET count = count + 1").bind(slug, day).run();
  }
  return json({ ok: true }, 200, cors);
}

/* ---------- Stripe webhook ---------- */
async function stripeWebhook(request, env) {
  const body = await request.text();
  if (!env.STRIPE_WEBHOOK_SECRET || !(await verifyStripe(body, request.headers.get("stripe-signature") || "", env.STRIPE_WEBHOOK_SECRET))) {
    return new Response("Bad signature", { status: 400 });
  }
  const evt = JSON.parse(body);
  if (evt.type !== "checkout.session.completed") return new Response("ok");
  const s = evt.data && evt.data.object;
  // Partner fees are only for one-off website plans. Hosting and care-plan subscriptions never earn a fee.
  if (!s || s.mode !== "payment") return new Response("ok");
  // Balance payment from the client approval page (not a partner sale).
  const cref = String(s.client_reference_id || "");
  if (/^bal-[a-f0-9]{32}$/.test(cref)) return balancePaid(env, cref.slice(4), s);
  const slug = String((s && s.client_reference_id) || "").toLowerCase();
  if (!/^[a-z0-9-]{1,40}$/.test(slug)) return new Response("ok");
  const p = await env.DB.prepare("SELECT * FROM partners WHERE slug = ? AND status IN ('active', 'paused')").bind(slug).first();
  if (!p) return new Response("ok");

  const listed = Number(s.amount_subtotal || s.amount_total || 0); // before discounts: identifies the plan
  const amount = Number(s.amount_total != null ? s.amount_total : listed); // what the client actually paid today
  const known = PRICES[listed];
  const plan = known ? known[0] : "other";
  const deposit = known ? known[2] : false;
  // Full price the client pays for the plan, after any discount code (same discount share as today's payment).
  const fullPaid = known && listed ? Math.round((known[1] * amount) / listed) : amount;
  const name = String((s.customer_details && s.customer_details.name) || "");
  const selfReferral = String((s.customer_details && s.customer_details.email) || "").toLowerCase() === String(p.email).toLowerCase();
  const fee = p.option === "students" || selfReferral ? 0 : Math.round((fullPaid * RATE) / 100) * 100;
  const customer = name ? name.split(/\s+/).map((w) => w[0] + ".").join(" ").toUpperCase().slice(0, 12) : "New client";
  const email = String((s.customer_details && s.customer_details.email) || "");
  const res = await env.DB.prepare("INSERT OR IGNORE INTO referrals (id, slug, plan, amount, fee, status, customer, customer_email, balance_due, created_at) VALUES (?,?,?,?,?, 'pending', ?, ?, ?, ?)")
    .bind(String(s.id), slug, plan, amount, fee, customer, email, deposit ? 1 : 0, Date.now()).run();
  if (!res.meta || !res.meta.changes) return new Response("ok"); // duplicate delivery

  try {
    await env.SEND(env, { to: env.TO_EMAIL, reply_to: env.TO_EMAIL, subject: `Partner sale: ${PLAN_NAMES[plan]} via ${p.org}`, html: shell("A partner referral just paid", `${esc(p.org)} (${esc(slug)}) referred a ${PLAN_NAMES[plan]} client.`, rows({ Partner: `${p.name}, ${p.org}`, Plan: PLAN_NAMES[plan], Paid: gbp(amount) + (deposit ? " (50% deposit; mark the balance paid in partner admin when it comes in)" : ""), "Partner fee": fee ? gbp(fee) : "None (passed to students)", Check: plan === "other" ? "Amount not in the price table in partners.js. Check the plan and fee by hand." : "", Client: `${name} ${email}`.trim(), "Stripe session": s.id })) });
  } catch (e) { console.error("sale owner email failed", e && e.message); }
  try {
    await env.SEND(env, { to: p.email, reply_to: env.TO_EMAIL, subject: "New sign-up through your partner link", html: shell("Alhamdulillah, a new sign-up", `Someone signed up for a ${PLAN_NAMES[plan]} website through your link.${fee ? ` Your fee of ${gbp(fee)} becomes payable once they have paid in full and their ${HOLD_DAYS}-day revision period has passed.` : " Thank you for passing your fee on to your students."}`, button(`${SITE}/partner-dashboard`, "See my dashboard")) });
  } catch (e) { console.error("sale partner email failed", e && e.message); }
  return new Response("ok");
}

async function verifyStripe(payload, header, secret) {
  const parts = Object.fromEntries(header.split(",").map((kv) => { const i = kv.indexOf("="); return [kv.slice(0, i), kv.slice(i + 1)]; }));
  const sigs = header.split(",").filter((kv) => kv.startsWith("v1=")).map((kv) => kv.slice(3));
  const t = Number(parts.t);
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return sigs.some((s) => safeEqual(s, hex));
}

/* ---------- admin ---------- */
function isAdmin(request, env) {
  const t = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return !!env.ADMIN_TOKEN && t.length >= 24 && safeEqual(t, env.ADMIN_TOKEN);
}

async function admin(request, env, cors) {
  if (!isAdmin(request, env)) return json({ ok: false, error: "Not allowed." }, 401, cors);
  const partners = (await env.DB.prepare("SELECT p.slug, p.name, p.org, p.email, p.type, p.students, p.site, p.option, p.kind, p.audience, p.payout, p.payout_contact, p.status, p.created_at, (SELECT COALESCE(SUM(count),0) FROM clicks c WHERE c.slug = p.slug) AS clicks FROM partners p ORDER BY p.created_at DESC").all()).results || [];
  const refs = ((await env.DB.prepare("SELECT * FROM referrals ORDER BY created_at DESC LIMIT 500").all()).results || []).map((r) => ({ ...r, status: liveStatus(r), planName: PLAN_NAMES[r.plan] || r.plan }));
  const clients = await adminClients(env);
  return json({ ok: true, partners, referrals: refs, clients }, 200, { ...cors, "cache-control": "no-store" });
}

async function adminUpdate(request, env, cors) {
  if (!isAdmin(request, env)) return json({ ok: false, error: "Not allowed." }, 401, cors);
  const { id, status } = await readJson(request);
  if (!["paid", "void", "pending", "balance"].includes(status) || !id) return json({ ok: false, error: "Bad request." }, 400, cors);
  if (status === "balance") {
    await env.DB.prepare("UPDATE referrals SET balance_paid_at = ? WHERE id = ? AND balance_due = 1").bind(Date.now(), String(id)).run();
    return json({ ok: true }, 200, cors);
  }
  await env.DB.prepare("UPDATE referrals SET status = ?, paid_at = ? WHERE id = ?").bind(status, status === "paid" ? Date.now() : null, String(id)).run();
  return json({ ok: true }, 200, cors);
}

async function payout(request, env, cors) {
  const p = await authPartner(request, env);
  if (!p) return json({ ok: false, error: "Please log in again." }, 401, cors);
  const { method, contact } = await readJson(request);
  const m = ["PayPal", "Wise"].includes(method) ? method : null;
  if (!m) return json({ ok: false, error: "Choose how you'd like to be paid." }, 400, cors);
  const c = clean(contact, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return json({ ok: false, error: `Add the email address for your ${m} account.` }, 400, cors);
  await env.DB.prepare("UPDATE partners SET payout = ?, payout_contact = ? WHERE id = ?").bind(m, c, p.id).run();
  // Tell the partner (at their login email) whenever payout details change, so a stolen session can't quietly redirect fees.
  if (p.payout !== m || p.payout_contact !== c) {
    try {
      await env.SEND(env, { to: p.email, reply_to: env.TO_EMAIL, subject: "Your payout details were changed", html: shell("Payout details changed", `Assalamu alaikum ${esc(String(p.name).split(" ")[0])}. Your partner fees will now be paid by ${esc(m)} to ${esc(c)}. If you didn't make this change, reply to this email straight away and we'll hold your payouts.`) });
    } catch (e) { console.error("payout change email failed", e && e.message); }
  }
  return json({ ok: true }, 200, cors);
}

async function adminPartner(request, env, cors) {
  if (!isAdmin(request, env)) return json({ ok: false, error: "Not allowed." }, 401, cors);
  const { slug, status } = await readJson(request);
  if (!["active", "paused", "rejected"].includes(status)) return json({ ok: false, error: "Bad request." }, 400, cors);
  const p = await env.DB.prepare("SELECT * FROM partners WHERE slug = ?").bind(String(slug || "")).first();
  if (!p) return json({ ok: false, error: "Partner not found." }, 404, cors);
  await env.DB.prepare("UPDATE partners SET status = ? WHERE id = ?").bind(status, p.id).run();
  if (status === "active" && p.status === "pending") await sendWelcome(env, p);
  if (status === "rejected" && p.status === "pending") {
    try { await env.SEND(env, { to: p.email, reply_to: env.TO_EMAIL, subject: "Your partner application", html: shell("Thank you for applying", `JazakAllah khair ${esc(String(p.name).split(" ")[0])}. We're not able to add you to the partner programme right now. If anything changes we'll be in touch, in sha Allah.`) }); } catch (e) { console.error("reject email failed", e && e.message); }
  }
  return json({ ok: true }, 200, cors);
}

/* ---------- helpers ---------- */
function refLink(slug) { return `${SITE}/?ref=${slug}`; }
function studentMessage(link) {
  return `Assalamu alaikum! If you're running or starting a Hijama practice, Aafiyah Digital builds websites with Sunnah-day booking, WhatsApp booking and Google set-up, made for Hijama therapists.\n\nUse my link to see demos and prices:\n${link}\n\n(I earn a small fee if you sign up through my link.)`;
}
function gbp(p) { return "£" + (p / 100).toFixed(p % 100 ? 2 : 0); }
export async function readJson(request) { try { return await request.json(); } catch { return {}; } }
async function sha256(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
export function safeEqual(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
export function json(obj, status, headers) { return new Response(JSON.stringify(obj), { status, headers: { ...headers, "content-type": "application/json", "x-content-type-options": "nosniff", "strict-transport-security": "max-age=31536000" } }); }
export function clean(v, max) { return String(v == null ? "" : v).replace(/\r\n/g, "\n").trim().slice(0, max); }
export function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
export function randomId() { const b = new Uint8Array(16); crypto.getRandomValues(b); return [...b].map((x) => x.toString(16).padStart(2, "0")).join(""); }

export function shell(title, intro, inner = "") {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><style>:root{color-scheme:dark;supported-color-schemes:dark}a.ad-btn,a.ad-btn span{color:#ffffff!important;-webkit-text-fill-color:#ffffff!important}</style></head><body style="margin:0;padding:0;background:#0b0a0c" bgcolor="#0b0a0c"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0b0a0c" style="background:#0b0a0c"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#120d11" style="max-width:620px;background:#120d11;border-top:3px solid #ff1493"><tr><td style="padding:28px 24px;background:#120d11" bgcolor="#120d11">
<p style="margin:0 0 6px;font:700 20px Arial,sans-serif;color:#fff"><span style="color:#ff1493">Aafiyah</span> Digital</p>
<h1 style="margin:18px 0 8px;font:700 24px/1.25 Arial,sans-serif;color:#fff">${esc(title)}</h1>
<p style="margin:0 0 20px;color:#c4c4cc;font:15px/1.6 Arial,sans-serif">${intro}</p>${inner}
<p style="margin:28px 0 0;color:#71717a;font:12px Arial,sans-serif">Aafiyah Digital · hello@aafiyahdigital.com</p></td></tr></table></td></tr></table></body></html>`;
}
function box(label, html) { return `<div style="margin:0 0 14px;padding:14px 16px;background:#0d0a0c;border-left:2px solid #ff1493"><p style="margin:0 0 6px;color:#ff6ab8;font:700 11px Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase">${esc(label)}</p><div style="color:#f4f4f5;font:14px/1.6 Arial,sans-serif">${html}</div></div>`; }
export function button(href, text) { return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td bgcolor="#ff1493" style="background:#ff1493"><a class="ad-btn" href="${esc(href)}" style="display:inline-block;padding:14px 22px;font:700 15px Arial,sans-serif;color:#ffffff;text-decoration:none"><span style="color:#ffffff">${esc(text)}</span></a></td></tr></table>`; }
export function rows(o) { return `<table role="presentation" style="width:100%;border-collapse:collapse;background:#0d0a0c">${Object.entries(o).filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:10px 12px;border-bottom:1px solid #2a1f26;color:#ff6ab8;font:600 12px/1.4 Arial,sans-serif;text-transform:uppercase;letter-spacing:.08em;vertical-align:top;width:34%">${esc(k)}</td><td style="padding:10px 12px;border-bottom:1px solid #2a1f26;color:#f4f4f5;font:14px/1.6 Arial,sans-serif">${esc(v)}</td></tr>`).join("")}</table>`; }
