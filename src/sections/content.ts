// Data-driven rendering for the content sections. Each renderer runs only on pages that contain
// its container, so one entry script serves every page.

import { formatById, type FormatId } from '../data/formats';
import { plans, pricingNote } from '../data/pricing';
import { studio } from '../data/studio';
import { $$, esc, prefersReducedMotion } from '../lib/util';
import {
  arrivalMarkup,
  coachesMarkup,
  faqMarkup,
  firstOfferMarkup,
  formatsMarkup,
  hoursMarkup,
  pricingMarkup,
  rhythmInfoMarkup,
  rhythmMarkup,
  sampleWave,
  samplesToPath,
  weekRhythmSvg,
} from './markup';
import { openRegistration } from './registration';
import { setTimetable } from './timetable';

const q = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

/* ---------- Formats page: index list + switching detail panel ---------- */

export function renderFormats() {
  const el = q('[data-formats]');
  if (!el) return;
  el.innerHTML = formatsMarkup();

  const select = (id: string) => {
    $$('[data-fmt-select]', el).forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.fmtSelect === id)));
    $$('.fmt', el).forEach((a) => a.classList.toggle('is-active', a.id === `fmt-${id}`));
  };
  // Deep link: treniruotes.html#fmt-hiit opens that format.
  const fromHash = location.hash.match(/^#fmt-(\w+)$/)?.[1];
  if (fromHash && q(`#fmt-${fromHash}`, el)) select(fromHash);

  el.addEventListener('click', (e) => {
    const sel = (e.target as HTMLElement).closest<HTMLElement>('[data-fmt-select]');
    if (sel) select(sel.dataset.fmtSelect!);
  });
  // No hover preview: after scrolling, the resting pointer would silently switch the open format.
}

/* ---------- Ritmo skalė: one line that morphs between the formats' rhythms ---------- */

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** How long the dot takes to travel the line once: slow for calm formats, quick for intervals. */
const sweepMs: Record<number, number> = { 1: 2600, 2: 2200, 3: 1700, 4: 1300, 5: 1000 };

export function renderRhythm() {
  const mini = q('[data-tt-rhythm]');
  if (mini) mini.innerHTML = weekRhythmSvg({ height: 64, labels: false, cls: 'wk--mini' });

  const el = q('[data-rhythm]');
  if (!el) return;
  el.innerHTML = rhythmMarkup();
  const line = q<SVGPathElement & HTMLElement>('[data-rhythm-line]', el)!;
  const dot = q('[data-rhythm-dot]', el)!;
  const info = q('[data-rhythm-info]', el)!;

  let current = sampleWave(formatById($$('[data-rhythm-pick]', el)[0].dataset.rhythmPick as FormatId).rhythm.beats);
  let raf = 0;

  const placeDot = (ys: number[], t: number) => {
    const i = Math.min(ys.length - 1, Math.round(t * (ys.length - 1)));
    dot.style.left = `${t * 100}%`;
    dot.style.top = `${8 + (ys[i] / 96) * 88}%`; // the svg sits in the 8%–96% band of the stage
  };

  const show = (id: FormatId) => {
    const f = formatById(id);
    $$('[data-rhythm-pick]', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.rhythmPick === id)));
    info.innerHTML = rhythmInfoMarkup(f);
    const target = sampleWave(f.rhythm.beats);
    cancelAnimationFrame(raf);

    if (prefersReducedMotion()) {
      current = target;
      line.setAttribute('d', samplesToPath(target));
      dot.classList.remove('is-on');
      return;
    }

    // 1) the line morphs into the new rhythm (480 ms), 2) a dot runs along it once at the format's tempo.
    const from = current;
    const morph = 480;
    const sweep = sweepMs[f.intensity] ?? 1700;
    const t0 = performance.now();
    el.classList.add('is-moving');
    const frame = (now: number) => {
      const t = now - t0;
      if (t < morph) {
        const k = easeInOut(t / morph);
        current = from.map((y, i) => y + (target[i] - y) * k);
        line.setAttribute('d', samplesToPath(current));
        dot.classList.remove('is-on');
      } else {
        current = target;
        line.setAttribute('d', samplesToPath(target));
        const s = (t - morph) / sweep;
        if (s <= 1) {
          dot.classList.add('is-on');
          placeDot(target, s);
        } else {
          dot.classList.remove('is-on');
          el.classList.remove('is-moving');
          return;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  };

  el.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const pick = t.closest<HTMLElement>('[data-rhythm-pick]');
    const go = t.closest<HTMLElement>('[data-rhythm-go]');
    if (pick && pick.getAttribute('aria-pressed') !== 'true') show(pick.dataset.rhythmPick as FormatId);
    if (go) setTimetable({ format: go.dataset.rhythmGo as FormatId, coach: 'all', level: 'all', onlyFree: false }, { scroll: true });
  });
}

/* ---------- Coaches (Apie studiją) ---------- */

export function renderCoaches() {
  const el = q('[data-coaches]');
  if (!el) return;
  el.innerHTML = coachesMarkup();
  el.addEventListener('click', (e) => {
    const open = (e.target as HTMLElement).closest<HTMLElement>('[data-coach-open]');
    if (!open) return;
    const id = open.dataset.coachOpen;
    $$('.coach', el).forEach((a) => {
      const on = a.dataset.coach === id;
      a.classList.toggle('is-open', on);
      a.querySelector('[data-coach-open]')?.setAttribute('aria-expanded', String(on));
    });
  });
}

/* ---------- Pricing (Kainos) ---------- */

export function renderPricing() {
  const note = q('[data-pricing-note]');
  if (note) note.innerHTML = `<strong>Demo kainos.</strong> ${esc(pricingNote)}`;
  const el = q('[data-pricing]');
  if (!el) return;
  el.innerHTML = pricingMarkup();
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-plan]');
    const plan = plans.find((p) => p.id === b?.dataset.plan);
    if (plan) openRegistration({ kind: 'plan', plan }, b);
  });
}

/* ---------- Practical info, first visit, FAQ ---------- */

export function renderInfo() {
  const arrival = q('[data-arrival]');
  if (arrival) arrival.innerHTML = arrivalMarkup();
  const offer = q('[data-first-offer]');
  if (offer) offer.innerHTML = firstOfferMarkup();
  const faqEl = q('[data-faq]');
  if (faqEl) faqEl.innerHTML = faqMarkup();

  $$('[data-studio-city]').forEach((e) => (e.textContent = `${studio.location.city} · demo vieta`));
  $$('[data-studio-location-note]').forEach((e) => (e.textContent = studio.location.note));
  $$('[data-hours]').forEach((e) => (e.innerHTML = hoursMarkup()));
  $$('[data-hours-note]').forEach((e) => (e.textContent = studio.hoursNote));
  $$<HTMLAnchorElement>('[data-studio-email-link]').forEach((link) => {
    link.href = `mailto:${studio.email}`;
    link.textContent = studio.email;
  });
  $$('[data-question]').forEach((b) => b.addEventListener('click', () => openRegistration({ kind: 'question' }, b)));
  $$('[data-year]').forEach((e) => (e.textContent = String(new Date().getFullYear())));
}
