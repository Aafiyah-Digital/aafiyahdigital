// Aafiyah Digital API: onboarding questionnaire submissions.
// POST /start  (multipart/form-data) -> stores uploads in R2, emails owner + client via Resend.
// GET  /f/:id/:name -> serves an uploaded file (unguessable id).
// /partners/* and /stripe/webhook -> partner programme (see partners.js).

import { handlePartners } from "./partners.js";
import { handleClients, recordClient, runReminders } from "./clients.js";

const MAX_FILES = 12;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB each
const MAX_TOTAL_BYTES = 40 * 1024 * 1024; // 40 MB per submission
const ALLOWED_TYPES = /^(image\/(png|jpe?g|webp|gif|svg\+xml|heic|heif)|application\/pdf)$/;

const FIELDS = [
  ["plan", "Plan"], ["ref", "Referred by"], ["name", "Your name"], ["email", "Email"], ["phone", "Phone / WhatsApp"],
  ["business", "Business name"], ["type", "Mobile or clinic"], ["area", "Areas you cover"],
  ["treatments", "Treatments and prices"], ["hours", "Days and hours"], ["sunnah", "Sunnah-day booking"],
  ["colour_codes", "Colour codes"], ["colours", "Brand colours"], ["fonts", "Fonts / style"], ["vibe", "Look and feel"],
  ["inspo", "Style and inspiration"], ["domain_status", "Has a domain?"], ["domain", "Domain"], ["registrar", "Domain bought from"],
  ["email_option", "Business email"], ["socials", "Social links"],
  ["google", "Google Business Profile"], ["payments", "How clients can pay"], ["notes", "Anything else"],
];

const STRICT_ROUTES = new Set(["/start", "/waitlist", "/partners/signup", "/partners/login", "/partners/session", "/partners/payout", "/clients/changes", "/clients/approve"]);

async function isLimited(limiter, key) {
  if (!limiter) return false; // binding missing (local dev): don't block
  try { const { success } = await limiter.limit({ key }); return !success; } catch { return false; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    // Rate limits per visitor IP (Workers Rate Limiting bindings in wrangler.jsonc).
    // Strict: anything that sends email, stores files or creates accounts. Loose: everything else except Stripe.
    if (request.method === "POST" || url.pathname.startsWith("/partners/") || url.pathname.startsWith("/clients/")) {
      const ip = request.headers.get("cf-connecting-ip") || "unknown";
      const strict = STRICT_ROUTES.has(url.pathname);
      const skip = url.pathname === "/stripe/webhook"; // Stripe retries and signs its own requests
      if (!skip && (await isLimited(strict ? env.RL_STRICT : env.RL_LOOSE, `${url.pathname}:${ip}`))) {
        return json({ ok: false, error: "Too many attempts. Please wait a minute and try again." }, 429, { ...cors, "retry-after": "60" });
      }
    }

    if (request.method === "POST" && url.pathname === "/start") {
      try {
        return await handleStart(request, env, cors);
      } catch (err) {
        console.error("start failed", err && err.stack ? err.stack : err);
        return json({ ok: false, error: "Something went wrong. Please try again or message us on WhatsApp." }, 500, cors);
      }
    }

    if (request.method === "GET" && url.pathname.startsWith("/f/")) {
      const key = decodeURIComponent(url.pathname.slice(3));
      // Only uploaded files (named "1-photo.jpg" etc.). answers.json holds the client's details and is never served.
      if (!/^[a-f0-9]{32}\/\d+-[^/]+$/.test(key)) return new Response("Not found", { status: 404 });
      const obj = await env.UPLOADS.get(key);
      if (!obj) return new Response("Not found", { status: 404 });
      const h = new Headers();
      obj.writeHttpMetadata(h);
      h.set("cache-control", "private, max-age=3600");
      h.set("x-content-type-options", "nosniff");
      h.set("content-security-policy", "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'");
      h.set("x-robots-tag", "noindex");
      return new Response(obj.body, { headers: h });
    }

    if (request.method === "POST" && url.pathname === "/waitlist") {
      try {
        return await handleWaitlist(request, env, cors);
      } catch (err) {
        console.error("waitlist failed", err && err.stack ? err.stack : err);
        return json({ ok: false, error: "Something went wrong. Please try again." }, 500, cors);
      }
    }

    if (url.pathname.startsWith("/partners/") || url.pathname === "/stripe/webhook") {
      try {
        const res = await handlePartners(request, { ...env, SEND: sendEmail, HUMAN: humanCheck }, url, cors);
        if (res) return res;
      } catch (err) {
        console.error("partners failed", err && err.stack ? err.stack : err);
        return json({ ok: false, error: "Something went wrong. Please try again or message us on WhatsApp." }, 500, cors);
      }
    }

    if (url.pathname.startsWith("/clients/")) {
      try {
        const res = await handleClients(request, { ...env, SEND: sendEmail }, url, cors);
        if (res) return res;
      } catch (err) {
        console.error("clients failed", err && err.stack ? err.stack : err);
        return json({ ok: false, error: "Something went wrong. Please try again or message us on WhatsApp." }, 500, cors);
      }
    }

    if (url.pathname === "/health") return json({ ok: true }, 200, cors);
    return new Response("Not found", { status: 404 });
  },

  // Daily 09:00 UTC: approval reminders on day 7 and day 13 (wrangler.jsonc triggers).
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runReminders({ ...env, SEND: sendEmail }).catch((e) => console.error("reminders failed", e && e.stack ? e.stack : e)));
  },
};

async function handleStart(request, env, cors) {
  const ct = request.headers.get("content-type") || "";
  if (!ct.includes("multipart/form-data")) return json({ ok: false, error: "Invalid form." }, 400, cors);
  const len = Number(request.headers.get("content-length") || 0);
  if (len > MAX_TOTAL_BYTES + 1024 * 1024) return json({ ok: false, error: "Files are too large. Please keep the total under 40 MB." }, 413, cors);

  const form = await request.formData();
  if (String(form.get("sq_trap") || "").trim()) return json({ ok: true, id: "x", wa: "" }, 200, cors); // honeypot
  if (!(await humanCheck(request, env, form.get("cf-turnstile-response")))) return json({ ok: false, error: BOT_MSG }, 400, cors);

  const data = {};
  for (const [k] of FIELDS) data[k] = clean(form.getAll(k).map(String).join(", "), k === "treatments" || k === "notes" || k === "inspo" ? 4000 : 500);
  if (!data.name || !data.email || !data.business) return json({ ok: false, error: "Please add your name, email and business name." }, 400, cors);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return json({ ok: false, error: "Please check your email address." }, 400, cors);

  const id = randomId();
  const files = form.getAll("files").filter((f) => f && typeof f === "object" && f.size > 0);
  if (files.length > MAX_FILES) return json({ ok: false, error: `Please upload up to ${MAX_FILES} files.` }, 400, cors);
  let total = 0;
  const uploaded = [];
  for (const [i, f] of files.entries()) {
    if (f.size > MAX_FILE_BYTES) return json({ ok: false, error: `${f.name} is over 10 MB.` }, 400, cors);
    if (!ALLOWED_TYPES.test(f.type)) return json({ ok: false, error: `${f.name} must be an image or PDF.` }, 400, cors);
    total += f.size;
    if (total > MAX_TOTAL_BYTES) return json({ ok: false, error: "Files are too large. Please keep the total under 40 MB." }, 413, cors);
    const safe = `${i + 1}-${safeName(f.name)}`;
    const key = `${id}/${safe}`;
    await env.UPLOADS.put(key, f.stream(), { httpMetadata: { contentType: f.type } });
    uploaded.push({ name: safe, url: `${env.PUBLIC_BASE}/f/${id}/${encodeURIComponent(safe)}`, size: f.size });
  }
  await env.UPLOADS.put(`${id}/answers.json`, JSON.stringify({ ...data, files: uploaded, at: new Date().toISOString() }, null, 2), {
    httpMetadata: { contentType: "application/json" },
  });

  const waLink = `https://wa.me/${env.WHATSAPP}?text=${encodeURIComponent(waText(data, uploaded, id))}`;
  const ownerHtml = emailHtml("New website questionnaire", `${esc(data.name)} from ${esc(data.business)} sent their answers.${data.plan ? ` Build start date: ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" })}. They were emailed that their build has started.` : ""}`, data, uploaded, null);
  // Paid clients arrive from the Stripe redirect with ?plan=, so their questionnaire marks the start of the build
  // (terms section 5). Without a plan it is just an enquiry, so they get the plain "we've got your answers" copy.
  const started = Boolean(data.plan);
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
  const first = esc(data.name.split(" ")[0]);
  const clientHtml = emailHtml(
    started ? "Alhamdulillah, your build has started" : "We've got your answers",
    started
      ? `Thank you ${first}. We've received your questionnaire, and your build started today, ${today} (ref ${id.slice(0, 8)}). We'll be in touch within one business day with your preview plan. As your build has now begun, your payment is no longer refundable, as set out in our <a href="https://aafiyahdigital.com/terms/#refunds" style="color:#ff6ab8">terms</a>. Here's a copy of what you sent.`
      : `Thank you ${first}. Here's a copy of what you sent. We'll be in touch within one business day with your preview plan.`,
    data, uploaded, `https://wa.me/${env.WHATSAPP}?text=${encodeURIComponent(`Assalamu alaikum, it's ${data.name} from ${data.business} (ref ${id.slice(0, 8)}). I have a question:`)}`
  );

  if (started) {
    try { await recordClient(env, id, data); } catch (e) { console.error("client record failed", e && e.message); }
  }
  await sendEmail(env, { to: env.TO_EMAIL, reply_to: data.email, subject: `New questionnaire: ${data.business} (${data.plan || "plan not set"})`, html: ownerHtml });
  try {
    await sendEmail(env, { to: data.email, reply_to: env.TO_EMAIL, subject: started ? `Your build has started (ref ${id.slice(0, 8)})` : "Your Aafiyah Digital questionnaire", html: clientHtml });
  } catch (e) {
    console.error("client copy failed", e && e.message);
  }

  return json({ ok: true, id: id.slice(0, 8), wa: waLink }, 200, cors);
}

async function handleWaitlist(request, env, cors) {
  const form = await request.formData();
  if (String(form.get("sq_trap") || "").trim()) return json({ ok: true }, 200, cors);
  if (!(await humanCheck(request, env, form.get("cf-turnstile-response")))) return json({ ok: false, error: BOT_MSG }, 400, cors);
  const d = { name: clean(form.get("name"), 120), email: clean(form.get("email"), 200), business: clean(form.get("business"), 200), instagram: clean(form.get("instagram"), 200), feature: clean(form.get("feature"), 80) || "Comment-to-DM" };
  if (!d.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return json({ ok: false, error: "Please add a valid email." }, 400, cors);
  const id = randomId();
  await env.UPLOADS.put(`waitlist/${new Date().toISOString().slice(0, 10)}-${id.slice(0, 8)}.json`, JSON.stringify({ ...d, at: new Date().toISOString() }), { httpMetadata: { contentType: "application/json" } });
  const rows = { name: d.name, email: d.email, business: d.business, socials: d.instagram, notes: `Waitlist: ${d.feature}` };
  await sendEmail(env, { to: env.TO_EMAIL, reply_to: d.email, subject: `Waitlist: ${d.feature} · ${d.business || d.email}`, html: emailHtml(`New ${d.feature} waitlist sign-up`, `${esc(d.name || d.email)} joined the waitlist.`, rows, [], null) });
  try {
    await sendEmail(env, { to: d.email, reply_to: env.TO_EMAIL, subject: `You're on the ${d.feature} waitlist`, html: emailHtml("You're on the list", `JazakAllah khair${d.name ? " " + esc(d.name.split(" ")[0]) : ""}. We'll email you as soon as ${esc(d.feature)} automation opens, and launch-pricing clients get it switched on first.`, {}, [], `https://wa.me/${env.WHATSAPP}?text=${encodeURIComponent("Assalamu alaikum, I joined the comment-to-DM waitlist and have a question:")}`) });
  } catch (e) { console.error("waitlist copy failed", e && e.message); }
  return json({ ok: true }, 200, cors);
}

// Cloudflare Turnstile: every public form that sends email or stores data carries a token from the widget.
// No TURNSTILE_SECRET (local dev) = skip. Siteverify down = let the form through rather than lose a paying client.
const BOT_MSG = "Please wait for the security check to finish, then try again.";
export async function humanCheck(request, env, token) {
  if (!env.TURNSTILE_SECRET) return true;
  const t = String(token || "");
  if (!t || t.length > 2048) return false;
  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET);
  body.append("response", t);
  const ip = request.headers.get("cf-connecting-ip");
  if (ip) body.append("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    if (!res.ok) { console.error("turnstile siteverify", res.status); return true; }
    const d = await res.json();
    if (!d.success) console.warn("turnstile failed", JSON.stringify(d["error-codes"] || []));
    return !!d.success;
  } catch (e) {
    console.error("turnstile unreachable", e && e.message);
    return true;
  }
}

async function sendEmail(env, { to, reply_to, subject, html }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: env.FROM_EMAIL, to: [to], reply_to, subject, html }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

function waText(d, files, id) {
  const lines = [
    `Assalamu alaikum, I've just paid and sent my questionnaire (ref ${id.slice(0, 8)}).`,
    `Plan: ${d.plan || "-"}`, `Name: ${d.name}`, `Business: ${d.business}`, `Email: ${d.email}`,
  ];
  for (const [k, label] of [["phone", "Phone"], ["type", "Type"], ["area", "Areas"], ["payments", "Payments"], ["domain_status", "Has domain"], ["domain", "Domain"], ["registrar", "Bought from"], ["email_option", "Email"], ["ref", "Referred by"]]) if (d[k]) lines.push(`${label}: ${d[k]}`);
  if (d.colour_codes) lines.push(`Colour codes: ${d.colour_codes}`);
  if (d.colours) lines.push(`Colours: ${d.colours}`);
  if (files.length) lines.push("", "My files:", ...files.map((f) => f.url));
  return lines.join("\n");
}

function emailHtml(title, intro, d, files, waLink) {
  const rows = FIELDS.filter(([k]) => d[k]).map(([k, label]) =>
    `<tr><td style="padding:10px 12px;border-bottom:1px solid #2a1f26;color:#ff6ab8;font:600 12px/1.4 Arial,sans-serif;text-transform:uppercase;letter-spacing:.08em;vertical-align:top;width:34%">${esc(label)}</td><td style="padding:10px 12px;border-bottom:1px solid #2a1f26;color:#f4f4f5;font:14px/1.6 Arial,sans-serif;white-space:pre-wrap">${esc(d[k])}</td></tr>`).join("");
  const fileList = files.length
    ? `<p style="color:#ff6ab8;font:700 12px Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;margin:24px 0 8px">Uploads</p><ul style="padding-left:18px;margin:0">${files.map((f) => `<li style="margin:4px 0"><a style="color:#ffd6ea" href="${esc(f.url)}">${esc(f.name)}</a></li>`).join("")}</ul>` : "";
  const wa = waLink ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 0"><tr><td bgcolor="#ff1493" style="background:#ff1493"><a class="ad-btn" href="${esc(waLink)}" style="display:inline-block;padding:14px 22px;font:700 15px Arial,sans-serif;color:#ffffff;text-decoration:none"><span style="color:#ffffff">Message us on WhatsApp</span></a></td></tr></table>` : "";
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><style>:root{color-scheme:dark;supported-color-schemes:dark}a.ad-btn,a.ad-btn span{color:#ffffff!important;-webkit-text-fill-color:#ffffff!important}</style></head><body style="margin:0;padding:0;background:#0b0a0c" bgcolor="#0b0a0c"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0b0a0c" style="background:#0b0a0c"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#120d11" style="max-width:620px;background:#120d11;border-top:3px solid #ff1493"><tr><td style="padding:28px 24px;background:#120d11" bgcolor="#120d11">
<p style="margin:0 0 6px;font:700 20px Arial,sans-serif;color:#fff"><span style="color:#ff1493">Aafiyah</span> Digital</p>
<h1 style="margin:18px 0 8px;font:700 24px/1.25 Arial,sans-serif;color:#fff">${esc(title)}</h1>
<p style="margin:0 0 20px;color:#c4c4cc;font:15px/1.6 Arial,sans-serif">${intro}</p>
<table role="presentation" style="width:100%;border-collapse:collapse;background:#0d0a0c">${rows}</table>${fileList}${wa}
<p style="margin:28px 0 0;color:#71717a;font:12px Arial,sans-serif">Aafiyah Digital · hello@aafiyahdigital.com</p></td></tr></table></td></tr></table></body></html>`;
}

function corsHeaders(request, env) {
  const origin = request.headers.get("origin") || "";
  const allowed = String(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim());
  const ok = allowed.includes(origin) || /^https:\/\/[a-z0-9-]+-aafiyahdigital\.invoice-7d6\.workers\.dev$/.test(origin) || /^http:\/\/localhost:\d+$/.test(origin);
  return { "Access-Control-Allow-Origin": ok ? origin : allowed[0], "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization", Vary: "Origin" };
}
function json(obj, status, headers) { return new Response(JSON.stringify(obj), { status, headers: { ...headers, "content-type": "application/json", "x-content-type-options": "nosniff", "strict-transport-security": "max-age=31536000" } }); }
function clean(v, max) { return String(v == null ? "" : v).replace(/\r\n/g, "\n").trim().slice(0, max); }
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function safeName(n) { const base = String(n || "file").split(/[\\/]/).pop().replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").slice(-80); return base || "file"; }
function randomId() { const b = new Uint8Array(16); crypto.getRandomValues(b); return [...b].map((x) => x.toString(16).padStart(2, "0")).join(""); }
