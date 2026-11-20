// ─────────────────────────────────────────────────────────────
// CLIENT SETTINGS: the only file you change for a new client.
// Everything on the page (text, colours, prices, WhatsApp, Sunnah
// days, reviews, FAQ) reads from here.
// ─────────────────────────────────────────────────────────────

export const site = {
  url: 'https://brothers.aafiyahdigital.com',
  demo: true, // shows the "Demo by Aafiyah Digital" bar and noindex
  demoBar: {
    label: 'Buy this site · £74',
    buyUrl: 'https://buy.stripe.com/5kQ5kF7aM2uAcXg7WO0x200',
    backUrl: 'https://aafiyahdigital.com/work',
  },

  // Who
  name: 'Abu Hamza Hijama',
  logo: { first: 'Abu Hamza', accent: 'Hijama' },
  practitioner: 'Abu Hamza',
  audience: 'brothers', // "brothers" | "sisters"
  pronoun: { subject: 'he', object: 'him', possessive: 'his' },

  // Where and how to reach
  city: 'Leeds',
  region: 'West Yorkshire',
  areas: ['Leeds', 'Bradford', 'Dewsbury', 'Huddersfield'],
  phoneDisplay: '07700 900456 (demo)',
  whatsapp: '447581047296', // international format, no +
  email: 'salam@abuhamzahijama.co.uk',
  hours: 'Mon–Sat, 7am–9pm',
  socials: { instagram: '#', facebook: '#' },

  // Brand (the template turns these into CSS variables)
  colours: {
    primary: '#0fc28b',      // buttons, highlights
    primarySoft: '#6ff2c7',  // italic accents, links
    primaryDeep: '#046b4d',  // gradient end
    gold: '#d8b46a',         // moons, frames, labels
    bg: '#080a09',
    surface: '#0e1211',
  },
  fonts: {
    display: 'Barlow Condensed',
    body: 'Barlow',
    googleHref: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=Barlow:wght@400;500;600;700&display=swap',
  },

  // 'bold' = heavy condensed caps (brothers). 'elegant' = soft serif italics (sisters).
  style: 'bold' as 'bold' | 'elegant',

  seo: {
    title: 'Abu Hamza Hijama | Mobile Hijama for Brothers in Leeds & Bradford',
    description: 'Sunnah Hijama for brothers at home across Leeds, Bradford, Dewsbury and Huddersfield. Book a Sunnah day (17th, 19th, 21st) and confirm on WhatsApp.',
  },

  hero: {
    titleA: 'Sunnah Hijama for brothers,',
    titleB: 'at your door.',
    lede: 'Hijama is a Sunnah of the Prophet ﷺ and part of Prophetic medicine. Abu Hamza brings it to brothers at home across Leeds and West Yorkshire, on the Sunnah days. Pick a date, confirm on WhatsApp.',
    chips: ['Male practitioner', 'Sunnah points, sterile single-use cups'],
  },

  treatments: {
    titleA: 'Simple prices,',
    titleB: 'no surprises.',
    intro: 'Every session includes a health check and aftercare guidance. Free travel within 10 miles of Leeds city centre.',
    admit: 'Admit one brother',
    featured: 'wet',                 // shown large on the 'bold' style
    featuredBadge: 'Most booked',
    includes: ['Health check before every session', 'Sterile single-use cups and lancets', 'Aftercare guide on WhatsApp'],
    items: [
      { id: 'wet', name: 'Wet cupping (Hijama)', desc: 'Sunnah points, sterile single-use lancets, aftercare included.', mins: '45–60 min', price: 55 },
      { id: 'sport', name: 'Sports recovery', desc: 'Targeted cupping for gym, football and heavy training.', mins: '45–60 min', price: 60 },
      { id: 'back', name: 'Back & shoulder relief', desc: 'For desk work, driving and lifting. Aimed where it aches.', mins: '45–60 min', price: 60 },
      { id: 'dry', name: 'Dry cupping', desc: 'No incisions. A gentle start for first-timers.', mins: '30–45 min', price: 35 },
      { id: 'detox', name: 'Full-body reset', desc: 'A slower session across back, shoulders and legs.', mins: '60–75 min', price: 70 },
    ],
  },

  steps: {
    kicker: 'What to expect',
    titleA: 'From the first cup',
    titleB: 'to aftercare.',
    items: [
      { art: 'kit', title: 'He brings everything', text: 'Sterile single-use cups, gloves, lancets and black seed oil, laid out fresh for every brother.' },
      { art: 'room', title: 'Set up in your home', text: 'A treatment couch and clean towels in a room of your choice. Calm, private and unhurried.' },
      { art: 'phone', title: 'Aftercare on WhatsApp', text: 'Your aftercare guide arrives the same day, with a check-in message the morning after.' },
    ],
  },

  hadith: {
    text: '“Whoever has cupping on the 17th, 19th or 21st, it will be a cure for every disease.”',
    source: 'Sunan Abi Dawud 3861',
  },

  about: {
    kicker: 'Meet Abu Hamza',
    titleA: 'Ten years of Hijama,',
    titleB: 'for brothers.',
    paras: [
      'Abu Hamza trained in Sunnah Hijama and Prophetic medicine and has treated brothers across West Yorkshire for ten years, from students and taxi drivers to footballers and grandads.',
      'Every session begins with bismillah and a health check, follows the Sunnah points, and ends with du’a for shifa. Shifa comes from Allah alone; Hijama is a means He gave us.',
    ],
    points: ['Cups placed on the Sunnah points the Prophet ﷺ used', 'Bismillah before the first cup, du’a for shifa at the end', 'Sterile, single-use equipment every time'],
  },

  reviews: {
    titleA: 'What brothers',
    titleB: 'say.',
    note: 'Example reviews for this demo.',
    rating: 4.9,
    count: 38,
    items: [
      { text: 'Booked the 19th from my phone in a minute. On time, explained everything, and my back felt lighter the same evening.', name: 'Yusuf R.', area: 'Bradford' },
      { text: 'First time doing Hijama. Started with dry cupping like he suggested. Very professional and no pressure.', name: 'Bilal K.', area: 'Leeds' },
      { text: 'Booked my dad and me on the same Sunnah day. Clean, calm and the aftercare message next morning was a nice touch.', name: 'Ibrahim A.', area: 'Dewsbury' },
    ],
  },

  faq: [
    { q: 'Does it hurt?', a: 'Most brothers feel a light scratch, and the cups feel like a firm pull. First-timers can start with dry cupping.' },
    { q: 'Is Hijama safe for me?', a: 'Tell us when you book if you take blood thinners, have diabetes, a heart condition or recent surgery. Abu Hamza checks your health before every session.' },
    { q: 'Can I train after Hijama?', a: 'Rest for the day. Light walking is fine; leave the gym, heavy lifting and football until the next day.' },
    { q: 'Why only this month’s dates?', a: 'Sunnah days follow the Hijri calendar. Next month’s 17th, 19th and 21st open once the new moon is sighted.' },
    { q: 'Do you treat sisters?', a: 'No, brothers only. Message us and we will recommend a trusted female practitioner in your area.' },
  ],

  footer: {
    blurb: 'Mobile Hijama and Prophetic medicine for brothers, on the Sunnah days, across Leeds and West Yorkshire.',
  },
} as const;

export type Site = typeof site;
