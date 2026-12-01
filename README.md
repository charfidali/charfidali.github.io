# charfidali.github.io — "Agent Run" portfolio

Portfolio of **Mohamed Ali Charfi**: a dark, glassy desktop where a scripted computer-use
agent evaluates the CV in ~20 s (skippable, any input hands over control), plus a clean
recruiter view that prints as a one-page CV. EN at `/`, DE at `/de/`.

## Edit content
- `content/profile.json` (English) and `content/profile.de.json` (German) — keep facts identical.
- UI strings: `src/i18n/en.json`, `src/i18n/de.json`.
- Agent script: `src/agent/script.ts` (also generates `/trajectory.jsonl`).
- CV PDFs: `public/assets/Mohamed_Ali_Charfi_CV_EN.pdf` (English pages) and `public/assets/Mohamed_Ali_Charfi_Lebenslauf.pdf` (German pages).

## Develop
```sh
npm install
npm run dev        # http://localhost:4321  (?agent=1 forces the run, ?agent=0 disables it, ?view=cv)
npm run build      # astro check + static build to dist/
npx astro preview --port 4321
node scripts/shots.mjs   # Playwright screenshots → shots/
node scripts/check.mjs   # interaction / a11y checks
node scripts/og.mjs      # regenerate Open Graph images
```

## Deploy
GitHub Actions (`.github/workflows/deploy.yml`) builds every push and PR and deploys
`master` to GitHub Pages. Custom domain later: add `public/CNAME` and set the repository
variable `SITE_URL`.

See `PLAN.md`, `DECISIONS.md` and `PROGRESS.md` for the design and build log.
