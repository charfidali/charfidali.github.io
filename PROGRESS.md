# Progress

How to resume: read PLAN.md and DECISIONS.md, then `npm install && npm run build`,
`npx astro preview --port 4321`, and `node scripts/shots.mjs` (set `CHROME_PATH` if
Playwright's bundled browser isn't installed) to get screenshots in `shots/`.

## Phase 1 – shell, windows, recruiter mode ✅
- Astro 7 + React 19 island + Tailwind 4 + Motion; old Colorlib template removed.
- Content: `content/profile.json` (EN) + `content/profile.de.json` (DE, from the German CV).
- Window manager: draggable (title bar), focus-on-click, close button, Escape closes and
  returns focus to the dock, `role="dialog"` + `aria-labelledby`, z-ordering.
- Apps: Terminal, Experience (accordion), Projects browser (ARIA tabs with arrow keys),
  Settings (focus-area switches highlight matching roles + skills), Mail (mailto + CV).
- Recruiter mode: static Astro CV; one-click from menu bar/hero/skip link; print CSS
  verified to fit one A4 page in EN and DE (`shots/cv-print-*.pdf`).
- Mode is set on `<html data-mode>` before first paint; no JS ⇒ recruiter mode.

## Phase 2 – agent run + trajectory panel ✅
- `src/agent/script.ts` drives both the live run and `/trajectory.jsonl`.
- Runs ~18 s, once per visitor (`localStorage["agentRun.seen"]`); `?agent=1|0` overrides.
- Any pointerdown / wheel / keydown / touchstart aborts immediately ("control handed to you").
- Trace rows: action call with live coordinates, thought, timestamp, mini thumbnail.
- Grader: 4 criteria, reward 0.94, verdict HIRE, self-aware note, "Get in touch".
- Reduced motion ⇒ no run, static desktop.

## Phase 3 – terminal + i18n ✅
- Terminal: help, whoami, skills, contact, cat cv, lang de|en (+ clear, ↑/↓ history).
- EN at `/`, DE at `/de/` (hreflang); German browsers redirected once unless a language
  was chosen explicitly (`localStorage["lang"]`).
- `scripts/check.mjs`: 28 interaction/a11y checks (terminal, i18n, keyboard, drag,
  focus areas, skip link, run interruption, JSONL, legal pages, no cookies) — all pass.

## Phase 4 – mobile, perf, SEO, deploy
- (pending)

## Known issues
- none open
