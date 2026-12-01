# Agent Run portfolio – plan

A visitor lands on a dark, glassy desktop. A scripted "computer-use agent" spends ~20 s
evaluating Mohamed Ali Charfi: it opens Terminal (`whoami`), Experience (expands the
Originator AI role), Settings (enables the AI + full-stack focus areas), Mail (drafts a
message) and finally a Grader window scores the run (reward ≈ 0.94, verdict HIRE).
Any user input stops the run and hands over control. A Recruiter mode renders the same
content as a clean, printable one-page CV.

## Architecture

```
content/profile.json        EN content (single source of truth, from the 2026 CV)
content/profile.de.json     DE content (same facts, German wording from the original CV)
src/i18n/{en,de}.json       UI strings
src/lib/content.ts          typed loader: getContent(lang) → { profile, t }
src/agent/script.ts         the scripted trajectory (steps, targets, actions)
src/pages/index.astro       EN page   (/)
src/pages/de/index.astro    DE page   (/de/)
src/pages/trajectory.jsonl.ts   static JSONL export of the scripted run
src/pages/impressum.astro, datenschutz.astro   TODO placeholders (no cookies, no tracking)
src/components/
  Layout.astro              <head>: SEO, OG, hreflang, mode bootstrap script
  RecruiterCV.astro         static one-page CV (also the print stylesheet target)
  desktop/Desktop.tsx       React island: window manager, dock, agent runner
  desktop/Window.tsx        draggable/focusable/closable window (role=dialog)
  desktop/apps/*.tsx        Terminal, Experience, Browser, Settings, Mail, Grader
  desktop/Trajectory.tsx    computer-use trace panel + thumbnails + JSONL link
```

### Modes
`<html data-mode="desktop|recruiter">` is set by an inline head script before first paint
(stored choice → else viewport < 768 px ⇒ recruiter, else desktop). Without JS the page
stays in recruiter mode. Print always uses the recruiter CV.

### Agent runner
Steps are data (`script.ts`). The runner resolves each step's target element, animates a
fake cursor to its centre, records the measured coordinates in the trace, then applies the
step's effect through the same reducer the user drives. `pointerdown`, `wheel`,
`keydown` and `touchstart` on the window abort the run immediately. Autoplay happens once
(`localStorage["agentRun.seen"]`), never under `prefers-reduced-motion`.

## Phases
1. Shell + windows + recruiter mode (Astro/Tailwind setup, content loader, window manager,
   dock, all apps with static content, recruiter CV + print CSS).
2. Agent run + trajectory panel (script, cursor, interruption, thumbnails, JSONL, grader).
3. Terminal commands + i18n (EN/DE pages, language detection, `lang` command).
4. Mobile (phone home screen), performance, SEO/OG image, legal placeholders,
   GitHub Actions deploy, Lighthouse, PR.

Each phase: `npm run build` (includes `astro check`), Playwright screenshots at 1440 px and
390 px, fix, commit.
