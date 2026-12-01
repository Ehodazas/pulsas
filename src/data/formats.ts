// Training formats. Edit copy, durations and images here — everything else reads from this file.

import { tx } from '../lib/i18n';

export type FormatId = 'functional' | 'strength' | 'hiit' | 'mobility';

/**
 * ILLUSTRATIVE session rhythm for the "Ritmo skalė". It describes how a class is structured
 * (work blocks vs. calmer parts), not a measured heart rate. Each beat is [height 0–1, gap after it].
 * A gap of 0 means the next beat follows immediately; larger gaps read as rest / transitions.
 */
export interface Rhythm {
  beats: [height: number, gap: number][];
  tempo: string;
  structure: string;
  beginners: string;
}

export interface TrainingFormat {
  id: FormatId;
  name: string; // display name (brand keeps format names in English, like most studios)
  ltName: string;
  lead: string;
  forWho: string;
  inSession: string;
  /** 1–5, used for the intensity meter */
  intensity: number;
  intensityLabel: string;
  duration: number; // minutes
  rhythm: Rhythm;
  image: { base: string; widths: number[]; alt: string };
}

export const formats: TrainingFormat[] = [
  {
    id: 'functional',
    name: 'Functional',
    ltName: tx('Funkcinė jėga', 'Functional strength'),
    lead: tx('Jėga, kuri praverčia ir už salės durų.', 'Strength you can use outside the gym.'),
    forWho:
      tx('Tiems, kas nori kasdien jaustis stipresni: kelti, nešti, pasisukti ir pašokti be įtampos nugaroje.', 'For anyone who wants to feel stronger every day: lift, carry, twist and jump without a stiff back.'),
    inSession:
      tx('10 min. apšilimas, 35 min. darbo stotelėmis (medicininiai kamuoliai, girios, hanteliai, savo svoris), 10 min. tempimas. Kiekvienas pratimas turi lengvesnį variantą.', '10 min warm-up, 35 min of station work (medicine balls, kettlebells, dumbbells, bodyweight), 10 min stretching. Every exercise has an easier option.'),
    intensity: 3,
    intensityLabel: tx('Vidutinis', 'Moderate'),
    duration: 55,
    rhythm: {
      beats: [[0.3, 1], [0.35, 1], [0.6, 0], [0.62, 1.4], [0.6, 0], [0.66, 1.4], [0.62, 0], [0.64, 1.4], [0.6, 0], [0.66, 1.4], [0.3, 1], [0.22, 0]],
      tempo: tx('Tolygus, vidutinis', 'Steady, moderate'),
      structure: tx('Stotelės ratu, trumpi perėjimai', 'Stations in a circuit, short transitions'),
      beginners: tx('Tinka — su lengvesniais variantais', 'Yes – with easier options'),
    },
    image: { base: 'fmt-functional', widths: [560, 960], alt: tx('Funkcinės treniruotės stotelės: lentynos su medicininiais kamuoliais, girios ant grindų ir gimnastikos žiedai', 'Functional training stations: shelves of medicine balls, kettlebells on the floor and gymnastic rings') },
  },
  {
    id: 'strength',
    name: 'Strength',
    ltName: tx('Jėgos treniruotė', 'Strength training'),
    lead: tx('Štanga, technika ir aiški progresija.', 'Barbell, technique and clear progress.'),
    forWho:
      tx('Pradedantiesiems, kurie nori išmokti taisyklingai kelti, ir pažengusiems, kurie nori matyti progresą savaitė po savaitės.', 'For beginners who want to learn to lift properly and for experienced lifters who want to see progress week after week.'),
    inSession:
      tx('Apšilimas ir technikos dalis, tada 3–4 pagrindinio pratimo serijos su poilsiu tarp jų. Pritūpimai, traukos, spaudimai — iki 10 žmonių grupėje.', 'Warm-up and technique, then 3–4 sets of the main lift with rest in between. Squats, pulls, presses – groups of up to 10.'),
    intensity: 3,
    intensityLabel: tx('Vidutinis–aukštas', 'Moderate–high'),
    duration: 60,
    rhythm: {
      beats: [[0.3, 1], [0.34, 1.6], [0.72, 0], [0.78, 0], [0.74, 2.6], [0.76, 0], [0.82, 0], [0.78, 2.6], [0.8, 0], [0.86, 0], [0.82, 2.2], [0.24, 0]],
      tempo: tx('Kontroliuotas, be skubėjimo', 'Controlled, unhurried'),
      structure: tx('Darbo serijos ir ilgesnis poilsis', 'Working sets with longer rest'),
      beginners: tx('Tinka — technika mokoma nuo nulio', 'Yes – technique is taught from scratch'),
    },
    image: { base: 'fmt-strength', widths: [560, 960], alt: tx('Sportininkė su štanga ant pečių prieš pritūpimą, vaizdas iš nugaros', 'An athlete with a barbell on her shoulders before a squat, seen from behind') },
  },
  {
    id: 'hiit',
    name: 'HIIT',
    ltName: tx('Intervalinė treniruotė', 'Interval training'),
    lead: tx('Daugiau darbo per mažiau laiko.', 'More work in less time.'),
    forWho:
      tx('Turintiems bazinį fizinį pasirengimą ir norintiems ištvermės, tempo ir gero prakaito po darbo.', 'For people with a base level of fitness who want endurance, pace and a good sweat after work.'),
    inSession:
      tx('Trumpi intensyvūs darbo intervalai ir trumpas poilsis — šokdynės, irklavimo treniruoklis, girios. Kiekvienas pats renkasi tempą.', 'Short, intense work intervals with short rests – jump ropes, rowing machine, kettlebells. Everyone picks their own pace.'),
    intensity: 5,
    intensityLabel: tx('Aukštas', 'High'),
    duration: 45,
    rhythm: {
      beats: [[0.36, 0.8], [0.5, 0.6], [0.9, 0], [0.96, 0.5], [0.92, 0], [1, 0.5], [0.94, 0], [0.98, 0.5], [0.96, 0], [1, 0.5], [0.92, 0], [0.98, 0.9], [0.3, 0]],
      tempo: tx('Greitas, su trumpais atokvėpiais', 'Fast, with short breathers'),
      structure: tx('Trumpi intervalai, trumpas poilsis', 'Short intervals, short rests'),
      beginners: tx('Geriau po kelių kitų treniruočių', 'Better after a few other classes'),
    },
    image: { base: 'fmt-hiit', widths: [560, 960], alt: tx('Du sportininkai šokinėja per šokdynes prieblandoje apšviestoje salėje', 'Two athletes skipping with jump ropes in a dimly lit gym') },
  },
  {
    id: 'mobility',
    name: 'Mobility',
    ltName: tx('Mobilumas ir atsistatymas', 'Mobility and recovery'),
    lead: tx('Lėtesnis tempas. Gilesnis judesys.', 'Slower pace. Deeper movement.'),
    forWho:
      tx('Visiems — po sunkios savaitės, ilgų valandų prie stalo ar kaip atsvara jėgos treniruotėms.', 'For everyone – after a hard week, long hours at a desk or as a balance to strength training.'),
    inSession:
      tx('Sąnarių mobilumas, kontroliuojamas tempimas ir kvėpavimas. Treneris pataiso padėtis, jei reikia. Kilimėliai ir volai — vietoje.', 'Joint mobility, controlled stretching and breathing. The coach corrects positions when needed. Mats and rollers are provided.'),
    intensity: 1,
    intensityLabel: tx('Žemas', 'Low'),
    duration: 50,
    rhythm: {
      beats: [[0.22, 1.8], [0.26, 1.8], [0.24, 1.8], [0.28, 1.8], [0.24, 1.8], [0.26, 1.8], [0.2, 0]],
      tempo: tx('Lėtas, ramus', 'Slow, calm'),
      structure: tx('Nepertraukiamas, be šuolių', 'Continuous, no jumps'),
      beginners: tx('Tinka nuo pirmos dienos', 'Yes, from day one'),
    },
    image: { base: 'fmt-mobility', widths: [560, 960], alt: tx('Grupė atlieka tempimo pratimus ant medinių grindų tamsioje studijoje', 'A group stretching on a wooden floor in a dark studio') },
  },
];

export const formatById = (id: FormatId): TrainingFormat => {
  const f = formats.find((x) => x.id === id);
  if (!f) throw new Error(`Unknown format: ${id}`);
  return f;
};
