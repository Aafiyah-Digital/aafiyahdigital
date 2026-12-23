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

const STRICT_ROUTES = new Set(["/start", "/waitlist", "/guide", "/listing", "/tools-signup", "/partners/signup", "/partners/login", "/partners/session", "/partners/payout", "/clients/changes", "/clients/approve"]);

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

    if (request.method === "POST" && url.pathname === "/guide") {
      try {
        return await handleGuide(request, env, cors);
      } catch (err) {
        console.error("guide failed", err && err.stack ? err.stack : err);
        return json({ ok: false, error: "Something went wrong. Please try again." }, 500, cors);
      }
    }
    if (request.method === "GET" && url.pathname === "/guide/confirm") return handleGuideConfirm(url, env);
    if (request.method === "POST" && url.pathname === "/tools-signup") {
      try {
        return await handleToolsSignup(request, env, cors);
      } catch (err) {
        console.error("tools signup failed", err && err.stack ? err.stack : err);
        return json({ ok: false, error: "Something went wrong. Please try again." }, 500, cors);
      }
    }
    if (request.method === "POST" && url.pathname === "/listing") {
      try {
        return await handleListing(request, env, cors);
      } catch (err) {
        console.error("listing failed", err && err.stack ? err.stack : err);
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

// Lead magnets. POST /guide saves the sign-up to R2 and emails a signed download link; opening that link
// (GET /guide/confirm) confirms the email address (double opt-in) and sends them to the PDF.
// Marketing consent is a separate, optional tick ("tips"): the guide is sent either way.
const GUIDES = {
  "meta-ban-checklist": { title: "Keep your Hijama account safe: the Meta ban checklist", pdf: "https://aafiyahdigital.com/guides/meta-ban-checklist.pdf", page: "https://aafiyahdigital.com/blog/meta-ban-checklist" },
};
const TIPS_CONSENT = "Yes, send me Hijama booking tips: how to fill your Sunnah days and get in front of more patients, plus occasional offers from Aafiyah Digital. Unsubscribe any time. (v2026-12-04)";

async function guideSig(env, id) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(env.ADMIN_TOKEN || "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`guide:${id}`));
  return [...new Uint8Array(mac)].slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function handleGuide(request, env, cors) {
  const form = await request.formData();
  if (String(form.get("sq_trap") || "").trim()) return json({ ok: true }, 200, cors);
  if (!(await humanCheck(request, env, form.get("cf-turnstile-response")))) return json({ ok: false, error: BOT_MSG }, 400, cors);
  const slug = clean(form.get("guide"), 60);
  const guide = GUIDES[slug];
  if (!guide) return json({ ok: false, error: "That guide isn't available." }, 400, cors);
  const name = clean(form.get("name"), 120);
  const email = clean(form.get("email"), 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: "Please add a valid email." }, 400, cors);
  const tips = form.get("tips") === "yes";
  const id = randomId();
  const at = new Date().toISOString();
  await env.UPLOADS.put(`guide-leads/${id}.json`, JSON.stringify({ id, guide: slug, name, email, tips, consent: tips ? TIPS_CONSENT : null, at, confirmed: false }), { httpMetadata: { contentType: "application/json" } });

  const link = `${new URL(request.url).origin}/guide/confirm?id=${id}&s=${await guideSig(env, id)}`;
  const first = name ? " " + esc(name.split(" ")[0]) : "";
  const intro = `JazakAllah khair${first}. Here's your free checklist. Tap the button to download it.${tips ? " Tapping it also confirms you'd like our tips and offers. Changed your mind? Just reply \"unsubscribe\"." : ""}`;
  try {
    await sendEmail(env, { to: email, reply_to: env.TO_EMAIL, subject: "Your checklist: keep your Hijama account safe", html: guideEmail("Your checklist is ready", intro, "Download the checklist", link) });
  } catch (e) {
    console.error("guide email failed", e && e.message);
    return json({ ok: false, error: "We couldn't send the email. Please check the address and try again." }, 502, cors);
  }
  try {
    await sendEmail(env, { to: env.TO_EMAIL, reply_to: email, subject: `Guide sign-up: ${slug}${tips ? " (+tips)" : ""} · ${email}`, html: emailHtml("New guide sign-up", `${esc(name || email)} asked for “${esc(guide.title)}”. Tips and offers: <b>${tips ? "yes (confirms when they open the link)" : "no"}</b>.`, { name, email, notes: `Guide: ${slug}` }, [], null) });
  } catch (e) { console.error("guide owner email failed", e && e.message); }
  return json({ ok: true }, 200, cors);
}

async function handleGuideConfirm(url, env) {
  const id = url.searchParams.get("id") || "";
  const fallback = GUIDES["meta-ban-checklist"].page;
  if (!/^[a-f0-9]{32}$/.test(id) || (url.searchParams.get("s") || "") !== (await guideSig(env, id))) return Response.redirect(fallback, 302);
  const key = `guide-leads/${id}.json`;
  const obj = await env.UPLOADS.get(key);
  if (!obj) return Response.redirect(fallback, 302);
  const rec = await obj.json();
  if (!rec.confirmed) {
    rec.confirmed = true;
    rec.confirmed_at = new Date().toISOString();
    await env.UPLOADS.put(key, JSON.stringify(rec), { httpMetadata: { contentType: "application/json" } });
  }
  return Response.redirect((GUIDES[rec.guide] || GUIDES["meta-ban-checklist"]).pdf, 302);
}

function guideEmail(title, intro, label, link) {
  return emailHtml(title, intro, {}, [], null).replace(
    '<table role="presentation" style="width:100%;border-collapse:collapse;background:#0d0a0c"></table>',
    `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 0"><tr><td bgcolor="#ff1493" style="background:#ff1493"><a class="ad-btn" href="${esc(link)}" style="display:inline-block;padding:14px 22px;font:700 15px Arial,sans-serif;color:#ffffff;text-decoration:none"><span style="color:#ffffff">${esc(label)}</span></a></td></tr></table><p style="margin:22px 0 0;color:#c4c4cc;font:14px/1.6 Arial,sans-serif">Want a website Meta can't switch off? Sunnah-day booking, WhatsApp and deposits, built by a Hijama therapist: <a href="https://aafiyahdigital.com/offers" style="color:#ff6ab8">see the plans</a>.</p>`
  );
}

// FREE directory listing funnel (aafiyahdigital.com/free-listing). Step 1 of 2: reserve the listing here,
// then finish it on the SunnaHealing UK form (pre-filled). Every sign-up is kept in R2 (listing-leads/) as the
// backup copy, emailed to the owner, and pushed to listmonk when LISTMONK_URL is set:
//   - everyone joins LISTMONK_LIST_LEADS (single opt-in: emails about their listing only)
//   - only people who ticked "tips" join LISTMONK_LIST_TIPS (double opt-in list: listmonk sends the confirm email)
//   - "listing reserved" email: listmonk transactional template LISTMONK_TX_RESERVED, else Resend.
const LISTING_TREATS = ["Everyone", "Sisters only", "Brothers only"];
const LISTING_TYPES = ["Practitioner", "Mobile practitioner", "Home clinic", "Clinic"];
const LISTING_CONSENT = "Pressed \"Reserve my free listing\" under: By reserving, your details go to the SunnaHealing UK Hijama Directory to set up your listing, and we'll email you about it. (v2026-12-04)";
const SAFE_EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/; // strict: the address is also used in a listmonk query

async function handleListing(request, env, cors) {
  const form = await request.formData();
  if (String(form.get("sq_trap") || "").trim()) return json({ ok: true }, 200, cors);
  if (!(await humanCheck(request, env, form.get("cf-turnstile-response")))) return json({ ok: false, error: BOT_MSG }, 400, cors);
  const pick = (v, list) => (list.includes(v) ? v : "");
  const d = {
    first_name: clean(form.get("first_name"), 80),
    practice: clean(form.get("practice"), 120),
    email: clean(form.get("email"), 200).toLowerCase(),
    city: clean(form.get("city"), 80),
    country: clean(form.get("country"), 80),
    treats: pick(clean(form.get("treats"), 40), LISTING_TREATS),
    practice_type: pick(clean(form.get("practice_type"), 40), LISTING_TYPES),
    phone: clean(form.get("phone"), 40),
    website: clean(form.get("website"), 200),
    instagram: clean(form.get("instagram"), 120),
    source: clean(form.get("source"), 60).toLowerCase().replace(/[^a-z0-9_-]/g, ""),
    ref: clean(form.get("ref"), 40).toLowerCase().replace(/[^a-z0-9-]/g, ""),
    tips: form.get("tips") === "yes",
  };
  if (!d.first_name || !d.practice || !d.city || !d.country || !d.phone) return json({ ok: false, error: "Please fill in your name, practice name, town or city, country and phone." }, 400, cors);
  if (!SAFE_EMAIL.test(d.email)) return json({ ok: false, error: "Please check your email address." }, 400, cors);
  if (form.get("consent_listing") !== "yes") return json({ ok: false, error: "Please tick the box to reserve your listing." }, 400, cors);

  const id = randomId();
  const at = new Date().toISOString();
  const rec = { id, at, ...d, consent_listing: LISTING_CONSENT, consent_tips: d.tips ? TIPS_CONSENT : null, listmonk: null };

  // listmonk first, so the backup records whether it worked
  if (env.LISTMONK_URL) {
    try { rec.listmonk = await listmonkAdd(env, d, at); } catch (e) { rec.listmonk = `failed: ${e && e.message}`; console.error("listmonk add failed", e && e.message); }
  }
  await env.UPLOADS.put(`listing-leads/${at.slice(0, 10)}-${id.slice(0, 8)}.json`, JSON.stringify(rec), { httpMetadata: { contentType: "application/json" } });

  const intro = `JazakAllah khair ${esc(d.first_name.split(" ")[0])}. Your free listing for <b>${esc(d.practice)}</b> is reserved. One last step: finish it on the SunnaHealing UK Hijama Directory form (about 2 minutes). We check every listing before it goes live.`;
  let sentByListmonk = false;
  if (env.LISTMONK_URL && env.LISTMONK_TX_RESERVED) {
    try { await listmonkTx(env, d.email, Number(env.LISTMONK_TX_RESERVED), { first_name: d.first_name, practice: d.practice, finish_url: finishUrl(d) }); sentByListmonk = true; } catch (e) { console.error("listmonk tx failed", e && e.message); }
  }
  if (!sentByListmonk) {
    try {
      await sendEmail(env, { to: d.email, reply_to: env.TO_EMAIL, subject: "Your free Hijama directory listing is reserved", html: guideEmail("Your free listing is reserved", intro, "Finish my free listing", finishUrl(d)) });
    } catch (e) { console.error("listing email failed", e && e.message); }
  }
  try {
    const rows = { name: d.first_name, email: d.email, business: d.practice, area: `${d.city}, ${d.country}`, type: [d.practice_type, d.treats].filter(Boolean).join(" · "), phone: d.phone, socials: [d.website, d.instagram].filter(Boolean).join("  "), ref: d.ref, notes: `Free listing · source: ${d.source || "direct"} · tips: ${d.tips ? "yes (pending confirm)" : "no"} · listmonk: ${rec.listmonk || "not set up"}` };
    await sendEmail(env, { to: env.TO_EMAIL, reply_to: d.email, subject: `Free listing: ${d.practice} · ${d.city}${d.tips ? " (+tips)" : ""}`, html: emailHtml("New free listing sign-up", `${esc(d.first_name)} reserved a free listing. They still need to finish it on SunnaHealing.`, rows, [], null) });
  } catch (e) { console.error("listing owner email failed", e && e.message); }

  return json({ ok: true, finish: finishUrl(d) }, 200, cors);
}

// FREE tools (aafiyahdigital.com/tools/*). The email unlock: clean downloads + a monthly "Sunnah days" email.
// Single opt-in list LISTMONK_LIST_TOOLS (they asked for the monthly email); "tips" also goes to LISTMONK_LIST_TIPS
// (double opt-in). Kept in R2 (tools-leads/). The owner is only emailed if listmonk isn't set up or fails,
// so sign-ups never use up the Resend allowance.
const TOOLS = ["sunnah-days"];
const TOOLS_CONSENT = "Pressed \"Unlock clean downloads\" under: By unlocking, you agree we can email you each month about the Sunnah days. (v2026-12-23)";

async function handleToolsSignup(request, env, cors) {
  const form = await request.formData();
  if (String(form.get("sq_trap") || "").trim()) return json({ ok: true }, 200, cors);
  if (!(await humanCheck(request, env, form.get("cf-turnstile-response")))) return json({ ok: false, error: BOT_MSG }, 400, cors);
  const tool = clean(form.get("tool"), 40);
  const d = {
    first_name: clean(form.get("first_name"), 80),
    email: clean(form.get("email"), 200).toLowerCase(),
    practice: clean(form.get("practice"), 120),
    city: clean(form.get("city"), 80),
    source: clean(form.get("source"), 60).toLowerCase().replace(/[^a-z0-9_-]/g, ""),
    ref: clean(form.get("ref"), 40).toLowerCase().replace(/[^a-z0-9-]/g, ""),
    tips: form.get("tips") === "yes",
  };
  if (!TOOLS.includes(tool)) return json({ ok: false, error: "Something went wrong. Please refresh and try again." }, 400, cors);
  if (!d.first_name) return json({ ok: false, error: "Please add your first name." }, 400, cors);
  if (!SAFE_EMAIL.test(d.email)) return json({ ok: false, error: "Please check your email address." }, 400, cors);

  const id = randomId();
  const at = new Date().toISOString();
  const rec = { id, at, tool, ...d, consent_tools: TOOLS_CONSENT, consent_tips: d.tips ? TIPS_CONSENT : null, listmonk: null };
  if (env.LISTMONK_URL && env.LISTMONK_LIST_TOOLS) {
    try {
      // Own attribute names, so a therapist already on the listing list keeps their listing details when merged
      const attribs = Object.fromEntries(Object.entries({ tool, tools_signed_up: at, tools_source: d.source || "direct", tools_consent: TOOLS_CONSENT, practice: d.practice, city: d.city, ref: d.ref, tips_consent: d.tips ? TIPS_CONSENT : "" }).filter(([, v]) => v));
      rec.listmonk = await listmonkAdd(env, d, at, { list: Number(env.LISTMONK_LIST_TOOLS), attribs });
    } catch (e) { rec.listmonk = `failed: ${e && e.message}`; console.error("listmonk add failed", e && e.message); }
  }
  await env.UPLOADS.put(`tools-leads/${at.slice(0, 10)}-${id.slice(0, 8)}.json`, JSON.stringify(rec), { httpMetadata: { contentType: "application/json" } });
  if (!rec.listmonk || rec.listmonk.startsWith("failed")) {
    try {
      const rows = { name: d.first_name, email: d.email, business: d.practice, area: d.city, ref: d.ref, notes: `Tools: ${tool} · source: ${d.source || "direct"} · tips: ${d.tips ? "yes" : "no"} · listmonk: ${rec.listmonk || "not set up"}` };
      await sendEmail(env, { to: env.TO_EMAIL, reply_to: d.email, subject: `Tools sign-up: ${tool} · ${d.practice || d.email}${d.tips ? " (+tips)" : ""}`, html: emailHtml("New free tools sign-up", `${esc(d.first_name)} unlocked clean downloads. Add them to the Tools users list in listmonk.`, rows, [], null) });
    } catch (e) { console.error("tools owner email failed", e && e.message); }
  }
  return json({ ok: true }, 200, cors);
}

function finishUrl(d) {
  const q = new URLSearchParams();
  // Field names match the SunnaHealing FreeListingDialog form (its "name" is the practice name)
  for (const [k, v] of [["name", d.practice], ["email", d.email], ["city", d.city], ["country", d.country], ["treats", d.treats], ["practiceType", d.practice_type], ["phone", d.phone], ["website", d.website]]) if (v) q.set(k, v);
  q.set("utm_source", "aafiyahdigital");
  q.set("utm_medium", "free-listing");
  return `https://sunnahealinguk.com/directory/early-access?${q}#list-free`;
}

async function listmonk(env, method, path, body) {
  const res = await fetch(`${String(env.LISTMONK_URL).replace(/\/$/, "")}/api${path}`, {
    method,
    headers: {
      Authorization: "Basic " + btoa(`${env.LISTMONK_USER}:${env.LISTMONK_TOKEN}`), "Content-Type": "application/json",
      // listmonk sits behind Cloudflare Access: this Worker gets through with a service token (secrets, optional)
      ...(env.CF_ACCESS_CLIENT_ID ? { "CF-Access-Client-Id": env.CF_ACCESS_CLIENT_ID, "CF-Access-Client-Secret": env.CF_ACCESS_CLIENT_SECRET } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) { const err = new Error(`listmonk ${res.status}: ${text.slice(0, 200)}`); err.status = res.status; throw err; }
  return text ? JSON.parse(text) : {};
}

// opts (free tools): list = main list instead of LISTMONK_LIST_LEADS; attribs = the full attribute set to store.
async function listmonkAdd(env, d, at, opts = {}) {
  const leads = opts.list || Number(env.LISTMONK_LIST_LEADS), tips = Number(env.LISTMONK_LIST_TIPS);
  const attribs = opts.attribs || { practice: d.practice, city: d.city, country: d.country, treats: d.treats, practice_type: d.practice_type, phone: d.phone, website: d.website, instagram: d.instagram, source: d.source || "direct", ref: d.ref, funnel: "free-listing", signed_up: at, tips_consent: d.tips ? TIPS_CONSENT : null };
  try {
    await listmonk(env, "POST", "/subscribers", { email: d.email, name: d.first_name, status: "enabled", lists: [leads], attribs, preconfirm_subscriptions: true });
    if (d.tips && tips) {
      const found = await listmonk(env, "GET", `/subscribers?per_page=1&query=${encodeURIComponent(`subscribers.email='${d.email}'`)}`);
      const sid = found && found.data && found.data.results && found.data.results[0] && found.data.results[0].id;
      if (sid) await listmonk(env, "PUT", "/subscribers/lists", { ids: [sid], action: "add", target_list_ids: [tips], status: "unconfirmed" });
      if (sid) await listmonk(env, "POST", `/subscribers/${sid}/optin`, {});
    }
    return "added";
  } catch (e) {
    if (e.status !== 409) throw e;
    // Already on the list: add them to the lists and merge the new details
    const found = await listmonk(env, "GET", `/subscribers?per_page=1&query=${encodeURIComponent(`subscribers.email='${d.email}'`)}`);
    const sub = found && found.data && found.data.results && found.data.results[0];
    if (!sub) throw e;
    await listmonk(env, "PUT", `/subscribers/${sub.id}`, { email: sub.email, name: sub.name || d.first_name, status: sub.status, attribs: { ...(sub.attribs || {}), ...attribs }, lists: [...new Set([...(sub.lists || []).map((l) => l.id), leads])], preconfirm_subscriptions: true });
    if (d.tips && tips && !(sub.lists || []).some((l) => l.id === tips)) {
      await listmonk(env, "PUT", "/subscribers/lists", { ids: [sub.id], action: "add", target_list_ids: [tips], status: "unconfirmed" });
      await listmonk(env, "POST", `/subscribers/${sub.id}/optin`, {});
    }
    return "updated";
  }
}

async function listmonkTx(env, email, templateId, data) {
  await listmonk(env, "POST", "/tx", { subscriber_email: email, template_id: templateId, data, content_type: "html" });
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
