# PULSAS — boutique fitness studio (demo)

A portfolio site for a made-up Lithuanian boutique studio for functional and group training.
It is a static site built with Vite and vanilla TypeScript, with no runtime framework and no UI libraries.

> **This is a demo.** The studio, the coaches, the prices, the timetable, the capacity numbers, the address and the email are all made up. The site says so wherever a visitor might take them for real.

## Stack

- **Vite 6 + TypeScript.** The production bundle is about 14 kB JS and 9 kB CSS (gzipped).
- **Build-time prerender** (`scripts/prerender.mjs`). After `vite build`, the same markup builders the app uses at runtime (`src/sections/markup.ts`) fill the formats, rhythm scale, coaches, prices, arrival tips, hours and FAQ into `dist/index.html`. Crawlers and visitors without JS get real content. The timetable stays client-side.
- **Archivo** (variable `wdth` + `wght`, SIL Open Font License), self-hosted as one file subset to Lithuanian + English characters (`scripts/subset-font.mjs`, 64 KB) and preloaded. One family covers the condensed display type and the readable body text, with full Lithuanian character support.
- The base path is relative (`./`), so the build works under any GitHub Pages subpath without changes.

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build + prerender into dist/
npm run preview    # serve dist/ locally
```

## Where to edit content

All demo content lives in `src/data/`. Each file feeds every part of the site that uses that data.

| File | Contents |
| --- | --- |
| `formats.ts` | The 4 training formats: copy, intensity (1–5), duration, images, and the illustrative **rhythm** used by the Ritmo skalė |
| `sessions.ts` | **One weekly timetable** shared by the hero "next session" card, the day tabs, the filters, the week view and the registration prefill. Capacity is illustrative. |
| `coaches.ts` | The 3 illustrative coach profiles |
| `pricing.ts` | The 3 membership options (demo prices) |
| `studio.ts` | Contact email, city, sample hours, arrival tips, FAQ |

## Registration / inquiry form

The site has no booking backend, so the form sends an **inquiry**. It never claims that a booking is confirmed.

- **Demo mode** (default, when `VITE_FORM_ENDPOINT` is empty): nothing is sent. The visitor is told this plainly and can open a prefilled `mailto:` message.
- **Formspree** (or any endpoint that accepts JSON POST):
  1. Create a form at formspree.io and copy its endpoint (`https://formspree.io/f/xxxxxxx`).
  2. For local use, copy `.env.example` to `.env` and set `VITE_FORM_ENDPOINT=...`.
  3. For GitHub Pages, add a repository **variable** `VITE_FORM_ENDPOINT` (Settings → Secrets and variables → Actions → Variables). The workflow passes it in at build time.
- The adapter is in `src/lib/submit.ts`. Adjust it there if you use another provider.
- When a request fails, the visitor sees an error with a retry button and a mailto fallback.

## Deploying to GitHub Pages

1. Push the repository to GitHub, using `main` as the branch.
2. Go to Settings → Pages → Source and choose **GitHub Actions**.
3. `.github/workflows/deploy.yml` builds and publishes `dist/` on every push to `main`.

`canonical`, `og:url`, `og:image` and `twitter:image` in `index.html` are absolute URLs on `https://ehodazas.github.io/pulsas/`. Change them if the site moves to another domain.

## Images

The site uses ten distinct, licensed photos: the hero, the four formats, two studio shots and three coach portraits. No photo is used twice. Sources, photographers and license notes are in [`photos-src/SOURCES.md`](photos-src/SOURCES.md).

`npm run images` (sharp) crops the sources in `photos-src/`, applies one shared colour grade and writes responsive WebP files to `public/img/`. It also writes the 1200×630 social card `public/og-image.jpg`. The hero is art-directed through `<picture>`, with a portrait crop on desktop and a landscape crop on phones, and is preloaded. All other images are lazy-loaded.

The coach portraits are stock photos of models standing in for illustrative profiles. Replace them with photos of the real coaches before any real use.

If an image fails to load, its frame shows a neutral pattern, so the layout does not shift.

## Hero (v2 branch)

The hero shows a still photo of a coach working alongside a client, with a booking card for the nearest upcoming session and a Ryte / Dieną / Vakare switch. The earlier video loop is no longer loaded; `scripts/prepare-video.mjs` and `public/video/` remain only until the v2 merge review. Design decisions and the motion plan are in `DESIGN.md`.

## Languages

Lithuanian pages sit at the root, English pages in `en/` (`index`, `classes`, `prices`, `about`, `first-visit`, `try-free`). Texts are written in pairs next to each other as `tx('lt', 'en')` (`src/lib/i18n.ts`); data files in `src/data/` follow the same pattern. Header and footer have `partials/*.en.html` versions.

## Pages

Six pages: `index.html` (home), `isbandyk.html` (free first visit: choose a session and register), `treniruotes.html`, `kainos.html`, `apie.html`, `pirmas-kartas.html`. The shared header and footer live in `partials/` and are inserted by a small Vite plugin (`vite.config.ts`). `scripts/prerender.mjs` fills the content markers of every built page, so each page works when opened or reloaded directly.

## Tests

`npx playwright test` runs the feature, page and accessibility tests (`tests/`) at 360×640, 390×844 and 1440×900 against the Vite dev server. To test the production build the way GitHub Pages serves the v2 preview:

```bash
npm run build
node scripts/serve-pages.mjs 4321
BASE_URL=http://127.0.0.1:4321/pulsas/v2/ npx playwright test
```

`node scripts/qa-v2-capture.mjs` (with that server running) writes review screenshots and a short screen recording to `.qa/v2/`.

## Ritmo skalė

The rhythm scale on the home page is one pulse line drawn in the logo's style. Choosing a format (Mobility, Functional, Strength, HIIT) morphs the line into that format's structure, meaning when people work and when they recover, and a dot then runs along it once at the format's tempo. Tempo, structure, duration, group size (read from the timetable data) and suitability for beginners are listed under it. The lines are **illustrative**. They do not measure heart rate or any other physiological value, and the page says so. Under `prefers-reduced-motion` the chosen line appears at once, without the dot.

## Accessibility & motion

- Semantic landmarks, a skip link, a `lang="lt"` attribute, labelled form controls, and errors announced inline through `aria-describedby`.
- The timetable day tabs follow the ARIA tabs pattern, with roving tabindex and arrow/Home/End keys. Filters are native controls.
- The registration flow uses the native `<dialog>`. It traps focus, closes with Esc, and returns focus to the button that opened it.
- All animation is turned off under `prefers-reduced-motion`. The site does no scroll hijacking.

## Placeholders to replace before going live

- `studio.ts` → the real email (it currently uses the reserved `.example` domain), the address, and the opening hours.
- `pricing.ts` → real prices and conditions. The items marked `*` are sample conditions.
- `coaches.ts` → real people and photos.
- `studio.ts` FAQ → the real cancellation policy.
- The privacy text in `src/sections/registration.ts` → your real privacy notice.
