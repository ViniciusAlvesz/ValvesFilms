# CLAUDE.md

A personal portfolio for André's friend Vinicius (Valves Films), a video editor and motion designer. One page, visual-first, in pt-BR. Read `README.md` for structure, commands and the content model.

## Context and decisions

- **Stack:** Vite + vanilla JS + GSAP (ScrollTrigger) + Lenis. We deliberately went without React/Next: it's a single animation-heavy page and the build has to stay static. Don't add a framework without asking.
- **Hosting:** Vercel (`valves-films/valvesfilms`) connected to the GitHub repo. The original plan was Hostinger, so the build is kept portable (`base: './'`, `public/.htaccess`).
- **Content:** everything lives in `public/content/site.json`, read only through `src/content.js`. Keep that contract. The future plan is a headless CMS (probably WordPress REST) returning the same JSON, so editable content must not be hardcoded in HTML/JS.
- **Design:** dark, cinematic, with a "video editing" theme (timecode, REC, film grain). Tokens are in `:root` in `src/styles.css`. There's no Figma; visual QA is done by hand by André and the friend.
- **Motion:** desktop/mobile split via `gsap.matchMedia` (pinned horizontal carousel only at ≥900px). The cursor and preview-on-hover only run with `(hover: hover) and (pointer: fine)`. Respect `prefers-reduced-motion`.
- If GSAP animates an element that CSS also moves with `transform` (e.g. the header that hides on scroll), use `clearProps`. Otherwise the inline style overrides the CSS.

## Git and deploy (important)

- Repo: `github.com/ViniciusAlvesz/ValvesFilms`. We push with the **drunksheep** account (gh CLI already authenticated).
- This repo has its own identity in `.git/config`: `André Facchini <13896042+drunksheep@users.noreply.github.com>`. The global config uses the work email (andrmedeiros account). Don't use that here, or GitHub credits the wrong account. In a new clone, set it up again.
- **Branches:** day-to-day work happens on `develop` (each push there gets a Vercel *preview* URL, not production). **Push or merge to `main` = production deploy** on valvesfilms.com.br. Commit/push only when asked. To roll back: `vercel rollback`.
- The Vercel CLI is installed and logged in; the folder is linked (`.vercel/`, `.env.local` are in `.gitignore`).

## Open items (as of 2026-12-12)

- **Domain DNS:** nameservers were changed to `ns1/ns2.vercel-dns.com`, but the .br registry was still showing `a/b.auto.dns.br`. Check with `vercel domains inspect valvesfilms.com.br`.
- **Placeholders:** the name on the site is "Vitutai" (taken from the folder name) but the brand looks like **Valves Films**. Confirm and update `site.name` / `hero.title`. Email, WhatsApp, stats, clients and projects are made up.
- **Media:** the files in `public/media/` (~10 MB) are abstract loops generated with ffmpeg. When the real material arrives: full-length videos on Vimeo/YouTube; only short previews in the repo.
- **Next steps:** visual QA → real content → CMS integration.

## Local QA

`npm run build && npx vite preview --port 4317`. Headless screenshots can be taken with the Playwright from another local project (e.g. `/var/www/html/joyshine-institucional-2026/node_modules/playwright`). Check desktop at 1440×900 and mobile at 390×844.
