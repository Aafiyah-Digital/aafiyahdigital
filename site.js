
(function () {
  var m = document.getElementById('care-modal'), f = document.getElementById('care-form'); if (!m || !f) return;
  var last = null;
  function val(n) { var x = f.querySelector('input[name="' + n + '"]:checked'); return x ? x.value : ''; }
  function note() {
    var feel = val('care-feel'), t;
    if (feel === 'A site looks red or swollen' || feel === 'Feeling unwell') t = '<b>Umm Aishah will reply as a priority.</b><br><small>If it’s urgent, call 111 or your GP.</small>';
    else if (feel === 'Sore or bruised') t = '<b>Some soreness and round marks are normal.</b><br><small>They usually fade within a few days to a week.</small>';
    else if (feel === 'Tired or sleepy') t = '<b>Feeling tired is common.</b><br><small>Rest, eat light and drink water today.</small>';
    else t = '<b>Umm Aishah will reply with the answer.</b><br><small>Usually the same day, in sha Allah.</small>';
    document.getElementById('care-note').innerHTML = t;
  }
  function open(b) { last = b; f.reset(); document.getElementById('care-form-view').hidden = false; document.getElementById('care-done').hidden = true; note(); m.hidden = false; document.body.style.overflow = 'hidden'; setTimeout(function () { var x = f.querySelector('input'); if (x) x.focus(); }, 30); }
  function close() { m.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-care]'); if (b) { e.preventDefault(); open(b); } });
  m.querySelectorAll('[data-care-close]').forEach(function (x) { x.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) close(); });
  f.addEventListener('change', note);
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = document.getElementById('care-q').value.trim(), feel = val('care-feel');
    var lines = ['Assalamu alaikum, I have an aftercare question.', '', 'Name: ' + document.getElementById('care-name').value.trim(), 'Hijama was: ' + val('care-when'), 'Feeling: ' + feel, 'About: ' + val('care-topic')];
    if (q) lines.push('Message: ' + q);
    if (feel === 'A site looks red or swollen' || feel === 'Feeling unwell') lines.push('', 'Please reply when you can, I’m a bit worried.');
    var box = document.getElementById('care-msg'); box.textContent = '';
    lines.forEach(function (l) { var d = document.createElement('div'); d.textContent = l || '\u00a0'; box.appendChild(d); });
    document.getElementById('care-form-view').hidden = true; document.getElementById('care-done').hidden = false;
  });
})();

;

(function () {
  var m = document.getElementById('ask-modal'), f = document.getElementById('ask-form'); if (!m || !f) return;
  var last = null;
  function val(n) { var x = f.querySelector('input[name="' + n + '"]:checked') || f.querySelector('select[name="' + n + '"]'); return x ? x.value : ''; }
  function health() { return Array.prototype.map.call(f.querySelectorAll('input[name="ask-health"]:checked'), function (x) { return x.value; }); }
  function suggest() {
    var need = val('ask-need'), first = val('ask-before') === 'No, first time', h = health(), t;
    if (need === 'Pain or tension') t = 'Pain relief'; else if (need === 'Feeling tired or run down') t = 'Detox & reset'; else if (need === 'Recovery after exercise') t = 'Performance & recovery'; else if (need === 'Not sure yet') t = 'Dry cupping'; else t = 'Wet cupping (Hijama)';
    if (first && t === 'Wet cupping (Hijama)') t = 'Dry cupping, then wet cupping next time';
    var id = { 'Pain relief': 'pain', 'Detox & reset': 'detox', 'Performance & recovery': 'recovery', 'Wet cupping (Hijama)': 'wet' }[t] || 'dry';
    var out = '<span class="as-txt"><span class="as-k">Our suggestion for you</span><b>' + t + '</b>', check = h.indexOf('Pregnant') > -1 || h.indexOf('Blood thinners') > -1;
    if (check) out += '<br><small>Umm Aishah will call to check before anything is booked, so send your answers first.</small>';
    else if (h.indexOf('On my period') > -1) out += '<br><small>Many sisters wait until after. Pick a later day when you book.</small>';
    out += '</span>';
    if (!check) out += val('ask-when') === 'A Sunnah day'
      ? '<button type="button" class="btn btn-primary btn-sm" data-book="website" data-book-treat="' + id + '" data-book-day="' + (val('ask-day') || 0) + '" data-book-time="' + val('ask-time') + '"><svg class="ico"><use href="#i-cal"/></svg>Book now</button>'
      : '<a class="btn btn-primary btn-sm" data-ask-go href="#/demo-site/book?m=flex&t=' + id + '"><svg class="ico"><use href="#i-cal"/></svg>Book now</a>';
    document.getElementById('ask-suggest').innerHTML = out; return t;
  }
  function fillSunnah() {
    var D = window.SUNNAH_DAYS || [], T = window.SUNNAH_TIMES || [], dbox = document.getElementById('ask-days'), tbox = document.getElementById('ask-times');
    dbox.innerHTML = ''; tbox.innerHTML = '';
    if (!D.length) { dbox.innerHTML = '<p class="as-empty">This month’s Sunnah days have passed. Next month opens after the moon sighting.</p>'; return; }
    D.forEach(function (x, i) { var d = x.hijri.split(' ')[0]; dbox.insertAdjacentHTML('beforeend', '<label><input type="radio" name="ask-day" value="' + i + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + d + '<sup>' + (d === '21' ? 'st' : 'th') + '</sup></b><em>' + x.greg + '</em><small>' + (x.inDays ? 'in ' + x.inDays + (x.inDays === 1 ? ' day' : ' days') : 'today') + '</small></span></label>'); });
    if (window.timeSelect) tbox.innerHTML = window.timeSelect('ask-time', T[2] || T[0]);
  }
  function toggleSunnah() { document.getElementById('ask-sunnah').hidden = val('ask-when') !== 'A Sunnah day'; }
  function open(b) { last = b; f.reset(); fillSunnah(); toggleSunnah(); document.getElementById('ask-form-view').hidden = false; document.getElementById('ask-done').hidden = true; suggest(); m.hidden = false; document.body.style.overflow = 'hidden'; setTimeout(function () { var x = f.querySelector('input'); if (x) x.focus(); }, 30); }
  function close() { m.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-ask]'); if (b) { e.preventDefault(); open(b); return; } var bb = e.target.closest('[data-book-time]'); if (bb) { var tm = bb.getAttribute('data-book-time'); setTimeout(function () { var sel = document.getElementById('bk-time'); if (sel && tm) sel.value = tm; }, 60); } if (!m.hidden && e.target.closest('#ask-modal [data-book], #ask-modal [data-ask-go]')) { m.hidden = true; document.body.style.overflow = ''; } }, true);
  m.querySelectorAll('[data-ask-close]').forEach(function (x) { x.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) close(); });
  f.addEventListener('change', function () { toggleSunnah(); suggest(); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = suggest(), h = health(), name = document.getElementById('ask-name').value.trim(), area = document.getElementById('ask-area').value.trim(), q = document.getElementById('ask-q').value.trim();
    var lines = ['Assalamu alaikum, I’d like a recommendation.', '', 'Name: ' + name, 'Help with: ' + val('ask-need'), 'Had Hijama before: ' + val('ask-before'), 'Health: ' + (h.length ? h.join(', ') : 'Nothing to mention'), 'When: ' + val('ask-when')];
    if (val('ask-when') === 'A Sunnah day' && (window.SUNNAH_DAYS || []).length) { var dd = window.SUNNAH_DAYS[+val('ask-day') || 0]; lines.push('Sunnah day: ' + dd.hijri + ' · ' + dd.greg, 'Time: ' + val('ask-time')); }
    if (area) lines.push('Area: ' + area);
    if (q) lines.push('Question: ' + q);
    lines.push('', 'Found you via: your website');
    var box = document.getElementById('ask-msg'); box.textContent = '';
    lines.forEach(function (l) { var d = document.createElement('div'); d.textContent = l || '\u00a0'; box.appendChild(d); });
    var sb = document.querySelector('#ask-suggest .btn'), dc = document.getElementById('ask-done-cta'); dc.innerHTML = '';
    if (sb) { var c = sb.cloneNode(true); c.classList.remove('btn-sm'); c.classList.add('btn-lg', 'btn-block'); c.lastChild.textContent = 'Book ' + t + ' now'; dc.appendChild(c); }
    document.getElementById('ask-form-view').hidden = true; document.getElementById('ask-done').hidden = false;
  });
})();

;

(function () {
  var f = document.querySelector('.jr-filter'); if (!f) return;
  f.addEventListener('click', function (e) {
    var b = e.target.closest('[data-jf]'); if (!b) return;
    var c = b.getAttribute('data-jf');
    f.querySelectorAll('[data-jf]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    var grid = document.querySelector('.jr-grid'), intro = grid.querySelector('.jr-intro');
    if (!intro) { intro = document.createElement('div'); intro.className = 'jr-intro'; grid.appendChild(intro); }
    grid.querySelectorAll('.post').forEach(function (p) { var k = (p.querySelector('.post-cat') || {}).textContent || ''; p.hidden = c !== 'All' && k.indexOf(c) !== 0; });
    var POSTS = {
      'post-first': 'Your first Hijama doesn’t need to feel daunting. Umm Aishah walks you through the day before, the morning of, and the session itself, so you arrive calm, prepared and knowing exactly what to expect.',
      'post-wet': 'Both use the same cups, but only one is the Hijama of the Sunnah. This guide explains the difference, what each feels like, and how to choose the right one for your first or next visit.',
      'post-aftercare': 'The first day after Hijama matters most. Here’s what’s normal, how to rest, when you can shower, and the signs that mean you should message Umm Aishah.',
      'post-sister': 'For many sisters, the most important question isn’t the price or the date, it’s who will treat them. Why haya, privacy and comfort lead so many sisters to a female practitioner at home.',
      'post-tibb': 'Hijama, honey and black seed are the best-known parts of at-Tibb an-Nabawi. What the Qur’an and Sunnah say about each, and how to use them today alongside your doctor.',
      'post': 'Why the 17th, 19th and 21st, why the dates follow the moon, and how to plan your booking around them.'
    };
    grid.classList.toggle('is-filtered', c !== 'All');
    var vis = Array.prototype.filter.call(grid.querySelectorAll('.post'), function (p) { return !p.hidden; });
    if (c === 'All' || !vis.length) { intro.hidden = true; } else {
      var first = vis[0], id = (first.getAttribute('href') || '').split('/').pop();
      intro.hidden = false;
      intro.innerHTML = '<p class="ji-k">' + (vis.length > 1 ? vis.length + ' articles · ' : 'Featured in ') + c + '</p><h3>' + first.querySelector('h3').textContent + '</h3><p>' + (POSTS[id] || '') + '</p><a class="ji-read" href="' + first.getAttribute('href') + '">Read the article <svg class="ico"><use href="#i-arrow"/></svg></a>';
    }
  });
})();

;

(function () {
  document.querySelectorAll('[data-sub^="post"] .container.article').forEach(function (art, ai) {
    var wrap = document.createElement('div'); wrap.className = 'container art-layout';
    art.parentNode.insertBefore(wrap, art); art.classList.remove('container'); wrap.appendChild(art);
    var toc = '';
    art.querySelectorAll('h2').forEach(function (h, i) { h.id = 'a' + ai + '-' + i; toc += '<li><button type="button" data-scroll="' + h.id + '">' + h.textContent + '</button></li>'; });
    var side = document.createElement('aside'); side.className = 'art-side';
    side.innerHTML =
      '<div class="as-author"><span class="as-av">UA</span><div><b>Umm Aishah</b><small>Sunnah Hijama practitioner · 8 years</small></div></div>' +
      '<p class="as-bio">Treating sisters at home across the West Midlands, on the Sunnah days. <a href="#/demo-site/about">About Umm Aishah</a></p>' +
      (toc ? '<div class="as-toc"><p class="as-h">In this article</p><ol>' + toc + '</ol></div>' : '') +
      '<div class="as-mini"><div class="calpg as-cal"><div class="calpg-top"><i></i><i></i><span class="am-m"></span></div><div class="calpg-body"><span class="calpg-day am-d"></span></div></div><div class="as-mini-t"><p class="as-h">Next Sunnah day</p><b class="am-g"></b><a href="#/demo-site/book" class="btn btn-primary btn-sm"><svg class="ico"><use href="#i-cal"/></svg>Book now</a></div></div>' +
      '<div class="as-book"><p class="as-h">This month’s Sunnah days</p><p class="as-days">17th · 19th · 21st</p><p class="as-sub">Book a sister at home, confirmed on WhatsApp.</p><a href="#/demo-site/book" class="btn btn-lg as-btn"><svg class="ico"><use href="#i-cal"/></svg>Book instantly</a><button type="button" class="as-ask" data-ask>Or ask a question first</button></div>';
    wrap.appendChild(side);
  });
  window.addEventListener('load', function () {
    var D = window.SUNNAH_DAYS || [], d = D[0];
    document.querySelectorAll('.as-mini').forEach(function (m) {
      m.querySelector('.am-m').textContent = d ? d.hijri.split(' ').slice(1).join(' ') : 'Next month';
      m.querySelector('.am-d').textContent = d ? d.hijri.split(' ')[0] : '17';
      m.querySelector('.am-g').textContent = d ? d.greg : 'After the moon sighting';
    });
  });
})();

;

(function () {
  var pages = document.querySelectorAll('[data-page]');
  var navLinks = document.querySelectorAll('[data-nav]');
  var menuBtn = document.getElementById('menu-btn');
  var mobileNav = document.getElementById('mobile-nav');

  var lastFull;
  function route() {
    var __h = location.hash.replace(/^#\/?/, '').split('?')[0]; var full = window.__PAGE ? (window.__DEMO && __h ? window.__PAGE + '/' + __h : window.__PAGE) : (__h || 'home');
    var parts = full.split('/'); var name = parts[0] || 'home'; var sub = parts[1] || 'home';
    var found = false;
    pages.forEach(function (p) {
      var on = p.getAttribute('data-page') === name;
      p.hidden = !on;
      if (on) found = true;
    });
    if (!found) { var nf = document.querySelector('[data-page="not-found"]'); if (nf) { nf.hidden = false; name = 'not-found'; } else { name = 'home'; pages[0].hidden = false; } }
    navLinks.forEach(function (a) {
      if (a.getAttribute('data-nav') === name) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    var isDemo = name.indexOf('demo-') === 0;
    document.body.classList.toggle('is-demo', isDemo);
    if (isDemo) {
      if (!document.querySelector('[data-sub="' + sub + '"]')) sub = 'home';
      document.querySelectorAll('[data-sub]').forEach(function (s) { s.hidden = s.getAttribute('data-sub') !== sub; });
      var navSub = sub.indexOf('post') === 0 ? 'blog' : sub;
      document.querySelectorAll('[data-subnav]').forEach(function (a) { if (a.getAttribute('data-subnav') === navSub) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      document.querySelectorAll('[data-demonav]').forEach(function (a) { if (a.getAttribute('data-demonav') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      document.getElementById('demo-tier').textContent = { 'demo-biolink': 'Biolink, included in every plan', 'demo-onepage': 'Starter · £99', 'demo-site': 'Growth · £299', 'demo-dash': 'Full System · £499', 'demo-nutri': 'Barakah Nutrition · Growth · £299' }[name] || '';
    }
    if (mobileNav) mobileNav.hidden = true;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    // Only jump to the top when the page changes, not when a button just switches an option on the same page.
    if (full !== lastFull) window.scrollTo(0, 0);
    lastFull = full;
  }

  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = mobileNav.hidden;
    mobileNav.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  window.addEventListener('hashchange', route);
  route();
})();
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var CHECK = '<svg class="ico"><use href="#i-check"/></svg>';

  var pt = document.getElementById('ph-time');
  if (pt) pt.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  var TREATS = [
    { id: 'wet', name: 'Wet cupping (Hijama)', short: 'Sunnah points, sterile single-use lancets, aftercare included.', mins: '45–60 min', price: 60,
      badge: 'The Prophetic remedy',
      intro: 'The Prophet ﷺ described cupping as among the best of remedies. Umm Aishah performs wet cupping at the Sunnah points with sterile technique, every time.',
      detail: 'Dry cups go on first to bring blood to the surface. Sterile, single-use lancets make small, shallow incisions, then the cups are reapplied. Calm, controlled, and explained as she goes.',
      points: ['Classical Sunnah points, including al-akhda’ain', 'Single-use sterile lancets, never reused', 'Full health consultation before treatment', 'Aftercare guidance included'],
      good: ['General wellbeing', 'Tiredness', 'Hormonal balance', 'Headaches', 'Stress and tension'],
      photo: 'Close-up of cups on the upper back, clinical and clean' },
    { id: 'recovery', name: 'Performance & recovery', short: 'Targeted cupping for tight, overworked muscles.', mins: '45–60 min', price: 65,
      badge: 'Performance & recovery',
      intro: 'For sisters who train, work on their feet, or carry tension. Cupping on tight muscle groups to ease stiffness and help you recover.',
      detail: 'Umm Aishah asks where you feel it and how active you are, then places cups where they will help most. Good after training, before an event, or for tightness that will not shift.',
      points: ['Tailored to your activity', 'Targets deep muscle groups', 'Eases post-training soreness', 'Helps range of motion'],
      good: ['Post-training recovery', 'Muscle tightness', 'Shoulder and neck strain', 'Lower back stiffness'],
      photo: 'Cups along the shoulders, soft side light' },
    { id: 'detox', name: 'Detox & reset', short: 'A slower full-body session across back and torso.', mins: '60 min', price: 65,
      badge: 'Full-body reset',
      intro: 'A full-body session across the back and torso. Many sisters book it as a reset when they feel run down.',
      detail: 'Cups are placed along the back and torso and moved gently to encourage circulation and lymphatic flow. A slower, restful session.',
      points: ['Full back and torso', 'Gentle lymphatic movement', 'Restful pace', 'Aftercare tips for sleep and hydration'],
      good: ['Feeling run down', 'Poor sleep', 'After illness', 'Seasonal reset'],
      photo: 'Calm, minimal flat-lay: towel, oil, glass cups' },
    { id: 'dry', name: 'Dry cupping', short: 'No incisions. A gentle start for first-timers.', mins: '30–45 min', price: 40,
      badge: 'Non-invasive',
      intro: 'No incisions. Cups create suction that draws blood to the surface, loosens tight tissue and releases tension without breaking the skin.',
      detail: 'A good treatment on its own for tension and mobility, and the first stage of every wet cupping session. Ideal for sisters trying cupping for the first time.',
      points: ['No incisions, completely non-invasive', 'Ideal for first-time clients', 'Deep tension release', 'Relief you can feel straight away'],
      good: ['Muscle tightness', 'Postural tension', 'Stress relief', 'First-time Hijama'],
      photo: 'Dry cups on the upper back, no marks' },
    { id: 'pain', name: 'Pain relief', short: 'Cupping aimed at the areas that ache most.', mins: '45–60 min', price: 65,
      badge: 'Targeted treatment',
      intro: 'Targeted cupping for the areas that ache: lower back, neck, shoulders and hips.',
      detail: 'Umm Aishah asks about your pain pattern and places cups where you need them. It can sit alongside physiotherapy.',
      points: ['Targeted to your pain areas', 'For recent or long-standing aches', 'Can complement physiotherapy', 'Aftercare guidance included'],
      good: ['Lower back', 'Neck and shoulders', 'Frozen shoulder', 'Hip and knee tension', 'Sciatica'],
      photo: 'Cups on the lower back, practitioner’s gloved hand' }
  ];
  var FOLLOW_UP = { name: 'Follow-up (within 4 weeks)', price: 50 };
  // 30-minute slots from 09:00 to 20:00, shown as one dropdown everywhere (tidier than rows of buttons).
  var TIMES = []; for (var ti = 18; ti <= 40; ti++) TIMES.push((ti < 20 ? '0' : '') + Math.floor(ti / 2) + (ti % 2 ? ':30' : ':00'));
  var TAKEN = '11:00';
  function timeSelect(name, value, label, blank) { return '<select class="time-select" name="' + name + '" aria-label="' + (label || 'Time') + '">' + (blank ? '<option value="">Choose a time</option>' : '') + [['Morning', 0, 12], ['Afternoon', 12, 17], ['Evening', 17, 24]].map(function (g) { var o = TIMES.filter(function (t) { var h = +t.slice(0, 2); return h >= g[1] && h < g[2]; }); return '<optgroup label="' + g[0] + '">' + o.map(function (t) { return '<option value="' + t + '"' + (t === value ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select>'; }
  window.timeSelect = timeSelect;
  function treatById(id) { for (var i = 0; i < TREATS.length; i++) if (TREATS[i].id === id) return TREATS[i]; return TREATS[0]; }

  // ---------- Hijri: Sunnah days in the CURRENT Hijri month only ----------
  var H = null;
  try {
    H = {
      day: new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric' }),
      month: new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'long' }),
      full: new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }),
      greg: new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
    };
  } catch (e) {}
  var thisMonth = '', nextMonth = '', days = [];
  if (H) {
    var d0 = new Date(); d0.setHours(12, 0, 0, 0);
    thisMonth = H.month.format(d0);
    var d = new Date(d0);
    for (var i = 0; i < 31; i++) {
      var m = H.month.format(d);
      if (m !== thisMonth) { nextMonth = m; break; }
      var n = parseInt(H.day.format(d), 10);
      if (n === 17 || n === 19 || n === 21) days.push({ date: new Date(d), iso: d.toDateString(), hijri: n + ' ' + m, greg: H.greg.format(d), inDays: i });
      d.setDate(d.getDate() + 1);
    }
  }
  var SUNNAH = {}; days.forEach(function (x) { SUNNAH[x.iso] = true; });
  window.SUNNAH_DAYS = days; window.SUNNAH_TIMES = TIMES;
  var MOON = days.length
    ? 'This month only. ' + (nextMonth || 'Next month') + ' dates open once the new moon is sighted.'
    : 'This month’s Sunnah days have passed. ' + (nextMonth || 'Next month') + ' dates open once the new moon is sighted.';

  $$('[data-hijri-today]').forEach(function (e) { e.textContent = H ? H.full.format(new Date()) : ''; });
  $$('[data-hijri-month]').forEach(function (e) { e.textContent = thisMonth ? '· ' + thisMonth : ''; });
  $$('[data-moon-note]').forEach(function (e) { e.textContent = MOON; });
  $$('[data-cal-month]').forEach(function (e) { e.textContent = days[0] ? thisMonth : (nextMonth || 'Next month'); });
  $$('[data-cal-day]').forEach(function (e) { e.textContent = days[0] ? days[0].hijri.split(' ')[0] : '17'; });
  $$('[data-cal-greg]').forEach(function (e) { e.textContent = days[0] ? days[0].greg : 'After the moon sighting'; });
  $$('[data-cal-all]').forEach(function (e) { e.textContent = days.length ? days.map(function (x) { var d = x.hijri.split(' ')[0]; return d + (d === '21' ? 'st' : 'th'); }).join(' · ') : 'dates open soon'; });
  $$('[data-next-date]').forEach(function (e) { e.textContent = days[0] ? days[0].hijri + ' · ' + days[0].greg : 'Next dates open after the moon sighting'; });
  if (!days.length) $$('[data-count-label]').forEach(function (e) { e.textContent = 'Sunnah days'; });
  function countdown() {
    if (!days.length) return 'Opening soon';
    var t = new Date(days[0].date); t.setHours(0, 0, 0, 0);
    var ms = t - new Date();
    if (ms <= 0) return 'Today';
    var mins = Math.floor(ms / 60000), dd = Math.floor(mins / 1440), hh = Math.floor((mins % 1440) / 60), mm = mins % 60;
    return dd + 'd ' + String(hh).padStart(2, '0') + 'h ' + String(mm).padStart(2, '0') + 'm';
  }
  function tick() { var s = countdown(); $$('[data-countdown]').forEach(function (e) { e.textContent = s; }); }
  tick(); setInterval(tick, 30000);

  // ---------- Photo-slot art: glass cups with pink rim light ----------
  var artN = 0;
  function cupsSVG() {
    var g = 'art' + (++artN);
    function cup(x, base, r, h) {
      var top = base - h, sh = base - h * 0.55;
      return '<ellipse cx="' + x + '" cy="' + (base + 4) + '" rx="' + (r * 1.7) + '" ry="' + (r * 0.34) + '" fill="url(#' + g + 'glow)"/>' +
        '<path d="M' + (x - r) + ' ' + base + ' L' + (x - r) + ' ' + sh + ' Q' + (x - r) + ' ' + top + ' ' + x + ' ' + top + ' Q' + (x + r) + ' ' + top + ' ' + (x + r) + ' ' + sh + ' L' + (x + r) + ' ' + base + ' Z" fill="url(#' + g + 'glass)" stroke="rgba(255,255,255,.26)" stroke-width="1.2"/>' +
        '<path d="M' + (x - r * 0.7) + ' ' + (base - h * 0.14) + ' L' + (x - r * 0.7) + ' ' + (sh + h * 0.03) + ' Q' + (x - r * 0.68) + ' ' + (top + h * 0.17) + ' ' + (x - r * 0.22) + ' ' + (top + h * 0.08) + '" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2.2" stroke-linecap="round"/>' +
        '<rect x="' + (x - r * 0.17) + '" y="' + (top - h * 0.1) + '" width="' + (r * 0.34) + '" height="' + (h * 0.11) + '" rx="2" fill="#16161a" stroke="rgba(255,255,255,.22)"/>' +
        '<ellipse cx="' + x + '" cy="' + base + '" rx="' + r + '" ry="' + (r * 0.16) + '" fill="rgba(255,20,147,.16)" stroke="rgba(255,106,184,.6)" stroke-width="1"/>';
    }
    return '<svg class="ph-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>' +
      '<linearGradient id="' + g + 'glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#ff1493" stop-opacity=".14"/></linearGradient>' +
      '<radialGradient id="' + g + 'glow"><stop offset="0" stop-color="#ff1493" stop-opacity=".5"/><stop offset="1" stop-color="#ff1493" stop-opacity="0"/></radialGradient>' +
      '<filter id="' + g + 'grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .06 0"/></filter></defs>' +
      '<line x1="0" y1="252" x2="400" y2="252" stroke="rgba(255,255,255,.07)"/>' +
      cup(132, 252, 50, 112) + cup(312, 252, 40, 92) + cup(222, 252, 64, 142) +
      '<rect width="400" height="300" fill="#fff" filter="url(#' + g + 'grain)"/></svg>';
  }
  function paintArt(root) { (root || document).querySelectorAll('[data-art]').forEach(function (p) { if (!p.querySelector('.ph-art')) p.insertAdjacentHTML('afterbegin', cupsSVG()); }); }

  // ---------- Services page ----------
  $$('[data-services]').forEach(function (box) {
    TREATS.forEach(function (t) {
      var s = el('article', 'svc'); s.id = 'svc-' + t.id;
      var media = el('div', 'svc-media');
      var ph = el('div', 'ph'); ph.setAttribute('data-art', '');
      var cap = el('span', 'ph-cap'); cap.appendChild(el('b', null, 'Photo')); cap.appendChild(document.createTextNode(t.photo)); ph.appendChild(cap);
      var book = el('a', 'btn btn-primary btn-block btn-lg'); book.innerHTML = '<svg class="ico"><use href="#i-cal"/></svg>Book this treatment'; book.href = '#/demo-site/book?m=flex&t=' + t.id; book.setAttribute('aria-label', 'Book ' + t.name);
      var pc = el('div', 'svc-pricecard');
      pc.innerHTML = '<div class="sp-top"><span class="sp-price">£' + t.price + '</span><span class="sp-per">per session</span><span class="tx-chip"><svg class="ico"><use href="#i-clock"/></svg>' + t.mins + '</span></div>';
      pc.appendChild(book); pc.appendChild(el('small', 'sp-note', 'Book a Sunnah day, or any day with pay now or later.'));
      media.appendChild(ph); media.appendChild(pc);
      var body = el('div', 'svc-body');
      body.appendChild(el('p', 'label label-pink', t.badge));
      body.appendChild(el('h2', null, t.name));
      body.appendChild(el('p', 'intro', t.intro)); body.appendChild(el('p', 'detail', t.detail));
      var lists = el('div', 'svc-lists');
      var l1 = el('div'); l1.appendChild(el('p', 'label', 'What’s included')); var u1 = el('ul', 'checklist');
      t.points.forEach(function (p) { var li = el('li'); li.innerHTML = CHECK; li.appendChild(document.createTextNode(p)); u1.appendChild(li); }); l1.appendChild(u1);
      var l2 = el('div'); l2.appendChild(el('p', 'label', 'Often booked for')); var u2 = el('ul', 'svc-tags');
      t.good.forEach(function (p) { u2.appendChild(el('li', null, p)); }); l2.appendChild(u2);
      lists.appendChild(l1); lists.appendChild(l2); body.appendChild(lists);
      s.appendChild(media); s.appendChild(body); box.appendChild(s);
    });
  });
  $$('[data-price-table]').forEach(function (box) {
    TREATS.concat([FOLLOW_UP]).forEach(function (t) {
      var r = el('div', 'tr'); var l = el('div'); l.appendChild(el('b', null, t.name)); if (t.mins) l.appendChild(el('span', null, t.mins));
      r.appendChild(l); r.appendChild(el('i', 'lead')); r.appendChild(el('span', 'tp', '£' + t.price)); box.appendChild(r);
    });
  });

  // ---------- Treatment rows ----------
  var CUP_ICO = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 7h14"/><path d="M10 7c0 0-2 4-2 9a8 8 0 0 0 16 0c0-5-2-9-2-9"/><circle cx="16" cy="18" r="3" fill="currentColor" fill-opacity=".35"/><path d="M6 27h20" opacity=".5"/></svg>';
  $$('[data-treatments]').forEach(function (box) {
    var mode = box.getAttribute('data-treatments');
    var limit = parseInt(box.getAttribute('data-limit') || '0', 10) || TREATS.length;
    TREATS.slice(0, limit).forEach(function (t) {
      var row = el('div', 'tx-row');
      var info = el('div', 'tx-info'); info.appendChild(el('h3', null, t.name)); info.appendChild(el('p', null, t.short)); var chip = el('span', 'tx-chip'); chip.innerHTML = '<svg class="ico"><use href="#i-clock"/></svg>' + t.mins; info.appendChild(chip);
      var ic = el('span', 'tx-ic'); ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = CUP_ICO;
      var btn;
      if (mode === 'page') { btn = el('a', 'btn btn-outline btn-sm', 'Book'); btn.href = '#/demo-site/book?t=' + t.id; }
      else { btn = el('button', 'btn btn-outline btn-sm', 'Book'); btn.type = 'button'; btn.setAttribute('data-book', mode); btn.setAttribute('data-book-treat', t.id); }
      btn.setAttribute('aria-label', 'Book ' + t.name);
      row.appendChild(ic); row.appendChild(info); row.appendChild(el('div', 'tx-price', '£' + t.price)); row.appendChild(btn);
      box.appendChild(row);
    });
  });


  // ---------- Moon cards (treatments) ----------
  $$('[data-moon-row]').forEach(function (box) {
    if (!days.length) { box.appendChild(el('div', 'empty-days', 'This month’s Sunnah days have passed. ' + (nextMonth || 'Next month') + ' opens once the new moon is sighted.')); return; }
    days.forEach(function (x, i) {
      var c = el('div', 'moon-card' + (i === 0 ? ' is-next' : ''));
      var d = x.hijri.split(' ')[0];
      c.innerHTML = '<span class="mc-moon" aria-hidden="true"></span>' + (i === 0 ? '<span class="mc-tag">Next</span>' : '') +
        '<span class="mc-day">' + d + '<sup>' + (d === '21' ? 'st' : 'th') + '</sup></span><span class="mc-month">' + x.hijri.split(' ').slice(1).join(' ') + '</span>' +
        '<span class="mc-greg">' + x.greg + '</span><span class="mc-in">' + (x.inDays ? 'in ' + x.inDays + (x.inDays === 1 ? ' day' : ' days') : 'today') + '</span>';
      var b = el('button', 'btn ' + (i === 0 ? 'btn-primary' : 'btn-outline') + ' btn-sm', 'Book now'); b.type = 'button';
      b.setAttribute('data-book', 'website'); b.setAttribute('data-book-day', String(i)); b.setAttribute('aria-label', 'Book ' + x.hijri);
      c.appendChild(b); box.appendChild(c);
    });
    var cards = box.querySelectorAll('.moon-card'), sel = cards[0];
    function lightUp(card) { cards.forEach(function (c) { var on = c === card, bt = c.querySelector('.btn'); c.classList.toggle('is-next', on); if (bt) { bt.classList.toggle('btn-primary', on); bt.classList.toggle('btn-outline', !on); } }); }
    cards.forEach(function (c) {
      c.addEventListener('mouseenter', function () { lightUp(c); });
      c.addEventListener('focusin', function () { lightUp(c); });
      c.addEventListener('click', function () { sel = c; lightUp(c); });
    });
    box.addEventListener('mouseleave', function () { lightUp(sel); });
  });
  // ---------- Next Sunnah days quick-book ----------
  $$('[data-next-days]').forEach(function (box) {
    var src = box.getAttribute('data-next-days');
    if (!days.length) { box.appendChild(el('div', 'nd-row', 'No Sunnah days left this month.')); return; }
    days.forEach(function (x, i) {
      var row = el('div', 'nd-row'); var l = el('div');
      l.appendChild(el('b', null, x.hijri)); l.appendChild(el('small', null, x.greg + (x.inDays ? ' · in ' + x.inDays + (x.inDays === 1 ? ' day' : ' days') : ' · today')));
      var b = el('button', 'btn btn-outline btn-sm', 'Book'); b.type = 'button';
      b.setAttribute('data-book', src); b.setAttribute('data-book-day', String(i)); b.setAttribute('aria-label', 'Book ' + x.hijri);
      row.appendChild(l); row.appendChild(b); box.appendChild(row);
    });
  });

  // ---------- Shared WhatsApp message + automation ----------
  var FOUND = { google: 'I found you on Google', biolink: 'I found you through your Instagram link', website: 'I found you on your website' };
  var FOUND_SHORT = { google: 'Google', biolink: 'Instagram link', website: 'Website' };
  function message(x) {
    return 'Assalamu alaikum, I’d like to book a Hijama appointment.\n\nName: ' + x.name +
      '\nTreatment: ' + x.treat.name + '\nSunnah day: ' + x.day.hijri + ' (' + x.day.greg + ')\nTime: ' + x.time +
      (x.postcode ? '\nPostcode: ' + x.postcode : '') + '\nFound you via: ' + (FOUND_SHORT[x.source] || 'Website') +
      (x.flag ? '\n\nI have a health question before booking.' : '');
  }
  function renderDone(box, x) {
    box.textContent = '';
    var wrap = el('div', 'auto');
    wrap.appendChild(el('div', 'msg out', message(x)));
    wrap.appendChild(el('p', 'label', 'What happens next, automatically'));
    var steps = [{ t: 'Now', h: 'Client presses send', p: 'Name, treatment, Sunnah day and time are already written. Nothing to type.', tier: 'Every plan' }];
    if (x.flag) steps.push({ t: 'Now', h: 'Health check flagged', p: 'Booking is held and Umm Aishah is alerted to call before confirming.', tier: 'Growth & Full System', warn: true });
    steps.push(
      { t: 'Instantly', h: 'Confirmation + £10 deposit link', p: 'Slot held for 2 hours until the deposit is paid by card. £' + (x.treat.price - 10) + ' balance on the day.', tier: 'Growth & Full System' },
      { t: 'Day before', h: 'Reminder', p: 'Time, address check and how to prepare: a light meal 2–3 hours before, plenty of water.', tier: 'Growth & Full System' },
      { t: 'Next day', h: 'Aftercare + Google review', p: 'Aftercare tips, then a link to leave a Google review.', tier: 'Full System' }
    );
    var ol = el('ol', 'auto-list');
    steps.forEach(function (s) {
      var li = el('li', s.warn ? 'warn' : null); li.appendChild(el('span', 't', s.t));
      var c = el('div'); c.appendChild(el('b', null, s.h)); c.appendChild(el('p', null, s.p)); c.appendChild(el('span', 'atier', s.tier));
      li.appendChild(c); ol.appendChild(li);
    });
    wrap.appendChild(ol);
    box.appendChild(wrap);
  }

  // ---------- Modal booking (Google, biolink, one-page) ----------
  var modal = $('#bk-modal'), form = $('#bk-form'), formView = $('#bk-form-view'), done = $('#bk-done');
  var selT = $('#bk-treat'), selD = $('#bk-day'), selTime = $('#bk-time'), gNote = $('#bk-google-note');
  var lastOpener = null, source = 'google';
  TREATS.forEach(function (t) { var o = el('option', null, t.name + ' · £' + t.price); o.value = t.id; selT.appendChild(o); });
  days.forEach(function (x, i) { var o = el('option', null, x.hijri + ' · ' + x.greg); o.value = String(i); selD.appendChild(o); });
  if (!days.length) { selD.options[0].textContent = 'No Sunnah days left this month'; }
  TIMES.forEach(function (t) { var o = el('option', null, t); o.value = t; selTime.appendChild(o); });
  var modalNote = el('p', 'moon-note', MOON); $('#bk-days').parentNode.insertAdjacentElement('afterend', modalNote);
  function drawPickers() {
    var db = $('#bk-days'), tb = $('#bk-times'); db.innerHTML = ''; tb.innerHTML = '';
    if (!days.length) { db.innerHTML = '<p class="as-empty">This month’s Sunnah days have passed. Next month opens after the moon sighting.</p>'; }
    days.forEach(function (x, i) { var d = x.hijri.split(' ')[0]; db.insertAdjacentHTML('beforeend', '<label><input type="radio" name="bk-dayr" value="' + i + '"' + (selD.value === String(i) ? ' checked' : '') + '><span><b>' + d + '<sup>' + (d === '21' ? 'st' : 'th') + '</sup></b><em>' + x.greg + '</em><small>' + (x.inDays ? 'in ' + x.inDays + (x.inDays === 1 ? ' day' : ' days') : 'today') + '</small></span></label>'); });
    tb.innerHTML = timeSelect('bk-timer', selTime.value);
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'bk-dayr') selD.value = e.target.value; if (e.target.name === 'bk-timer') selTime.value = e.target.value; });

  function openModal(src, treat, dayIdx) {
    source = src || 'google';
    gNote.hidden = source !== 'google';
    if (treat) selT.value = treat;
    if (dayIdx != null && dayIdx !== '') selD.value = dayIdx;
    if (selD.value === '' && days.length) selD.value = '0';
    drawPickers();
    modal.hidden = false; formView.hidden = false; done.hidden = true;
    setTimeout(function () { $('#bk-name').focus(); }, 30);
  }
  function closeModal() { modal.hidden = true; if (lastOpener) lastOpener.focus(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-book],[data-gbp-book]');
    if (b) { e.preventDefault(); lastOpener = b; openModal(b.getAttribute('data-book') || 'google', b.getAttribute('data-book-treat'), b.getAttribute('data-book-day')); return; }
    var s = e.target.closest('[data-scroll]');
    if (s) {
      var t = document.getElementById(s.getAttribute('data-scroll'));
      if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  modal.querySelectorAll('[data-close]').forEach(function (x) { x.addEventListener('click', closeModal); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#bk-name').value.trim();
    if (!name || selD.value === '') return;
    renderDone($('#bk-done-body'), { name: name, treat: treatById(selT.value), day: days[+selD.value], time: selTime.value, source: source, flag: false, postcode: '' });
    formView.hidden = true; done.hidden = false;
    form.reset(); selD.value = '';
  });

  function radio(group, value, b, small, price, checked) {
    var lab = el('label', 'opt'); var inp = el('input'); inp.type = 'radio'; inp.name = group; inp.value = value;
    if (checked) inp.defaultChecked = inp.checked = true;
    var sp = el('span'); sp.appendChild(el('b', null, b)); if (small) sp.appendChild(el('small', null, small)); if (price) sp.appendChild(el('em', null, price));
    lab.appendChild(inp); lab.appendChild(sp); return lab;
  }

  // ---------- Sunnah-day page flow ----------
  var bkp = $('#bkp-form');
  if (bkp) {
    TREATS.forEach(function (t, i) { $('#bkp-treats').appendChild(radio('treat', t.id, t.name, t.mins, '£' + t.price, i === 0)); });
    if (days.length) days.forEach(function (x, i) { $('#bkp-days').appendChild(radio('day', String(i), x.hijri, x.greg)); });
    else $('#bkp-days').appendChild(el('div', 'empty-days', 'No Sunnah days left this month. Book any day instead with the flexible booking.'));
    $('#bkp-times').innerHTML = timeSelect('time', '', 'Time', true);

    var val = function (name) { var c = bkp.querySelector('input[name="' + name + '"]:checked') || bkp.querySelector('select[name="' + name + '"]'); return c && c.value ? c.value : null; };
    var sync = function () {
      var dayI = val('day');
      var tsel = $('#bkp-times select');
      [].forEach.call(tsel.options, function (o) {
        if (!o.value) return;
        var taken = dayI === '0' && o.value === TAKEN;
        o.disabled = taken; o.textContent = o.value + (taken ? ' (booked)' : '');
        if (taken && o.selected) tsel.value = '';
      });
      var t = treatById(val('treat'));
      $('#sum-treat').textContent = t.name;
      $('#sum-day').textContent = dayI != null ? days[+dayI].hijri + ' · ' + days[+dayI].greg : '—';
      $('#sum-time').textContent = val('time') || '—';
      $('#sum-price').textContent = '£' + t.price;
    };
    bkp.addEventListener('change', sync); sync();
    bkp.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#bkp-error'), name = $('#bkp-name').value.trim(), missing = [];
      if (val('day') == null) missing.push('a Sunnah day');
      if (val('time') == null) missing.push('a time');
      if (!name) missing.push('your name');
      if (missing.length) { err.textContent = 'Choose ' + missing.join(', ') + ' to continue.'; err.hidden = false; return; }
      err.hidden = true;
      renderDone($('#bkp-done-body'), {
        name: name, treat: treatById(val('treat')), day: days[+val('day')], time: val('time'), source: 'website',
        flag: bkp.querySelectorAll('input[name="health"]:checked').length > 0, postcode: $('#bkp-post').value.trim().toUpperCase()
      });
      bkp.hidden = true; $('#bkp-done').hidden = false; $('#bkp-done').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $('#bkp-again').addEventListener('click', function () { bkp.reset(); bkp.hidden = false; $('#bkp-done').hidden = true; sync(); });
  }

  // ---------- Flexible flow: any day, pay now or later ----------
  var fx = $('#fx-form');
  if (fx) {
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var SLOTS = [
      { p: 'Morning', s: [['09:00', 1], ['10:00', 1], ['11:30', 0]] },
      { p: 'Afternoon', s: [['13:00', 1], ['14:00', 1], ['15:30', 0], ['16:00', 1]] },
      { p: 'Evening', s: [['18:00', 1], ['19:00', 0], ['20:00', 1]] }
    ];
    var BOOKED = { 6: 1, 11: 1, 20: 1, 27: 1 };
    var now = new Date(), today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var st = { svc: null, view: new Date(now.getFullYear(), now.getMonth(), 1), date: null, time: null };

    TREATS.forEach(function (t) { $('#fx-svcs').appendChild(radio('fxsvc', t.id, t.name, t.mins, '£' + t.price)); });
    var fxVal = function (n) { var c = fx.querySelector('input[name="' + n + '"]:checked'); return c ? c.value : null; };

    var fmtDate = function (dt) { return dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }); };
    var renderCal = function () {
      var y = st.view.getFullYear(), m = st.view.getMonth();
      $('#fx-month').textContent = MONTHS[m] + ' ' + y;
      $('#fx-prev').disabled = y === now.getFullYear() && m === now.getMonth();
      $('#fx-next').disabled = (y * 12 + m) - (now.getFullYear() * 12 + now.getMonth()) >= 2;
      var cal = $('#fx-cal'); cal.textContent = '';
      ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(function (x) { cal.appendChild(el('span', 'dow', x)); });
      var first = new Date(y, m, 1).getDay(), off = first === 0 ? 6 : first - 1, dim = new Date(y, m + 1, 0).getDate();
      for (var i = 0; i < off; i++) cal.appendChild(el('span'));
      for (var dd = 1; dd <= dim; dd++) {
        var dt = new Date(y, m, dd), b = el('button', 'd', String(dd)); b.type = 'button';
        var past = dt < today0, sunday = dt.getDay() === 0, booked = !!BOOKED[dd], ok = !past && !sunday && !booked;
        if (ok) b.classList.add('av'); else b.disabled = true;
        if (booked && !past) b.classList.add('bk');
        if (dt.getTime() === today0.getTime()) b.classList.add('today');
        dt.setHours(12); if (SUNNAH[dt.toDateString()]) b.classList.add('sun');
        if (st.date && dt.toDateString() === st.date.toDateString()) { b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); }
        b.setAttribute('aria-label', fmtDate(dt) + (SUNNAH[dt.toDateString()] ? ', Sunnah day' : '') + (ok ? '' : ', unavailable'));
        (function (dt) { b.addEventListener('click', function () { st.date = dt; st.time = null; renderCal(); renderTimes(); update(); }); })(dt);
        cal.appendChild(b);
      }
    };
    var renderTimes = function () {
      var box = $('#fx-times'); box.textContent = '';
      $('#fx-date-label').textContent = st.date ? fmtDate(st.date) : 'Pick a date first';
      box.innerHTML = timeSelect('fxtime', st.time || '', 'Time', true);
      var sel = box.querySelector('select');
      [].forEach.call(sel.options, function (o, oi) {
        if (!o.value) return;
        var full = st.date && (st.date.getDate() + oi) % 6 === 0;
        o.disabled = !!full; if (full) o.textContent = o.value + ' (full)';
      });
      sel.disabled = !st.date;
      sel.addEventListener('change', function () { st.time = sel.value || null; update(); });
    };
    var update = function () {
      st.svc = fxVal('fxsvc');
      var t = st.svc ? treatById(st.svc) : null, pay = fxVal('fxpay');
      var isSun = st.date ? !!SUNNAH[st.date.toDateString()] : false;
      var disc = t && pay === 'now' && st.date && !isSun ? Math.round(t.price * 0.9) : null;
      st.total = t ? (disc || t.price) : null; st.saved = disc ? t.price - disc : 0;
      $('#fx-pay-save').textContent = !t ? 'Save 10% on any non-Sunnah day' : isSun ? 'Sunnah days are full price' : 'Pay now and save £' + (t.price - Math.round(t.price * 0.9));
      var stepN = !st.svc ? 1 : !st.date ? 2 : !st.time ? 3 : 4;
      $$('#fx-stepper li').forEach(function (li, i) {
        li.className = i + 1 < stepN ? 'done' : i + 1 === stepN ? 'on' : '';
        li.querySelector('i').innerHTML = i + 1 < stepN ? CHECK : String(i + 1);
      });
      ['#fx-s1', '#fx-s2', '#fx-s3', '#fx-s4'].forEach(function (id, i) {
        var c = $(id); if (i + 1 <= stepN) c.removeAttribute('data-locked'); else c.setAttribute('data-locked', '');
        c.classList.toggle('ok', i + 1 < stepN);
        c.querySelector('.fx-head > i').innerHTML = i + 1 < stepN ? CHECK : String(i + 1);
      });
      $('#fx-sum-svc').textContent = t ? t.name : '—';
      $('#fx-sum-date').textContent = st.date ? fmtDate(st.date) : '—';
      $('#fx-sum-time').textContent = st.time || '—';
      $('#fx-sum-total').innerHTML = !t ? '—' : disc ? '£' + disc + '<s>£' + t.price + '</s>' : '£' + t.price;
      $('#fx-logos').hidden = pay !== 'now';
      $('#fx-submit span').textContent = pay === 'now' ? (t ? 'Pay £' + st.total + ' with Stripe' : 'Proceed to payment') : 'Confirm booking request';
      $('#fx-pay-note').textContent = pay === 'now' ? 'You’d go to Stripe’s secure checkout. Demo only, nothing is charged.' : 'You’ll get a confirmation email with a payment link.';
    };
    fx.addEventListener('change', update);
    $('#fx-prev').addEventListener('click', function () { st.view = new Date(st.view.getFullYear(), st.view.getMonth() - 1, 1); renderCal(); });
    $('#fx-next').addEventListener('click', function () { st.view = new Date(st.view.getFullYear(), st.view.getMonth() + 1, 1); renderCal(); });

    var pad = function (n) { return String(n).padStart(2, '0'); };
    fx.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#fx-error'), missing = [];
      if (!st.svc) missing.push('a service'); if (!st.date) missing.push('a date'); if (!st.time) missing.push('a time');
      ['fx-name', 'fx-email', 'fx-phone'].forEach(function (id) { if (!$('#' + id).value.trim()) missing.push(id === 'fx-name' ? 'your name' : id === 'fx-email' ? 'your email' : 'your phone'); });
      if (missing.length) { err.textContent = 'Add ' + missing.join(', ') + ' to continue.'; err.hidden = false; return; }
      err.hidden = true;
      var t = treatById(st.svc), pay = fxVal('fxpay'), name = $('#fx-name').value.trim(), email = $('#fx-email').value.trim(), phone = $('#fx-phone').value.trim(), notes = $('#fx-notes').value.trim();
      var btn = $('#fx-submit'); btn.disabled = true; $('#fx-submit span').textContent = pay === 'now' ? 'Opening Stripe checkout…' : 'Sending…';
      setTimeout(function () {
        btn.disabled = false;
        $('#fx-done-title').innerHTML = pay === 'now' ? 'Payment received, <em>you’re booked.</em>' : 'Booking request <em>received.</em>';
        $('#fx-done-sub').textContent = pay === 'now' ? 'Paid by card through Stripe (test mode). A confirmation email is on its way to ' + email + '.' : 'We’ll confirm by email and WhatsApp shortly, with a payment link.';
        var rows = $('#fx-done-rows'); rows.textContent = '';
        [['Service', t.name], ['Date', fmtDate(st.date)], ['Time', st.time], ['Total', '£' + st.total + (st.saved ? ' (saved £' + st.saved + ')' : '')], ['Payment', pay === 'now' ? 'Paid now · Stripe' : 'Pay later · link by email'], ['Name', name]].forEach(function (r) {
          var tr = el('div', 'tr'); var l = el('div'); l.appendChild(el('b', null, r[0])); tr.appendChild(l); tr.appendChild(el('span', 'tp', r[1])); rows.appendChild(tr);
        });
        var nl = $('#fx-next-list'); nl.textContent = '';
        [['Confirmation email with preparation notes' + (pay === 'now' ? ' and receipt' : ' and payment link'), 'Growth'], ['Calendar invite for Google, Apple or Outlook', 'Growth'], ['WhatsApp reminder 24 hours before', 'Growth'], ['Aftercare message and Google review link the next day', 'Full System']].forEach(function (x) {
          var li = el('li'); var sp = el('span', null, x[0]); sp.appendChild(el('span', 'atier', x[1])); li.appendChild(sp); nl.appendChild(li);
        });
        $('#fx-wa').textContent = 'UMM AISHAH HIJAMA BOOKING\n\nService: ' + t.name + '\nDate: ' + fmtDate(st.date) + '\nTime: ' + st.time + '\nTotal: £' + st.total + (st.saved ? ' (paid upfront, saved £' + st.saved + ')' : '') + '\nPayment: ' + (pay === 'now' ? 'Paid (Stripe)' : 'Pay later') + (notes ? '\nNotes: ' + notes : '') + '\nName: ' + name + '\nEmail: ' + email + '\nPhone: ' + phone;
        var hm = st.time.split(':'), s0 = new Date(st.date.getFullYear(), st.date.getMonth(), st.date.getDate(), +hm[0], +hm[1]), s1 = new Date(s0.getTime() + 60 * 60000);
        var f = function (x) { return x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate()) + 'T' + pad(x.getHours()) + pad(x.getMinutes()) + '00'; };
        $('#fx-gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t.name + ' · Umm Aishah Hijama') + '&dates=' + f(s0) + '/' + f(s1) + '&details=' + encodeURIComponent('Mobile Hijama appointment. Eat a light meal 2–3 hours before and drink plenty of water.');
        fx.hidden = true; $('#fx-stepper').hidden = true; $('#fx-done').hidden = false; $('#fx-done').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, pay === 'now' ? 1100 : 500);
    });
    $('#fx-again').addEventListener('click', function () {
      fx.reset(); st.svc = null; st.date = null; st.time = null; st.view = new Date(now.getFullYear(), now.getMonth(), 1);
      fx.hidden = false; $('#fx-stepper').hidden = false; $('#fx-done').hidden = true; renderCal(); renderTimes(); update();
    });
    renderCal(); renderTimes(); update();
  }

  // ---------- Booking mode + preselect from hash ----------
  function fromHash() {
    var h = location.hash;
    if (h.indexOf('demo-site/book') === -1) return;
    var q = (h.split('?')[1] || '');
    var mode = /(^|&)m=flex/.test(q) ? 'flex' : 'sunnah';
    $$('[data-mode]').forEach(function (s) { s.hidden = s.getAttribute('data-mode') !== mode; });
    $$('[data-mode-link]').forEach(function (a) { if (a.getAttribute('data-mode-link') === mode) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var tm = q.match(/(^|&)t=([a-z]+)/);
    if (tm) {
      var formEl = mode === 'flex' ? fx : bkp, group = mode === 'flex' ? 'fxsvc' : 'treat';
      var r = formEl && formEl.querySelector('input[name="' + group + '"][value="' + tm[2] + '"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    }
  }
  window.addEventListener('hashchange', fromHash); fromHash();
  paintArt();
})();

(function () {
  var n = 0, W = 'rgba(255,255,255,', PK = 'rgba(255,20,147,', PL = 'rgba(255,106,184,';
  var F = 'font-family="Inter,system-ui,sans-serif"';
  function defs(g) {
    return '<defs>' +
      '<linearGradient id="' + g + 'gs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".5" stop-color="#fff" stop-opacity=".025"/><stop offset="1" stop-color="#ff1493" stop-opacity=".14"/></linearGradient>' +
      '<linearGradient id="' + g + 'cg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#ff1493" stop-opacity=".16"/></linearGradient>' +
      '<radialGradient id="' + g + 'gl"><stop offset="0" stop-color="#ff1493" stop-opacity=".55"/><stop offset="1" stop-color="#ff1493" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + g + 'bg"><stop offset="0" stop-color="#ff1493" stop-opacity=".17"/><stop offset="1" stop-color="#ff1493" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + g + 'au" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8823e"/><stop offset=".5" stop-color="#f3dfa8"/><stop offset="1" stop-color="#a8823e"/></linearGradient></defs>';
  }
  function card(g, x, y, w, h, r, hot) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 14) + '" fill="#0c0c0f"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 14) + '" fill="url(#' + g + 'gs)" stroke="' + (hot ? PL + '.8)' : W + '.22)') + '" stroke-width="' + (hot ? 1.6 : 1.2) + '"/>' +
      '<path d="M' + (x + (r || 14)) + ' ' + (y + 1) + ' H' + (x + w - (r || 14)) + '" stroke="' + W + '.28)" stroke-width="1"/>';
  }
  function bar(x, y, w, o, h) { h = h || 7; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="' + W + (o || .14) + ')"/>'; }
  function pbar(x, y, w, h) { h = h || 7; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="' + PK + '.85)"/>'; }
  function pill(x, y, w, h, t, solid) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h / 2 + '" fill="' + (solid ? PK + '.9)' : PK + '.08)') + '" stroke="' + PL + '.85)" stroke-width="1.1"/>' +
      (t ? '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 4) + '" text-anchor="middle" ' + F + ' font-size="11" font-weight="600" fill="#fff">' + t + '</text>' : '');
  }
  function tick(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + PK + '.9)"/><path d="M' + (x - r * .45) + ' ' + y + ' l' + r * .32 + ' ' + r * .32 + ' l' + r * .6 + ' -' + r * .62 + '" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function txt(x, y, t, size, fill, weight, anchor) { return '<text x="' + x + '" y="' + y + '" ' + F + ' font-size="' + size + '" font-weight="' + (weight || 500) + '" fill="' + (fill || W + '.85)') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + t + '</text>'; }
  function glow(g, cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + g + 'gl)"/>'; }
  function star(cx, cy, r, op) {
    function sq(rot) { var p = []; for (var k = 0; k < 4; k++) { var a = (rot + k * 90) * Math.PI / 180; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return '<polygon points="' + p.join(' ') + '" fill="none" stroke="' + PK + op + ')" stroke-width="1"/>'; }
    return sq(0) + sq(45) + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .52 + '" fill="none" stroke="' + PK + op * .7 + ')" stroke-width="1"/>';
  }
  function sprig(x0, y0, cx, cy, x1, y1, leaves, size) { return '';
    var out = '<path d="M' + x0 + ' ' + y0 + ' Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1 + '" fill="none" stroke="' + PL + '.55)" stroke-width="1.6" stroke-linecap="round"/>';
    for (var i = 1; i <= leaves; i++) {
      var t = i / (leaves + 1), mt = 1 - t;
      var px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1, py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
      var dx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
      var ang = Math.atan2(dy, dx) * 180 / Math.PI, side = i % 2 ? 1 : -1, s = size * (1 - t * .35);
      out += '<g transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ') rotate(' + (ang + side * 38).toFixed(1) + ')"><ellipse cx="' + s * .9 + '" cy="0" rx="' + s + '" ry="' + s * .34 + '" fill="' + PK + '.1)" stroke="' + PL + '.6)" stroke-width="1.1"/></g>';
    }
    return out;
  }
  function cup(g, x, base, r, h) {
    var top = base - h, sh = base - h * .55;
    return glow(g, x, base + 5, r * 1.8, r * .36) +
      '<path d="M' + (x - r) + ' ' + base + ' L' + (x - r) + ' ' + sh + ' Q' + (x - r) + ' ' + top + ' ' + x + ' ' + top + ' Q' + (x + r) + ' ' + top + ' ' + (x + r) + ' ' + sh + ' L' + (x + r) + ' ' + base + ' Z" fill="url(#' + g + 'cg)" stroke="' + W + '.28)" stroke-width="1.3"/>' +
      '<path d="M' + (x - r * .7) + ' ' + (base - h * .14) + ' L' + (x - r * .7) + ' ' + (sh + h * .03) + ' Q' + (x - r * .68) + ' ' + (top + h * .17) + ' ' + (x - r * .22) + ' ' + (top + h * .08) + '" fill="none" stroke="' + W + '.55)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<rect x="' + (x - r * .17) + '" y="' + (top - h * .1) + '" width="' + r * .34 + '" height="' + h * .11 + '" rx="2.5" fill="#16161a" stroke="' + W + '.25)"/>' +
      '<ellipse cx="' + x + '" cy="' + base + '" rx="' + r + '" ry="' + r * .16 + '" fill="' + PK + '.18)" stroke="' + PL + '.65)" stroke-width="1.1"/>';
  }
  function wa(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#25d366"/><path d="M' + (x - r * .42) + ' ' + (y + r * .45) + ' l' + r * .12 + ' -' + r * .38 + ' a' + r * .5 + ' ' + r * .5 + ' 0 1 1 ' + r * .26 + ' ' + r * .26 + ' z" fill="none" stroke="#052e12" stroke-width="' + r * .11 + '" stroke-linejoin="round"/>'; }

  var ART = {
    services: function (g) {
      var o = glow(g, 300, 400, 260, 34) + card(g, 40, 60, 420, 300, 16) +
        '<line x1="40" y1="94" x2="460" y2="94" stroke="' + W + '.1)"/>' +
        '<circle cx="62" cy="77" r="4" fill="' + W + '.2)"/><circle cx="76" cy="77" r="4" fill="' + W + '.2)"/><circle cx="90" cy="77" r="4" fill="' + W + '.2)"/>' + bar(150, 73, 220, .07, 8) +
        bar(66, 124, 150, .55, 12) + bar(66, 146, 116, .55, 12) + bar(66, 176, 160, .14) + bar(66, 190, 132, .14) + pill(66, 214, 104, 28, 'Book now', true) +
        card(g, 254, 116, 184, 150, 12) + txt(270, 138, 'Jumada II', 11, W + '.75)', 600);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 6; c++) {
        var x = 270 + c * 26, y = 150 + r * 26, d = r * 6 + c + 12, sun = d === 17 || d === 19 || d === 21;
        o += '<rect x="' + x + '" y="' + y + '" width="20" height="20" rx="6" fill="' + (sun ? PK + '.85)' : W + '.06)') + '"/>';
      }
      o += card(g, 82, 290, 170, 86, 14) + bar(100, 312, 74, .4) + '<rect x="206" y="306" width="30" height="16" rx="8" fill="' + PK + '.85)"/><circle cx="228" cy="314" r="6" fill="#fff"/>' +
        bar(100, 344, 90, .4) + '<rect x="206" y="338" width="30" height="16" rx="8" fill="' + PK + '.85)"/><circle cx="228" cy="346" r="6" fill="#fff"/>' +
        card(g, 330, 286, 240, 104, 14) + wa(358, 314, 13) + bar(380, 308, 120, .5, 8) + bar(354, 340, 190, .16) + bar(354, 354, 150, .16) + txt(552, 380, '✓✓', 11, '#53bdeb', 700, 'end') +
        sprig(560, 280, 590, 200, 560, 120, 6, 15);
      return o;
    },
    'how-it-works': function (g) {
      var nodes = [[90, 330, 'Audit'], [225, 205, 'Map'], [375, 285, 'Build'], [515, 165, 'Launch']];
      var o = glow(g, 300, 400, 260, 30) + '<path d="M90 330 Q150 205 225 205 T375 285 T515 165" fill="none" stroke="' + PL + '.6)" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>';
      nodes.forEach(function (nd, i) {
        var x = nd[0], y = nd[1], last = i === 3;
        o += glow(g, x, y + 44, 50, 10) + '<circle cx="' + x + '" cy="' + y + '" r="36" fill="#0c0c0f"/><circle cx="' + x + '" cy="' + y + '" r="36" fill="url(#' + g + 'gs)" stroke="' + (last ? PL + '.85)' : W + '.24)') + '" stroke-width="1.4"/>';
        if (i === 0) o += '<circle cx="' + (x - 4) + '" cy="' + (y - 4) + '" r="11" fill="none" stroke="' + PL + '.9)" stroke-width="2.4"/><line x1="' + (x + 4) + '" y1="' + (y + 4) + '" x2="' + (x + 13) + '" y2="' + (y + 13) + '" stroke="' + PL + '.9)" stroke-width="3" stroke-linecap="round"/>';
        if (i === 1) o += '<circle cx="' + (x - 12) + '" cy="' + (y + 8) + '" r="4.5" fill="' + PK + '.9)"/><circle cx="' + x + '" cy="' + (y - 10) + '" r="4.5" fill="' + PK + '.9)"/><circle cx="' + (x + 12) + '" cy="' + (y + 8) + '" r="4.5" fill="' + PK + '.9)"/><path d="M' + (x - 12) + ' ' + (y + 8) + ' L' + x + ' ' + (y - 10) + ' L' + (x + 12) + ' ' + (y + 8) + '" fill="none" stroke="' + PL + '.7)" stroke-width="1.6"/>';
        if (i === 2) o += txt(x, y + 6, '&lt;/&gt;', 18, PL + '.95)', 700, 'middle');
        if (i === 3) o += tick(x, y, 14);
        o += '<circle cx="' + (x + 26) + '" cy="' + (y - 26) + '" r="11" fill="#0c0c0f" stroke="' + PL + '.8)"/>' + txt(x + 26, y - 22, String(i + 1), 11, '#fff', 700, 'middle') +
          txt(x, y + 62, nd[2], 14, W + '.8)', 600, 'middle');
      });
      return o;
    },
    work: function (g) {
      var o = glow(g, 260, 372, 240, 26) + card(g, 30, 80, 400, 250, 14) +
        '<path d="M10 334 H450 L432 354 H28 Z" fill="#141418" stroke="' + W + '.18)"/>' +
        bar(54, 102, 90, .45, 9) + bar(250, 104, 30, .14) + bar(290, 104, 30, .14) + bar(330, 104, 30, .14) + pill(370, 96, 44, 20, '', true) +
        '<text x="54" y="160" font-family="Georgia,serif" font-size="30" fill="#fff">Sunnah Hijama,</text><text x="54" y="194" font-family="Georgia,serif" font-style="italic" font-size="30" fill="#ff1493">at your door.</text>' +
        bar(54, 214, 210, .14) + bar(54, 228, 170, .14) + pill(54, 250, 112, 28, 'Book a Sunnah day', true) +
        card(g, 290, 140, 120, 84, 10) + bar(304, 156, 60, .3) + txt(304, 190, '2d 14h', 20, '#fff', 700) + bar(304, 204, 74, .14) +
        bar(54, 298, 110, .08, 14) + bar(176, 298, 110, .08, 14) + bar(298, 298, 110, .08, 14) +
        card(g, 420, 110, 150, 300, 26) + bar(470, 124, 50, .2, 6) +
        '<circle cx="495" cy="176" r="22" fill="#1a0a12" stroke="' + PK + '.9)" stroke-width="2"/>' + txt(495, 181, 'UA', 12, '#fff', 700, 'middle') + bar(452, 210, 86, .5, 9) + bar(462, 226, 66, .16) +
        pill(438, 250, 114, 28, '', true) + pill(438, 288, 114, 28) + pill(438, 326, 114, 28) + pill(438, 364, 114, 28);
      return o;
    },
    offers: function (g) {
      function tier(x, y, w, h, name, price, hot, rot) {
        var s = '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + card(g, x, y, w, h, 16, hot) + txt(x + 20, y + 32, name, 12, W + '.7)', 600) + txt(x + 20, y + 76, price, 34, '#fff', 700);
        for (var k = 0; k < 3; k++) s += tick(x + 28, y + 108 + k * 26, 7) + bar(x + 42, y + 104 + k * 26, w - 66, .16);
        return s + pill(x + 20, y + h - 46, w - 40, 28, hot ? 'Most popular' : '', hot) + '</g>';
      }
      return glow(g, 300, 410, 260, 32) + tier(60, 140, 160, 230, 'Starter', '£99', false, -9) + tier(380, 140, 160, 230, 'Full System', '£499', false, 9) +
        tier(215, 90, 170, 270, 'Growth', '£299', true, 0);
    },
    consulting: function (g) {
      var o = glow(g, 260, 392, 230, 28) + card(g, 60, 70, 340, 310, 16) + bar(84, 96, 140, .55, 11) + bar(84, 116, 96, .16) +
        '<line x1="84" y1="330" x2="376" y2="330" stroke="' + W + '.12)"/>';
      [60, 84, 70, 112, 138, 176].forEach(function (h, i) { o += i === 5 ? '<rect x="' + (96 + i * 46) + '" y="' + (330 - h) + '" width="26" height="' + h + '" rx="5" fill="' + PK + '.85)"/>' : '<rect x="' + (96 + i * 46) + '" y="' + (330 - h) + '" width="26" height="' + h + '" rx="5" fill="' + W + '.1)" stroke="' + W + '.14)"/>'; });
      o += '<path d="M100 250 L150 232 L196 240 L242 206 L288 184 L340 140" fill="none" stroke="' + PL + '.9)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        [[100, 250], [150, 232], [196, 240], [242, 206], [288, 184], [340, 140]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#0c0c0f" stroke="' + PL + '.95)" stroke-width="2"/>'; }).join('') +
        '<line x1="478" y1="302" x2="548" y2="372" stroke="' + W + '.3)" stroke-width="14" stroke-linecap="round"/><line x1="478" y1="302" x2="548" y2="372" stroke="' + PK + '.7)" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="430" cy="250" r="74" fill="rgba(12,12,15,.82)"/><circle cx="430" cy="250" r="74" fill="url(#' + g + 'gs)" stroke="' + PL + '.85)" stroke-width="3"/>' +
        txt(430, 246, '+38%', 30, '#fff', 700, 'middle') + txt(430, 272, 'bookings', 12, W + '.6)', 500, 'middle') +
        '<path d="M380 214 A60 60 0 0 1 420 186" fill="none" stroke="' + W + '.45)" stroke-width="3" stroke-linecap="round"/>';
      return o;
    },
    about: function (g) {
      return glow(g, 300, 400, 250, 30) + '<line x1="40" y1="392" x2="580" y2="392" stroke="' + W + '.08)"/>' +

        card(g, 300, 90, 270, 200, 16) + '<circle cx="322" cy="112" r="4" fill="' + W + '.2)"/><circle cx="336" cy="112" r="4" fill="' + W + '.2)"/><circle cx="350" cy="112" r="4" fill="' + W + '.2)"/>' +
        txt(324, 158, '&lt;Booking', 15, PL + '.95)', 700) + bar(424, 148, 70, .25) +
        bar(342, 176, 120, .16) + pbar(468, 176, 50) + bar(342, 194, 90, .16) + bar(438, 194, 76, .3) + bar(342, 212, 140, .16) +
        txt(324, 246, 'sunnahDays={17, 19, 21} /&gt;', 13, W + '.7)', 600) +
        cup(g, 210, 392, 74, 168) + cup(g, 400, 392, 46, 104) +
        '<ellipse cx="300" cy="404" rx="4.2" ry="2.3" fill="#2a1420" stroke="' + PL + '.45)"/><ellipse cx="318" cy="408" rx="4.2" ry="2.3" transform="rotate(30 318 408)" fill="#2a1420" stroke="' + PL + '.45)"/><ellipse cx="470" cy="402" rx="4.2" ry="2.3" transform="rotate(-20 470 402)" fill="#2a1420" stroke="' + PL + '.45)"/>';
    },
    contact: function (g) {
      var o = glow(g, 300, 430, 220, 26) + card(g, 140, 50, 320, 380, 26) +
        '<line x1="140" y1="104" x2="460" y2="104" stroke="' + W + '.1)"/>' + wa(176, 78, 15) + bar(202, 70, 110, .55, 9) + bar(202, 86, 70, .16, 6) +
        '<rect x="162" y="124" width="196" height="46" rx="14" fill="' + W + '.07)" stroke="' + W + '.12)"/>' + bar(176, 138, 160, .3) + bar(176, 152, 110, .3) +
        '<rect x="242" y="186" width="196" height="46" rx="14" fill="' + PK + '.16)" stroke="' + PL + '.45)"/>' + bar(256, 200, 166, .55) + bar(256, 214, 120, .55) +
        '<rect x="162" y="248" width="176" height="46" rx="14" fill="' + W + '.07)" stroke="' + W + '.12)"/>' + bar(176, 262, 140, .3) + bar(176, 276, 96, .3) +
        '<rect x="282" y="310" width="156" height="34" rx="14" fill="' + PK + '.16)" stroke="' + PL + '.45)"/>' + bar(296, 324, 100, .55) + txt(430, 338, '✓✓', 10, '#53bdeb', 700, 'end') +
        '<rect x="162" y="378" width="230" height="32" rx="16" fill="#0c0c0f" stroke="' + W + '.14)"/>' + bar(178, 391, 90, .14) +
        '<circle cx="420" cy="394" r="17" fill="' + PK + '.9)"/><path d="M413 394 h12 M420 388 l6 6 -6 6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
      return o + glow(g, 500, 120, 60, 60) + wa(500, 120, 30);
    }
  };

  var CTA = {
    services: function (g) {
      var o = glow(g, 260, 350, 230, 24) + '<path d="M90 238 C170 120 300 210 420 70" fill="none" stroke="' + PL + '.6)" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>' +
        card(g, 40, 250, 140, 100, 14) + bar(62, 274, 70, .45, 9) + bar(62, 294, 96, .14) + bar(62, 308, 80, .14) + bar(62, 322, 60, .14) +
        card(g, 190, 180, 140, 170, 14) + txt(210, 206, 'Booking', 12, W + '.7)', 600);
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) { var sun = (r === 1 && c === 1) || (r === 1 && c === 3) || (r === 2 && c === 1); o += '<rect x="' + (210 + c * 26) + '" y="' + (220 + r * 26) + '" width="20" height="20" rx="6" fill="' + (sun ? PK + '.85)' : W + '.07)') + '"/>'; }
      o += card(g, 340, 100, 150, 250, 14, true) + glow(g, 415, 190, 60, 40) + tick(415, 180, 30) + txt(415, 250, 'Live', 22, '#fff', 700, 'middle') + bar(372, 268, 86, .16) + pill(370, 296, 90, 28, 'Booked', true) +
        '<path d="M470 76 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="' + PL + '.9)"/><path d="M500 120 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z" fill="' + W + '.6)"/>';
      return o;
    },
    'how-it-works': function (g) {
      var o = glow(g, 260, 360, 220, 22) +
        '<path d="M100 80 H420 L300 210 V262 H220 V210 Z" fill="#0c0c0f"/><path d="M100 80 H420 L300 210 V262 H220 V210 Z" fill="url(#' + g + 'gs)" stroke="' + W + '.24)" stroke-width="1.3"/>' +
        '<ellipse cx="260" cy="80" rx="160" ry="14" fill="none" stroke="' + PL + '.6)"/>';
      [[150, 40], [200, 28], [250, 44], [300, 30], [350, 42], [380, 26], [170, 56], [330, 56]].forEach(function (p) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + PL + '.85)"/>'; });
      [[92, 150], [80, 196], [96, 238], [432, 160], [446, 208]].forEach(function (p) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + W + '.22)"/>'; });
      o += '<path d="M120 120 Q96 130 92 146 M400 120 Q426 134 432 154" fill="none" stroke="' + W + '.2)" stroke-dasharray="3 5"/>' +
        '<rect x="206" y="196" width="108" height="34" rx="10" fill="' + PK + '.9)"/>' + txt(260, 218, 'Fixed', 13, '#fff', 700, 'middle') +
        '<circle cx="245" cy="290" r="6" fill="' + PK + '.9)"/><circle cx="275" cy="304" r="6" fill="' + PK + '.9)"/><circle cx="252" cy="322" r="6" fill="' + PK + '.9)"/>' +
        card(g, 330, 286, 160, 70, 14) + wa(358, 321, 13) + bar(380, 312, 80, .5, 8) + bar(380, 328, 60, .16);
      return o;
    },
    offers: function (g) {
      var o = glow(g, 260, 360, 220, 24) + card(g, 80, 30, 360, 316, 18) + txt(108, 70, 'Which plan fits?', 16, '#fff', 700) + bar(108, 84, 160, .16);
      [['Starter', '£99', 112], ['Growth', '£299', 172], ['Full System', '£499', 232]].forEach(function (r, i) {
        var on = i === 1, y = r[2];
        o += '<rect x="104" y="' + y + '" width="312" height="48" rx="12" fill="' + (on ? PK + '.1)' : W + '.03)') + '" stroke="' + (on ? PL + '.85)' : W + '.12)') + '" stroke-width="' + (on ? 1.6 : 1) + '"/>' +
          '<circle cx="130" cy="' + (y + 24) + '" r="9" fill="none" stroke="' + (on ? PL + '.95)' : W + '.3)') + '" stroke-width="1.6"/>' + (on ? '<circle cx="130" cy="' + (y + 24) + '" r="4.5" fill="' + PK + '1)"/>' : '') +
          txt(150, y + 29, r[0], 14, on ? '#fff' : W + '.6)', 600) + txt(398, y + 29, r[1], 14, on ? '#fff' : W + '.5)', 700, 'end');
      });
      return o + pill(104, 296, 312, 32, 'Recommended for you: Growth', true) + sprig(470, 360, 500, 270, 470, 190, 6, 14);
    },
    consulting: function (g) {
      var o = glow(g, 260, 360, 220, 24) + card(g, 50, 50, 250, 296, 16) + '<rect x="135" y="38" width="80" height="22" rx="7" fill="#16161a" stroke="' + W + '.25)"/>' + bar(74, 82, 120, .5, 10);
      [[1, 'tick'], [1, 'tick'], [0, 'x'], [1, 'tick'], [0, 'x'], [1, 'tick']].forEach(function (r, i) {
        var y = 120 + i * 36;
        o += r[0] ? tick(84, y, 9) : '<circle cx="84" cy="' + y + '" r="9" fill="' + W + '.08)" stroke="' + W + '.2)"/><path d="M80 ' + (y - 4) + ' l8 8 M88 ' + (y - 4) + ' l-8 8" stroke="' + W + '.5)" stroke-width="1.6" stroke-linecap="round"/>';
        o += bar(104, y - 4, 150 - (i % 3) * 24, r[0] ? .2 : .1);
      });
      var cx = 380, cy = 190, R = 86, a0 = Math.PI * .75, sweep = Math.PI * 1.5, pct = .72;
      function arc(p) { var a = a0 + sweep * p; return (cx + R * Math.cos(a)).toFixed(1) + ' ' + (cy + R * Math.sin(a)).toFixed(1); }
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 22) + '" fill="#0c0c0f"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 22) + '" fill="url(#' + g + 'gs)" stroke="' + W + '.22)"/>' +
        '<path d="M' + arc(0) + ' A' + R + ' ' + R + ' 0 1 1 ' + arc(1) + '" fill="none" stroke="' + W + '.1)" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M' + arc(0) + ' A' + R + ' ' + R + ' 0 1 1 ' + arc(pct) + '" fill="none" stroke="' + PK + '.95)" stroke-width="14" stroke-linecap="round"/>' +
        txt(cx, cy + 10, '72', 44, '#fff', 700, 'middle') + txt(cx, cy + 34, 'audit score', 12, W + '.6)', 500, 'middle');
      return o;
    },
    about: function (g) {
      var o = glow(g, 300, 340, 220, 22) +
        '<path d="M40 250 c20 -70 70 -10 40 30 s-60 -40 -10 -70 s70 50 30 70 s-30 -90 30 -80 s40 70 70 20" fill="none" stroke="' + W + '.25)" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M228 220 C300 220 300 120 380 120 S440 110 450 100" fill="none" stroke="' + PK + '.9)" stroke-width="3" stroke-linecap="round"/>' +
        glow(g, 450, 150, 50, 12) +
        '<path d="M450 150 C450 150 420 116 420 98 A30 30 0 1 1 480 98 C480 116 450 150 450 150Z" fill="' + PK + '.9)" stroke="' + PL + '1)"/><circle cx="450" cy="97" r="11" fill="#0c0c0f"/>';
      [[228, 220, 'Instagram'], [318, 168, 'Website'], [392, 118, 'Booked']].forEach(function (p, i) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#0c0c0f" stroke="' + PL + '.95)" stroke-width="2.4"/>' + txt(p[0], p[1] + 28, p[2], 12, W + '.75)', 600, 'middle'); });
      return o + txt(70, 320, 'Before', 12, W + '.4)', 600, 'middle') + txt(450, 200, 'After', 12, PL + '.95)', 700, 'middle') + sprig(490, 360, 510, 300, 480, 240, 5, 13);
    },
    'google-demo': function (g) {
      var o = glow(g, 260, 350, 220, 24);
      for (var i = 0; i < 6; i++) o += '<line x1="' + (40 + i * 90) + '" y1="20" x2="' + (10 + i * 90) + '" y2="360" stroke="' + W + '.05)" stroke-width="10"/>';
      o += '<path d="M20 130 Q260 90 510 170" fill="none" stroke="' + W + '.07)" stroke-width="16"/>' + glow(g, 260, 240, 70, 14) +
        '<path d="M260 240 C260 240 200 170 200 132 A60 60 0 1 1 320 132 C320 170 260 240 260 240Z" fill="#0c0c0f"/><path d="M260 240 C260 240 200 170 200 132 A60 60 0 1 1 320 132 C320 170 260 240 260 240Z" fill="url(#' + g + 'gs)" stroke="' + PL + '.9)" stroke-width="2"/>' +
        '<path d="M260 102 l9 18 20 3 -14.5 14 3.4 20 -17.9 -9.4 -17.9 9.4 3.4 -20 -14.5 -14 20 -3z" fill="' + PK + '.9)"/>' +
        card(g, 150, 262, 220, 82, 14) + txt(172, 298, '5.0', 26, '#fff', 700) + '<text x="222" y="296" ' + F + ' font-size="16" fill="#fbbc04" letter-spacing="2">★★★★★</text>' + bar(172, 314, 150, .16);
      return o;
    }
  };
  function ctaSvg(page) {
    var g = 'ca' + (++n);
    return '<svg viewBox="0 0 520 380" aria-hidden="true">' + defs(g) + '<circle cx="260" cy="190" r="190" fill="url(#' + g + 'bg)"/>' + star(260, 185, 170, .1) + CTA[page](g) + '</svg>';
  }

  function jar(g, x, base, w, h, label, fillTop) {
    var o = glow(g, x, base + 4, w * .9, w * .18) +
      '<rect x="' + (x - w / 2) + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="' + w * .18 + '" fill="url(#' + g + 'cg)" stroke="' + W + '.26)" stroke-width="1.2"/>' +
      '<rect x="' + (x - w / 2 + 4) + '" y="' + (base - h * fillTop) + '" width="' + (w - 8) + '" height="' + (h * fillTop - 4) + '" rx="' + w * .14 + '" fill="' + PK + '.22)"/>' +
      '<rect x="' + (x - w * .42) + '" y="' + (base - h - 16) + '" width="' + w * .84 + '" height="18" rx="5" fill="#16161a" stroke="' + PL + '.6)"/>' +
      '<path d="M' + (x - w / 2 + 8) + ' ' + (base - h + 14) + ' V' + (base - 12) + '" stroke="' + W + '.45)" stroke-width="2.2" stroke-linecap="round"/>';
    if (label) o += '<rect x="' + (x - w * .36) + '" y="' + (base - h * .62) + '" width="' + w * .72 + '" height="' + h * .26 + '" rx="5" fill="#0c0c0f" stroke="' + W + '.18)"/>' + txt(x, base - h * .62 + h * .17, label, Math.max(9, w * .13), PL + '.95)', 700, 'middle');
    return o;
  }
  function seedsAt(list) { return list.map(function (s) { return '<ellipse cx="' + s[0] + '" cy="' + s[1] + '" rx="4.2" ry="2.3" transform="rotate(' + s[2] + ' ' + s[0] + ' ' + s[1] + ')" fill="#2a1420" stroke="' + PL + '.45)" stroke-width=".8"/>'; }).join(''); }

  // ----- Flat vector set for the Hijama demos (pink line + gold detail) -----
  var AU = '#d4b26a', AUS = '#ecd59c';
  function cupV(g, x, base, r, h) {
    var top = base - h, sh = base - h * .52, vw = r * .3, vh = Math.max(7, h * .09);
    var dome = 'M' + (x - r) + ' ' + base + ' L' + (x - r) + ' ' + sh + ' Q' + (x - r) + ' ' + top + ' ' + x + ' ' + top + ' Q' + (x + r) + ' ' + top + ' ' + (x + r) + ' ' + sh + ' L' + (x + r) + ' ' + base + ' Z';
    var o = '<ellipse cx="' + x + '" cy="' + (base + 3) + '" rx="' + r * 1.25 + '" ry="' + r * .14 + '" fill="#000" opacity=".55"/>' + glow(g, x, base + 2, r * 1.5, r * .22) +
      '<path d="' + dome + '" fill="#151117"/>' +
      '<path d="M' + x + ' ' + (top + 2) + ' Q' + (x + r - 2) + ' ' + (top + 2) + ' ' + (x + r - 2) + ' ' + sh + ' L' + (x + r - 2) + ' ' + (base - 2) + ' L' + (x + r * .55) + ' ' + (base - 2) + ' L' + (x + r * .55) + ' ' + sh + ' Q' + (x + r * .55) + ' ' + (top + h * .12) + ' ' + x + ' ' + (top + 2) + ' Z" fill="' + PK + '.13)"/>' +
      '<path d="' + dome + '" fill="none" stroke="' + PL + '.9)" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M' + (x - r * .62) + ' ' + (base - h * .16) + ' L' + (x - r * .62) + ' ' + (sh + h * .02) + ' Q' + (x - r * .6) + ' ' + (top + h * .16) + ' ' + (x - r * .18) + ' ' + (top + h * .07) + '" fill="none" stroke="' + W + '.42)" stroke-width="1.4" stroke-linecap="round"/>' +
      '<rect x="' + (x - r - 1) + '" y="' + (base - r * .16) + '" width="' + (2 * r + 2) + '" height="' + r * .16 + '" rx="' + r * .06 + '" fill="url(#' + g + 'au)"/>' +
      '<rect x="' + (x - vw / 2) + '" y="' + (top - vh + 1) + '" width="' + vw + '" height="' + vh + '" rx="2" fill="#1b1519" stroke="' + AU + '" stroke-width="1"/>' +
      '<rect x="' + (x - vw * .7) + '" y="' + (top - vh - 3) + '" width="' + vw * 1.4 + '" height="4" rx="2" fill="url(#' + g + 'au)"/>';
    if (r >= 38) { var cy = base - h * .4, sr = r * .2; o += '<g fill="none" stroke="' + AU + '" stroke-opacity=".75" stroke-width="1"><rect x="' + (x - sr * .7) + '" y="' + (cy - sr * .7) + '" width="' + sr * 1.4 + '" height="' + sr * 1.4 + '"/><rect x="' + (x - sr * .7) + '" y="' + (cy - sr * .7) + '" width="' + sr * 1.4 + '" height="' + sr * 1.4 + '" transform="rotate(45 ' + x + ' ' + cy + ')"/></g>'; }
    return o;
  }
  function jarV(g, x, base, w, h, label, fillTop) {
    var o = '<ellipse cx="' + x + '" cy="' + (base + 3) + '" rx="' + w * .62 + '" ry="' + w * .08 + '" fill="#000" opacity=".55"/>' +
      '<rect x="' + (x - w / 2) + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="' + w * .16 + '" fill="#151117" stroke="' + PL + '.8)" stroke-width="1.5"/>' +
      '<path d="M' + (x - w / 2 + 5) + ' ' + (base - h * fillTop) + ' H' + (x + w / 2 - 5) + ' V' + (base - 5 - w * .08) + ' Q' + (x + w / 2 - 5) + ' ' + (base - 5) + ' ' + (x + w / 2 - 5 - w * .08) + ' ' + (base - 5) + ' H' + (x - w / 2 + 5 + w * .08) + ' Q' + (x - w / 2 + 5) + ' ' + (base - 5) + ' ' + (x - w / 2 + 5) + ' ' + (base - 5 - w * .08) + ' Z" fill="' + PK + '.26)"/>' +
      '<path d="M' + (x - w / 2 + 5) + ' ' + (base - h * fillTop) + ' H' + (x + w / 2 - 5) + '" stroke="' + PL + '.7)" stroke-width="1"/>' +
      '<rect x="' + (x - w * .44) + '" y="' + (base - h - 15) + '" width="' + w * .88 + '" height="16" rx="4" fill="url(#' + g + 'au)"/>' +
      '<path d="M' + (x - w * .44 + 4) + ' ' + (base - h - 7) + ' H' + (x + w * .44 - 4) + '" stroke="#7a5a26" stroke-opacity=".6" stroke-width="1"/>' +
      '<path d="M' + (x - w / 2 + 8) + ' ' + (base - h + 12) + ' V' + (base - h * .3) + '" stroke="' + W + '.4)" stroke-width="1.4" stroke-linecap="round"/>';
    if (label) {
      var two = label.indexOf(' ') > 0 && label.length > 8, parts = two ? label.split(' ') : [label], fs = two ? Math.max(8, w * .12) : Math.max(9, w * .13), lh = h * (two ? .34 : .26);
      o += '<rect x="' + (x - w * .4) + '" y="' + (base - h * .66) + '" width="' + w * .8 + '" height="' + lh + '" rx="4" fill="#0c0a0d" stroke="' + AU + '" stroke-opacity=".8"/>';
      parts.forEach(function (p, i) { o += txt(x, base - h * .66 + (two ? lh * .42 + i * fs * 1.1 : lh * .65), p, fs, AUS, 700, 'middle'); });
    }
    return o;
  }
  function archV(cx, base, w, top) {
    var l = cx - w / 2, r = cx + w / 2, sh = top + w * .55;
    return '<path d="M' + l + ' ' + base + ' V' + sh + ' Q' + l + ' ' + (top + w * .14) + ' ' + cx + ' ' + top + ' Q' + r + ' ' + (top + w * .14) + ' ' + r + ' ' + sh + ' V' + base + '" fill="' + PK + '.06)" stroke="' + PL + '.7)" stroke-width="2"/>' +
      '<path d="M' + (l + 16) + ' ' + base + ' V' + (sh + 6) + ' Q' + (l + 16) + ' ' + (top + w * .17 + 10) + ' ' + cx + ' ' + (top + 24) + ' Q' + (r - 16) + ' ' + (top + w * .17 + 10) + ' ' + (r - 16) + ' ' + (sh + 6) + ' V' + base + '" fill="none" stroke="' + AU + '" stroke-opacity=".7" stroke-width="1.2"/>';
  }
  function sparkV(x, y, s, gold) { return '<path d="M' + x + ' ' + (y - s) + ' L' + (x + s * .28) + ' ' + (y - s * .28) + ' L' + (x + s) + ' ' + y + ' L' + (x + s * .28) + ' ' + (y + s * .28) + ' L' + x + ' ' + (y + s) + ' L' + (x - s * .28) + ' ' + (y + s * .28) + ' L' + (x - s) + ' ' + y + ' L' + (x - s * .28) + ' ' + (y - s * .28) + ' Z" fill="' + (gold ? AUS : W + '.75)') + '"/>'; }
  function dishV(x, y, rx, seeds) {
    return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="' + rx + '" ry="' + rx * .22 + '" fill="#151117" stroke="' + AU + '" stroke-opacity=".8" stroke-width="1.2"/>' + seedsAt(seeds);
  }
  var cN = 0;
  function crescent(cx, cy, r) { var id = 'cres' + (++cN) + '_' + n; return '<mask id="' + id + '"><rect x="' + (cx - r - 2) + '" y="' + (cy - r - 2) + '" width="' + (2 * r + 4) + '" height="' + (2 * r + 4) + '" fill="#000"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff"/><circle cx="' + (cx + r * .36) + '" cy="' + (cy - r * .36) + '" r="' + r * .86 + '" fill="#000"/></mask><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#ecd59c" fill-opacity=".95" mask="url(#' + id + ')" style="filter:drop-shadow(0 0 ' + Math.max(4, r * .35) + 'px rgba(212,178,106,.75))"/>'; }
  var DM = {
    contact: function (g) {
      var o = '<line x1="40" y1="400" x2="580" y2="400" stroke="' + W + '.08)"/>' + glow(g, 300, 240, 220, 150) + crescent(470, 92, 30) +
        sparkV(524, 64, 8, 1) + '<path d="M110 120 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="' + PL + '.8)"/>' +
        '<rect x="200" y="60" width="200" height="340" rx="30" fill="#0e0e12" stroke="' + PL + '.7)" stroke-width="2"/><rect x="214" y="78" width="172" height="304" rx="20" fill="#0b141a"/>' +
        '<rect x="214" y="78" width="172" height="40" rx="20" fill="#1f2c34"/>' + wa(236, 98, 10) + txt(254, 102, 'Umm Aishah', 11, '#fff', 700) +
        '<rect x="226" y="132" width="120" height="44" rx="10" fill="#005c4b"/>' + bar(236, 146, 96, .55) + bar(236, 160, 70, .4) +
        '<rect x="246" y="188" width="128" height="58" rx="10" fill="#1f2c34" stroke="' + PL + '.5)"/>' + bar(256, 202, 100, .5) + bar(256, 216, 84, .35) + bar(256, 230, 60, .35) +
        '<rect x="226" y="258" width="110" height="30" rx="10" fill="#005c4b"/>' + bar(236, 270, 86, .5) + txt(328, 284, '✓✓', 8, '#53bdeb', 700, 'end');
      o += card(g, 40, 170, 140, 70, 14) + txt(58, 196, 'Mobile', 10, '#ecd59c', 700) + txt(58, 220, '07700 900123', 12, '#fff', 600);
      o += card(g, 420, 230, 160, 70, 14) + txt(438, 256, 'Email', 10, '#ecd59c', 700) + txt(438, 280, 'salam@…', 12, '#fff', 600);
      o += cupV(g, 110, 400, 30, 70) + cupV(g, 500, 400, 36, 84) + seedsAt([[80, 410, 20], [470, 410, -20], [540, 406, 30]]);
      return o;
    },
    blog: function (g) {
      function lantern(x, top, len, sc) {
        var y = top + len, w = 22 * sc, h = 46 * sc;
        return '<line x1="' + x + '" y1="' + top + '" x2="' + x + '" y2="' + y + '" stroke="' + PL + '.45)" stroke-width="1"/>' + glow(g, x, y + h * .55, w * 2.4, w * 2.4) +
          '<path d="M' + (x - w * .35) + ' ' + y + ' H' + (x + w * .35) + ' L' + (x + w * .5) + ' ' + (y + h * .18) + ' H' + (x - w * .5) + ' Z" fill="url(#' + g + 'au)"/>' +
          '<path d="M' + (x - w * .5) + ' ' + (y + h * .18) + ' Q' + (x - w * .75) + ' ' + (y + h * .55) + ' ' + (x - w * .4) + ' ' + (y + h * .9) + ' H' + (x + w * .4) + ' Q' + (x + w * .75) + ' ' + (y + h * .55) + ' ' + (x + w * .5) + ' ' + (y + h * .18) + ' Z" fill="' + PK + '.35)" stroke="' + PL + '.85)" stroke-width="1.2"/>' +
          '<ellipse cx="' + x + '" cy="' + (y + h * .55) + '" rx="' + w * .18 + '" ry="' + h * .2 + '" fill="#fff" opacity=".85"/>' +
          '<path d="M' + (x - w * .3) + ' ' + (y + h * .9) + ' H' + (x + w * .3) + ' L' + x + ' ' + (y + h * 1.12) + ' Z" fill="url(#' + g + 'au)"/>';
      }
      var o = '<line x1="30" y1="400" x2="590" y2="400" stroke="' + W + '.08)"/>' + glow(g, 300, 250, 220, 140) +
        '<path d="M300 120 L230 40 M300 120 L300 20 M300 120 L370 40 M300 120 L180 80 M300 120 L420 80" stroke="' + PL + '.12)" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M200 400 L400 300 M400 400 L200 300" stroke="#d4b26a" stroke-width="6" stroke-linecap="round"/><path d="M200 400 L400 300 M400 400 L200 300" stroke="#0c0c0f" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M300 296 C260 270 190 268 140 282 L150 150 C200 136 262 140 300 168 Z" fill="#141418" stroke="' + W + '.28)" stroke-width="1.4"/>' +
        '<path d="M300 296 C340 270 410 268 460 282 L450 150 C400 136 338 140 300 168 Z" fill="' + PK + '.16)" stroke="' + PL + '.85)" stroke-width="1.6"/>' +
        '<path d="M300 168 V296" stroke="#d4b26a" stroke-width="1.6"/>';
      for (var i = 0; i < 5; i++) { o += '<path d="M' + (168) + ' ' + (180 + i * 18) + ' Q220 ' + (172 + i * 18) + ' 282 ' + (190 + i * 18) + '" stroke="' + W + '.18)" stroke-width="4" fill="none" stroke-linecap="round"/>'; o += '<path d="M318 ' + (190 + i * 18) + ' Q380 ' + (172 + i * 18) + ' 432 ' + (180 + i * 18) + '" stroke="' + PL + '.45)" stroke-width="4" fill="none" stroke-linecap="round"/>'; }
      o += crescent(300, 72, 20) + lantern(80, 0, 110, 1.1) + lantern(530, 0, 80, .95) +
        card(g, 450, 230, 130, 74, 12) + txt(466, 256, 'Sunnah days', 11, '#ecd59c', 700) + txt(466, 276, '17 · 19 · 21', 13, PL + '.95)', 700) + tick(560, 252, 7) +
        card(g, 26, 250, 120, 64, 12) + txt(42, 274, 'Aftercare', 11, '#ecd59c', 700) + bar(42, 290, 80, .3) +
        cupV(g, 486, 400, 26, 60) + cupV(g, 112, 400, 30, 70);
      [[230, 120, .8], [380, 110, 1], [440, 60, .7], [150, 70, .6]].forEach(function (p) { var r = 7 * p[2]; o += '<path d="M' + p[0] + ' ' + (p[1] - r) + ' l' + r * .35 + ' ' + r * .65 + ' ' + r * .65 + ' ' + r * .35 + ' -' + r * .65 + ' ' + r * .35 + ' -' + r * .35 + ' ' + r * .65 + ' -' + r * .35 + ' -' + r * .65 + ' -' + r * .65 + ' -' + r * .35 + ' ' + r * .65 + ' -' + r * .35 + 'z" fill="' + W + '.75)"/>'; });
      return o;
    },
    about: function (g) {
      function lantern(x, top, len, sc) {
        var y = top + len, w = 22 * sc, h = 46 * sc;
        return '<line x1="' + x + '" y1="' + top + '" x2="' + x + '" y2="' + y + '" stroke="' + PL + '.45)" stroke-width="1"/>' + glow(g, x, y + h * .55, w * 2.4, w * 2.4) +
          '<path d="M' + (x - w * .35) + ' ' + y + ' H' + (x + w * .35) + ' L' + (x + w * .5) + ' ' + (y + h * .18) + ' H' + (x - w * .5) + ' Z" fill="url(#' + g + 'au)"/>' +
          '<path d="M' + (x - w * .5) + ' ' + (y + h * .18) + ' Q' + (x - w * .75) + ' ' + (y + h * .55) + ' ' + (x - w * .4) + ' ' + (y + h * .9) + ' H' + (x + w * .4) + ' Q' + (x + w * .75) + ' ' + (y + h * .55) + ' ' + (x + w * .5) + ' ' + (y + h * .18) + ' Z" fill="' + PK + '.35)" stroke="' + PL + '.85)" stroke-width="1.2"/>' +
          '<ellipse cx="' + x + '" cy="' + (y + h * .55) + '" rx="' + w * .18 + '" ry="' + h * .2 + '" fill="#fff" opacity=".85"/>' +
          '<path d="M' + (x - w * .3) + ' ' + (y + h * .9) + ' H' + (x + w * .3) + ' L' + x + ' ' + (y + h * 1.12) + ' Z" fill="url(#' + g + 'au)"/>';
      }
      var o = '<line x1="30" y1="400" x2="590" y2="400" stroke="' + W + '.08)"/>' + glow(g, 300, 260, 190, 150) +
        '<path d="M170 400 V196 Q170 74 300 30 Q430 74 430 196 V400" fill="' + PK + '.07)" stroke="' + PL + '.75)" stroke-width="2.2"/>' +
        '<path d="M194 400 V204 Q194 98 300 60 Q406 98 406 204 V400" fill="none" stroke="' + AU + '" stroke-opacity=".7" stroke-width="1.2"/>' +
        '<path d="M216 400 V212 Q216 120 300 88 Q384 120 384 212 V400" fill="none" stroke="' + PK + '.16)" stroke-width="1" stroke-dasharray="2 6"/>' +
        star(300, 172, 52, .22) + crescent(300, 172, 26) +
        lantern(96, 0, 120, 1.15) + lantern(504, 0, 86, 1) + lantern(560, 0, 170, .8) +
        cupV(g, 232, 400, 40, 92) + cupV(g, 368, 400, 40, 92) + cupV(g, 300, 400, 60, 140) +
        jarV(g, 488, 400, 70, 92, 'Habbat Sawda', .6) +
        seedsAt([[150, 408, 20], [166, 414, -15], [420, 410, 30], [436, 404, -20], [540, 410, 10]]);
      [[120, 250, 1], [470, 300, .7], [250, 60, .6], [360, 40, .8], [540, 230, .6]].forEach(function (p) { var r = 7 * p[2]; o += '<path d="M' + p[0] + ' ' + (p[1] - r) + ' l' + r * .35 + ' ' + r * .65 + ' ' + r * .65 + ' ' + r * .35 + ' -' + r * .65 + ' ' + r * .35 + ' -' + r * .35 + ' ' + r * .65 + ' -' + r * .35 + ' -' + r * .65 + ' -' + r * .65 + ' -' + r * .35 + ' ' + r * .65 + ' -' + r * .35 + 'z" fill="' + W + '.75)"/>'; });
      return o;
    },
    home: function (g) {
      var o = '<line x1="40" y1="392" x2="580" y2="392" stroke="' + W + '.1)"/>' + glow(g, 330, 300, 200, 120) + star(330, 210, 150, .1) +
        archV(330, 392, 300, 70) + crescent(330, 46, 16) +
        cupV(g, 238, 392, 52, 124) + cupV(g, 432, 392, 44, 104) + cupV(g, 335, 392, 70, 176) +
        dishV(520, 394, 40, [[506, 390, 10], [520, 386, -20], [534, 391, 30], [514, 396, 45], [530, 397, -10]]) +
        dishV(130, 394, 34, [[118, 390, 20], [132, 386, -15], [144, 392, 40]]);
      [[150, 140, 7, 1], [520, 120, 8, 0], [470, 70, 5, 1], [200, 80, 5, 0], [560, 230, 5, 1]].forEach(function (p) { o += sparkV(p[0], p[1], p[2], p[3]); });
      return o;
    },
    treatments: function (g) {
      var o = '<line x1="40" y1="392" x2="580" y2="392" stroke="' + W + '.1)"/>' + glow(g, 310, 300, 220, 120) + star(310, 200, 150, .1) +
        archV(310, 392, 270, 80) + crescent(310, 52, 15) +
        jarV(g, 160, 392, 92, 124, 'Honey', .7) + cupV(g, 310, 392, 68, 172) + jarV(g, 452, 392, 72, 94, 'Habbat Sawda', .55) +
        dishV(540, 394, 40, [[524, 390, 10], [538, 386, -20], [552, 391, 30], [530, 396, 45], [548, 397, -10]]);
      [[120, 120, 7, 1], [500, 110, 8, 0], [440, 60, 5, 1], [190, 70, 5, 0]].forEach(function (p) { o += sparkV(p[0], p[1], p[2], p[3]); });
      return o;
    },
    aftercare: function (g) {
      var o = '<line x1="30" y1="392" x2="590" y2="392" stroke="' + W + '.1)"/>' + glow(g, 300, 330, 220, 90) + star(250, 230, 140, .08) +
        '<ellipse cx="130" cy="395" rx="56" ry="7" fill="#000" opacity=".55"/>' +
        '<path d="M80 230 L92 392 H168 L180 230 Z" fill="#151117" stroke="' + PL + '.85)" stroke-width="1.5" stroke-linejoin="round"/><path d="M86 292 L93 386 H167 L174 292 Z" fill="' + PK + '.22)"/><path d="M86 292 H174" stroke="' + PL + '.7)"/>' +
        '<path d="M80 230 H180" stroke="url(#' + g + 'au)" stroke-width="3" stroke-linecap="round"/><path d="M98 250 L105 370" stroke="' + W + '.4)" stroke-width="1.4" stroke-linecap="round"/>' +
        cupV(g, 290, 392, 58, 150) + jarV(g, 420, 392, 84, 112, 'Honey', .72) + cupV(g, 528, 392, 30, 74) +
        seedsAt([[230, 404, 20], [246, 410, -15], [470, 404, 40], [486, 410, -20], [560, 404, 10]]);
      o += card(g, 400, 66, 160, 140, 14) + '<path d="M414 67 H546" stroke="' + AU + '" stroke-opacity=".7"/>' + txt(420, 96, 'Aftercare', 12, AUS, 700);
      for (var i = 0; i < 4; i++) o += tick(428, 120 + i * 22, 7) + bar(442, 116 + i * 22, 90 - (i % 2) * 22, .2);
      o += crescent(330, 90, 16) + sparkV(120, 120, 8, 1) + sparkV(360, 150, 5, 0) + sparkV(250, 70, 5, 1);
      return o;
    },
    book: function (g) {
      var o = glow(g, 300, 400, 230, 26) + crescent(470, 110, 46) + sparkV(524, 68, 8, 1) + sparkV(400, 70, 5, 0) +
        card(g, 80, 130, 340, 250, 18) + txt(108, 168, 'Jumada II', 16, '#ecd59c', 700) + '<path d="M108 178 H392" stroke="#d4b26a" stroke-opacity=".45"/>' + txt(392, 168, '1448', 13, W + '.5)', 600, 'end');
      var d = 1;
      for (var r = 0; r < 4; r++) for (var c = 0; c < 7; c++) {
        var x = 108 + c * 42, y = 186 + r * 44, sun = d === 17 || d === 19 || d === 21;
        o += '<rect x="' + x + '" y="' + y + '" width="34" height="34" rx="9" fill="' + (sun ? PK + '.9)' : W + '.05)') + '"' + (sun ? '' : ' stroke="' + W + '.08)"') + '/>' + txt(x + 17, y + 22, String(d), 11, sun ? '#fff' : W + '.45)', sun ? 700 : 500, 'middle');
        d++;
      }
      return o + pill(440, 300, 130, 32, 'Book 17th', true) + '<line x1="60" y1="440" x2="590" y2="440" stroke="' + W + '.08)"/>' + cupV(g, 446, 440, 30, 70) + cupV(g, 510, 440, 40, 96) + cupV(g, 566, 440, 22, 52) + seedsAt([[410, 450, 20], [424, 455, -15], [480, 452, 30]]);
    }
  };
  function niqabi(g) {
    return '<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax meet" class="ph-art" aria-hidden="true">' + defs(g) +
      '<circle cx="200" cy="230" r="190" fill="url(#' + g + 'bg)"/>' + star(200, 200, 150, .09) +
      '<path d="M100 500 V210 Q100 95 200 58 Q300 95 300 210 V500" fill="' + PK + '.05)" stroke="' + PL + '.6)" stroke-width="1.6"/>' +
      '<path d="M116 500 V214 Q116 112 200 78 Q284 112 284 214 V500" fill="none" stroke="' + AU + '" stroke-opacity=".7" stroke-width="1.1"/>' +
      crescent(200, 40, 12) + sparkV(140, 110, 5, 1) + sparkV(262, 96, 4, 0) +
      // abaya
      '<path d="M70 500 C76 410 118 356 200 344 C282 356 324 410 330 500 Z" fill="#141117"/>' +
      '<path d="M200 344 C282 356 324 410 330 500" fill="none" stroke="' + PL + '.85)" stroke-width="1.8" stroke-linecap="round"/>' +
      '<path d="M200 344 C118 356 76 410 70 500" fill="none" stroke="' + W + '.14)" stroke-width="1.2"/>' +
      '<path d="M150 380 C142 420 140 460 142 500 M252 382 C262 420 264 460 262 500" fill="none" stroke="' + W + '.06)" stroke-width="1.2"/>' +
      // khimar
      '<path d="M200 118 C148 118 126 160 126 206 C126 256 138 298 108 356 C156 378 244 378 292 356 C262 298 274 256 274 206 C274 160 252 118 200 118 Z" fill="#1a161d"/>' +
      '<path d="M200 118 C252 118 274 160 274 206 C274 256 262 298 292 356" fill="none" stroke="' + PL + '.95)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M200 118 C148 118 126 160 126 206" fill="none" stroke="' + W + '.2)" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M108 356 C156 378 244 378 292 356" fill="none" stroke="' + W + '.1)" stroke-width="1.2"/>' +
      // face opening + niqab
      '<path d="M156 176 C156 160 176 150 200 150 C224 150 244 160 244 176 L244 222 L156 222 Z" fill="#0d0b0e"/>' +
      '<path d="M152 214 C152 268 172 312 200 326 C228 312 248 268 248 214 Z" fill="#121014" stroke="' + W + '.1)" stroke-width="1"/>' +
      '<path d="M152 214 H248" stroke="url(#' + g + 'au)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M166 194 Q200 184 234 194" fill="none" stroke="' + PL + '.5)" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M200 226 V318" stroke="' + W + '.06)" stroke-width="1"/>' +
      '<circle cx="200" cy="362" r="4.5" fill="url(#' + g + 'au)"/>' +
      cupV(g, 200, 458, 40, 84) +
      '</svg>';
  }
  DM.post = DM.book;
  function dmSvg(sub) { var g = 'dm' + (++n); return '<svg viewBox="0 0 600 480" aria-hidden="true">' + defs(g) + '<circle cx="320" cy="250" r="230" fill="url(#' + g + 'bg)"/>' + DM[sub](g) + '</svg>'; }

  // ----- Demo content art: back silhouette with cups, gallery scenes -----
  function torso(g) {
    return '<linearGradient id="' + g + 'sk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b1b21"/><stop offset=".6" stop-color="#0e0e12"/><stop offset="1" stop-color="#2a0c1c"/></linearGradient>' +
      '<path d="M70 300 C72 210 104 162 150 146 C168 128 180 112 200 112 C220 112 232 128 250 146 C296 162 328 210 330 300 Z" fill="url(#' + g + 'sk)"/>' +
      '<path d="M250 146 C296 162 328 210 330 300" fill="none" stroke="' + PL + '.8)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M150 146 C104 162 72 210 70 300" fill="none" stroke="' + W + '.16)" stroke-width="1.4"/>' +
      '<path d="M200 130 V300" stroke="' + W + '.06)" stroke-width="1.4"/>';
  }
  function topCup(x, y, r, drop) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 6) + '" fill="' + PK + '.12)"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="rgba(255,255,255,.08)" stroke="' + PL + '.85)" stroke-width="1.6"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 2.5) + '" fill="none" stroke="#d4b26a" stroke-opacity=".75" stroke-width="1"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + r * .55 + '" fill="none" stroke="' + W + '.3)"/><circle cx="' + x + '" cy="' + y + '" r="' + r * .2 + '" fill="#ecd59c" stroke="#a8823e"/>' +
      '<path d="M' + (x - r * .62) + ' ' + (y - r * .3) + ' A' + r * .7 + ' ' + r * .7 + ' 0 0 1 ' + (x - r * .1) + ' ' + (y - r * .7) + '" fill="none" stroke="' + W + '.6)" stroke-width="1.6" stroke-linecap="round"/>' +
      (drop ? '<path d="M' + x + ' ' + (y + r + 6) + ' q-4 7 0 10 q4 -3 0 -10z" fill="' + PK + '.85)"/>' : '');
  }
  function sv(g, inner) { return '<svg class="ph-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + defs(g) + '<circle cx="200" cy="170" r="170" fill="url(#' + g + 'bg)"/>' + star(200, 160, 150, .08) + inner + '</svg>'; }
  function svcTag(t) { var w = t.length * 7.6 + 34; return '<g transform="translate(22 24)"><path d="M10 0 l2.9 4.3 5 1 -3.5 3.7 .6 5 -5 -2.2 -5 2.2 .6 -5 -3.5 -3.7 5 -1z" fill="#ff1493" transform="translate(0 -1)" style="filter:drop-shadow(0 0 4px rgba(255,20,147,.9))"/><text x="26" y="11" font-family="Inter, system-ui, sans-serif" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="#ff8cc6">' + t.toUpperCase() + '</text><path d="M26 19 H' + w + '" stroke="rgba(255,20,147,.6)" stroke-width="1"/></g>'; }
  var SVC = {
    wet: function (g) { return sv(g, torso(g) + topCup(200, 168, 17, true) + topCup(162, 200, 15, true) + topCup(238, 200, 15, true) + topCup(182, 240, 13, true) + topCup(218, 240, 13, true) + svcTag('Sunnah points')); },
    recovery: function (g) { return sv(g, torso(g) + topCup(140, 186, 15) + topCup(260, 186, 15) + topCup(118, 232, 14) + topCup(282, 232, 14) + topCup(200, 210, 13) +
      '<path d="M96 180 q-14 20 0 40 M304 180 q14 20 0 40" fill="none" stroke="' + PL + '.6)" stroke-width="1.6" stroke-dasharray="3 5"/>' + svcTag('Shoulders')); },
    detox: function (g) { var o = torso(g); [170, 230].forEach(function (x) { [178, 220, 262].forEach(function (y) { o += topCup(x, y, 12); }); });
      return sv(g, o + '<path d="M140 150 C120 200 150 240 130 290 M260 150 C280 200 250 240 270 290" fill="none" stroke="' + PL + '.5)" stroke-width="1.4" stroke-dasharray="2 6"/>' + sprig(352, 290, 372, 220, 350, 160, 5, 12) + svcTag('Full back')); },
    dry: function (g) { return sv(g, torso(g) + topCup(200, 180, 17) + topCup(158, 222, 15) + topCup(242, 222, 15) + svcTag('No incisions')); },
    pain: function (g) { return sv(g, torso(g) + '<ellipse cx="200" cy="262" rx="78" ry="30" fill="' + PK + '.22)"/><ellipse cx="200" cy="262" rx="100" ry="40" fill="none" stroke="' + PL + '.35)" stroke-dasharray="3 6"/>' +
      topCup(168, 258, 14) + topCup(232, 258, 14) + topCup(200, 214, 12) + svcTag('Lower back')); }
  };
  var GAL = [
    function (g) { // kit flat-lay
      return sv(g, '<rect x="40" y="56" width="320" height="200" rx="18" fill="#141418" stroke="' + W + '.12)"/><path d="M40 96 H360 M40 216 H360" stroke="' + W + '.05)"/>' +
        topCup(110, 120, 26) + topCup(170, 108, 18) + topCup(96, 190, 18) +
        '<path d="M230 96 q-8 -18 6 -22 q2 -16 14 -12 q6 -14 16 -6 q10 -8 14 8 l4 54 q0 18 -18 22 h-22 q-16 0 -18 -18z" fill="#1e1e24" stroke="' + PL + '.55)"/>' +
        '<rect x="280" y="150" width="34" height="74" rx="10" fill="url(#' + g + 'cg)" stroke="' + W + '.28)"/><rect x="288" y="138" width="18" height="16" rx="4" fill="url(#' + g + 'au)"/><rect x="284" y="186" width="26" height="30" rx="5" fill="' + PK + '.25)"/>' +
        '<rect x="160" y="170" width="88" height="54" rx="8" fill="#0c0c0f" stroke="#d4b26a" stroke-opacity=".8"/>' + txt(204, 194, 'Sterile', 11, '#ecd59c', 700, 'middle') + txt(204, 210, 'single-use', 10, W + '.55)', 500, 'middle') +
        seedsAt([[90, 236, 10], [104, 240, -20], [118, 234, 30], [132, 240, 5]]));
    },
    function (g) { // home set-up
      return sv(g, '<line x1="20" y1="250" x2="380" y2="250" stroke="' + W + '.1)"/>' +
        '<rect x="70" y="170" width="230" height="26" rx="10" fill="#1a1a20" stroke="' + PL + '.6)"/><rect x="70" y="160" width="230" height="14" rx="6" fill="' + PK + '.25)"/>' +
        '<path d="M96 196 L84 250 M274 196 L286 250 M112 196 L124 250 M258 196 L246 250" stroke="' + W + '.25)" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M330 250 V120 M310 120 H350 L340 92 H320 Z" fill="' + PK + '.15)" stroke="#d4b26a"/>' + glow(g, 330, 132, 40, 26) +
        '<rect x="96" y="132" width="90" height="28" rx="8" fill="#0c0c0f" stroke="' + W + '.18)"/>' + topCup(118, 146, 9) + topCup(142, 146, 9) + topCup(166, 146, 9) +
        sprig(40, 250, 30, 200, 50, 150, 5, 12));
    },
    function (g) { // aftercare message on phone
      return sv(g, card(g, 130, 24, 140, 256, 24) + bar(178, 38, 44, .2, 6) + wa(156, 70, 11) + bar(174, 64, 70, .5, 7) +
        '<rect x="146" y="96" width="108" height="66" rx="10" fill="' + PK + '.16)" stroke="' + PL + '.45)"/>' + bar(156, 108, 86, .55) + bar(156, 122, 70, .55) + bar(156, 136, 80, .55) + txt(246, 156, '✓✓', 9, '#53bdeb', 700, 'end') +
        '<rect x="146" y="172" width="92" height="40" rx="10" fill="' + W + '.07)" stroke="' + W + '.12)"/>' + bar(156, 186, 66, .3) + bar(156, 198, 44, .3) +
        pill(146, 226, 108, 26, 'Aftercare', true) + sprig(320, 286, 340, 200, 312, 130, 6, 13) + topCup(70, 230, 22) + topCup(96, 186, 14));
    }
  ];

  var SEC = {
    extras: function (g) {
      var o = glow(g, 300, 400, 230, 24) + card(g, 200, 150, 200, 150, 18, true) + bar(224, 176, 90, .5, 10) + bar(224, 196, 140, .14) + bar(224, 210, 110, .14) + pill(224, 240, 96, 26, 'Your site', true);
      [[60, 60, 'Landing page'], [440, 60, 'SEO setup'], [60, 330, '+1 page'], [440, 330, 'Google Business']].forEach(function (c) {
        var x = c[0], y = c[1], cx = x + 50, cy = y + 22;
        o += '<path d="M' + cx + ' ' + cy + ' L300 225" stroke="' + PL + '.5)" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round"/>';
        o += card(g, x, y, 130, 44, 12) + '<circle cx="' + (x + 22) + '" cy="' + (y + 22) + '" r="10" fill="' + PK + '.9)"/><path d="M' + (x + 17) + ' ' + (y + 22) + ' h10 M' + (x + 22) + ' ' + (y + 17) + ' v10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' + txt(x + 40, y + 27, c[2], 12, '#fff', 600);
      });
      return o;
    },
    web: function (g) {
      var o = glow(g, 300, 400, 250, 24) + card(g, 40, 50, 360, 250, 16) + '<line x1="40" y1="82" x2="400" y2="82" stroke="' + W + '.1)"/><circle cx="60" cy="66" r="4" fill="' + W + '.2)"/><circle cx="74" cy="66" r="4" fill="' + W + '.2)"/><circle cx="88" cy="66" r="4" fill="' + W + '.2)"/>' +
        bar(66, 108, 170, .55, 13) + bar(66, 130, 130, .55, 13) + bar(66, 160, 200, .14) + bar(66, 174, 160, .14) + pill(66, 198, 120, 28, 'Book now', true) + bar(66, 250, 96, .08, 30) + bar(170, 250, 96, .08, 30) + bar(274, 250, 96, .08, 30) +
        card(g, 330, 150, 230, 140, 14) + txt(350, 176, 'GA4 · Bookings', 12, W + '.75)', 600) +
        '<path d="M352 262 L392 246 L430 252 L470 222 L510 210 L540 186" fill="none" stroke="' + PL + '.95)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M352 262 L392 246 L430 252 L470 222 L510 210 L540 186 V276 H352Z" fill="' + PK + '.12)"/>' +
        '<rect x="300" y="318" width="200" height="30" rx="8" fill="#0c0c0f" stroke="' + PL + '.6)"/>' + txt(400, 338, 'utm_source=instagram', 11, PL + '.95)', 600, 'middle') +
        card(g, 70, 330, 200, 64, 14) + tick(98, 362, 12) + bar(120, 350, 120, .5, 8) + bar(120, 366, 90, .16);
      return o;
    },
    booking: function (g) {
      var o = glow(g, 300, 410, 260, 24) +
        card(g, 30, 110, 220, 230, 16) + txt(54, 140, 'Simple route', 12, W + '.6)', 600) + pill(54, 160, 172, 34, '', false) + wa(78, 177, 11) + bar(98, 173, 100, .5, 8) +
        '<rect x="54" y="214" width="150" height="40" rx="12" fill="' + W + '.07)" stroke="' + W + '.12)"/>' + bar(68, 228, 110, .3) + '<rect x="96" y="266" width="130" height="40" rx="12" fill="' + PK + '.14)" stroke="' + PL + '.4)"/>' + bar(110, 280, 96, .5) +
        '<circle cx="300" cy="225" r="26" fill="#0c0c0f" stroke="' + PL + '.8)" stroke-width="1.6"/>' + txt(300, 231, 'vs', 15, '#fff', 700, 'middle') +
        card(g, 350, 70, 220, 300, 16, true) + txt(374, 100, 'Appointment system', 12, PL + '.95)', 700);
      for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) { var on = (r === 1 && c === 2), off = (r === 0 && c === 4) || (r === 2 && c === 1); o += '<rect x="' + (374 + c * 36) + '" y="' + (118 + r * 34) + '" width="28" height="26" rx="7" fill="' + (on ? PK + '.9)' : off ? W + '.02)' : W + '.07)') + '"' + (off ? ' stroke="' + W + '.08)" stroke-dasharray="2 3"' : '') + '/>'; }
      o += '<rect x="374" y="262" width="172" height="38" rx="10" fill="#0c0c0f" stroke="' + W + '.15)"/>' + tick(394, 281, 9) + bar(410, 277, 110, .4) +
        '<rect x="374" y="310" width="172" height="38" rx="10" fill="#0c0c0f" stroke="' + W + '.15)"/>' + '<path d="M388 336 h12 M394 322 a6 6 0 0 1 6 6 v6 h-12 v-6 a6 6 0 0 1 6 -6z" fill="none" stroke="' + PL + '.95)" stroke-width="1.6"/>' + bar(410, 325, 96, .4);
      return o;
    }
  };
  function svg(page) {
    var g = 'ha' + (++n);
    return '<svg viewBox="0 0 600 480" aria-hidden="true">' + defs(g) +
      '<circle cx="320" cy="240" r="230" fill="url(#' + g + 'bg)"/>' + star(320, 230, 205, .12) + star(320, 230, 140, .07) +
      ART[page](g) + '</svg>';
  }
  if (typeof document === 'undefined') { module.exports = { svg: svg, pages: Object.keys(ART), cta: ctaSvg, ctas: Object.keys(CTA), dm: dmSvg, dms: Object.keys(DM), sec: function(k){var g='t'+(++n);return '<svg viewBox="0 0 600 420" aria-hidden="true">'+defs(g)+'<circle cx="300" cy="215" r="200" fill="url(#'+g+'bg)"/>'+star(300,210,180,.09)+SEC[k](g)+'</svg>';}, svc: function(k){return SVC[k]('t'+(++n));}, gal: function(i){return GAL[i]('t'+(++n));}, niqabi: function(){ return niqabi('nq' + (++n)); } }; return; }
  function split(box, artHtml, keep) {
    var copy = document.createElement('div'); copy.className = 'hs-copy';
    var kids = Array.prototype.slice.call(box.children);
    kids.forEach(function (k) { if (!keep || !k.matches(keep)) copy.appendChild(k); });
    var art = document.createElement('div'); art.className = 'hs-art'; art.innerHTML = artHtml;
    box.insertBefore(art, box.firstChild); box.insertBefore(copy, art);
    box.classList.add('hero-split');
  }
  document.querySelectorAll('.page:not(.dm) section.hero').forEach(function (h) {
    var pg = h.closest('.page'), name = pg && pg.getAttribute('data-page'), box = h.querySelector('.page-hero');
    if (!ART[name] || !box || h.querySelector('.hero-grid, .phone')) return;
    split(box, svg(name));
  });
  document.querySelectorAll('.page:not(.dm) section.cta').forEach(function (c) {
    var pg = c.closest('.page'), name = pg && pg.getAttribute('data-page'), box = c.querySelector('.container');
    if (!box || (!CTA[name] && !document.getElementById('cta-art-tpl'))) return;
    var copy = document.createElement('div'); copy.className = 'cta-copy';
    while (box.firstChild) copy.appendChild(box.firstChild);
    var art = document.createElement('div'); art.className = 'cta-art'; var tpl = document.getElementById('cta-art-tpl'); art.innerHTML = tpl ? tpl.innerHTML.replace(/cta(pk|sf|au|gl)|ctcr/g, function (m) { return m + '_' + name; }) : ctaSvg(name);
    box.appendChild(copy); box.appendChild(art); box.classList.add('cta-grid');
  });
  document.querySelectorAll('[data-page="demo-site"] [data-sub] > section.dm-hero').forEach(function (h) {
    var sub = h.parentNode.getAttribute('data-sub'), box = h.querySelector('.ms-intro, .ms-hero'), key = h.getAttribute('data-hero-art');
    if (!box || (!key && !DM[sub])) return;
    split(box, key ? thumbHtml(key) : dmSvg(sub), '.strip');
    var strip = box.querySelector('.strip'); if (strip) box.appendChild(strip);
  });
  document.querySelectorAll('.svc').forEach(function (s) {
    var id = (s.id || '').replace('svc-', ''), ph = s.querySelector('.ph');
    if (SVC[id] && ph) { ph.innerHTML = SVC[id]('sv' + (++n)); ph.classList.add('ph-ill'); }
  });
  document.querySelectorAll('.ph-row').forEach(function (row) { row.querySelectorAll('.ph').forEach(function (ph, i) { if (GAL[i]) { ph.innerHTML = GAL[i]('gl' + (++n)); ph.classList.add('ph-ill'); } }); });
  document.querySelectorAll('[data-sec]').forEach(function (d) { var k = d.getAttribute('data-sec'); var tp = document.getElementById('sec-' + k + '-tpl'); if (tp) { var u = 'x' + (++n); d.innerHTML = tp.innerHTML.replace(/ex(pk|sf|au|gl)/g, function (m) { return m + u; }); return; } if (SEC[k]) { var g = 'se' + (++n); d.innerHTML = '<svg viewBox="0 0 600 420" aria-hidden="true">' + defs(g) + '<circle cx="300" cy="215" r="200" fill="url(#' + g + 'bg)"/>' + star(300, 210, 180, .09) + SEC[k](g) + '</svg>'; } });
  document.querySelectorAll('[data-thumb]').forEach(function (d) { d.innerHTML = thumbHtml(d.getAttribute('data-thumb')); });
  function thumbHtml(key) {
    var k = key.split(':'), g = 'th' + (++n), html = '';
    if (k[0] === 'dm' && DM[k[1]]) html = dmSvg(k[1]);
    else if (k[0] === 'svc' && SVC[k[1]]) html = SVC[k[1]](g).replace('class="ph-art" ', '');
    else if (k[0] === 'gal' && GAL[+k[1]]) html = GAL[+k[1]](g).replace('class="ph-art" ', '');
    else if (k[0] === 'niq') html = niqabi(g).replace('class="ph-art" ', '').replace('xMidYMax meet', 'xMidYMid slice');
    return html;
  }
  document.querySelectorAll('[data-niqabi]').forEach(function (p) { p.insertAdjacentHTML('afterbegin', niqabi('nq' + (++n))); });
})();


(function () {
  var f = document.getElementById('ct-form'); if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = document.getElementById('ct-name').value.trim(), m = document.getElementById('ct-msg').value.trim();
    document.getElementById('ct-error').hidden = !!(n && m); if (!n || !m) return;
    document.getElementById('ct-preview').textContent = 'Assalamu alaikum, I’m ' + n + '.\nTopic: ' + document.getElementById('ct-topic').value + '\n\n' + m;
    document.getElementById('ct-done').hidden = false;
  });
})();

;

(function () {
  var root = document.querySelector('[data-page="demo-dash"]'); if (!root) return;
  function $(s) { return root.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var T = { wet: ['Wet cupping (Hijama)', 60], dry: ['Dry cupping', 40], recovery: ['Performance & recovery', 65], pain: ['Pain relief', 65], detox: ['Detox & reset', 65], follow: ['Follow-up', 50] };
  var CLIENTS = [
    { id: 1, n: 'Maryam Rahman', a: 'Sparkbrook, B11', v: 4, t: 'wet', h: [], note: 'Prefers mornings. Likes black seed oil before cupping.', src: 'Instagram' },
    { id: 2, n: 'Hafsa Khan', a: 'Solihull, B91', v: 1, t: 'dry', h: [], note: 'First time. Nervous about blood, started with dry cupping.', src: 'Google' },
    { id: 3, n: 'Zainab Ali', a: 'Walsall, WS1', v: 3, t: 'wet', h: ['Diabetes (type 2)'], note: 'Books with her mum. Check blood sugar before session.', src: 'Referral' },
    { id: 4, n: 'Aisha Begum', a: 'Small Heath, B10', v: 6, t: 'recovery', h: [], note: 'Runs a gym class. Tight shoulders.', src: 'Instagram' },
    { id: 5, n: 'Khadijah Hussain', a: 'Wolverhampton, WV2', v: 2, t: 'pain', h: ['Blood-thinning medication'], note: 'Call before confirming. GP letter on file.', src: 'Website' },
    { id: 6, n: 'Sumayyah Patel', a: 'Alum Rock, B8', v: 1, t: 'wet', h: [], note: 'Found us through the Sunnah days article.', src: 'Google' },
    { id: 7, n: 'Ruqayyah Ahmed', a: 'Handsworth, B21', v: 5, t: 'detox', h: [], note: 'Monthly on the 19th.', src: 'Instagram' },
    { id: 8, n: 'Asma Iqbal', a: 'Sutton Coldfield, B73', v: 1, t: 'dry', h: ['Pregnant (24 weeks)'], note: 'Advised to wait until after birth. Rebook in spring.', src: 'Website' }
  ];
  var TIMES = ['09:00', '11:00', '13:00', '15:00', '18:30'];
  var D = window.SUNNAH_DAYS || [];
  var now = new Date(); now.setHours(12, 0, 0, 0);
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function key(d) { return d.toDateString(); }
  var hFmt = null; try { hFmt = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', { day: 'numeric' }); } catch (e) {}
  var BOOK = [], bid = 0;
  function add(date, time, cid, tr, status, sunnah) { BOOK.push({ id: ++bid, d: date, time: time, c: CLIENTS[cid - 1], t: tr, st: status, sun: !!sunnah }); }
  var s0 = D[0] ? D[0].date : addDays(now, 10), s1 = D[1] ? D[1].date : addDays(now, 12), s2 = D[2] ? D[2].date : addDays(now, 14);
  add(s0, '09:00', 1, 'wet', 'Deposit', 1); add(s0, '11:00', 3, 'wet', 'Deposit', 1); add(s0, '13:00', 6, 'wet', 'Deposit', 1); add(s0, '15:00', 7, 'detox', 'Paid', 1); add(s0, '18:30', 4, 'recovery', 'Deposit', 1);
  add(s1, '09:00', 2, 'wet', 'Deposit', 1); add(s1, '11:00', 7, 'detox', 'Deposit', 1); add(s1, '15:00', 5, 'pain', 'Unpaid', 1); add(s1, '18:30', 1, 'follow', 'Deposit', 1);
  add(s2, '11:00', 4, 'recovery', 'Deposit', 1); add(s2, '13:00', 3, 'follow', 'Unpaid', 1);
  add(addDays(now, 1), '11:00', 4, 'recovery', 'Paid'); add(addDays(now, 2), '15:00', 2, 'dry', 'Unpaid'); add(addDays(now, 4), '09:00', 6, 'dry', 'Paid'); add(addDays(now, 6), '18:30', 1, 'pain', 'Unpaid');
  add(addDays(now, -2), '11:00', 7, 'wet', 'Paid'); add(addDays(now, -5), '13:00', 3, 'wet', 'Paid'); add(addDays(now, -8), '09:00', 4, 'recovery', 'Paid');
  BOOK.sort(function (a, b) { return a.d - b.d || a.time.localeCompare(b.time); });
  function price(b) { var p = T[b.t][1]; return b.st === 'Paid' && !b.sun ? Math.round(p * .9) : p; }
  function fmtD(d, o) { return d.toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); }
  function money(n) { return '£' + n.toLocaleString('en-GB'); }
  function toast(t) { var x = $('#db-toast'); x.textContent = t; x.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { x.hidden = true; }, 2600); }
  function pill(st) { return '<span class="db-pill ' + (st === 'Paid' ? 'ok' : st === 'Unpaid' ? 'warn' : '') + '">' + st + '</span>'; }

  function stats() {
    var sunB = BOOK.filter(function (b) { return b.sun; }).length;
    $('#db-s-sunnah').textContent = sunB; $('#db-s-sunnah2').textContent = 'booked of 15 slots · ' + (15 - sunB) + ' left';
    setTimeout(function () { $('#db-s-bar').style.width = Math.round(sunB / 15 * 100) + '%'; }, 50);
    $('#db-s-book').textContent = BOOK.length;
    var paid = 0, dep = 0, due = 0;
    BOOK.forEach(function (b) { if (b.st === 'Paid') paid += price(b); else if (b.st === 'Deposit') dep += 10; else due += price(b); });
    $('#db-s-paid').textContent = money(paid + dep); $('#db-s-due').textContent = money(due) + ' still to collect';
    $('#db-p-paid').textContent = money(paid); $('#db-p-dep').textContent = money(dep); $('#db-p-due').textContent = money(due);
    $('#db-n-book').textContent = BOOK.filter(function (b) { return b.d >= now; }).length;
    $('#db-n-unpaid').textContent = BOOK.filter(function (b) { return b.st === 'Unpaid'; }).length;
  }
  function visits() {
    var up = BOOK.filter(function (b) { return b.d >= now; }).slice(0, 6);
    $('#db-visits').innerHTML = up.map(function (b) {
      return '<li><span class="db-when' + (b.sun ? ' sun' : '') + '"><b>' + b.d.getDate() + '</b><small>' + fmtD(b.d, { month: 'short' }) + '</small></span><div class="db-who"><b>' + esc(b.c.n) + '</b><small>' + b.time + ' · ' + T[b.t][0] + ' · ' + esc(b.c.a.split(',')[0]) + (b.sun ? ' · Sunnah day' : '') + '</small></div>' + pill(b.st) + '</li>';
    }).join('');
  }
  function needs() {
    var items = [];
    CLIENTS.forEach(function (c) { if (c.h.length && c.h[0].indexOf('Pregnant') < 0) items.push({ w: 'warn', t: 'Health check call: ' + c.n, s: c.h.join(', ') + ' · before confirming', b: 'Call', msg: 'Calling ' + c.n + '…' }); });
    BOOK.filter(function (b) { return b.st === 'Unpaid'; }).slice(0, 3).forEach(function (b) { items.push({ w: '', t: 'Payment due: ' + b.c.n, s: T[b.t][0] + ' · ' + fmtD(b.d) + ' · ' + money(price(b)), b: 'Send link', msg: 'Payment link sent to ' + b.c.n + ' on WhatsApp' }); });
    items.push({ w: '', t: 'Aftercare check-in: Ruqayyah Ahmed', s: 'Wet cupping 2 days ago', b: 'Send', msg: 'Check-in message sent to Ruqayyah Ahmed' });
    $('#db-needs-n').textContent = items.length + ' to do';
    $('#db-needs').innerHTML = items.map(function (x, i) { return '<li class="' + x.w + '"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small><button type="button" class="btn btn-outline btn-sm" data-need="' + i + '">' + x.b + '</button></li>'; }).join('');
    $$('[data-need]').forEach(function (b) { b.addEventListener('click', function () { var x = items[+b.getAttribute('data-need')]; b.closest('li').classList.add('done'); b.disabled = true; b.textContent = 'Done'; toast(x.msg); }); });
  }
  var calSel = s0;
  function cal() {
    var m = new Date(now.getFullYear(), now.getMonth(), 1), last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    var end = addDays(now, 20) > last ? addDays(now, 20) : last;
    $('#db-cal-m').textContent = fmtD(m, { month: 'long', year: 'numeric' }) + (end.getMonth() !== m.getMonth() ? ' – ' + fmtD(end, { month: 'short' }) : '');
    var h = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d) { return '<span class="dow">' + d + '</span>'; }).join('');
    var lead = (m.getDay() + 6) % 7; for (var i = 0; i < lead; i++) h += '<span></span>';
    var sun = {}; D.forEach(function (x) { sun[key(x.date)] = x.hijri; });
    for (var d = new Date(m); d <= end; d = addDays(d, 1)) {
      var k = key(d), n = BOOK.filter(function (b) { return key(b.d) === k; }).length, hd = hFmt ? hFmt.format(d) : '';
      h += '<button type="button" data-cd="' + d.getTime() + '" class="' + (sun[k] ? 'sun ' : '') + (n ? 'has ' : '') + (k === key(now) ? 'today ' : '') + (k === key(calSel) ? 'sel ' : '') + (d.getDay() === 0 && !sun[k] ? 'off' : '') + '"><span class="n">' + d.getDate() + '</span><span class="h">' + (sun[k] ? 'Sunnah ' + hd : hd + ' H') + '</span>' + (n ? '<span class="c">' + n + ' booked</span>' : '') + '</button>';
    }
    $('#db-cal').innerHTML = h;
    $$('[data-cd]').forEach(function (b) { b.addEventListener('click', function () { calSel = new Date(+b.getAttribute('data-cd')); cal(); }); });
    var list = BOOK.filter(function (b) { return key(b.d) === key(calSel); });
    var isSun = D.some(function (x) { return key(x.date) === key(calSel); });
    $('#db-day-t').textContent = fmtD(calSel, { weekday: 'long', day: 'numeric', month: 'long' });
    $('#db-day-n').textContent = isSun ? 'Sunnah day · ' + list.length + '/5' : list.length + ' booked';
    $('#db-daylist').innerHTML = list.length ? list.map(function (b) { return '<li><span class="t">' + b.time + '</span><div><b>' + esc(b.c.n) + '</b><small>' + T[b.t][0] + ' · ' + esc(b.c.a) + '</small></div>' + pill(b.st) + '</li>'; }).join('') +
      (isSun ? TIMES.filter(function (t) { return !list.some(function (b) { return b.time === t; }); }).map(function (t) { return '<li><span class="t">' + t + '</span><div><b>Free slot</b><small>Open for booking</small></div><span class="db-pill">Free</span></li>'; }).join('') : '')
      : '<li class="db-empty">' + (calSel.getDay() === 0 ? 'Closed on Sundays, except Sunnah days.' : 'No bookings yet.') + '</li>';
  }
  var cSel = 1;
  function clients(q) {
    q = (q || '').toLowerCase();
    $('#db-clients').innerHTML = CLIENTS.filter(function (c) { return !q || (c.n + c.a).toLowerCase().indexOf(q) > -1; }).map(function (c) {
      return '<tr data-cid="' + c.id + '" class="' + (c.id === cSel ? 'sel' : '') + '" tabindex="0"><td><b>' + esc(c.n) + '</b></td><td>' + esc(c.a.split(',')[0]) + '</td><td>' + c.v + '</td><td>' + T[c.t][0] + '</td><td>' + (c.h.length ? '<span class="db-flag"></span>Check' : 'Clear') + '</td></tr>';
    }).join('');
    $$('[data-cid]').forEach(function (r) { function go() { cSel = +r.getAttribute('data-cid'); clients($('#db-q').value); client(); } r.addEventListener('click', go); r.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); }); });
  }
  function client() {
    var c = CLIENTS[cSel - 1], hist = BOOK.filter(function (b) { return b.c === c; });
    $('#db-client').innerHTML = '<p class="db-k">Sister · via ' + c.src + '</p><h3>' + esc(c.n) + '</h3><div class="db-meta"><span>' + esc(c.a) + '</span><span>' + c.v + ' visits</span><span>07700 9001' + (20 + c.id) + '</span></div>' +
      '<h4>Health answers</h4><ul>' + (c.h.length ? c.h.map(function (h) { return '<li><span>' + esc(h) + '</span><span class="db-pill warn">Check</span></li>'; }).join('') : '<li><span>Nothing to mention</span><span class="db-pill ok">Clear</span></li>') + '</ul>' +
      '<h4>Notes</h4><p class="note">' + esc(c.note) + '</p>' +
      '<h4>Bookings</h4><ul>' + (hist.length ? hist.map(function (b) { return '<li><span>' + fmtD(b.d) + ' · ' + T[b.t][0] + '</span>' + pill(b.st) + '</li>'; }).join('') : '<li><span>No bookings this month</span></li>') + '</ul>' +
      '<div class="db-acts"><button type="button" class="btn btn-primary btn-sm" data-ca="Booking link sent to ' + esc(c.n) + '"><svg class="ico"><use href="#i-wa"/></svg>Send booking link</button><button type="button" class="btn btn-outline btn-sm" data-ca="Aftercare guide sent to ' + esc(c.n) + '">Send aftercare</button></div>';
    $$('[data-ca]').forEach(function (b) { b.addEventListener('click', function () { toast(b.getAttribute('data-ca')); }); });
  }
  var pf = 'all';
  function pays() {
    $('#db-pay').innerHTML = BOOK.filter(function (b) { return pf === 'all' || b.st === pf; }).map(function (b) {
      return '<tr><td><b>' + esc(b.c.n) + '</b></td><td>' + T[b.t][0] + '</td><td>' + fmtD(b.d) + (b.sun ? ' · Sunnah' : '') + '</td><td class="num">' + money(price(b)) + '</td><td>' + pill(b.st) + '</td><td class="num">' + (b.st === 'Paid' ? '' : '<button type="button" class="btn btn-outline btn-sm" data-paid="' + b.id + '">Mark paid</button>') + '</td></tr>';
    }).join('') || '<tr><td colspan="6" class="db-empty">Nothing here.</td></tr>';
    $$('[data-paid]').forEach(function (btn) { btn.addEventListener('click', function (e) { e.stopPropagation(); var b = BOOK.filter(function (x) { return x.id === +btn.getAttribute('data-paid'); })[0]; b.st = 'Paid'; pays(); stats(); visits(); toast('Marked paid: ' + b.c.n + ' · ' + money(price(b))); }); });
  }
  $$('#db-pf button').forEach(function (b) { b.addEventListener('click', function () { pf = b.getAttribute('data-pf'); $$('#db-pf button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); pays(); }); });
  var AUTOS = [
    { w: 'On booking', n: 'Booking confirmation', d: 'Sent the moment a booking comes in', m: [['in', 'Assalamu alaikum Maryam! Your Hijama is booked for the 17th of Jumada II at 09:00, in sha Allah. Please eat lightly 2–3 hours before.'], ['in', 'Reply here if anything changes.']] },
    { w: '24 hrs before', n: 'Reminder', d: 'The day before every visit', m: [['in', 'Salam Maryam, a reminder that Umm Aishah is coming tomorrow at 09:00. A warm, quiet room is all you need.'], ['out', 'JazakAllahu khayran, see you then!']] },
    { w: 'Same day', n: 'Aftercare guide', d: 'Sent after the session', m: [['in', 'Thank you for today, Maryam. Rest, drink water and eat light. Keep the sites covered for a few hours and avoid very hot showers.'], ['in', 'Shifa is from Allah. May He grant you shifa.']] },
    { w: 'Next morning', n: 'Check-in', d: 'How are you feeling?', m: [['in', 'Good morning Maryam, how are you feeling today? Any soreness or questions, just reply here.'], ['out', 'Alhamdulillah, feeling lighter already!']] },
    { w: 'Before each month', n: 'Sunnah days are open', d: 'Sent to past clients once the moon is sighted', m: [['in', 'Assalamu alaikum! The moon has been sighted. This month’s Sunnah days are now open: the 17th, 19th and 21st. Book here: ummaishahhijama.co.uk/book']] }
  ];
  var aSel = 0;
  function autos() {
    $('#db-autos').innerHTML = AUTOS.map(function (a, i) { return '<li data-ai="' + i + '" class="' + (i === aSel ? 'sel' : '') + '"><span class="w">' + a.w + '</span><b>' + a.n + '</b><small>' + a.d + '</small><label class="db-toggle" onclick="event.stopPropagation()"><input type="checkbox" checked aria-label="' + a.n + ' on"><span></span></label></li>'; }).join('');
    $$('[data-ai]').forEach(function (li) { li.addEventListener('click', function () { aSel = +li.getAttribute('data-ai'); autos(); }); });
    $$('#db-autos input').forEach(function (inp, i) { inp.addEventListener('change', function () { toast(AUTOS[i].n + (inp.checked ? ' turned on' : ' turned off')); }); });
    var a = AUTOS[aSel]; $('#db-msg-name').textContent = a.n;
    $('#db-msg').innerHTML = '<span class="ch-day">Today</span>' + a.m.map(function (m) { return '<div class="bub ' + (m[0] === 'in' ? 'out' : 'in') + '"><p>' + esc(m[1]) + '</p><small>09:' + (10 + Math.floor(Math.random() * 40)) + (m[0] === 'in' ? ' <span class="tk2">✓✓</span>' : '') + '</small></div>'; }).join('');
  }
  function settings() {
    $('#db-set-t').innerHTML = Object.keys(T).map(function (k) { return '<li><span>' + T[k][0] + '</span><label>£ <input type="number" min="0" step="5" value="' + T[k][1] + '" aria-label="' + T[k][0] + ' price"></label></li>'; }).join('');
    $$('[data-dbsave]').forEach(function (b) { b.addEventListener('click', function () { toast('Saved. Your website updates instantly.'); }); });
  }
  var TITLES = { today: 'Assalamu alaikum, <em>Umm Aishah</em>', bookings: 'Your <em>bookings</em>', clients: 'Your <em>sisters</em>', payments: 'Your <em>payments</em>', messages: 'WhatsApp <em>automations</em>', settings: 'Your <em>settings</em>' };
  function tab(t) {
    $$('[data-dbtab]').forEach(function (b) { if (b.closest('.db-nav')) { if (b.getAttribute('data-dbtab') === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); } });
    $$('[data-dbpanel]').forEach(function (p) { p.hidden = p.getAttribute('data-dbpanel') !== t; });
    $('#db-title').innerHTML = TITLES[t];
    if (t === 'today') { var bar = $('#db-s-bar'); bar.style.width = '0'; stats(); }
  }
  $$('[data-dbtab]').forEach(function (b) { b.addEventListener('click', function () { tab(b.getAttribute('data-dbtab')); }); });
  // stat tiles: jump to the matching tab and filter
  $$('.db-stat[role="button"]').forEach(function (t) {
    function go() {
      var pfv = t.getAttribute('data-dbpf');
      if (!t.hasAttribute('data-dbtab') && pfv) tab('payments');
      if (pfv) { var fb = document.querySelector('#db-pf button[data-pf="' + pfv + '"]'); if (fb) fb.click(); }
      var main = document.querySelector('.db-main'); if (main) main.scrollIntoView({ block: 'start' });
    }
    t.addEventListener('click', go);
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t.click(); } });
  });
  $('#db-q').addEventListener('input', function () { clients(this.value); });
  $('#db-date').textContent = fmtD(now, { weekday: 'long', day: 'numeric', month: 'long' });
  stats(); visits(); needs(); cal(); clients(); client(); pays(); autos(); settings();
})();

;

(function () {
  var ticks = document.querySelectorAll('.pk-tick'); if (!ticks.length) return;
  var i = 0, timer;
  function draw() {
    var D = window.SUNNAH_DAYS || [];
    ticks.forEach(function (tk) {
      var it = tk.querySelector('.pk-item'), dots = tk.querySelector('.pk-dots'), btn = tk.querySelector('.pk-btn');
      if (!D.length) { it.innerHTML = '<b>Next month</b><span>Opens after the moon sighting</span><em></em>'; return; }
      var x = D[i % D.length], d = x.hijri.split(' ')[0];
      it.classList.remove('in'); void it.offsetWidth;
      it.innerHTML = '<b>' + d + '<sup>' + (d === '21' ? 'st' : 'th') + '</sup> ' + x.hijri.split(' ').slice(1).join(' ') + '</b><span>' + x.greg + '</span><em>' + (x.inDays ? 'in ' + x.inDays + (x.inDays === 1 ? ' day' : ' days') : 'today') + '</em>';
      it.classList.add('in');
      btn.setAttribute('data-book-day', String(i % D.length));
      tk.querySelector('.pk-cd').textContent = x.date.getDate(); tk.querySelector('.pk-cm').textContent = x.date.toLocaleDateString('en-GB', { month: 'short' });
      var pc = tk.querySelector('.pk-cal'); pc.classList.remove('flip'); void pc.offsetWidth; pc.classList.add('flip');
      dots.innerHTML = D.map(function (_, j) { return '<button type="button" aria-label="Show Sunnah day ' + (j + 1) + '"' + (j === i % D.length ? ' aria-current="true"' : '') + ' data-pk="' + j + '"></button>'; }).join('');
    });
  }
  function go() { clearInterval(timer); timer = setInterval(function () { i++; draw(); }, 3500); }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-pk]'); if (b) { i = +b.getAttribute('data-pk'); draw(); go(); } });
  window.addEventListener('load', function () { draw(); go(); });
})();

;

(function () {
  var root = document.querySelector('[data-page="demo-nutri"]'); if (!root) return;
  function $(s) { return root.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  var SVCS = [
    { id: 'initial', n: 'Initial nutrition consultation', m: 60, p: 145, d: 'Full health review and your personalised plan' },
    { id: 'follow', n: 'Follow-up coaching session', m: 45, p: 95, d: 'Review progress and adjust your plan' },
    { id: 'hormone', n: 'Hormone & PCOS support', m: 60, p: 155, d: 'Food and habits for cycle and hormone health' },
    { id: 'gut', n: 'Gut health review', m: 60, p: 155, d: 'Bloating, digestion and gut-friendly Sunnah foods' },
    { id: 'ramadan', n: 'Ramadan prep call', m: 30, p: 65, d: 'A suhoor and iftar plan for the month ahead' },
    { id: 'programme', n: 'Nourish 6-week programme', m: 60, p: 495, d: 'Starts with a 60-minute kick-off call' }
  ];
  var PRODS = [
    { id: 'planner', k: 'eBook', n: 'Ramadan Meal Planner', d: '30 suhoor and iftar plans, with shopping lists.', p: 12, c1: '#2b0f1f', c2: '#5a1438' },
    { id: 'recipes', k: 'eBook', n: 'Sunnah Foods Recipe Book', d: '45 recipes with dates, honey, black seed and olive oil.', p: 15, c1: '#ff4fa3', c2: '#c40d6b' },
    { id: 'course', k: 'Online course', n: 'Eat Well in Ramadan', d: '8 video lessons, planner and recipes. Lifetime access.', p: 79, c1: '#9b0c56', c2: '#e0127c' },
    { id: 'pcos', k: 'Guide', n: 'PCOS & Hormone Food Guide', d: 'What to eat across your cycle, the halal way.', p: 19, c1: '#e0127c', c2: '#ff8cc6' },
    { id: 'bundle', k: 'Bundle', n: 'The Barakah Bundle', d: 'Planner, recipe book and PCOS guide. Save £11.', p: 35, c1: '#5a1438', c2: '#e0127c' },
    { id: 'kids', k: 'eBook', n: 'Lunchbox Sunnah', d: 'Quick, healthy lunches for school and work.', p: 9, c1: '#ff8cc6', c2: '#e0127c' }
  ];
  var cart = [];
  function money(n) { return '£' + n; }
  function drawShop() {
    $$('[data-ntshop]').forEach(function (box) {
      var lim = box.getAttribute('data-ntshop'), list = lim === 'all' ? PRODS : PRODS.slice(0, +lim);
      box.innerHTML = list.map(function (x) { return '<div class="nt-prod"><div class="nt-cover" style="--c1:' + x.c1 + ';--c2:' + x.c2 + '"><span class="k">' + x.k + '</span><b>' + x.n + '</b><i>Barakah Nutrition</i></div><h3>' + x.n + '</h3><p>' + x.d + '</p><div class="nt-prod-b"><b>' + money(x.p) + '</b><button type="button" class="nt-btn nt-btn-sm" data-ntadd="' + x.id + '">Add to basket</button></div></div>'; }).join('');
    });
  }
  function drawCart() {
    $('#nt-cart-n').textContent = cart.length;
    $('#nt-dr-list').innerHTML = cart.length ? cart.map(function (id, i) { var x = PRODS.filter(function (p) { return p.id === id; })[0]; return '<li><span>' + x.n + '<br><button type="button" data-ntrm="' + i + '">Remove</button></span><b>' + money(x.p) + '</b></li>'; }).join('') : '<li>Your basket is empty.</li>';
    $('#nt-dr-tot').textContent = money(cart.reduce(function (t, id) { return t + PRODS.filter(function (p) { return p.id === id; })[0].p; }, 0));
  }
  function openCart() { $('#nt-drawer').hidden = false; $('#nt-dr-ok').hidden = true; drawCart(); }
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-ntadd]'); if (a) { cart.push(a.getAttribute('data-ntadd')); a.textContent = 'Added ✓'; setTimeout(function () { a.textContent = a.getAttribute('data-ntadd') === 'course' && a.closest('.nt-course') ? 'Add to basket · £79' : 'Add to basket'; }, 1400); drawCart(); openCart(); return; }
    if (e.target.closest('[data-ntcart]')) { openCart(); return; }
    if (e.target.closest('[data-ntclose]')) { $('#nt-drawer').hidden = true; return; }
    var r = e.target.closest('[data-ntrm]'); if (r) { cart.splice(+r.getAttribute('data-ntrm'), 1); drawCart(); }
  });
  $('#nt-checkout').addEventListener('click', function () { if (!cart.length) return; cart = []; drawCart(); $('#nt-dr-ok').hidden = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#nt-drawer').hidden = true; });
  $$('[data-ntcapture], [data-ntform]').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); f.querySelector('.nt-ok').hidden = false; f.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = true; b.textContent = 'Sent ✓'; }); }); });
  // menu
  $('#nt-menu').innerHTML = SVCS.map(function (x) { return '<div class="row"><div><b>' + x.n + '</b><small>' + x.m + ' min on Zoom · ' + x.d + '</small></div><span class="lead"></span><span class="p">' + money(x.p) + '</span></div>'; }).join('');
  // booking
  var tz = 'your time'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' '); } catch (e) {}
  $('#nt-tz').textContent = 'Shown in ' + tz;
  function pick(name, val, html, checked, dis) { return '<label class="nt-pick"><input type="radio" name="' + name + '" value="' + val + '"' + (checked ? ' checked' : '') + (dis ? ' disabled' : '') + '><span>' + html + '</span></label>'; }
  $('#nt-svc').innerHTML = SVCS.map(function (x, i) { return pick('ntsvc', x.id, '<b>' + x.n + '</b><small>' + x.m + ' min · Zoom</small><em>' + money(x.p) + '</em>', i === 0); }).join('');
  var days = [], d = new Date(); d.setHours(12, 0, 0, 0);
  while (days.length < 8) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) days.push(new Date(d)); }
  $('#nt-days').innerHTML = days.map(function (x, i) { return pick('ntday', i, '<small>' + x.toLocaleDateString('en-GB', { weekday: 'short' }) + '</small><b>' + x.getDate() + '</b><small>' + x.toLocaleDateString('en-GB', { month: 'short' }) + '</small>', i === 1); }).join('');
  var TIMES = [9, 10.5, 12, 14, 16, 19, 20.5];
  function drawTimes() {
    var di = +(root.querySelector('input[name=ntday]:checked') || {}).value || 0;
    $('#nt-times').innerHTML = TIMES.map(function (h, i) { var t = new Date(days[di]); t.setUTCHours(Math.floor(h), (h % 1) * 60, 0, 0); var lbl = t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); return pick('nttime', lbl, '<b>' + lbl + '</b>', i === 2, (di + i) % 4 === 0 && i !== 2); }).join('');
    sum();
  }
  function sum() {
    var s = SVCS.filter(function (x) { return x.id === (root.querySelector('input[name=ntsvc]:checked') || {}).value; })[0] || SVCS[0];
    var di = +(root.querySelector('input[name=ntday]:checked') || {}).value || 0, t = (root.querySelector('input[name=nttime]:checked') || {}).value || '—';
    $('#nt-s-svc').textContent = s.n; $('#nt-s-price').textContent = money(s.p);
    $('#nt-s-when').textContent = days[di].toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + t;
  }
  root.addEventListener('change', function (e) { if (e.target.name === 'ntday') drawTimes(); else if (/^nt(svc|time)$/.test(e.target.name)) sum(); });
  $('#nt-pay').addEventListener('click', function () { $('#nt-done').hidden = false; $('#nt-done-t').textContent = $('#nt-s-svc').textContent + ', ' + $('#nt-s-when').textContent + ' (' + tz + ')'; this.textContent = 'Paid ✓'; });
  drawTimes(); drawShop(); drawCart();
  // sub routing
  var lastN;
  function nroute() {
    var h = location.hash.replace(/^#\/?/, ''), on = h.indexOf('demo-nutri') === 0;
    document.body.classList.toggle('is-nutri', on);
    if (!on) return;
    var parts = h.split('?'), sub = parts[0].split('/')[1] || 'home', q = parts[1] || '';
    if (!root.querySelector('[data-ntsub="' + sub + '"]')) sub = 'home';
    $$('[data-ntsub]').forEach(function (x) { x.hidden = x.getAttribute('data-ntsub') !== sub; });
    $$('[data-ntnav]').forEach(function (a) { if (a.getAttribute('data-ntnav') === sub) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var m = q.match(/s=([a-z]+)/); if (m && sub === 'book') { var r = root.querySelector('input[name=ntsvc][value=' + m[1] + ']'); if (r) { r.checked = true; sum(); } }
    if (parts[0] !== lastN) window.scrollTo(0, 0);
    lastN = parts[0];
  }
  window.addEventListener('hashchange', nroute); nroute();
})();

;

(function () {
  // In-page anchors (#of-tiers etc.) scroll instead of routing
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.length < 2 || h.indexOf('#/') === 0) return;
    var t = document.getElementById(h.slice(1));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // Main-site WhatsApp links open an on-brand form first
  var m = document.getElementById('wa-modal'); if (!m) return;
  var f = document.getElementById('wa-form'), s1 = document.getElementById('wa-step1'), s2 = document.getElementById('wa-step2'), last = null;
  var NUM = '447581047296';
  function open(plan) {
    last = document.activeElement;
    s1.hidden = false; s2.hidden = true; document.getElementById('wa-err').hidden = true;
    if (plan) { var r = f.querySelector('input[name="wa-plan"][value^="' + plan + '"]'); if (r) r.checked = true; }
    m.hidden = false; document.body.style.overflow = 'hidden';
    setTimeout(function () { document.getElementById('wa-name').focus(); }, 30);
  }
  function close() { m.hidden = true; document.body.style.overflow = ''; if (last && last.focus) last.focus(); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-wa]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var txt = (a.textContent || '').toLowerCase();
    open(a.getAttribute('data-wa-plan') || '');
  }, true);
  m.querySelectorAll('[data-wa-close]').forEach(function (b) { b.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) close(); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return document.getElementById(id).value.trim(); };
    if (!v('wa-name') || !v('wa-biz')) { document.getElementById('wa-err').hidden = false; return; }
    var plan = (f.querySelector('input[name="wa-plan"]:checked') || {}).value || 'Not sure yet';
    var lines = ['Assalamu alaikum, I\'m ' + v('wa-name') + ' from ' + v('wa-biz') + '.', 'Business: ' + v('wa-type'), 'Interested in: ' + plan];
    if (v('wa-site')) lines.push('Current site / Instagram: ' + v('wa-site'));
    if (v('wa-msg')) lines.push('', v('wa-msg'));
    var msg = lines.join('\n');
    document.getElementById('wa-preview').textContent = msg;
    document.getElementById('wa-go').href = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg);
    s1.hidden = true; s2.hidden = false;
  });
  document.getElementById('wa-back').addEventListener('click', function () { s2.hidden = true; s1.hidden = false; });
})();

;

(function () {
  document.querySelectorAll('.off-tick').forEach(function (t) {
    var items = t.querySelectorAll('.ot-item'), dots = t.querySelectorAll('.ot-dots i'), k = 0;
    function show(n) { items.forEach(function (it, j) { it.classList.toggle('on', j === n); it.classList.toggle('out', j === k && j !== n); }); dots.forEach(function (d, j) { d.classList.toggle('on', j === n); }); k = n; }
    show(0);
    setInterval(function () { show((k + 1) % items.length); }, 2800);
  });
})();

;

(function () {
  document.querySelectorAll('.page.main .gm').forEach(function (g) {
    var tabs = g.querySelectorAll('[data-gmt]'), panes = g.querySelectorAll('[data-gmp]');
    tabs.forEach(function (t) { t.addEventListener('click', function () {
      var k = t.getAttribute('data-gmt');
      tabs.forEach(function (x) { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', String(x === t)); });
      panes.forEach(function (p) { p.hidden = p.getAttribute('data-gmp') !== k; });
    }); });
  });
})();
;
(function(){
  document.querySelectorAll('.wl-form').forEach(function(f){
    f.addEventListener('submit',function(e){e.preventDefault();var m=f.querySelector('.wl-msg'),b=f.querySelector('button');
      var em=f.email.value.trim(); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){m.hidden=false;m.textContent='Please add a valid email.';return}
      b.disabled=true;b.textContent='Joining…';
      fetch('https://api.aafiyahdigital.com/waitlist',{method:'POST',body:new FormData(f)}).then(function(r){return r.json()}).then(function(d){
        if(!d.ok) throw new Error(d.error||'Something went wrong');
        [].slice.call(f.querySelectorAll('input:not([type=hidden])')).forEach(function(i){i.hidden=true});b.hidden=true;m.hidden=false;m.textContent='You’re on the list. Check your email for confirmation.';m.classList.add('ok');
      }).catch(function(x){m.hidden=false;m.textContent=x.message;b.disabled=false;b.textContent='Join the waitlist';if(window.turnstile)turnstile.reset(f.querySelector('.cf-turnstile'))});
    });
  });
})();

/* Partner referrals: remember ?ref= for 90 days, count the visit, pass it into Stripe
   checkout as client_reference_id, and fill the questionnaire's hidden field. */
(function () {
  var KEY = 'ad_ref', DAY = 864e5, API = 'https://api.aafiyahdigital.com';
  var s = null;
  try {
    var r = (new URLSearchParams(location.search).get('ref') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
    if (r) {
      localStorage.setItem(KEY, JSON.stringify({ v: r, t: Date.now() }));
      if (!sessionStorage.getItem('ad_ref_seen_' + r)) {
        sessionStorage.setItem('ad_ref_seen_' + r, '1');
        fetch(API + '/partners/click', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref: r }), keepalive: true }).catch(function () {});
      }
    }
    s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && (Date.now() - s.t > 90 * DAY || !/^[a-z0-9-]{1,40}$/.test(s.v))) { localStorage.removeItem(KEY); s = null; }
  } catch (e) {}
  if (!s) return;
  var f = document.getElementById('ref');
  if (f) f.value = s.v;
  // Stripe Payment Links accept client_reference_id; the webhook logs the sale to the partner.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://buy.stripe.com/"]');
    if (!a) return;
    try { var u = new URL(a.href); u.searchParams.set('client_reference_id', s.v); a.href = u.toString(); } catch (err) {}
  }, true);
})();

;

// Services: extras enquiry popup (opens WhatsApp with a ready message)
(function () {
  var m = document.getElementById('ao-modal'); if (!m) return;
  var f = document.getElementById('ao-form'), s1 = document.getElementById('ao-step1'), s2 = document.getElementById('ao-step2'), last = null, NUM = '447581047296';
  function open(extra) {
    last = document.activeElement;
    s1.hidden = false; s2.hidden = true; document.getElementById('ao-err').hidden = true;
    if (extra) { var box = f.querySelector('input[name="ao-need"][value="' + extra + '"]'); if (box) box.checked = true; }
    m.hidden = false; document.body.style.overflow = 'hidden';
    setTimeout(function () { document.getElementById('ao-name').focus(); }, 30);
  }
  function close() { m.hidden = true; document.body.style.overflow = ''; if (last && last.focus) last.focus(); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-ao]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    open(a.getAttribute('data-ao'));
  }, true);
  m.querySelectorAll('[data-ao-close]').forEach(function (b) { b.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) close(); });
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var need = [].map.call(f.querySelectorAll('input[name="ao-need"]:checked'), function (x) { return x.value; });
    if (!need.length || !v('ao-name') || !v('ao-biz')) { document.getElementById('ao-err').hidden = false; return; }
    document.getElementById('ao-err').hidden = true;
    var kind = (f.querySelector('input[name="ao-site-kind"]:checked') || {}).value || '';
    var lines = ['Assalamu alaikum, I\'m ' + v('ao-name') + ' from ' + v('ao-biz') + '.', 'Extras I need: ' + need.join(', '), 'Website: ' + kind];
    if (v('ao-site')) lines.push('Current site / Instagram: ' + v('ao-site'));
    if (v('ao-msg')) lines.push('', v('ao-msg'));
    var msg = lines.join('\n');
    document.getElementById('ao-preview').textContent = msg;
    document.getElementById('ao-go').href = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg);
    s1.hidden = true; s2.hidden = false;
  });
  document.getElementById('ao-back').addEventListener('click', function () { s2.hidden = true; s1.hidden = false; });
})();
