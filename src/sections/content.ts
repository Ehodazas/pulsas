// Data-driven rendering for formats, coaches, pricing and practical info.

import { plans, pricingNote } from '../data/pricing';
import { studio } from '../data/studio';
import { $, $$, esc } from '../lib/util';
import { arrivalMarkup, coachesMarkup, faqMarkup, footerRhythmMarkup, formatsMarkup, hoursMarkup, pricingMarkup, rhythmMarkup, weekRhythmSvg } from './markup';
import { openRegistration } from './registration';
import { setTimetable } from './timetable';

/* ---------- Formats: index list + switching detail panel ---------- */

export function renderFormats() {
  const el = $('[data-formats]');
  el.innerHTML = formatsMarkup();

  const select = (id: string) => {
    $$('[data-fmt-select]', el).forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.fmtSelect === id)));
    $$('.fmt', el).forEach((a) => a.classList.toggle('is-active', a.id === `fmt-${id}`));
  };

  el.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const sel = t.closest<HTMLElement>('[data-fmt-select]');
    const sch = t.closest<HTMLElement>('[data-fmt-schedule]');
    if (sel) select(sel.dataset.fmtSelect!);
    if (sch) showFormatSchedule(sch.dataset.fmtSchedule!);
  });
  // Hover preview on pointer devices
  el.addEventListener('pointerover', (e) => {
    if ((e as PointerEvent).pointerType !== 'mouse') return;
    const sel = (e.target as HTMLElement).closest<HTMLElement>('[data-fmt-select]');
    if (sel) select(sel.dataset.fmtSelect!);
  });
}

const showFormatSchedule = (id: string) =>
  setTimetable({ format: id as never, coach: 'all', level: 'all', onlyFree: false }, { scroll: true });

/* ---------- Ritmo skalė ---------- */

export function renderRhythm() {
  // Week-rhythm motif (timetable head + footer), drawn from the shared timetable data.
  $('[data-tt-rhythm]').innerHTML = weekRhythmSvg({ height: 64, labels: false, cls: 'wk--mini' });
  $('[data-footer-rhythm]').innerHTML = footerRhythmMarkup();

  const el = $('[data-rhythm]');
  el.innerHTML = rhythmMarkup();
  el.addEventListener('click', (e) => {
    const go = (e.target as HTMLElement).closest<HTMLElement>('[data-rhythm-go]');
    if (go) showFormatSchedule(go.dataset.rhythmGo!);
  });
}

/* ---------- Coaches: expanding poster strips ---------- */

export function renderCoaches() {
  const el = $('[data-coaches]');
  el.innerHTML = coachesMarkup();

  el.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const open = t.closest<HTMLElement>('[data-coach-open]');
    const sch = t.closest<HTMLElement>('[data-coach-schedule]');
    if (open) {
      const id = open.dataset.coachOpen;
      $$('.coach', el).forEach((a) => {
        const on = a.dataset.coach === id;
        a.classList.toggle('is-open', on);
        a.querySelector('[data-coach-open]')?.setAttribute('aria-expanded', String(on));
      });
    }
    if (sch) setTimetable({ coach: sch.dataset.coachSchedule as never, format: 'all', level: 'all', onlyFree: false, view: 'week' }, { scroll: true });
  });
}

/* ---------- Pricing ---------- */

export function renderPricing() {
  $('[data-pricing-note]').innerHTML = `<strong>Demo kainos.</strong> ${esc(pricingNote)}`;
  const el = $('[data-pricing]');
  el.innerHTML = pricingMarkup();
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-plan]');
    const plan = plans.find((p) => p.id === b?.dataset.plan);
    if (plan) openRegistration({ kind: 'plan', plan }, b);
  });
}

/* ---------- Practical info + FAQ ---------- */

export function renderInfo() {
  $('[data-arrival]').innerHTML = arrivalMarkup();
  $('[data-studio-city]').textContent = `${studio.location.city} · demo vieta`;
  $('[data-studio-location-note]').textContent = studio.location.note;
  $('[data-hours]').innerHTML = hoursMarkup();
  $('[data-hours-note]').textContent = studio.hoursNote;
  const link = $<HTMLAnchorElement>('[data-studio-email-link]');
  link.href = `mailto:${studio.email}`;
  link.textContent = studio.email;
  $$('[data-studio-email]').forEach((e) => (e.textContent = studio.email));

  $('[data-faq]').innerHTML = faqMarkup();

  $('[data-question]').addEventListener('click', (e) => openRegistration({ kind: 'question' }, e.currentTarget as HTMLElement));
  $('[data-year]').textContent = String(new Date().getFullYear());
}
