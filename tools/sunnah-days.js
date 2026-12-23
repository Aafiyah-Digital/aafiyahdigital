/* Sunnah days planner + post maker (/tools/sunnah-days). No server calls except the optional email unlock. */
(function () {
  'use strict';
  var MONTHS = ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhul Qa'dah", 'Dhul Hijjah'];
  var HIJAMA = [17, 19, 21];
  var STORE = 'ad_tools';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var F;
  try { F = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { F = null; }
  var monthsEl = $('[data-sd="months"]');
  if (!F || !F.resolvedOptions().calendar || F.resolvedOptions().calendar.indexOf('islamic') !== 0) {
    if (monthsEl) monthsEl.innerHTML = '<p class="sd-small">Your browser can\'t work out Hijri dates. Please try an up-to-date Chrome, Safari or Edge.</p>';
    return;
  }

  // ---------- settings (kept in this browser only) ----------
  var S = {};
  try { S = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { S = {}; }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} }
  var off = [-1, 0, 1].indexOf(+S.off) >= 0 ? +S.off : 0;

  // ---------- Hijri maths ----------
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  // Local Hijri date for a Gregorian day. off = +1: local month started a day later than Umm al-Qura.
  function hij(d) {
    var p = F.formatToParts(addDays(d, -off)), o = {};
    p.forEach(function (t) { o[t.type] = t.value; });
    return { d: +o.day, m: +o.month, y: parseInt(o.year || o.relatedYear, 10) };
  }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  // Fasting markers: Monday, Thursday, 13th to 15th. Not in Ramadan (all fasted), not on Eid al-Fitr, 10 to 13 Dhul Hijjah.
  function isFast(g, h) {
    if (h.m === 9) return false;
    if (h.m === 10 && h.d === 1) return false;
    if (h.m === 12 && h.d >= 10 && h.d <= 13) return false;
    var wd = g.getDay();
    return wd === 1 || wd === 4 || (h.d >= 13 && h.d <= 15);
  }

  // Build the current Hijri month (or the next if its 21st has passed) plus the two after.
  function build() {
    var today = noon(new Date()), d = today, h = hij(d), guard = 0;
    while (h.d !== 1 && guard++ < 31) { d = addDays(d, -1); h = hij(d); }
    var months = [], cur = null;
    for (var i = 0; i < 130 && months.length < 5; i++) {
      var g = addDays(d, i), x = hij(g);
      if (x.d === 1 || !cur) { cur = { m: x.m, y: x.y, days: [] }; months.push(cur); }
      cur.days.push({ g: g, h: x });
    }
    months = months.filter(function (mo) { return mo.days.length >= 29; });
    var first = months[0], last21 = first.days.filter(function (x) { return x.h.d === 21; })[0];
    if (last21 && noon(last21.g) < today) months.shift();
    return { today: today, months: months.slice(0, 3) };
  }

  var FMT_LONG = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  var FMT_SHORT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  var FMT_DM = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
  var FMT_GM = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' });
  function ord(n) { return n + (n === 1 || n === 21 ? 'st' : n === 2 || n === 22 ? 'nd' : n === 3 || n === 23 ? 'rd' : 'th'); }
  function mName(mo) { return MONTHS[mo.m - 1] + ' ' + mo.y; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var DATA = null;
  function hDays(mo) { return mo.days.filter(function (x) { return HIJAMA.indexOf(x.h.d) >= 0; }); }

  // ---------- render calendar + next day ----------
  function render() {
    DATA = build();
    var showFast = $('#sd-fast') && $('#sd-fast').checked, today = DATA.today;
    monthsEl.innerHTML = DATA.months.map(function (mo) {
      var lead = (mo.days[0].g.getDay() + 6) % 7, cells = '';
      for (var i = 0; i < lead; i++) cells += '<span></span>';
      mo.days.forEach(function (x) {
        var cls = ['d'];
        if (HIJAMA.indexOf(x.h.d) >= 0) cls.push('is-h');
        if (showFast && isFast(x.g, x.h)) cls.push('is-f');
        if (sameDay(x.g, today)) cls.push('is-t');
        if (x.g < today && !sameDay(x.g, today)) cls.push('is-past');
        cells += '<span class="' + cls.join(' ') + '" title="' + esc(ord(x.h.d) + ' ' + MONTHS[mo.m - 1] + ' · ' + FMT_LONG.format(x.g)) + '"><b>' + x.h.d + '</b><small>' + FMT_DM.format(x.g) + '</small></span>';
      });
      var g0 = mo.days[0].g, g1 = mo.days[mo.days.length - 1].g;
      var range = FMT_GM.format(g0) === FMT_GM.format(g1) ? FMT_GM.format(g0) : FMT_DM.format(g0) + ' to ' + FMT_DM.format(g1) + ' ' + g1.getFullYear();
      var list = hDays(mo).map(function (x) { var past = x.g < today && !sameDay(x.g, today); return '<li' + (past ? ' class="past"' : '') + '><b>' + ord(x.h.d) + '</b><span>' + FMT_SHORT.format(x.g) + '</span></li>'; }).join('');
      return '<article class="sd-month"><h3>' + esc(mName(mo)) + '<small>' + esc(range) + '</small></h3><div class="sd-grid">' +
        ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (w) { return '<span class="wd">' + w + '</span>'; }).join('') + cells +
        '</div><ul class="sd-days">' + list + '</ul></article>';
    }).join('');
    var lfw = $('.lg-fast-wrap'); if (lfw) lfw.hidden = !showFast;

    // next Sunnah day
    var all = [];
    DATA.months.forEach(function (mo) { hDays(mo).forEach(function (x) { all.push({ g: x.g, h: x.h, mo: mo }); }); });
    var next = all.filter(function (x) { return x.g >= today || sameDay(x.g, today); })[0];
    if (next) {
      var n = Math.round((noon(next.g) - today) / 864e5);
      $('[data-sd="next-h"]').textContent = ord(next.h.d);
      $('[data-sd="next-m"]').textContent = mName(next.mo);
      $('[data-sd="next-g"]').textContent = FMT_LONG.format(next.g);
      $('[data-sd="next-in"]').textContent = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days';
      $('[data-sd="next-three"]').innerHTML = hDays(next.mo).map(function (x) { return '<div' + (sameDay(x.g, next.g) ? ' class="on"' : '') + '><b>' + ord(x.h.d) + '</b><small>' + FMT_SHORT.format(x.g) + '</small></div>'; }).join('');
    }
    $('[data-sd="off-note"]').textContent = off === 0 ? '' : off < 0 ? ', set a day earlier' : ', set a day later';

    // month select in the maker
    var sel = $('#sd-form select[name=month]'), was = sel.value;
    sel.innerHTML = DATA.months.map(function (mo, i) { return '<option value="' + i + '">' + esc(mName(mo)) + ' (' + hDays(mo).map(function (x) { return FMT_DM.format(x.g); }).join(', ') + ')</option>'; }).join('');
    if (was && +was < DATA.months.length) sel.value = was;
    draw();
  }

  // ---------- .ics download ----------
  function ics() {
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var ymd = function (d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); };
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aafiyah Digital//Sunnah days//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Hijama Sunnah days'];
    DATA.months.forEach(function (mo) {
      hDays(mo).forEach(function (x) {
        if (x.g < DATA.today && !sameDay(x.g, DATA.today)) return;
        lines.push('BEGIN:VEVENT', 'UID:sunnah-' + ymd(x.g) + '@aafiyahdigital.com', 'DTSTAMP:' + stamp,
          'DTSTART;VALUE=DATE:' + ymd(x.g), 'DTEND;VALUE=DATE:' + ymd(addDays(x.g, 1)),
          'SUMMARY:Hijama Sunnah day (' + ord(x.h.d) + ' ' + MONTHS[mo.m - 1] + ')',
          'DESCRIPTION:Dates from aafiyahdigital.com/tools/sunnah-days', 'TRANSP:TRANSPARENT', 'END:VEVENT');
      });
    });
    lines.push('END:VCALENDAR');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = 'hijama-sunnah-days.ics';
    document.body.appendChild(a); a.click(); a.remove();
    track('sunnah_days_ics');
  }

  // ---------- post maker (canvas) ----------
  var SIZES = { story: [1080, 1920], post: [1080, 1350], pin: [1000, 1500] };
  var STYLES = {
    pink:    { bg: '#0b090c', bg2: '#2a0b1d', fg: '#ffffff', sub: 'rgba(255,255,255,.72)', acc: '#ff1493', acc2: '#ff6ab8', line: '#ff1493', box: 'rgba(255,20,147,.12)', boxFg: '#ffffff' },
    emerald: { bg: '#04382a', bg2: '#0a5a43', fg: '#ffffff', sub: 'rgba(255,255,255,.75)', acc: '#e3c27a', acc2: '#f6e2a6', line: '#d8b46a', box: 'rgba(0,0,0,.22)', boxFg: '#ffffff' },
    olive:   { bg: '#f6f1e4', bg2: '#ebe3cc', fg: '#2f3517', sub: 'rgba(47,53,23,.72)', acc: '#5f6b33', acc2: '#8a6a30', line: '#b08a3e', box: '#ffffff', boxFg: '#2f3517' },
    gold:    { bg: '#0a0907', bg2: '#1d170c', fg: '#ffffff', sub: 'rgba(255,255,255,.7)', acc: '#d8b46a', acc2: '#f3dfa8', line: '#d8b46a', box: 'rgba(216,180,106,.1)', boxFg: '#ffffff' }
  };
  var canvas = $('#sd-canvas'), form = $('#sd-form');
  var clean = false;
  try { clean = localStorage.getItem('ad_tools_clean') === '1'; } catch (e) {}

  function val(n) { var el = form.elements[n]; if (!el) return ''; if (el.length && el[0] && el[0].type === 'radio') { var c = $('input[name=' + n + ']:checked', form); return c ? c.value : ''; } return (el.value || '').trim(); }

  function fit(ctx, text, max, size, weight, family) {
    var s = size;
    do { ctx.font = weight + ' ' + s + 'px ' + family; s -= 2; } while (ctx.measureText(text).width > max && s > 18);
    return s + 2;
  }
  function corners(ctx, W, H, m, len, color) {
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(3, W / 300);
    ctx.beginPath();
    ctx.moveTo(m, m + len); ctx.lineTo(m, m); ctx.lineTo(m + len, m);
    ctx.moveTo(W - m - len, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + len);
    ctx.moveTo(m, H - m - len); ctx.lineTo(m, H - m); ctx.lineTo(m + len, H - m);
    ctx.moveTo(W - m - len, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - len);
    ctx.stroke();
  }

  function draw(forceClean) {
    if (!DATA) return;
    var size = SIZES[val('size')] || SIZES.story, st = STYLES[val('style')] || STYLES.pink;
    var W = size[0], H = size[1];
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d'), mo = DATA.months[+val('month') || 0], days = hDays(mo);
    var HEAD = 'Poppins, Inter, sans-serif', BODY = 'Inter, sans-serif';
    var u = W / 1080;

    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, st.bg); g.addColorStop(1, st.bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var r = ctx.createRadialGradient(W * .85, H * .08, 0, W * .85, H * .08, W * .9);
    r.addColorStop(0, st.acc + '33'); r.addColorStop(1, st.acc + '00');
    ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
    corners(ctx, W, H, 48 * u, 90 * u, st.line);

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    var cx = W / 2, wm = !(clean || forceClean);
    var name = val('name') || 'Your clinic name', area = val('area'), note = val('note'), contact = val('contact') || 'WhatsApp to book';
    var sub = [area, note].filter(Boolean).join('  ·  ');
    // Heights at scale 1 (in u), then scale k so the block fills ~76% of the height.
    var T1 = 34 + 120 + 72 + 80 + 260 + 120 + 40 + 88 + (sub ? 58 : 0) + 82 + 30;
    var k = Math.max(.9, Math.min(1.45, (H * .74) / (T1 * u)));
    var s = u * k, y = (H - T1 * s) / 2 + 34 * s - (wm ? 20 * u : 0);

    ctx.fillStyle = st.acc2; ctx.font = '700 ' + Math.round(32 * s) + 'px ' + BODY;
    if ('letterSpacing' in ctx) ctx.letterSpacing = Math.round(8 * s) + 'px';
    ctx.fillText('HIJAMA SUNNAH DAYS', cx, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    y += 120 * s;
    var title = MONTHS[mo.m - 1];
    var ts = fit(ctx, title, W - 200 * u, Math.round(120 * s), 700, HEAD);
    ctx.fillStyle = st.fg; ctx.font = '700 ' + ts + 'px ' + HEAD; ctx.fillText(title, cx, y);
    y += 72 * s;
    ctx.fillStyle = st.sub; ctx.font = '500 ' + Math.round(34 * s) + 'px ' + BODY; ctx.fillText(mo.y + ' AH', cx, y);

    // three day boxes
    y += 80 * s;
    var gap = 24 * u, bx = 90 * u, bw = (W - bx * 2 - gap * 2) / 3, bh = 260 * s;
    days.forEach(function (x, i) {
      var X = bx + i * (bw + gap), mx = X + bw / 2;
      ctx.fillStyle = st.box; ctx.fillRect(X, y, bw, bh);
      ctx.strokeStyle = i === 0 ? st.acc : st.line; ctx.lineWidth = (i === 0 ? 4 : 2) * u; ctx.globalAlpha = i === 0 ? 1 : .6;
      ctx.strokeRect(X, y, bw, bh); ctx.globalAlpha = 1;
      var ds = fit(ctx, ord(x.h.d), bw - 40 * u, Math.round(bh * .36), 700, HEAD);
      ctx.fillStyle = st.boxFg; ctx.font = '700 ' + ds + 'px ' + HEAD; ctx.fillText(ord(x.h.d), mx, y + bh * .46);
      ctx.fillStyle = st === STYLES.olive ? st.acc : st.acc2;
      var wd = new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(x.g);
      fit(ctx, wd, bw - 30 * u, Math.round(bh * .12), 600, BODY); ctx.fillText(wd, mx, y + bh * .68);
      var dm = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(x.g);
      ctx.fillStyle = st.sub; fit(ctx, dm, bw - 30 * u, Math.round(bh * .11), 500, BODY); ctx.fillText(dm, mx, y + bh * .84);
    });
    y += bh + 120 * s;

    // call to action + clinic block
    ctx.fillStyle = st.acc; ctx.font = '700 ' + Math.round(44 * s) + 'px ' + HEAD;
    ctx.fillText('Book your Sunnah day', cx, y);
    y += 40 * s;
    ctx.strokeStyle = st.line; ctx.lineWidth = 2 * u; ctx.globalAlpha = .5;
    ctx.beginPath(); ctx.moveTo(cx - 90 * u, y); ctx.lineTo(cx + 90 * u, y); ctx.stroke(); ctx.globalAlpha = 1;
    y += 88 * s;
    var ns = fit(ctx, name, W - 180 * u, Math.round(70 * s), 700, HEAD);
    ctx.fillStyle = st.fg; ctx.font = '700 ' + ns + 'px ' + HEAD; ctx.fillText(name, cx, y);
    if (sub) { y += 58 * s; ctx.fillStyle = st.sub; fit(ctx, sub, W - 200 * u, Math.round(36 * s), 500, BODY); ctx.fillText(sub, cx, y); }
    y += 82 * s;
    var cs = fit(ctx, contact, W - 260 * u, Math.round(38 * s), 700, BODY);
    var cw = ctx.measureText(contact).width + 90 * u, ch = cs + 46 * u;
    ctx.fillStyle = st.acc; ctx.fillRect(cx - cw / 2, y - ch * .68, cw, ch);
    ctx.fillStyle = (st === STYLES.olive || st === STYLES.pink) ? '#ffffff' : '#141007';
    ctx.font = '700 ' + cs + 'px ' + BODY; ctx.fillText(contact, cx, y + cs * .02);

    if (!(clean || forceClean)) {
      ctx.fillStyle = st.sub; ctx.globalAlpha = .85; ctx.font = '500 ' + Math.round(24 * u) + 'px ' + BODY;
      ctx.fillText('Made with Aafiyah Digital · aafiyahdigital.com/tools', cx, H - 82 * u); ctx.globalAlpha = 1;
    }
  }

  function download() {
    draw();
    var mo = DATA.months[+val('month') || 0];
    var a = document.createElement('a');
    a.download = 'sunnah-days-' + MONTHS[mo.m - 1].toLowerCase().replace(/[^a-z]+/g, '-') + '-' + mo.y + '-' + val('size') + '.png';
    canvas.toBlob(function (b) { a.href = URL.createObjectURL(b); document.body.appendChild(a); a.click(); a.remove(); }, 'image/png');
    track('sunnah_days_download', { size: val('size'), style: val('style'), clean: clean ? 'yes' : 'no' });
  }

  function track(ev, p) { try { if (window.gtag) gtag('event', ev, p || {}); } catch (e) {} }

  // ---------- wire up ----------
  ['name', 'area', 'note', 'contact'].forEach(function (k) { if (S[k]) form.elements[k].value = S[k]; });
  ['style', 'size'].forEach(function (k) { if (S[k]) { var el = $('input[name=' + k + '][value="' + S[k] + '"]', form); if (el) el.checked = true; } });
  var offEl = $('input[name=off][value="' + off + '"]'); if (offEl) offEl.checked = true;
  if (S.fast) $('#sd-fast').checked = true;

  form.addEventListener('input', function () { ['name', 'area', 'note', 'contact', 'style', 'size'].forEach(function (k) { S[k] = val(k); }); save(); draw(); });
  form.addEventListener('change', function () { ['style', 'size'].forEach(function (k) { S[k] = val(k); }); save(); draw(); });
  $$('input[name=off]').forEach(function (el) { el.addEventListener('change', function () { off = +el.value; S.off = off; save(); render(); }); });
  $('#sd-fast').addEventListener('change', function () { S.fast = this.checked; save(); render(); });
  $('#sd-ics').addEventListener('click', ics);
  $('#sd-dl').addEventListener('click', download);

  function setClean() {
    clean = true;
    var n = $('[data-sd="wm-note"]'); if (n) n.textContent = 'Clean downloads unlocked on this device.';
    var u = $('#unlock'); if (u) { u.classList.add('is-done'); if (!$('.sd-unlock-done', u)) $('.sd-unlock-copy', u).insertAdjacentHTML('beforeend', '<p class="sd-unlock-done">Unlocked. Your downloads are now clean, and we\'ll email you before each month\'s Sunnah days.</p>'); }
    draw();
  }
  if (clean) setClean();

  // email unlock
  var uf = $('#sd-unlock-form');
  if (uf) {
    try {
      var q = new URLSearchParams(location.search);
      uf.source.value = (q.get('src') || q.get('utm_source') || '').slice(0, 60);
      var rf = JSON.parse(localStorage.getItem('ad_ref') || 'null'); if (rf && rf.v) uf.ref.value = rf.v;
    } catch (e) {}
    uf.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = $('button[type=submit]', uf), m = $('.fl-msg', uf);
      function err(t) { m.hidden = false; m.textContent = t; }
      if (!uf.first_name.value.trim()) { uf.first_name.focus(); return err('Please add your first name.'); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(uf.email.value.trim())) { uf.email.focus(); return err('Please check your email address.'); }
      uf.practice.value = val('name'); uf.city.value = val('area');
      b.disabled = true; b.firstChild.textContent = 'Unlocking…'; m.hidden = true;
      fetch('https://api.aafiyahdigital.com/tools-signup', { method: 'POST', body: new FormData(uf) }).then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
        try { localStorage.setItem('ad_tools_clean', '1'); } catch (x) {}
        track('generate_lead', { lead_source: 'tools-sunnah-days' });
        if (window.fbq) fbq('track', 'Lead');
        setClean();
      }).catch(function (x) {
        err(x.message); b.disabled = false; b.firstChild.textContent = 'Unlock clean downloads';
        if (window.turnstile) turnstile.reset($('.cf-turnstile', uf));
      });
    });
  }

  render();
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load('700 80px Poppins'), document.fonts.load('500 30px Inter'), document.fonts.load('700 30px Inter')]).then(function () { draw(); }, function () {});
  }
})();
