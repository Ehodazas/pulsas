// DEMO membership prices. Edit amounts and inclusions here — the pricing section and
// registration dialog both read from this file.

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

export const pricingNote = 'Kainos pavyzdinės, skirtos demonstracijai.';

export const plans: Plan[] = [
  {
    // DEMO offer: the main PULSAS call to action. Conditions are listed on Kainos.
    id: 'first',
    name: 'Pirma treniruotė',
    price: 0,
    unit: 'vieną kartą',
    summary: 'Ateik, išbandyk, nuspręsk vėliau.',
    includes: ['Bet kuri grupinė treniruotė su laisvomis vietomis', 'Trumpas pokalbis su treneriu prieš pradžią', 'Vėliau vienkartinė treniruotė – 15 €'],
    cta: 'Rinktis treniruotę',
    laterPrice: 15,
  },
  {
    id: 'pack-8',
    name: '8 treniruočių paketas',
    price: 96,
    unit: 'galioja 6 savaites',
    summary: 'Ritmas dviem treniruotėms per savaitę.',
    includes: ['8 treniruotės bet kuriuo formatu', '12 € už treniruotę', 'Galima pristabdyti ligos atveju*'],
    cta: 'Teirautis',
  },
  {
    id: 'unlimited',
    name: 'Neribota narystė',
    price: 79,
    unit: 'per mėnesį',
    summary: 'Treniruokis tiek, kiek leidžia savaitė.',
    includes: ['Visi formatai be apribojimų', 'Registracija iki 14 dienų į priekį*', 'Pradinė technikos konsultacija'],
    cta: 'Teirautis',
  },
];

/** The free first visit (main call to action). */
export const firstVisit = plans.find((p) => p.id === 'first');

export const firstVisitTerms = 'Vieną kartą vienam žmogui, užsiregistravus iš anksto, į treniruotę su laisvomis vietomis.';
