# Valves Films: portfolio

A one-page portfolio for a video editor and motion designer, visual-first. It's built with Vite and vanilla JS, with **GSAP + ScrollTrigger** for animation and **Lenis** for smooth scrolling. The output is fully static (`dist/`), so no server is needed.

- **Repo:** https://github.com/ViniciusAlvesz/ValvesFilms
- **Production:** https://valvesfilms.com.br (Vercel, project `valves-films/valvesfilms`)
- **Vercel URL:** https://valvesfilms-valves-films.vercel.app

> Status: **visual draft**. The name, texts, numbers, clients and all media are placeholders.

## Commands

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # builds dist/
npm run preview   # serves dist/ locally
```

## Deploy

Vercel is connected to the GitHub repo. Work happens on **`develop`**: each push there gets a preview URL. **Merging into `main` deploys to production.** Vercel detects Vite on its own, so the project needs no build configuration.

Useful CLI commands (the folder is already linked through `.vercel/`):

```bash
vercel ls                                   # list deployments
vercel rollback                             # roll production back to the previous deployment
vercel domains inspect valvesfilms.com.br   # check DNS/nameservers
```

`base: './'` in `vite.config.js` keeps the build portable, so it can also be uploaded to any static host or subfolder. `public/.htaccess` only matters on Apache/LiteSpeed hosts such as Hostinger; Vercel ignores it.

## Structure

| File | Role |
|---|---|
| `public/content/site.json` | **All the content**: hero, featured order, projects, categories, texts, clients, services, contact |
| `src/content.js` | Content adapter. This is the only file that changes when the CMS arrives |
| `src/render.js` | Builds the HTML from the JSON (every value goes through `esc()`) |
| `src/main.js` | Lenis, GSAP animations, cursor, loader, filters, before/after, scroll timecode |
| `src/player.js` | Video modal (`mp4`, `youtube`, `vimeo`) |
| `src/styles.css` | Tokens in `:root` (colors, fonts, gutter) plus one block per section |
| `index.html` | Page skeleton; sections are filled in through `data-*` attributes |
| `public/media/` | **Placeholders** generated with ffmpeg. Swap these for real work |

## Sections

Loader (timecode) → Hero (reel full-bleed; on scroll it shrinks into a "frame") → Marquee → Featured (pinned horizontal carousel on desktop, swipe on mobile) → Project index with filters and a cursor-following preview (thumbnails on mobile) → Color grading before/after → About (text revealed on scroll + counters) → Clients → Services → Contact (WhatsApp + email) → Footer.

The header timecode follows scroll progress (the whole page "lasts" 3 min of timeline at 24 fps). When the visitor's system asks for reduced motion, the animations are turned off.

## Changing content

All of it is in `public/content/site.json`:

- **Order of the featured projects:** `featured.projects` (array of project IDs).
- **New project:** add it to `projects` with `id`, `title`, `client`, `year`, `category` (an ID from `categories`), `duration`, `thumb`, `preview`, `player`.
- **Video in the modal:** `player: { "type": "vimeo", "src": "123456789" }`, or `youtube` + ID, or `mp4` + URL.
- **Media:** put full-length videos on Vimeo/YouTube. Keep only short previews in `public/media/`: 5–8 s, ~1–2 MB, 960px wide, H.264, no audio, `+faststart`.
- **Colors/fonts:** variables in `:root` in `src/styles.css`. Fonts are self-hosted through `@fontsource` (Anton, Inter Tight, JetBrains Mono).

## Path to a CMS

`site.json` already has the shape of an API response. To bring in WordPress (or another headless CMS):

1. In WP (custom post type `projeto` + ACF + an options page), expose a REST endpoint that returns this same JSON.
2. Change `CONTENT_URL` in `src/content.js` to that endpoint. If the format differs, normalize it in `adapt()`.
3. Enable CORS on WP for the site's domain.

No changes are needed in the render or animation code.

## References

Visual and interaction references for the project:

- https://andremograph-portfolio.vercel.app/ (structure: featured work, filters by category, color before/after)
- https://gamerando.framer.website/
- https://artedez.com.br/
- https://calculadora-vertigo.netlify.app/
