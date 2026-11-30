// Pure lookup of the nearest upcoming session, optionally limited to a part of the day.
// Kept free of DOM code so tests can call it with any list and any "now".

import { sessions as allSessions, type Session } from '../data/sessions';
import { todayIndex, toMinutes } from './util';

export type DayPart = 'ryte' | 'diena' | 'vakare';

export const dayParts: { id: DayPart; label: string; adj: string }[] = [
  { id: 'ryte', label: 'Ryte', adj: 'rytinė' },
  { id: 'diena', label: 'Dieną', adj: 'dieninė' },
  { id: 'vakare', label: 'Vakare', adj: 'vakarinė' },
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
