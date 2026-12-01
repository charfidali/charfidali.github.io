# Decisions log

Choices made while building autonomously, with the reason. Revisit any of them freely.

1. **Astro project at repo root; old Colorlib template removed.** The old `css/ js/ fonts/
   scss/ single.html` files are deleted on this branch (still in git history). Only the
   images and the CV PDF that the new site uses were moved to `public/`.
2. **Old resume PDFs dropped.** `assets/Charfi-Mohamedali-Resume.pdf` and
   `assets/Cv_charfi_mohamedali.pdf` contain the old Tunisian contact data. The current
   Lebenslauf stays at the same URL: `/assets/Mohamed_Ali_Charfi_Lebenslauf.pdf`.
3. **EN at `/`, DE at `/de/`.** Two static pages instead of client-side switching, so both
   languages are indexable (hreflang). "Default = browser language" is a tiny inline script
   on `/` that redirects to `/de/` when the first browser language is German and the
   visitor hasn't explicitly chosen a language (`localStorage["lang"]`).
4. **German content taken from the original German CV wording**, stored in
   `content/profile.de.json` with identical facts/dates to `profile.json`.
5. **"Latest role", not "current role".** The Originator AI contract ended 10/2026, so the
   hero says "Latest: AI Environment & Evaluation Engineer · Originator AI".
6. **Focus areas for the Settings app** (AI & Agents, Full-Stack Web, Mobile, DevOps &
   Tools, IT Support) are groupings of skills that already appear in the CV; they only
   drive highlighting, they add no new facts.
7. **Projects without descriptions stay without descriptions.** Only the Flutter app has
   one in the CV; the others show their category and the GitHub link.
8. **Trajectory coordinates.** The live panel shows coordinates measured from the actual
   DOM on the visitor's screen. `trajectory.jsonl` is generated at build time from the
   same script, with coordinates for the reference viewport 1440×900 (verified with
   Playwright).
9. **Grader score is a joke, not a claim.** Criteria are named after real CV facts; the
   numbers are playful and average to 0.94 as requested.
10. **Google Analytics removed.** No cookies, no tracking (non-negotiable).
11. **Impressum / Datenschutz are placeholders marked TODO.** The street address required
    for an Impressum is not published automatically — the owner must decide.
12. **GitHub Pages via Actions.** The Pages source must be switched from "Deploy from a
    branch" to "GitHub Actions" in repo settings — not done automatically because it would
    take the live site down before this PR is merged. Listed in the PR checklist.
13. **No PR preview deploy.** GitHub Pages has no per-PR previews; the build artifact is
    uploaded by CI instead.
