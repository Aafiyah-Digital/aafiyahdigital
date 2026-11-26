// Rebuilds dark social posts (1080x1350) with centred headline, art filling the middle, big CTA.
// Usage: node brand/social/posts/_src/build.mjs [name]   -> writes <name>.html here and ../<folder>/<file>.jpg
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
const here = new URL('.', import.meta.url).pathname;
const repo = here + '../../../../';
const src = readFileSync(repo + 'brand/social/first-post-4x5.html', 'utf8');
const head = src.slice(0, src.indexOf('body{width:1080px'));
const dashArt = src.slice(src.indexOf('<svg viewBox'), src.indexOf('</svg>') + 6)
  .replace('<svg viewBox="0 0 620 490"', '<svg viewBox="12 2 604 462" preserveAspectRatio="xMidYMid meet"');
const css = `.col{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;text-align:center;padding:30px 56px 64px}
.bis{color:#e8cf95;font-size:21px;letter-spacing:.01em}
.art{flex:1;min-height:0;width:calc(100% + 40px);display:flex;margin:30px 0 28px}.art svg{width:100%;height:100%}
h1{font-size:94px}
.sub{font-size:28px}
.cta{font-size:42px;padding:26px 52px;margin-top:26px}`;
const posts = {
  'welcome': { out: '01-welcome/01.jpg', body: `
    <div class="bis">Bismillaah wal-hamdulillaah, was-salaatu was-salaamu ‘alaa Rasoolillaah</div>
    <div class="logo" style="font-size:36px;margin-top:22px"><span>Aafiyah</span> Digital</div>
    <h1 style="margin-top:30px">Websites for Hijama businesses, <span>built by a Hijama therapist.</span></h1>
    <div class="art">${dashArt}</div>
    <div class="sub">Sunnah-day booking · WhatsApp forms · Clinic dashboards</div>
    <div class="cta">Comment DEMO</div>` },
};
const chrome = homedir() + '/Library/Caches/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const only = process.argv[2];
for (const [name, p] of Object.entries(posts)) {
  if (only && only !== name) continue;
  const html = `${head}${css}body{width:1080px;height:1350px;margin:0;position:relative;overflow:hidden}</style></head><body><div class="pat"></div><div class="col">${p.body}</div><div class="line" style="height:8px"></div></body></html>`;
  writeFileSync(here + name + '.html', html);
  const png = here + name + '.png';
  execFileSync(chrome, ['--headless', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1080,1350', '--virtual-time-budget=4000', `--screenshot=${png}`, 'file://' + here + name + '.html'], { stdio: 'ignore' });
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', png, '--out', here + '../' + p.out], { stdio: 'ignore' });
  console.log('built', p.out);
}
