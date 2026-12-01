// Two languages, one code path. The page language comes from <html lang> at runtime; the build-time prerender
// sets globalThis.__PULSAS_LANG__ before loading the modules (one module graph per language).
// Every user-facing string is written as tx('lietuviškai', 'in English') next to where it is used.

export type Lang = 'lt' | 'en';

const detect = (): Lang => {
  const forced = (globalThis as { __PULSAS_LANG__?: Lang }).__PULSAS_LANG__;
  if (forced) return forced;
  return typeof document !== 'undefined' && document.documentElement.lang === 'en' ? 'en' : 'lt';
};

export const lang: Lang = detect();
export const isEn = lang === 'en';

/** Pick the string for the current page language. */
export const tx = <T = string>(lt: T, en: T): T => (isEn ? en : lt);

/** Relative path from the current page to the site root (English pages live in /en/). */
export const root = isEn ? '../' : '';

/** Page file names per language (pages are flat files inside their language folder). */
const SLUGS = {
  home: ['./', './'],
  classes: ['treniruotes.html', 'classes.html'],
  prices: ['kainos.html', 'prices.html'],
  about: ['apie.html', 'about.html'],
  first: ['pirmas-kartas.html', 'first-visit.html'],
  trial: ['isbandyk.html', 'try-free.html'],
} as const;
export type PageKey = keyof typeof SLUGS;
export const page = (key: PageKey): string => SLUGS[key][isEn ? 1 : 0];

/** Id of the timetable section (also the URL fragment). */
export const SCHEDULE = tx('tvarkarastis', 'schedule');

/** Lithuanian has three plural forms, English two: plural(3, ['vieta', 'vietos', 'vietų'], ['spot', 'spots']). */
export const plural = (n: number, lt: [string, string, string], en: [string, string]): string => {
  if (isEn) return n === 1 ? en[0] : en[1];
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return lt[0];
  if (m10 >= 2 && m10 <= 9 && (m100 < 11 || m100 > 19)) return lt[1];
  return lt[2];
};

/** "Liko 3 vietos" / "3 spots left"; "Vietų nėra" / "No spots left". */
export const spotsText = (left: number): string =>
  left === 0 ? tx('Vietų nėra', 'No spots left') : isEn ? `${left} ${plural(left, ['', '', ''], ['spot', 'spots'])} left` : `Liko ${left} ${plural(left, ['vieta', 'vietos', 'vietų'], ['', ''])}`;
