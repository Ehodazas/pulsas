import './styles.css';
import { SCHEDULE, tx } from './lib/i18n';
import { renderCoaches, renderFormats, renderInfo, renderPricing, renderRhythm } from './sections/content';
import { initPicker } from './sections/picker';
import { initRegistration } from './sections/registration';
import { initTimetable } from './sections/timetable';
import { initTrial } from './sections/trial';
import { $, $$, prefersReducedMotion } from './lib/util';

/* ---------- Old one-page anchors keep working after the split into pages ---------- */
const moved: Record<string, string> = {
  '#treniruotes': 'treniruotes.html',
  '#narystes': 'kainos.html',
  '#treneriai': 'apie.html#treneriai',
  '#info': 'pirmas-kartas.html',
};
const target = moved[location.hash];
if (target && !document.getElementById(location.hash.slice(1))) location.replace(target);

initRegistration();
// The timetable sits below the first screen: build it when the browser is idle (or at once when a link asks for it).
if (location.search || location.hash === `#${SCHEDULE}`) initTimetable();
else if ('requestIdleCallback' in window) requestIdleCallback(() => initTimetable(), { timeout: 1200 });
else setTimeout(initTimetable, 300);
if (document.querySelector('[data-picker]')) initPicker();
renderFormats();
renderRhythm();
renderCoaches();
renderPricing();
renderInfo();
initTrial();

/* ---------- Primary actions: one coral beat on press (styles: .btn--accent.is-beat) ---------- */
document.addEventListener('click', (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLElement>('.btn--accent');
  if (!btn || prefersReducedMotion()) return;
  btn.classList.remove('is-beat');
  void btn.offsetWidth;
  btn.classList.add('is-beat');
  setTimeout(() => btn.classList.remove('is-beat'), 500);
});

/* ---------- Header state ---------- */
const header = $('[data-header]');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------- Mobile menu ---------- */
const toggle = $<HTMLButtonElement>('[data-menu-toggle]');
const menu = $('[data-mobile-menu]');
const setMenu = (open: boolean) => {
  toggle.setAttribute('aria-expanded', String(open));
  $('.menu-toggle__label', toggle).textContent = open ? tx('Uždaryti', 'Close') : tx('Meniu', 'Menu');
  document.documentElement.classList.toggle('is-locked', open);
  header.classList.toggle('is-menu-open', open);
  if (open) {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    menu.querySelector<HTMLElement>('a')?.focus();
  } else {
    menu.classList.remove('is-open');
    menu.hidden = true;
  }
};
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a')) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    toggle.focus();
  }
});
window.matchMedia('(min-width: 1180px)').addEventListener('change', (m) => m.matches && setMenu(false));

/* ---------- Reveal on scroll ---------- */
const revealEls = $$('[data-reveal], .section-head, .plan, .principle, .arrival__item, .studio__detail, .wk');
if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-in'));
} else {
  document.documentElement.classList.add('has-reveal');
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  revealEls.forEach((el) => io.observe(el));
}

/* ---------- Image fallbacks: keep layout, show a neutral tone if a photo fails ---------- */
document.addEventListener(
  'error',
  (e) => {
    const t = e.target as HTMLElement;
    if (t instanceof HTMLImageElement) {
      t.closest('figure')?.classList.add('img-failed');
      t.style.visibility = 'hidden';
    }
  },
  true,
);
