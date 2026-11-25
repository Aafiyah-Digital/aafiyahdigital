// Builds partner-kit banners from the shared dashboard art in brand/social/first-post-4x5.html.
// social-1200x628.png and leaderboard-728x90.png are hand-made; not rebuilt here.
// Usage: node brand/partner-kit/build.mjs  (writes HTML here, PNGs to /partner-kit)
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
const here = new URL('.', import.meta.url).pathname;
const root = here + '../../';
const src = readFileSync(root + 'brand/social/first-post-4x5.html', 'utf8');
const head = src.slice(0, src.indexOf('body{width:1080px'));
const art = src.slice(src.indexOf('<svg viewBox'), src.indexOf('</svg>') + 6)
  .replace('<svg viewBox="0 0 620 490"', '<svg viewBox="12 2 604 462" preserveAspectRatio="xMidYMid meet"');
const H1 = 'Websites for Hijama therapists, <span>with Sunnah-day booking.</span>';
const SUB = 'WhatsApp booking · Google set-up · Live in days';
const CTA = 'See the demos →';
const base = `.col{position:absolute;inset:0;display:flex;flex-direction:column}.art{flex:1;min-height:0;display:flex}.art svg{width:100%;height:100%}`;
const kits = {
  'square-1080x1080': [1080, 1080, `.col{padding:56px 64px 60px}`, `
    <div class="logo" style="font-size:34px"><span>Aafiyah</span> Digital</div>
    <div class="k" style="font-size:20px;margin-top:30px">Made by a Hijama therapist</div>
    <h1 style="font-size:70px;margin-top:14px">${H1}</h1>
    <div class="art" style="margin:26px -20px 22px"><svg${art.slice(4)}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:24px"><div class="sub" style="font-size:25px">${SUB}</div><div class="cta" style="font-size:28px;padding:20px 30px">${CTA}</div></div>`],
  'story-1080x1920': [1080, 1920, `.col{padding:130px 60px 150px;align-items:center;text-align:center}`, `
    <div class="logo" style="font-size:44px"><span>Aafiyah</span> Digital</div>
    <div class="k" style="font-size:26px;margin-top:56px">Made by a Hijama therapist</div>
    <h1 style="font-size:98px;margin-top:20px">${H1}</h1>
    <div class="art" style="width:1060px;margin:40px 0 36px"><svg${art.slice(4)}</div>
    <div class="sub" style="font-size:32px">${SUB}</div>
    <div class="cta" style="font-size:40px;padding:26px 44px;margin-top:40px">${CTA}</div>`],
  'mpu-300x250': [300, 250, `.col{padding:14px 16px 14px}`, `
    <div class="logo" style="font-size:13px"><span>Aafiyah</span> Digital</div>
    <h1 style="font-size:19px;margin-top:6px">${H1}</h1>
    <div class="art" style="margin:4px -8px 6px"><svg${art.slice(4)}</div>
    <div><div class="cta" style="font-size:12px;padding:8px 12px">${CTA}</div></div>`],
  'skyscraper-160x600': [160, 600, `.col{padding:22px 12px 24px;align-items:center;text-align:center}`, `
    <div class="logo" style="font-size:15px"><span>Aafiyah</span> Digital</div>
    <div class="k" style="font-size:9px;margin-top:22px;line-height:1.4">Made by a Hijama therapist</div>
    <h1 style="font-size:25px;margin-top:8px">${H1}</h1>
    <div class="art" style="width:180px;margin:14px 0 10px"><svg${art.slice(4)}</div>
    <div class="sub" style="font-size:12.5px;line-height:1.5;margin-bottom:16px">WhatsApp booking<br>Google set-up<br>Live in days</div>
    <div class="cta" style="font-size:12px;padding:10px 12px">${CTA}</div>`],
};
const chrome = homedir() + '/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64/chrome-headless-shell';
for (const [name, [w, h, css, body]] of Object.entries(kits)) {
  const html = `${head}${base}${css}body{width:${w}px;height:${h}px;margin:0;position:relative;overflow:hidden}</style></head><body><div class="pat"></div><div class="col">${body}</div><div class="line" style="height:${Math.max(3, Math.round(h / 170))}px"></div></body></html>`;
  writeFileSync(here + name + '.html', html);
  execFileSync(chrome, ['--headless', '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${w},${h}`, '--virtual-time-budget=4000', `--screenshot=${root}partner-kit/${name}.png`, 'file://' + here + name + '.html'], { stdio: 'ignore' });
  console.log('built', name);
}
