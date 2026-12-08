# Zead Ibn Tarek — portfolio

Bilingual (English / Arabic, RTL) cybersecurity portfolio. React 19 · Vite · Tailwind v4 · motion · three.js.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve the build locally
```

## Where to edit what

| I want to change… | File |
|---|---|
| Name, links (GitHub / LinkedIn / email / CV), hero sentences, menu footer text | `src/content/site.js` |
| All visible texts (EN + AR) | `src/locales/en.json`, `src/locales/ar.json` |
| Skills ring + lists (statuses practiced / learning / basics) | `src/content/skills.js` (+ names & quotes in the locales, `expertise.*`) |
| Projects | `src/content/projects.js` |
| Labs & experiments / Certifications | `src/content/labs.js`, `src/content/certifications.js` |
| Write-ups / articles | add a `.md` file in `src/content/blog/` (frontmatter: title, date, lang, summary) |
| **Colours** (dark + light) | `src/styles/theme.css` |
| Colours inside the 3D scenes | `src/lib/scenePalette.js` |
| Buttons, cards, menu, cursor, bot and other component styles | `src/styles/components.css` |
| Hero 3D shield | `src/components/three/ShieldScene.jsx` (shape in `shield.js`) |
| Work 3D ring (tiles, camera, speed) | `src/components/three/WorkScene.jsx` (+ icons in `icons.js`) |
| Menu (5 links, robot hands, dot) | `src/components/layout/MenuOverlay.jsx` |
| Header (logo + name pill: name shows only at the top of Home; tap on Home plays the shield animation) | `src/components/layout/Header.jsx` (+ `.brand*` in `components.css`) |
| Blog shortcut in the header (Home only) | `src/components/ui/BlogButton.jsx` |
| Theme / language switch effect (cheap sheet instead of a page snapshot) | `src/lib/veil.js` |
| 3D on/off decision, quality tiers, `?3d=debug` | `src/lib/webgl.js` |
| Download CV button (fingerprint scan, ~4 s, then the file is saved) | `src/components/ui/CvButton.jsx` (+ `.cv-*` in `components.css`, texts `contact.cvScan` / `contact.cvDone`) |
| Intro screen | `src/components/ui/Preloader.jsx` (waits for fonts + 3D via `src/lib/intro.js`) |
| Intro-screen logo pieces (wolf head + shield, drawn separately then joined) | `src/assets/logo-head.webp`, `src/assets/logo-shield.webp` (same 1:1 frame, so they stack exactly) |
| Logo / favicons / social image | `src/assets/logo-*.webp`, `public/icon-*.png`, `public/favicon.ico`, `public/og-image.png` |

## Folder map

```
src/
  components/
    layout/    Header, MenuOverlay, Footer
    sections/  Hero, About, Expertise, Work, Contact   (one per page section)
    work/      cards used inside Work (ProjectCard, StatusRows, PostCard)
    ui/        small reusable pieces (Section, Cursor, Preloader, BotIcon, Quote, TiltCard, …)
    three/     WebGL scenes
  content/     your data (links, skills, projects, labs, certifications, blog .md)
  lib/         helpers (theme, intro state, mail/copy, blog loader, webgl check, scene palette, i18n)
  locales/     en.json / ar.json
  pages/       Home, Post, NotFound
  styles/      theme.css (tokens) · components.css · index.css
public/        icons, manifest, robots, _headers (security), _redirects (SPA fallback), .well-known/security.txt
```

## Notes

* **Speed.** `three.js` is its own file (`three-*.js`, ~145 kB gzip) and only downloads for the 3D scenes; the article page (markdown) is lazy too. The intro screen waits for fonts + the hero 3D scene so the page appears in one step. Data-saver / low-memory devices skip WebGL and get the static logo.
* **Dark/light.** Every colour is a CSS variable in `theme.css`. In light mode the hero sits on a deep-blue surface (`.hero-surface`).
* **Accessibility.** Reduced-motion is respected (CSS + scenes + cursor); the 3D parts are decorative (`aria-hidden`) and every action also exists as a normal button/tab.
* **Before publishing.** Make `og:image` in `index.html` an absolute URL (`https://your-domain/og-image.png`); add `Canonical`/`Expires` renewal in `public/.well-known/security.txt` yearly; put your CV at `public/cv.pdf` and set `links.cv`.
* **Hosting.** `_redirects` (SPA fallback) and `_headers` (CSP etc.) are read by Netlify / Cloudflare Pages. On other hosts add the equivalent rewrite `/* → /index.html`. If you add analytics or other external scripts, extend the CSP in `_headers`.

---
## Round 12 — what changed and how to use it

**Blog (`/blog`)** — add an article = add one file in `src/content/blog/` (copy `docs/writeup-template.md`).
Front-matter: `title, date, lang, category (networks|web|crypto|vulns|os), type (only for vulns: sqli|bac|ssrf|csrf|xss|cmdi|other), platform (thm|portswigger|htb|juice), difficulty, tags, summary`.
Add `draft: true` to hide a post until it is ready. Screenshots go in `public/blog/img/` (use compressed `.webp`) and are linked as `/blog/img/name.webp`.
The list reads only the front-matter (built into a small index), article text loads when opened, so many articles do not slow the site.

**Reactions & comments (Giscus)** — already configured in `giscus` inside `src/content/site.js` (repo `ibntarek/my-portfolio`, category `Blog`). The repo must stay public and the giscus app installed.

**Comment box look** — `public/giscus/dark.css` and `light.css` restyle Giscus to match the site, hide the details visitors do not need and keep only 👍 👎 ❤️. They only work on the published HTTPS site. Open any post with `?owner=1` to see Giscus with its full, unmodified interface (remembered in that browser; `?owner=0` turns it off). Moderating (delete / hide / edit comments, block users, lock a discussion) is done on GitHub: repo → Discussions → category Blog.

**Loading** — the intro types the name first; the 3D hero and the Work ring start only after that, and the page opens when fonts, the hero, the About photo and the Work code are ready (12 s safety limit). Home stays mounted while you read the blog, so Back is instant and restores your scroll position. Blog and article code are fetched in the background after the first screen.

**Content files** — `content/labs.js` (platform cards and numbers), `content/certifications.js` (`dim: true` greys the OSCP badge until earned), `content/projects.js`, `content/skills.js`.

**CV** — `public/Zead-Ibn-Tarek-CV.pdf`, linked from Contact (`site.links.cv`).

**Deploy (Cloudflare Pages, connected to the GitHub repo)** — project `zead-portfolio`. Settings → Builds: build command `npm run build`, output directory `dist`; `.node-version` (22) pins Node (Vite 8 needs 20.19+).
`public/_headers` (security headers) and `public/_redirects` (so `/blog/...` links open directly) only work on Cloudflare Pages, not GitHub Pages.
`url` in `site.js` is `https://zead-portfolio.pages.dev`; if you get your own domain, change it there and in `public/robots.txt` and `public/.well-known/security.txt`.
Renew `Expires` in `security.txt` once a year.

**Visit statistics** — in Cloudflare: *Web Analytics → add site* (no cookies, no banner). The CSP already allows its script.

---
## Testing on your phone before publishing
1. **Same Wi-Fi (quickest):** `npm run build` then `npm run preview -- --host`. Open the `Network:` address it prints (like `http://192.168.x.x:4173`) on the phone. Allow Node.js on *Private* networks if Windows Firewall asks. Use `preview`, not `dev`: `npm run dev` is much slower than the real site.
2. **Cloudflare preview (most accurate, HTTPS):** push to another branch (e.g. `test`) — Cloudflare Pages builds a separate preview URL without touching the main site. The Giscus comment styling only works over HTTPS, so test it there.
3. **Tunnel:** `cloudflared tunnel --url http://localhost:4173` gives a temporary public HTTPS link (needs `cloudflared` installed).

## Smoothness notes
- Cards no longer use a blurred backdrop (looked identical, ~half of the slow frames while scrolling). The header controls keep it.
- Hover effects never move the element that receives the pointer (the card tilts inside a static wrapper; lifted buttons keep an invisible strip below them) — that removes the flicker some browsers (Firefox) showed at edges.
- Expertise opens on click / tap, not on hover.
