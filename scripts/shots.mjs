// Usage: node scripts/shots.mjs [baseUrl] [outDir]
// Screenshots desktop (1440×900) and mobile (390×844), plus a print PDF of the CV.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const out = process.argv[3] ?? 'shots';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const log = [];

async function page(vp, opts = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: opts.locale ?? 'en-US', reducedMotion: opts.reduced ? 'reduce' : 'no-preference', hasTouch: vp.width < 768, isMobile: vp.width < 768 });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') log.push(`[${m.type()}] ${m.text()}`); });
  p.on('pageerror', (e) => log.push(`[pageerror] ${e.message}`));
  return p;
}

const D = { width: 1440, height: 900 }, M = { width: 390, height: 844 };

// 1. Desktop first paint (agent about to start)
let p = await page(D);
await p.goto(base + '/?agent=0');
await p.waitForTimeout(800);
await p.screenshot({ path: `${out}/desktop-static.png` });

// 2. Full agent run, capture mid-run and end state
p = await page(D);
await p.goto(base + '/?agent=1');
await p.waitForTimeout(9000);
await p.screenshot({ path: `${out}/desktop-run-mid.png` });
await p.waitForFunction(() => document.querySelector('[data-agent]')?.getAttribute('data-agent') === 'done', null, { timeout: 40000 }).catch(() => log.push('run did not finish'));
const t = await p.evaluate(() => performance.now());
await p.waitForTimeout(2500);
await p.screenshot({ path: `${out}/desktop-run-end.png` });
const coords = await p.$$eval('.trace-row .text-accent', (els) => els.map((e) => e.textContent));
log.push('run finished at ~' + Math.round(t / 1000) + 's after load; actions: ' + coords.join(' | '));

// 3. Interrupt: click during run
p = await page(D);
await p.goto(base + '/?agent=1');
await p.waitForTimeout(3000);
await p.mouse.click(700, 500);
await p.waitForTimeout(400);
log.push('after user click status = ' + await p.getAttribute('[data-agent]', 'data-agent'));

// 4. Recruiter mode desktop + print PDF
p = await page(D);
await p.goto(base + '/?view=cv');
await p.waitForTimeout(500);
await p.screenshot({ path: `${out}/desktop-recruiter.png`, fullPage: true });
await p.emulateMedia({ media: 'print' });
await p.pdf({ path: `${out}/cv-print-en.pdf`, format: 'A4', printBackground: true });

// 5. German
p = await page(D, { locale: 'de-DE' });
await p.goto(base + '/?agent=0');
await p.waitForTimeout(600);
log.push('de redirect → ' + p.url());
await p.screenshot({ path: `${out}/desktop-de.png` });
await p.goto(base + '/de/?view=cv');
await p.emulateMedia({ media: 'print' });
await p.pdf({ path: `${out}/cv-print-de.pdf`, format: 'A4', printBackground: true });

// 6. Reduced motion
p = await page(D, { reduced: true });
await p.goto(base + '/');
await p.waitForTimeout(800);
log.push('reduced-motion status = ' + await p.getAttribute('[data-agent]', 'data-agent'));
await p.screenshot({ path: `${out}/desktop-reduced.png` });

// 7. Mobile default (recruiter) + agent view
p = await page(M);
await p.goto(base + '/');
await p.waitForTimeout(600);
log.push('mobile default mode = ' + await p.getAttribute('html', 'data-mode'));
await p.screenshot({ path: `${out}/mobile-recruiter.png` });
await p.click('[data-set-mode="desktop"][data-watch]');
await p.waitForTimeout(7000);
await p.screenshot({ path: `${out}/mobile-agent-mid.png` });
await p.waitForFunction(() => document.querySelector('[data-agent]')?.getAttribute('data-agent') === 'done', null, { timeout: 40000 }).catch(() => log.push('mobile run did not finish'));
await p.waitForTimeout(2500);
await p.screenshot({ path: `${out}/mobile-agent-end.png` });
p = await page(M);
await p.goto(base + '/?view=desktop&agent=0');
await p.waitForTimeout(600);
await p.screenshot({ path: `${out}/mobile-home.png` });

await browser.close();
console.log(log.join('\n'));
