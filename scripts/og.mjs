// Renders public/og-en.png and public/og-de.png (1200×630) with Playwright.
// Usage: node scripts/og.mjs   (set CHROME_PATH if Playwright's browser isn't installed)
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const avatar = 'data:image/jpeg;base64,' + readFileSync('src/assets/images/avatar.jpg').toString('base64');
const profiles = {
  en: JSON.parse(readFileSync('content/profile.json', 'utf8')),
  de: JSON.parse(readFileSync('content/profile.de.json', 'utf8')),
};
const copy = {
  en: { task: 'task: evaluate candidate', verdict: 'reward 0.94 · verdict HIRE ✓' },
  de: { task: 'Aufgabe: Kandidat bewerten', verdict: 'Reward 0.94 · Urteil EINSTELLEN ✓' },
};

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const lang of ['en', 'de']) {
  const p = profiles[lang], c = copy[lang];
  await page.setContent(`<!doctype html><html><head><style>
    body{margin:0;width:1200px;height:630px;font-family:Inter,"Segoe UI",system-ui,sans-serif;color:#fff;
      background:radial-gradient(800px 500px at 10% 110%,rgba(79,209,197,.22),transparent 60%),radial-gradient(700px 500px at 95% -10%,rgba(99,102,241,.25),transparent 60%),#070a0f;
      display:flex;align-items:center;padding:0 80px;box-sizing:border-box;gap:56px}
    img{width:220px;height:220px;border-radius:36px;object-fit:cover;box-shadow:0 30px 80px rgba(0,0,0,.6)}
    h1{font-size:68px;line-height:1.02;margin:0;letter-spacing:-1.5px}
    .t{font-size:30px;color:rgba(255,255,255,.82);margin-top:16px;line-height:1.25}
    .m{margin-top:34px;font-family:Consolas,monospace;font-size:21px;color:rgba(255,255,255,.55);line-height:1.6}
    .a{color:#4fd1c5}.brand{position:absolute;top:40px;left:80px;font-family:Consolas,monospace;font-size:22px;font-weight:700}
  </style></head><body>
    <div class="brand"><span class="a">◉</span> dali.os</div>
    <img src="${avatar}">
    <div><h1>${p.name}</h1><div class="t">${p.title}</div>
      <div class="m">${c.task}<br><span class="a">left_click</span>(442, 857) · <span class="a">type</span>("whoami")<br><span class="a">${c.verdict}</span></div></div>
  </body></html>`);
  await page.screenshot({ path: `public/og-${lang}.png` });
}
await browser.close();
console.log('og images written');
