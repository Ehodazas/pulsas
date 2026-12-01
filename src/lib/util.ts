import { root, tx } from './i18n';
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v: unknown): string => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/** Resolves a file in /public/img against the deploy base (works under GitHub Pages subpaths). */
export const imgUrl = (file: string): string => `${root}img/${file}`;

export const srcset = (base: string, widths: number[]): string =>
  widths.map((w) => `${imgUrl(`${base}-${w}.webp`)} ${w}w`).join(', ');

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T => {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element: ${sel}`);
  return el;
};

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll<T>(sel));

export { plural } from './i18n';

export const DAYS = tx(
  ['Pirmadienis', 'Antradienis', 'Trečiadienis', 'Ketvirtadienis', 'Penktadienis', 'Šeštadienis', 'Sekmadienis'],
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
);
export const DAYS_SHORT = tx(['Pr', 'An', 'Tr', 'Kt', 'Pn', 'Št', 'Sk'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
/** Lithuanian accusative for "kada?" (ketvirtadienį 07:00); English simply uses the day name. */
export const DAYS_ACC = tx(
  ['pirmadienį', 'antradienį', 'trečiadienį', 'ketvirtadienį', 'penktadienį', 'šeštadienį', 'sekmadienį'],
  ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
);

/** JS Sunday=0 → our Monday=0 */
export const todayIndex = (d = new Date()): number => (d.getDay() + 6) % 7;

export const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const endTime = (start: string, duration: number): string => {
  const t = toMinutes(start) + duration;
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

export const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
