# PULSAS — DESIGN.md

Demo portfolio site (mode: demo). All business facts are illustrative and marked as demo on the page.

## v2 prototype (branch `pulsas-v2`)

Scope: the first screen and the start of the timetable. The rest of the page keeps v1 layout and inherits the new tokens.

### Concept
**"Treneris šalia, laikas aiškus."** A small studio's front desk at the start of the evening: one coach beside one person, and the next free slot on the board. The page opens on that pair: a real coaching moment and the one session you can still make.

### Registry differentiation
- v1 PULSAS (registry row 2026-11-17): cream hero, 3-line headline, video/photo column, side "next up" card with a week strip.
- v2 changes the hero model: dark graphite, a **two-line** headline, the photo framed (not full-bleed, no left-to-right gradient — that pattern is on 7 of 11 registry heroes), and the booking card is the dominant object, not a side note.
- Deliberate overlap: Archivo (keeps brand continuity with v1) and the pulse mark (the logo).
- "Near-black + one acid accent" is a listed cluster to avoid. The accent here is a soft coral (#FF806C), not acid, and is used only for the pulse line, the selected time and the primary action.

### Signature element
**Laiko parinkiklis (time-of-day picker) with the pulse signature.**
- Visitor question: *"Kada galiu ateiti ir ar dar yra vietų?"*
- First screen shows the nearest upcoming session (day, time, format, coach, spots) with one action that matches its state: `Rezervuoti` or `Į laukiančiųjų sąrašą`.
- `Ryte / Dieną / Vakare` swap it for the nearest upcoming session in that part of the day. The action opens the registration dialog for exactly that session.
- The coral pulse line under the headline ends at the session time, so the eye goes headline → time → action.
- Test tag: `@picker`.

### Hero decision
One direction. Mobile order: framed photo (3:2) → headline → pulse line → booking card → `Visas tvarkaraštis`. Desktop: headline, pulse line and card in columns 1–6, photo in columns 7–12 (1:1, full hero height). Reason: the booking card has to be in the first 390 × 844 screen, and a framed photo keeps the faces readable without a text-over-photo gradient.

Removed decoration: v1 hero arcs, hero facts row, the week strip and the hero video.

### Photo brief
- Hero: `photos-src/functional-medball-coaching.jpg` (Julia Larson, Pexels 6455800). Coach works alongside a client with medicine balls and watches her form. Soft indoor light, warm skin tones against dark gear — sits well on graphite.
- Crops: desktop 1:1 (both faces, both balls, coach's stance); mobile 3:2 from the top (faces and the exercise, legs cropped). Focal point: the space between the two faces.
- Known overlap: the Functional format card uses the same photo. Replace one of them before merge (open item).
- The hero video is no longer loaded: no `<video>` element and no script. The files stay in `public/video` until the merge review decides whether to delete them.

### Composition
- One dominant element per viewport: on phones the booking card, on desktop the headline + card column.
- Card height is fixed by layout (reserved rows for day/time, name, meta, action) so switching time of day never moves the button.

### Tokens (v2)
| Token | Value | Use |
|---|---|---|
| `--c-graphite` | #202321 | page background |
| `--c-graphite-2` | #2B2F2C | cards, raised surfaces |
| `--c-graphite-3` | #373C38 | borders, hover |
| `--c-ivory` | #F2EEE6 | text on graphite, light sections |
| `--accent` | #FF806C | pulse line, selected indicator, primary button fill |
| `--muted-d` | #A9A49B | secondary text on graphite |

Measured contrast: ivory on graphite 13.71; coral on graphite 6.46 (and graphite text on coral 6.46); coral on graphite-2 5.54; muted on graphite 6.40, on graphite-2 5.48. Light sections keep the v1 deep coral for small text (#B8361C, 5.15 on cream).

### Motion plan (expressive but brief; every effect answers a moment)
| # | Effect | Purpose | Trigger | Spec | Reduced motion |
|---|---|---|---|---|---|
| 1 | Pulse signature | orientation: leads the eye to the session time | page load, once (CSS animation, no loop) | SVG stroke draws left → right in ~500 ms with one beat; text and button visible from the start | final line shown at once |
| 2 | Time-of-day switch | feedback/state | click on Ryte/Dieną/Vakare | coral indicator slides ~200 ms; new name and time fade in with ≤6 px rise; card height fixed; fast clicks show the last choice | instant swap |
| 3 | Registration open | state: shows where the form came from | `Rezervuoti` | dialog fades in; on phones (bottom sheet) a short rise from below | opens without motion |

No looping motion, no scroll-jacking, nothing waits for an animation to become readable or clickable.

### Business functionality
| Feature | Behaviour | Tag |
|---|---|---|
| Nearest session card | nearest upcoming session (≥15 min ahead) across the next 7 days, action by spots left | `@picker` |
| Time-of-day picker | Ryte (<11:00), Dieną (11:00–16:59), Vakare (≥17:00); nearest upcoming session in that range; clear message if none | `@picker` |
| Registration from card | opens the existing dialog for that exact session; full session → waitlist | `@booking` |
| Full timetable link | scrolls to the timetable and selects the shown session's day | `@picker` |
| Reduced motion | final states shown at once | `@motion` |

## v2.1 (same branch): shorter site, phone-first booking

### Structure
- **Home** (`index.html`): hero with the booking card, interactive Ritmo skalė, timetable (the one light section), short studio intro, contacts.
- **Treniruotės** (`treniruotes.html`): format descriptions; each links to the home timetable filtered by format (`./?format=hiit#tvarkarastis`).
- **Kainos** (`kainos.html`): single visit (15 €, from `pricing.ts`), plans, conditions.
- **Apie studiją** (`apie.html`): coaches, the room, how to get there; links to Pirmas kartas.
- **Pirmas kartas** (`pirmas-kartas.html`): the single-visit offer with the short coach talk, what to know before arriving, FAQ.
- Menu: Treniruotės · Tvarkaraštis · Kainos · Apie studiją. Header and footer come from `partials/` (Vite include plugin); every page is prerendered.
- Old one-page anchors redirect: `#narystes` → Kainos, `#treniruotes` → Treniruotės, `#treneriai` → Apie studiją, `#info` → Pirmas kartas.

### Hierarchy
- "Judėk savo ritmu" is the only very large heading (tested). Section titles are plain names (Tvarkaraštis, Treneriai, Kainos) at `display-2` (max 3rem); page titles max 4.4rem.

### First screen (phones)
- Order: H1 → short lead → pulse line → card → photo. Card: Ryte/Dieną/Vakare, day + time, format, coach, spots, level of that timetable entry, "Vienkartinė 15 € · demo kaina", CTA "Registruotis į treniruotę", links "Visas tvarkaraštis" and "Pirmas kartas?".
- The whole CTA fits in 360 × 640 and 390 × 844 before and after the web font loads (tested with the font blocked and held back). Font-independence: both H1 lines are `nowrap`, the lead is clamped to two lines, the card body has a fixed height, and a metric-adjusted local fallback ("Archivo Fallback") stands in until Archivo arrives.

### Motion (added)
| Effect | Purpose | Spec | Reduced motion |
|---|---|---|---|
| Ritmo skalė | explanation: tempo differences between formats | one line morphs to the chosen format's rhythm (480 ms), then a dot runs along it once at that format's tempo (Mobility 2.6 s … HIIT 1 s); text explains tempo and structure | final line at once, no dot |
| Timetable day switch | orientation | highlight slides (280 ms); times fade in with 4 px rise; list start stays in place | instant |
| Registration sheet | state | phone sheet rises from below; focus returns to the trigger; scroll position kept | no animation |

### Business functionality (added)
| Feature | Behaviour | Tag |
|---|---|---|
| Level + price in card | level from the shown timetable entry; single-visit price from `pricing.ts`, marked demo | `@picker` |
| Registration text | time, coach, level, price; explains a spot is confirmed only by the studio's e-mail reply; demo result and mail-draft status say exactly what happened | `@booking` |
| Timetable views | day view by default, week on request, filters kept, URL filters from other pages | `@timetable` |
| Pages | four pages open and reload directly (also without `.html` on GitHub Pages); old anchors redirect | `@pages` |
| Accessibility | axe WCAG 2.2 AA: no serious/critical issues on any page | `@a11y` |

### Photo
- Functional card: `functional-stations.jpg` (Geancarlo Peruzzolo, Pexels 6796964, License: Free) – work stations, no people. The coach photo is now used only in the hero.

## v2.2 (same branch): energy back, one system

- **Hero energy without video:** larger H1 (up to 9.4rem), "ritmu" in coral (the brand word, echoed by the pulse line and the coral medicine balls in the photo), tighter and punchier crop of the coaching photo; on phones and tablets the photo runs edge to edge after the card.
- **Light vs dark rule:** light sections hold practical decisions (timetable, prices, getting there, FAQ); dark sections show the studio (hero, rhythm, coaches, the room).
- **Consistency:** coaches are cards in the same family as the hero card (replacing the v1 expanding strips); prices are three cards on ivory, the single visit marked "Pirmam kartui"; footer CTA uses the display type.
- **Voice from v1, used once each:** "Ne sporto klubas. Treniruočių vieta." (home studio intro), "Keturi formatai. Vienas tikslas – kad grįžtum." (Treniruotės), "Paprastai. Be smulkaus šrifto." (Kainos), "Žmonės, kurie mato tavo judesį." (Treneriai), "Pirmoji treniruotė – arčiau, nei atrodo." (footer).
- **Home additions kept small:** the first-visit price already sits in the card, so it is not repeated; coaches appear as three small portraits in the studio intro, linking to Apie studiją.
- **Micro-interactions:** logo pulse redraws once on hover/focus; primary coral buttons give one "beat" ring on press. Both off under reduced motion.
- **Performance:** the timetable day highlight is placed instantly on load and resize (it used to animate its width from zero while the page loaded); home TBT on Lighthouse mobile went from 1.5 s to 0.7 s.

## v2.3 (same branch): phone performance, timetable, rhythm line

- **Performance (Lighthouse mobile, home):** 63–74 → 91–95; TBT 1.5 s → ~0.15 s. Prerendered markup is kept (no second render), the timetable is built on idle (or at once when a link targets it), below-the-fold home sections use `content-visibility: auto`, and the font request no longer includes the italic axis.
- **Timetable:** each session is a card like the hero card (about 140 px tall on phones instead of 270), coral "Registruotis", rounded level chips, pill-shaped day and view switches; a full session puts the waitlist button on its own row.
- **Ritmo skalė:** baseline moved to the middle, softened amplitude curve (calm formats stay readable), taller stage on phones, thicker line.

## v2.4 (same branch): free first visit as the main call to action

- **Offer [DEMO]:** "Pirma treniruotė – nemokamai" replaces the 15 € single visit as the first plan (`pricing.ts`, id `first`, `laterPrice: 15`). Conditions (Kainos → Sąlygos): once per person, booked in advance, only into sessions with free spots. Marked as a demo offer wherever it appears.
- **One header action:** coral "Išbandyti nemokamai" on the right of the navigation (replaces "Registruotis"). Phones: shown next to the menu icon from 340 px (the menu label becomes screen-reader-only on narrow screens; logo slightly smaller). Links to `./#pasirinkti`, the hero booking card, where the visitor picks a time and registers.
- **No extra CTAs:** the hero card keeps "Registruotis į treniruotę" (the action for the chosen session) and shows "Pirma treniruotė nemokamai · demo"; the footer keeps "Rinktis treniruotę", now also pointing to the card. No promo bars, no popups.
- **Registration:** the form shows "Pirma treniruotė nemokamai, vėliau 15 € (demo)" and the conditions; confirmation is still by the studio's e-mail.
- **Tests:** `@offer` – the header CTA is fully visible and does not overlap the menu at every size, leads to the card and on to the form; only one "Išbandyti nemokamai" on the page.

## v2.5 (same branch): "Išbandyk nemokamai" page

- **Nav CTA** "Išbandyk nemokamai" → `isbandyk.html` (no longer the hero). The footer "Rinktis treniruotę" and the Kainos / Pirmas kartas offer links go there too; on that page the footer CTA is hidden (no duplicate).
- **Page flow (mobile first, no required steps):** 0 € offer + three benefits + conditions → "Ką norėtum išbandyti?" (default "Nežinau – parinkite už mane" = Mobility, Functional, Strength) + "Kada tau patogu?" (Bet kada / Ryte / Dieną / Vakare) → the next three matching sessions with free spots, never "Pažengusiems" → "Registruotis nemokamai" → existing dialog. A link leads to the full (filtered) timetable instead of repeating it. "Ko tikėtis": three short lines + link to Pirmas kartas.
- **Registration:** same dialog, context `{ kind: 'session', firstFree: true }` – title "Nemokama pirma treniruotė", "0 € – pirma treniruotė (demo pasiūlymas)", conditions, inquiry type `pirma nemokama treniruotė`. Full sessions fall back to the waitlist flow.
- **Fonts:** Archivo (SIL OFL) is now self-hosted in `public/fonts` (latin + latin-ext, variable wdth/wght) and preloaded; condensed display type uses the width-matched fallback while it loads. Result: CLS 0 on every page (Kainos had 0.13–0.20 from the late font swap), no third-party font request.
- Tests: `tests/trial.spec.mjs` (`@offer`).

## v2.7 (same branch): English version and faster mobile LCP

- **English:** `/en/` with index, classes, prices, about, first-visit, try-free. Every user-facing string sits next to its Lithuanian original as `tx('lt', 'en')` (`src/lib/i18n.ts`); the page language comes from `<html lang>`, and the prerender builds a separate module graph per language (`globalThis.__PULSAS_LANG__`). Shared partials have `.en.html` versions; `{{alt}}` links each page to its counterpart, with `hreflang` alternates. Switch: "EN"/"LT" next to the header CTA from 640 px; in the mobile menu on phones. Inquiry types sent to the studio stay Lithuanian (internal), the visitor-facing text and the e-mail draft follow the page language.
- **Font:** one Archivo file subset to Lithuanian + English glyphs (`scripts/subset-font.mjs`, 64 KB instead of 176 KB). Lighthouse mobile home: LCP 3.2 s → 2.5 s, performance 89–92 → 96–97.
- **Tests:** `tests/en.spec.mjs` (`@en`) – English-only text on every EN page, switch both ways, English card, timetable and free-first-class path.
