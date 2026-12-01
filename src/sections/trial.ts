// "Išbandyk nemokamai" page: pick a format (or let us pick) and a part of the day, see the next few
// matching sessions with free spots, register through the existing dialog with the 0 € offer attached.

import { SCHEDULE, spotsText, tx } from '../lib/i18n';
import { coachById } from '../data/coaches';
import { formatById, type FormatId } from '../data/formats';
import { levels, spotsLeft, type Session } from '../data/sessions';
import { partOf, upcoming, type DayPart, type NextResult } from '../lib/next-session';
import { $, $$, DAYS_ACC, endTime, esc, prefersReducedMotion } from '../lib/util';
import { TRIAL_ANY, TRIAL_GUIDED, trialChoicesMarkup } from './markup';
import { openRegistration } from './registration';

type Choice = FormatId | typeof TRIAL_ANY;
type Part = DayPart | typeof TRIAL_ANY;

const dayLabel = (offset: number, day: number) =>
  offset === 0 ? tx('Šiandien', 'Today') : offset === 1 ? tx('Rytoj', 'Tomorrow') : DAYS_ACC[day][0].toUpperCase() + DAYS_ACC[day].slice(1);
const levelLabel = (s: Session) => levels.find((l) => l.id === s.level)?.label ?? '';

/** Sessions a newcomer can join for free: free spots and not marked "Pažengusiems". */
export function trialMatches(format: Choice, part: Part, now = new Date()): NextResult[] {
  return upcoming(
    (s) =>
      spotsLeft(s) > 0 &&
      s.level !== 'pazengusiems' &&
      (format === TRIAL_ANY ? TRIAL_GUIDED.includes(s.format) : s.format === format) &&
      (part === TRIAL_ANY || partOf(s.start) === part),
    3,
    now,
  );
}

const slotHtml = ({ session: s, offset }: NextResult) => {
  const f = formatById(s.format);
  const left = spotsLeft(s);
  return `<li class="trial__slot">
    <p class="trial__when"><span>${dayLabel(offset, s.day)}</span><strong>${s.start}</strong><span class="trial__end">–${endTime(s.start, s.duration)}</span></p>
    <p class="trial__fmt">${esc(f.name)}${s.focus ? `<span>${esc(s.focus)}</span>` : ''}</p>
    <p class="trial__meta">${esc(coachById(s.coach).name)} · ${esc(levelLabel(s))} · ${spotsText(left).toLowerCase()}</p>
    <button class="btn btn--accent btn--sm trial__book" type="button" data-trial-book="${s.id}"
      aria-label="${tx('Registruotis nemokamai', 'Book for free')}: ${esc(f.name)}, ${dayLabel(offset, s.day).toLowerCase()} ${s.start}">${tx('Registruotis nemokamai', 'Book for free')}</button>
  </li>`;
};

export function initTrial() {
  const root = document.querySelector<HTMLElement>('[data-trial]');
  if (!root) return;
  const choices = $('[data-trial-choices]', root);
  if (!choices.firstElementChild) choices.innerHTML = trialChoicesMarkup(); // dev (no prerender)
  const list = $('[data-trial-list]', root);
  const note = $('[data-trial-note]', root);
  const more = $<HTMLAnchorElement>('[data-trial-more]', root);
  const status = $('[data-trial-status]', root);

  let format: Choice = TRIAL_ANY;
  let part: Part = TRIAL_ANY;

  const render = (announce: boolean) => {
    const found = trialMatches(format, part);
    $$('[data-trial-format]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.trialFormat === format)));
    $$('[data-trial-part]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.trialPart === part)));

    note.textContent =
      format === TRIAL_ANY
        ? tx('Parinkome ramesnio ir vidutinio tempo treniruotes – Mobility, Functional ir Strength – visiems lygiams ir pradedantiesiems.', 'We picked calmer and moderate classes – Mobility, Functional and Strength – for all levels and beginners.')
        : `${formatById(format).name}: ${formatById(format).rhythm.beginners.toLowerCase()}. ${tx('Rodome treniruotes visiems lygiams ir pradedantiesiems.', 'Showing classes for all levels and beginners.')}`;

    list.innerHTML = found.length
      ? found.map(slotHtml).join('')
      : `<li class="trial__empty"><p><strong>${tx('Artimiausią savaitę tokių laisvų treniruočių nėra.', 'No such classes with free spots in the coming week.')}</strong></p><p>${tx('Pasirink kitą laiką arba formatą.', 'Pick another time or format.')}</p></li>`;
    more.href = format === TRIAL_ANY ? `./#${SCHEDULE}` : `./?format=${format}#${SCHEDULE}`;
    if (announce) status.textContent = found.length ? tx(`Rasta treniruočių: ${found.length}.`, `Classes found: ${found.length}.`) : tx('Tinkamų treniruočių nerasta.', 'No matching classes found.');

    if (announce && !prefersReducedMotion()) {
      list.getAnimations().forEach((a) => a.cancel());
      list.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
  };

  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const f = t.closest<HTMLElement>('[data-trial-format]');
    const p = t.closest<HTMLElement>('[data-trial-part]');
    const book = t.closest<HTMLElement>('[data-trial-book]');
    if (f) {
      format = f.dataset.trialFormat as Choice;
      render(true);
    } else if (p) {
      part = p.dataset.trialPart as Part;
      render(true);
    } else if (book) {
      const s = trialMatches(format, part).find((r) => r.session.id === book.dataset.trialBook)?.session;
      if (s) openRegistration({ kind: 'session', session: s, firstFree: true }, book);
    }
  });

  render(false);
}
