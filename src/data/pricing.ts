// DEMO membership prices. Edit amounts and inclusions here — the pricing section and
// registration dialog both read from this file.

import { tx } from '../lib/i18n';

export interface Plan {
  id: string;
  name: string;
  price: number; // EUR
  unit: string;
  summary: string;
  includes: string[];
  cta: string;
  /** First-visit offer only: what a single visit costs afterwards. */
  laterPrice?: number;
}

export const pricingNote = tx('Kainos pavyzdinės, skirtos demonstracijai.', 'Sample prices for demonstration only.');

export const plans: Plan[] = [
  {
    // DEMO offer: the main PULSAS call to action. Conditions are listed on Kainos.
    id: 'first',
    name: tx('Pirma treniruotė', 'First class'),
    price: 0,
    unit: tx('vieną kartą', 'once'),
    summary: tx('Ateik, išbandyk, nuspręsk vėliau.', 'Come, try it, decide later.'),
    includes: [tx('Bet kuri grupinė treniruotė su laisvomis vietomis', 'Any group class with free spots'), tx('Trumpas pokalbis su treneriu prieš pradžią', 'A short chat with the coach before you start'), tx('Vėliau vienkartinė treniruotė – 15 €', 'After that, a single class is €15')],
    cta: tx('Rinktis treniruotę', 'Choose a class'),
    laterPrice: 15,
  },
  {
    id: 'pack-8',
    name: tx('8 treniruočių paketas', '8-class pack'),
    price: 96,
    unit: tx('galioja 6 savaites', 'valid for 6 weeks'),
    summary: tx('Ritmas dviem treniruotėms per savaitę.', 'A rhythm of two classes a week.'),
    includes: [tx('8 treniruotės bet kuriuo formatu', '8 classes in any format'), tx('12 € už treniruotę', '€12 per class'), tx('Galima pristabdyti ligos atveju*', 'Can be paused if you are ill*')],
    cta: tx('Teirautis', 'Enquire'),
  },
  {
    id: 'unlimited',
    name: tx('Neribota narystė', 'Unlimited membership'),
    price: 79,
    unit: tx('per mėnesį', 'per month'),
    summary: tx('Treniruokis tiek, kiek leidžia savaitė.', 'Train as much as your week allows.'),
    includes: [tx('Visi formatai be apribojimų', 'All formats, no limits'), tx('Registracija iki 14 dienų į priekį*', 'Book up to 14 days ahead*'), tx('Pradinė technikos konsultacija', 'An initial technique session')],
    cta: tx('Teirautis', 'Enquire'),
  },
];

/** The free first visit (main call to action). */
export const firstVisit = plans.find((p) => p.id === 'first');

export const firstVisitTerms = tx('Vieną kartą vienam žmogui, užsiregistravus iš anksto, į treniruotę su laisvomis vietomis.', 'Once per person, booked in advance, for a class with free spots.');
