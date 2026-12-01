// Pure, DOM-free HTML builders for the content sections.
// Used twice: at runtime by content.ts, and at build time by scripts/prerender.mjs,
// so the shipped index.html already contains the formats, coaches, prices and FAQ for crawlers.

import { SCHEDULE, page, tx } from '../lib/i18n';
import { coaches } from '../data/coaches';
import { formatById, formats, type TrainingFormat } from '../data/formats';
import { firstVisit, firstVisitTerms, plans } from '../data/pricing';
import { sessions } from '../data/sessions';
import { arrival, faq, studio } from '../data/studio';
import { esc, imgUrl, plural, srcset } from '../lib/util';

/** Largest group size for a format, read from the shared timetable. */
const groupSize = (id: TrainingFormat['id']) => Math.max(...sessions.filter((s) => s.format === id).map((s) => s.capacity));

export const formatsMarkup = () => `
    <ul class="fmt-index" role="list">
      ${formats
        .map(
          (f, i) => `<li><button class="fmt-index__btn" type="button" data-fmt-select="${f.id}" aria-controls="fmt-${f.id}" aria-expanded="${i === 0}">
            <span class="fmt-index__name">${esc(f.name)}</span>
            <span class="fmt-index__lt">${esc(f.ltName)}</span>
          </button></li>`,
        )
        .join('')}
    </ul>
    <div class="fmt-stage">
      ${formats
        .map(
          (f, i) => `<article class="fmt ${i === 0 ? 'is-active' : ''}" id="fmt-${f.id}" aria-labelledby="fmt-${f.id}-title">
            <figure class="fmt__media">
              <img src="${imgUrl(`${f.image.base}-${f.image.widths[0]}.webp`)}" srcset="${srcset(f.image.base, f.image.widths)}"
                sizes="(min-width: 900px) 30vw, 100vw" width="960" height="960" alt="${esc(f.image.alt)}" loading="lazy" decoding="async" />
            </figure>
            <div class="fmt__body">
              <h3 class="fmt__title" id="fmt-${f.id}-title">${esc(f.name)} <span>${esc(f.ltName)}</span></h3>
              <p class="fmt__lead">${esc(f.lead)}</p>
              <dl class="fmt__facts">
                <div><dt>${tx('Kam', 'Who it is for')}</dt><dd>${esc(f.forWho)}</dd></div>
                <div><dt>${tx('Treniruotėje', 'In class')}</dt><dd>${esc(f.inSession)}</dd></div>
                <div class="fmt__half"><dt>${tx('Intensyvumas', 'Intensity')}</dt><dd>${pillMeter(f.intensity)} <span>${esc(f.intensityLabel)}</span><span class="visually-hidden"> (${f.intensity} ${tx('iš', 'of')} 5)</span></dd></div>
                <div class="fmt__half"><dt>${tx('Trukmė', 'Duration')}</dt><dd><span class="fmt__dur">${f.duration}</span> min</dd></div>
              </dl>
              <a class="btn btn--accent" href="${page('home')}?format=${f.id}#${SCHEDULE}" data-fmt-schedule="${f.id}">${tx(`${esc(f.name)} tvarkaraštis`, `${esc(f.name)} timetable`)}</a>
            </div>
          </article>`,
        )
        .join('')}
    </div>`;

/* ---------- Ritmo skalė: each format's session structure drawn in the logo's pulse-line language ---------- */

const W = 600;
const H = 96;
const BASE = 70;

/** Builds an ECG-like polyline from [height, gap] beats. Purely illustrative. */
export function wavePath(beats: [number, number][]): string {
  const rise = 7;
  const fall = 10;
  const back = 6;
  const unit = 22; // width of one "gap" unit
  const lead = 30;
  const body = beats.reduce((sum, [, gap]) => sum + rise + fall + back + gap * unit, 0);
  const scale = (W - lead * 2) / body;
  let x = lead;
  const pts: string[] = [`M0 ${BASE}`, `H${lead}`];
  for (const [h, gap] of beats) {
    const amp = h * (BASE - 8);
    x += rise * scale;
    pts.push(`L${x.toFixed(1)} ${(BASE - amp).toFixed(1)}`);
    x += fall * scale;
    pts.push(`L${x.toFixed(1)} ${(BASE + amp * 0.32).toFixed(1)}`);
    x += back * scale;
    pts.push(`L${x.toFixed(1)} ${BASE}`);
    x += gap * unit * scale;
    if (gap > 0) pts.push(`H${x.toFixed(1)}`);
  }
  pts.push(`H${W}`);
  return pts.join(' ');
}

const calmness = tx(['', 'Ramu', 'Lengviau', 'Vidutiniškai', 'Intensyviau', 'Intensyvu'], ['', 'Calm', 'Easier', 'Moderate', 'Harder', 'Intense']);

/* ---------- Savaitės ritmas: the brand motif ----------
   Every session in the sample week is one vertical capsule; its height follows the format's
   (illustrative) intensity, its colour the format. Days are separated by wider gaps, so the week
   reads as a rhythm. Drawn from the shared timetable data — not decoration, not an ECG trace. */

const pillMeter = (n: number) =>
  `<span class="pills" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

const DAY_LABELS = tx(['Pr', 'An', 'Tr', 'Kt', 'Pn', 'Št', 'Sk'], ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']);

export function weekRhythmSvg({ height = 220, labels = true, cls = '' } = {}): string {
  const capW = 16;
  const gap = 10;
  const dayGap = 42;
  const top = 6;
  const labelH = labels ? 34 : 0;
  const base = height - labelH;
  const byDay = DAY_LABELS.map((_, d) =>
    sessions.filter((s) => s.day === d).sort((a, b) => a.start.localeCompare(b.start)),
  );
  let x = 0;
  const caps: string[] = [];
  const marks: string[] = [];
  byDay.forEach((list, d) => {
    const start = x;
    list.forEach((s, i) => {
      const f = formatById(s.format);
      const h = Math.round((0.22 + (f.intensity / 5) * 0.78) * (base - top));
      caps.push(
        `<rect class="wk__cap wk__cap--${f.id}" x="${x}" y="${base - h}" width="${capW}" height="${h}" rx="${capW / 2}" style="--i:${d * 6 + i}" />`,
      );
      x += capW + (i < list.length - 1 ? gap : 0);
    });
    if (labels) marks.push(`<text class="wk__day" x="${(start + x) / 2}" y="${height - 6}" text-anchor="middle">${DAY_LABELS[d]}</text>`);
    x += dayGap;
  });
  const w = x - dayGap;
  return `<svg class="wk ${cls}" viewBox="0 0 ${w} ${height}" role="presentation" aria-hidden="true" focusable="false">${caps.join('')}${marks.join('')}</svg>`;
}

export const footerRhythmMarkup = () => `
  ${weekRhythmSvg({ height: 240, labels: true, cls: 'wk--footer' })}
  <p class="wk__legend">
    <span><i class="wk__key wk__key--mobility"></i>Mobility</span>
    <span><i class="wk__key wk__key--functional"></i>Functional</span>
    <span><i class="wk__key wk__key--strength"></i>Strength</span>
    <span><i class="wk__key wk__key--hiit"></i>HIIT</span>
    <span class="wk__legend-note">${tx('Savaitės ritmas: kiekviena kapsulė — viena treniruotė, aukštis — iliustracinis intensyvumas.', 'Weekly rhythm: each capsule is one class, its height the illustrative intensity.')}</span>
  </p>`;

/** Ritmo skalė geometry: baseline in the middle and a softened amplitude curve, so calm formats still read on a phone. */
const RB = 58;
const ramp = (h: number) => Math.pow(h, 0.7) * 48;

/** Vertices of the rhythm line as [x, y] pairs (x always increases). */
export function wavePoints(beats: [number, number][]): [number, number][] {
  const rise = 7;
  const fall = 10;
  const back = 6;
  const unit = 22;
  const lead = 30;
  const body = beats.reduce((sum, [, gap]) => sum + rise + fall + back + gap * unit, 0);
  const scale = (W - lead * 2) / body;
  let x = lead;
  const pts: [number, number][] = [[0, RB], [lead, RB]];
  for (const [h, gap] of beats) {
    const amp = ramp(h);
    x += rise * scale;
    pts.push([x, RB - amp]);
    x += fall * scale;
    pts.push([x, RB + amp * 0.32]);
    x += back * scale;
    pts.push([x, RB]);
    x += gap * unit * scale;
    if (gap > 0) pts.push([x, RB]);
  }
  pts.push([W, RB]);
  return pts;
}

/** The line resampled at RHYTHM_SAMPLES evenly spaced x positions, so any two formats can be morphed point by point. */
export const RHYTHM_SAMPLES = 301;
export function sampleWave(beats: [number, number][]): number[] {
  const pts = wavePoints(beats);
  const out: number[] = [];
  let j = 0;
  for (let i = 0; i < RHYTHM_SAMPLES; i++) {
    const x = (i / (RHYTHM_SAMPLES - 1)) * W;
    while (j < pts.length - 2 && pts[j + 1][0] < x) j++;
    const [x0, y0] = pts[j];
    const [x1, y1] = pts[j + 1];
    out.push(x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0));
  }
  return out;
}

export const samplesToPath = (ys: number[]): string =>
  ys.map((y, i) => `${i ? 'L' : 'M'}${((i / (RHYTHM_SAMPLES - 1)) * W).toFixed(1)} ${y.toFixed(1)}`).join('');

/** Formats from calmest to most intense: the order of the rhythm-scale switch. */
export const rhythmOrder = () => [...formats].sort((a, b) => a.intensity - b.intensity || a.duration - b.duration);

/** Text block under the line for one format (also used at runtime when the switch changes). */
export const rhythmInfoMarkup = (f: TrainingFormat) => `
      <p class="rhythm__say"><strong>${esc(f.name)}:</strong> ${tx(`${esc(f.rhythm.tempo.toLowerCase())} tempas`, `${esc(f.rhythm.tempo.toLowerCase())} pace`)}. ${esc(f.rhythm.structure)}.</p>
      <dl class="rhythm__facts">
        <div><dt>${tx('Intensyvumas', 'Intensity')}</dt><dd>${pillMeter(f.intensity)}${calmness[f.intensity]}</dd></div>
        <div><dt>${tx('Trukmė', 'Duration')}</dt><dd>${f.duration} min</dd></div>
        <div><dt>${tx('Grupė', 'Group')}</dt><dd>${tx(`iki ${groupSize(f.id)} žmonių`, `up to ${groupSize(f.id)} people`)}</dd></div>
        <div><dt>${tx('Pradedantiesiems', 'Beginners')}</dt><dd>${esc(f.rhythm.beginners)}</dd></div>
      </dl>
      <button class="btn btn--ghost btn--sm rhythm__go" type="button" data-rhythm-go="${f.id}">${tx(`${esc(f.name)} tvarkaraštyje`, `${esc(f.name)} in the timetable`)}</button>`;

export const rhythmMarkup = () => {
  const ordered = rhythmOrder();
  const first = ordered[0];
  return `
    <div class="rhythm__head">
      <h2 class="display-2" id="rhythm-title">${tx('Ritmo skalė', 'Rhythm scale')}</h2>
      <p class="rhythm__note">${tx('Pasirink formatą ir pamatysi, kaip keičiasi treniruotės ritmas: kada dirbama, kada atsikvepiama. Tai iliustracija, ne pulso matavimas.', 'Pick a format and see how the rhythm of the class changes: when you work and when you catch your breath. An illustration, not a heart-rate measurement.')}</p>
    </div>
    <div class="rhythm__tabs" role="group" aria-label="${tx('Treniruotės formatas', 'Class format')}" data-rhythm-tabs>
      ${ordered
        .map((f, i) => `<button class="rhythm__tab" type="button" data-rhythm-pick="${f.id}" aria-pressed="${i === 0}">${esc(f.name)}</button>`)
        .join('')}
    </div>
    <div class="rhythm__stage">
      <svg class="rhythm__wave" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path class="rhythm__base" d="M0 ${RB}H${W}" />
        <path class="rhythm__line" d="${samplesToPath(sampleWave(first.rhythm.beats))}" data-rhythm-line />
      </svg>
      <span class="rhythm__dot" aria-hidden="true" data-rhythm-dot></span>
    </div>
    <div class="rhythm__info" aria-live="polite" data-rhythm-info>${rhythmInfoMarkup(first)}</div>`;
};

/** Pirmas kartas page: the free first visit, read from pricing.ts. */
export const firstOfferMarkup = () => {
  const p = firstVisit;
  if (!p) return '';
  return `
    <h2 class="display-3" id="offer-title">${esc(p.name)}</h2>
    <p class="first__price"><span class="plan__amount plan__amount--word">${tx('Nemokamai', 'Free')}</span><span class="plan__demo">${tx('Demo pasiūlymas', 'Demo offer')}</span></p>
    <ul class="plan__list">${p.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <p class="first__note">${esc(firstVisitTerms)} ${tx('Registracija yra užklausa: vieta patvirtinama, kai studija atsako el. laišku.', 'Booking is a request: your spot is confirmed when the studio replies by e-mail.')}</p>
    <a class="btn btn--accent" href="${page('trial')}">${tx('Rinktis treniruotę', 'Choose a class')}</a>`;
};

export const coachesMarkup = () =>
  coaches
    .map((c) => {
      const count = sessions.filter((s) => s.coach === c.id).length;
      return `<article class="ccard" data-coach="${c.id}" aria-labelledby="coach-${c.id}-name">
        <figure class="ccard__photo">
          <img src="${imgUrl(`${c.image.base}-${c.image.widths[0]}.webp`)}" srcset="${srcset(c.image.base, c.image.widths)}"
            sizes="(min-width: 900px) 30vw, 100vw" width="800" height="1067" alt="${esc(c.image.alt)}" loading="lazy" decoding="async" />
        </figure>
        <div class="ccard__body">
          <p class="ccard__role">${esc(c.role)}</p>
          <h3 class="ccard__name" id="coach-${c.id}-name">${esc(c.name)}</h3>
          <blockquote class="ccard__quote">${tx(`„${esc(c.quote)}“`, `“${esc(c.quote)}”`)}</blockquote>
          <p class="ccard__bio">${esc(c.bio)}</p>
          <ul class="ccard__focus">${c.focus.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <a class="ccard__link" href="${page('home')}?coach=${c.id}&amp;view=week#${SCHEDULE}" data-coach-schedule="${c.id}">
            ${count} ${plural(count, ['treniruotė', 'treniruotės', 'treniruočių'], ['class', 'classes'])} ${tx('per savaitę', 'a week')} · ${c.formats.map((f) => esc(formatById(f).name)).join(', ')}
          </a>
        </div>
      </article>`;
    })
    .join('');

/** Home page: a small, quiet hint at the coaches inside the studio intro (links to Apie studiją). */
export const coachStripMarkup = () => `
  <ul class="cstrip" aria-label="${tx('Treneriai', 'Coaches')}">
    ${coaches
      .map(
        (c) => `<li><img src="${imgUrl(`${c.image.base}-${c.image.widths[0]}.webp`)}" width="480" height="640" alt="" loading="lazy" decoding="async" /><span>${esc(c.name)}</span></li>`,
      )
      .join('')}
  </ul>`;

export const pricingMarkup = () =>
  plans
    .map(
      (p) => `<article class="plan" aria-labelledby="plan-${p.id}"${p.id === 'first' ? ` data-badge="${tx('Pirmam kartui', 'For your first visit')}"` : ''}>
        <div class="plan__head">
          <h3 class="plan__name" id="plan-${p.id}">${esc(p.name)}</h3>
          <p class="plan__summary">${esc(p.summary)}</p>
        </div>
        <p class="plan__price">${
          p.price === 0
            ? `<span class="plan__amount plan__amount--word">${tx('Nemokamai', 'Free')}</span>`
            : `<span class="plan__amount">${p.price}</span><span class="plan__cur">€</span>`
        }<span class="plan__unit">${esc(p.unit)}</span><span class="plan__demo">Demo</span></p>
        <ul class="plan__list">${p.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        ${
          p.id === 'first'
            ? `<a class="btn btn--accent plan__cta" href="${page('trial')}">${tx('Rinktis treniruotę', 'Choose a class')}</a>`
            : `<button class="btn btn--ink plan__cta" type="button" data-plan="${p.id}">${esc(p.cta)}</button>`
        }
      </article>`,
    )
    .join('');

export const arrivalMarkup = () =>
  arrival.map((a) => `<li class="arrival__item"><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p></li>`).join('');

export const hoursMarkup = () => studio.hours.map((h) => `<div><dt>${esc(h.days)}</dt><dd>${esc(h.time)}</dd></div>`).join('');

export const faqMarkup = () =>
  faq
    .map(
      (f) => `<details class="faq__item">
        <summary><span>${esc(f.q)}</span><i aria-hidden="true"></i></summary>
        <div class="faq__a"><p>${esc(f.a)}</p>${'sample' in f && f.sample ? `<p class="faq__sample">${tx('Pavyzdinė taisyklė', 'Sample rule')}</p>` : ''}</div>
      </details>`,
    )
    .join('');

/** Map of container selector → builder, shared with the build-time prerender step. */
export const prerenderTargets: Record<string, () => string> = {
  formats: formatsMarkup,
  rhythm: rhythmMarkup,
  coaches: coachesMarkup,
  pricing: pricingMarkup,
  arrival: arrivalMarkup,
  hours: hoursMarkup,
  faq: faqMarkup,
  ttRhythm: () => weekRhythmSvg({ height: 64, labels: false, cls: 'wk--mini' }),
  firstOffer: firstOfferMarkup,
  coachStrip: coachStripMarkup,
  trialChoices: () => trialChoicesMarkup(),
};

/* ---------- Išbandyk nemokamai: choices (prerendered; results are filled at runtime) ---------- */

export const TRIAL_ANY = 'any';
/** Formats offered to someone who does not know what to pick: calm to moderate, beginner-friendly. */
export const TRIAL_GUIDED: TrainingFormat['id'][] = ['mobility', 'functional', 'strength'];

export const trialChoicesMarkup = () => `
  <div class="trial__step">
    <h3 class="trial__q" id="trial-q-format">${tx('Ką norėtum išbandyti?', 'What would you like to try?')}</h3>
    <div class="trial__opts" role="group" aria-labelledby="trial-q-format" data-trial-formats>
      <button class="trial__opt trial__opt--wide" type="button" data-trial-format="${TRIAL_ANY}" aria-pressed="true">
        <span class="trial__opt-name">${tx('Nežinau – parinkite už mane', 'Not sure – pick for me')}</span>
        <span class="trial__opt-hint">${tx('Treniruotės, tinkančios pradedantiesiems', 'Classes that suit beginners')}</span>
      </button>
      ${rhythmOrder()
        .map(
          (f) => `<button class="trial__opt" type="button" data-trial-format="${f.id}" aria-pressed="false">
        <span class="trial__opt-name">${esc(f.name)}</span>
        <span class="trial__opt-hint">${esc(f.rhythm.tempo)}</span>
      </button>`,
        )
        .join('')}
    </div>
  </div>
  <div class="trial__step">
    <h3 class="trial__q" id="trial-q-time">${tx('Kada tau patogu?', 'When suits you?')}</h3>
    <div class="trial__opts trial__opts--time" role="group" aria-labelledby="trial-q-time" data-trial-parts>
      <button class="trial__chip" type="button" data-trial-part="${TRIAL_ANY}" aria-pressed="true">${tx('Bet kada', 'Any time')}</button>
      <button class="trial__chip" type="button" data-trial-part="ryte" aria-pressed="false">${tx('Ryte', 'Morning')}</button>
      <button class="trial__chip" type="button" data-trial-part="diena" aria-pressed="false">${tx('Dieną', 'Daytime')}</button>
      <button class="trial__chip" type="button" data-trial-part="vakare" aria-pressed="false">${tx('Vakare', 'Evening')}</button>
    </div>
  </div>`;
