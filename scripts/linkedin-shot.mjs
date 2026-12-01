// Staged screenshot for LinkedIn (1.91:1). Usage: node scripts/linkedin-shot.mjs [baseUrl] [out]
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const out = process.argv[3] ?? 'shots/linkedin.png';
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const p = await (await browser.newContext({ viewport: { width: 1800, height: 942 }, deviceScaleFactor: 4 / 3 })).newPage();
await p.goto(base + '/?agent=1');
await p.waitForFunction(() => document.querySelector('[data-agent]')?.getAttribute('data-agent') === 'done', null, { timeout: 40000 });
await p.waitForTimeout(1500);

// Close windows that mention the latest employer.
for (const app of ['grader', 'mail', 'experience', 'terminal']) {
  await p.click(`[data-win="${app}"] .win-close`);
  await p.waitForTimeout(250);
}
// Projects window on the Flutter app.
await p.click('[data-dock="browser"]');
await p.waitForTimeout(300);

async function moveWin(app, x, y) {
  await p.click(`[data-dock="${app}"]`);
  await p.waitForTimeout(250);
  const box = await p.locator(`[data-win="${app}"]`).boundingBox();
  const area = await p.locator('.desktop-area').boundingBox();
  await p.mouse.move(box.x + 150, box.y + 18);
  await p.mouse.down();
  await p.mouse.move(area.x + x + 150, area.y + y + 18, { steps: 8 });
  await p.mouse.up();
}
await moveWin('browser', 520, 40);
await moveWin('settings', 900, 170);
// Hide the "Latest: …" hero line and park the real mouse off-screen.
await p.evaluate(() => { document.querySelector('.hero-meta')?.setAttribute('style', 'display:none'); });
await p.mouse.move(1599, 835);
await p.waitForTimeout(600);
const html = await p.content();
console.log('mentions Originator in visible windows:', await p.evaluate(() => [...document.querySelectorAll('[data-win], .hero, .trace')].some((e) => e.offsetParent !== null && e.innerText.includes('Originator'))));
await p.screenshot({ path: out });
await browser.close();
