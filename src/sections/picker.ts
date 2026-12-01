// Hero booking card (v2): the nearest upcoming session, a Ryte / Dieną / Vakare switch,
// and one action that matches the spots left. Booking reuses the existing registration dialog;
// "Visas tvarkaraštis" reuses the timetable API.

import { spotsText as spotsLeftText, tx } from '../lib/i18n';
import { coachById } from '../data/coaches';
import { formatById } from '../data/formats';
import { firstVisit } from '../data/pricing';
import { levels, spotsLeft, type Session } from '../data/sessions';
import { dayParts, findNext, type DayPart, type NextResult } from '../lib/next-session';
import { $, $$, DAYS_ACC, endTime, esc, prefersReducedMotion } from '../lib/util';
import { openRegistration } from './registration';
import { setTimetable } from './timetable';

const dayLabel = (offset: number, day: number) =>
  offset === 0 ? tx('Šiandien', 'Today') : offset === 1 ? tx('Rytoj', 'Tomorrow') : DAYS_ACC[day][0].toUpperCase() + DAYS_ACC[day].slice(1);

const levelLabel = (s: Session) => levels.find((l) => l.id === s.level)?.label ?? '';
const BOOK = tx('Registruotis į treniruotę', 'Book this class');
const WAIT = tx('Į laukiančiųjų sąrašą', 'Join the waitlist');

const spotsText = (left: number) => (left === 0 ? tx('Vietų nebėra', 'Fully booked') : spotsLeftText(left));

/** Card body for a result (or the empty message). Exported for tests. */
export function pickBodyHtml(r: NextResult | null, part: DayPart | null): string {
  if (!r) {
    const adj = dayParts.find((p) => p.id === part)?.adj ?? '';
    return `<div class="pick__empty" data-testid="pick-empty">
      <p class="pick__empty-title">${tx(`Artimiausią savaitę ${adj ? `${adj.replace(/ė$/, 'ių')} ` : ''}treniruočių nėra`, `No ${adj ? `${adj} ` : ''}classes in the coming week`)}</p>
      <p>${tx('Pasirink kitą laiką arba peržiūrėk visą tvarkaraštį.', 'Pick another time or see the full timetable.')}</p>
    </div>`;
  }
  const s = r.session;
  const f = formatById(s.format);
  const left = spotsLeft(s);
  return `
    <p class="pick__day" data-testid="pick-day">${dayLabel(r.offset, s.day)}</p>
    <p class="pick__time" data-testid="pick-time"><span class="pick__start">${s.start}</span><span class="pick__end">–${endTime(s.start, s.duration)}</span></p>
    <p class="pick__name" data-testid="pick-name">${esc(f.name)}${s.focus ? `<span class="pick__focus">${esc(s.focus)}</span>` : ''}</p>
    <p class="pick__meta"><span>${esc(coachById(s.coach).name)}</span><span class="pick__spots ${left === 0 ? 'is-full' : left <= 2 ? 'is-low' : ''}" data-testid="pick-spots">${spotsText(left)}</span></p>
    <p class="pick__offer" data-testid="pick-offer"><span class="pick__level" data-testid="pick-level">${esc(levelLabel(s))}</span>${firstVisit ? `<span>${tx('Pirma treniruotė nemokamai', 'First class free')} <span class="pick__tag">demo</span></span>` : ''}</p>`;
}

export function initPicker() {
  const root = $('[data-picker]');
  const label = $('[data-pick-label]', root);
  const body = $('[data-pick-body]', root);
  const book = $<HTMLButtonElement>('[data-pick-book]', root);
  const parts = $('[data-pick-parts]', root);
  const indicator = $('[data-pick-indicator]', root);
  const status = $('[data-pick-status]', root);
  const all = $<HTMLAnchorElement>('[data-pick-all]', root);

  let part: DayPart | null = null;
  let result: NextResult | null = null;

  parts.insertAdjacentHTML(
    'afterbegin',
    dayParts
      .map((p) => `<button class="pick__part" type="button" data-part="${p.id}" aria-pressed="false" data-testid="part-${p.id}">${p.label}</button>`)
      .join(''),
  );

  const moveIndicator = (instant: boolean) => {
    const btn = part ? root.querySelector<HTMLElement>(`[data-part="${part}"]`) : null;
    if (!btn) return;
    // First selection: place the bar without sliding in from nowhere, then fade it in.
    if (instant) indicator.style.transition = 'none';
    indicator.style.width = `${btn.offsetWidth}px`;
    indicator.style.transform = `translateX(${btn.offsetLeft}px)`;
    if (instant) {
      void indicator.offsetWidth;
      indicator.style.transition = '';
    }
    indicator.classList.add('is-on');
  };

  const render = (animate: boolean) => {
    result = findNext(part);
    const adj = dayParts.find((p) => p.id === part)?.adj;
    label.textContent = adj ? tx(`Artimiausia ${adj} treniruotė`, `Next ${adj} class`) : tx('Artimiausia treniruotė', 'Next class');
    body.innerHTML = pickBodyHtml(result, part);
    root.classList.toggle('is-empty', !result);

    if (result) {
      const s = result.session;
      const f = formatById(s.format);
      const full = spotsLeft(s) === 0;
      book.textContent = full ? WAIT : BOOK;
      book.dataset.mode = full ? 'waitlist' : 'book';
      book.setAttribute('aria-label', `${full ? WAIT : BOOK}: ${f.name}, ${dayLabel(result.offset, s.day).toLowerCase()} ${s.start}`);
      status.textContent = animate ? `${label.textContent}: ${dayLabel(result.offset, s.day).toLowerCase()} ${s.start}, ${f.name}. ${spotsText(spotsLeft(s))}.` : '';
    } else {
      book.textContent = tx('Peržiūrėti tvarkaraštį', 'See the timetable');
      book.dataset.mode = 'all';
      book.removeAttribute('aria-label');
      status.textContent = animate ? body.textContent?.trim().replace(/\s+/g, ' ') ?? '' : '';
    }

    // Effect 2: the new name and time rise into place. The previous animation is cancelled,
    // so rapid clicks always end on the last choice; the content itself is already swapped.
    if (animate && !prefersReducedMotion()) {
      body.getAnimations().forEach((a) => a.cancel());
      body.animate(
        [
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      );
    }
  };

  const showInTimetable = () => {
    if (!result) {
      setTimetable({}, { scroll: true });
      return;
    }
    const s = result.session;
    setTimetable({ day: s.day, view: 'day', format: 'all', level: 'all', coach: 'all', onlyFree: false });
    // Land on the session the visitor was looking at, not just the top of the timetable.
    const slot = document.querySelector(`[data-timetable] [data-book="${s.id}"]`)?.closest('.slot');
    if (!slot) return setTimetable({}, { scroll: true });
    slot.classList.add('is-focus');
    slot.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
  };

  parts.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-part]');
    if (!btn) return;
    const first = part === null;
    part = btn.dataset.part as DayPart;
    $$('[data-part]', parts).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    moveIndicator(first);
    render(true);
  });

  book.addEventListener('click', () => {
    if (!result) return showInTimetable();
    openRegistration({ kind: 'session', session: result.session }, book);
  });

  all.addEventListener('click', (e) => {
    e.preventDefault();
    showInTimetable();
  });

  new ResizeObserver(() => moveIndicator(true)).observe(parts);
  render(false);
  startPulse();
}

/** Effect 1: start the one-off pulse draw once the web font is in, so it lands on the final layout (max 1 s wait). */
function startPulse() {
  const pulse = document.querySelector('.pulse');
  if (!pulse) return;
  const go = () => pulse.classList.add('is-go');
  if (!document.fonts) return go();
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1000))]).then(go);
}
