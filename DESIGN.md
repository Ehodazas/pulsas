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
