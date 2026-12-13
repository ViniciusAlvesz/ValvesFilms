# Vitutai: portfolio (visual draft)

A one-page portfolio for a video editor and motion designer. It's built with Vite and vanilla JS, with **GSAP + ScrollTrigger** for animation and **Lenis** for smooth scrolling. The build is static (`dist/`), so it runs on a Hostinger basic plan.

## Commands

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # builds dist/
npm run preview   # serves dist/ locally
```

**Deploy:** upload the contents of `dist/` to `public_html/` (or any subfolder, since `base: './'`).

## Structure

| File | Role |
|---|---|
| `public/content/site.json` | **All the content**: hero, featured order, projects, categories, texts, clients, services, contact |
| `src/content.js` | Content adapter. This is the only point that changes when the CMS arrives |
| `src/render.js` | Builds the HTML from the JSON |
| `src/main.js` | Lenis, GSAP animations, cursor, loader, filters, before/after |
| `src/player.js` | Video modal (`mp4`, `youtube`, `vimeo`) |
| `src/styles.css` | Tokens (colors and fonts at the top) and styles per section |
| `public/media/` | **Placeholders** generated with ffmpeg. Swap these for real work |

## Sections

Loader (timecode) → Hero (reel full-bleed; on scroll it shrinks into a "frame") → Marquee → Featured (pinned horizontal carousel on desktop, swipe on mobile) → Project index with filters and a cursor-following preview → Color grading before/after → About (text revealed on scroll + counters) → Clients → Services → Contact (WhatsApp + email).

The header timecode follows scroll progress (the whole page "lasts" 3 min of timeline).

## Changing content

- **Order of the featured projects:** `featured.projects` (array of IDs).
- **Video in the modal:** `player: { "type": "vimeo", "src": "123456789" }` or `youtube` + ID. Use Vimeo/YouTube for the full versions; keep only short previews (5–8 s, ~1–2 MB, 960px, no audio) in `media/`.
- **Colors/fonts:** variables in `:root` in `src/styles.css`.

## Path to a CMS

`site.json` already has the shape of an API response. To bring in WordPress (or another headless CMS):

1. Create in WP (ACF / custom post type `projeto` + an options page) a REST endpoint that returns this same JSON.
2. Change `CONTENT_URL` in `src/content.js` to that endpoint. If the format differs, normalize it in `adapt()`.

No changes are needed in the render or animation code.
