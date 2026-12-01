// Pure lookup of the nearest upcoming session, optionally limited to a part of the day.
// Kept free of DOM code so tests can call it with any list and any "now".

import { tx } from './i18n';
import { sessions as allSessions, type Session } from '../data/sessions';
import { todayIndex, toMinutes } from './util';

export type DayPart = 'ryte' | 'diena' | 'vakare';

export const dayParts: { id: DayPart; label: string; adj: string }[] = [
  { id: 'ryte', label: tx('Ryte', 'Morning'), adj: tx('rytinė', 'morning') },
  { id: 'diena', label: tx('Dieną', 'Daytime'), adj: tx('dieninė', 'daytime') },
  { id: 'vakare', label: tx('Vakare', 'Evening'), adj: tx('vakarinė', 'evening') },
];

/** Ryte: before 11:00 · Dieną: 11:00–16:59 · Vakare: from 17:00 */
export const partOf = (start: string): DayPart => {
  const m = toMinutes(start);
  if (m < 11 * 60) return 'ryte';
  if (m < 17 * 60) return 'diena';
  return 'vakare';
};

/** Sessions starting in less than this many minutes are no longer offered. */
export const LEAD_MINUTES = 15;

export interface NextResult {
  session: Session;
  /** 0 = today, 1 = tomorrow … */
  offset: number;
}

/** Nearest session from now across the coming week (full sessions included: they lead to the waitlist). */
export function findNext(part: DayPart | null, now = new Date(), list: Session[] = allSessions): NextResult | null {
  const today = todayIndex(now);
  const mins = now.getHours() * 60 + now.getMinutes();
  for (let offset = 0; offset < 8; offset++) {
    const day = (today + offset) % 7;
    const match = list
      .filter((s) => s.day === day && (!part || partOf(s.start) === part))
      .filter((s) => offset > 0 || toMinutes(s.start) >= mins + LEAD_MINUTES)
      // offset 7 = the same weekday next week: only sessions earlier than now are new there
      .filter((s) => offset < 7 || toMinutes(s.start) < mins + LEAD_MINUTES)
      .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
    if (match.length) return { session: match[0], offset };
  }
  return null;
}

/**
 * The next `limit` upcoming sessions that match `accept`, nearest first, across the coming week.
 * Used by the free-first-visit page (only sessions with free spots are offered there).
 */
export function upcoming(accept: (s: Session) => boolean, limit = 3, now = new Date(), list: Session[] = allSessions): NextResult[] {
  const today = todayIndex(now);
  const mins = now.getHours() * 60 + now.getMinutes();
  const out: NextResult[] = [];
  for (let offset = 0; offset < 8 && out.length < limit; offset++) {
    const day = (today + offset) % 7;
    list
      .filter((s) => s.day === day && accept(s))
      .filter((s) => offset > 0 || toMinutes(s.start) >= mins + LEAD_MINUTES)
      .filter((s) => offset < 7 || toMinutes(s.start) < mins + LEAD_MINUTES)
      .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
      .forEach((s) => out.length < limit && out.push({ session: s, offset }));
  }
  return out;
}
