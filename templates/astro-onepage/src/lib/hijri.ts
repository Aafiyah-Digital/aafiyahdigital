// Sunnah days (17th, 19th, 21st) in the CURRENT Hijri month only,
// using the Umm al-Qura calendar built into the browser.
// Runs in the visitor's browser so dates are always live.

export type SunnahDay = { date: Date; hijriDay: number; month: string; greg: string; inDays: number };

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', opts);

export function hijriToday(): string {
  try { return fmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); } catch { return ''; }
}

export function sunnahDays(): { days: SunnahDay[]; month: string; nextMonth: string } {
  let day: Intl.DateTimeFormat, mon: Intl.DateTimeFormat;
  try { day = fmt({ day: 'numeric' }); mon = fmt({ month: 'long' }); } catch { return { days: [], month: '', nextMonth: '' }; }
  const greg = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const d0 = new Date(); d0.setHours(12, 0, 0, 0);
  const month = mon.format(d0);
  const days: SunnahDay[] = [];
  let nextMonth = '';
  const d = new Date(d0);
  for (let i = 0; i < 31; i++) {
    const m = mon.format(d);
    if (m !== month) { nextMonth = m; break; }
    const n = parseInt(day.format(d), 10);
    if (n === 17 || n === 19 || n === 21) days.push({ date: new Date(d), hijriDay: n, month: m, greg: greg.format(d), inDays: i });
    d.setDate(d.getDate() + 1);
  }
  return { days, month, nextMonth };
}

export function countdown(to?: Date): string {
  if (!to) return 'Opening soon';
  const t = new Date(to); t.setHours(0, 0, 0, 0);
  const ms = t.getTime() - Date.now();
  if (ms <= 0) return 'Today';
  const mins = Math.floor(ms / 60000);
  const dd = Math.floor(mins / 1440), hh = Math.floor((mins % 1440) / 60), mm = mins % 60;
  return `${dd}d ${String(hh).padStart(2, '0')}h ${String(mm).padStart(2, '0')}m`;
}

export const ord = (n: number) => (n === 21 ? 'st' : 'th');
