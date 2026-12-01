// Interaction checks: terminal commands, i18n, keyboard access, mode switching.
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const ok = (name, cond, extra = '') => console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);

await p.goto(base + '/?agent=0');
await p.waitForSelector('[data-win="terminal"]');
// Content in the DOM from first paint (pre-hydration HTML)
const html = await (await fetch(base + '/')).text();
ok('SSR: name, title, latest role in HTML', html.includes('Mohamed Ali Charfi') && html.includes('AI Agents') && html.includes('Originator AI'));
ok('SSR: recruiter CV in HTML', html.includes('id="cv"') && html.includes('Les Ciments de Bizerte'));
ok('no cookies set', (await p.context().cookies()).length === 0);

// Terminal
const term = p.locator('[data-term-input]');
for (const cmd of ['help', 'skills', 'contact', 'cat cv', 'foo']) { await term.fill(cmd); await term.press('Enter'); }
const termText = await p.locator('[data-win="terminal"] [role="log"]').innerText();
ok('terminal help', termText.includes('lang de|en'));
ok('terminal skills', termText.includes('Spring Boot'));
ok('terminal contact', termText.includes('dalicharfi8@gmail.com'));
ok('terminal cat cv', termText.includes('Download CV'));
ok('terminal unknown command', termText.includes('command not found'));
await term.fill('help'); await term.press('Enter');
await term.press('ArrowUp');
ok('terminal history', (await term.inputValue()) === 'help');
await term.fill('lang de'); await term.press('Enter');
await p.waitForURL(/\/de\/$/, { timeout: 3000 }).catch(() => {});
ok('terminal lang de navigates', p.url().endsWith('/de/'), p.url());
ok('DE page lang attr', (await p.getAttribute('html', 'lang')) === 'de');
ok('DE content', (await p.content()).includes('Berufserfahrung'));
// Explicit choice persisted → EN visit with German browser stays EN after clicking EN
await p.click('.menubar [data-lang="en"]');
await p.waitForURL(base + '/');
ok('lang switch link persists choice', (await p.evaluate(() => localStorage.getItem('lang'))) === 'en');

// Keyboard: Tab to skip link, dock, open window with Enter, Escape closes
await p.goto(base + '/?agent=0');
await p.waitForTimeout(400);
await p.keyboard.press('Tab');
ok('first Tab = skip link', (await p.evaluate(() => document.activeElement?.textContent)) === 'Skip to CV');
await p.focus('[data-dock="browser"]');
await p.keyboard.press('Enter');
await p.waitForTimeout(300);
ok('Enter on dock opens window + focuses it', await p.evaluate(() => document.activeElement?.getAttribute('data-win') === 'browser'));
await p.keyboard.press('Tab');
await p.keyboard.press('Tab');
ok('Tab moves from close button to active tab', await p.evaluate(() => document.activeElement?.getAttribute('role') === 'tab'));
await p.keyboard.press('ArrowRight');
ok('tabs arrow-key navigation', (await p.getAttribute('[role="tab"][aria-selected="true"]', 'id')) === 'tab-1');
await p.keyboard.press('Escape');
await p.waitForTimeout(300);
ok('Escape closes window, focus back to dock', (await p.locator('[data-win="browser"]').count()) === 0 && await p.evaluate(() => document.activeElement?.getAttribute('data-dock') === 'browser'));

// Drag a window
const bar = p.locator('[data-win="terminal"] .win-titlebar');
const b1 = await p.locator('[data-win="terminal"]').boundingBox();
await bar.hover({ position: { x: 200, y: 15 } });
await p.mouse.down(); await p.mouse.move(b1.x + 100, b1.y + 200, { steps: 5 }); await p.mouse.up();
const b2 = await p.locator('[data-win="terminal"]').boundingBox();
ok('window drag', Math.abs(b2.y - b1.y - 185) < 30, `${b1.y} → ${b2.y}`);

// Settings switch highlights experience
await p.click('[data-dock="settings"]');
await p.click('[data-area-switch="mobile"]');
ok('switch aria-checked', (await p.getAttribute('[data-area-switch="mobile"]', 'aria-checked')) === 'true');
ok('focus area highlights matching role', (await p.locator('[data-exp="2"].card-match').count()) === 1);

// Skip link → recruiter mode, and back
await p.focus('.skip-link');
await p.keyboard.press('Enter');
await p.waitForTimeout(200);
ok('skip link → recruiter mode + focus CV', (await p.getAttribute('html', 'data-mode')) === 'recruiter' && await p.evaluate(() => document.activeElement?.id === 'cv'));
await p.click('[data-set-mode="desktop"][data-watch]');
await p.waitForTimeout(600);
ok('Watch the agent → desktop + run', (await p.getAttribute('html', 'data-mode')) === 'desktop' && (await p.getAttribute('[data-agent]', 'data-agent')) === 'running');
await p.keyboard.press('Shift');
await p.waitForTimeout(200);
ok('keypress stops run', (await p.getAttribute('[data-agent]', 'data-agent')) === 'stopped');

// JSONL
const jsonl = await (await fetch(base + '/trajectory.jsonl')).text();
const rows = jsonl.trim().split('\n').map((l) => JSON.parse(l));
ok('trajectory.jsonl valid', rows[0].type === 'episode' && rows.at(-1).reward === 0.94 && rows.length === 18, `${rows.length} rows`);

// Legal pages
for (const path of ['/impressum/', '/datenschutz/']) ok(`legal ${path}`, (await fetch(base + path)).status === 200);

ok('no console errors', errors.length === 0, errors.join(' | '));
await browser.close();
