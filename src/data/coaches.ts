// ILLUSTRATIVE coach profiles. Names, roles and photos are placeholders for a demo studio.
// No real credentials or certifications are claimed — replace with real people before launch.

import { tx } from '../lib/i18n';

import type { FormatId } from './formats';

export type CoachId = 'ieva' | 'lukas' | 'dovydas';

export interface Coach {
  id: CoachId;
  name: string;
  role: string;
  focus: string[];
  quote: string;
  bio: string;
  formats: FormatId[];
  image: { base: string; widths: number[]; alt: string };
}

export const coaches: Coach[] = [
  {
    id: 'ieva',
    name: 'Ieva K.',
    role: tx('Funkcinio judesio trenerė', 'Functional movement coach'),
    focus: [tx('Pirmi žingsniai', 'First steps'), tx('Judesio kokybė', 'Movement quality'), tx('Mobilumas', 'Mobility')],
    quote: tx('Pirmiausia — kaip judi. Tik tada — kiek keli.', 'First, how you move. Only then, how much you lift.'),
    bio: tx('Veda funkcines ir mobilumo treniruotes. Ypač mėgsta dirbti su tais, kurie į salę grįžta po ilgos pertraukos.', 'Coaches Functional and Mobility. Especially enjoys working with people coming back after a long break.'),
    formats: ['functional', 'mobility'],
    image: { base: 'coach-ieva', widths: [480, 800], alt: tx('Trenerė Ieva šypsosi, viena ranka laikydama laipiojimo virvę', 'Coach Ieva smiling, holding a climbing rope with one hand') },
  },
  {
    id: 'lukas',
    name: 'Lukas R.',
    role: tx('Jėgos treniruočių treneris', 'Strength coach'),
    focus: [tx('Štangos technika', 'Barbell technique'), tx('Progresijos planas', 'Progression plan'), tx('Mažos grupės', 'Small groups')],
    quote: tx('Stiprybė auga iš nuobodžių, gerai atliktų pakartojimų.', 'Strength grows from boring, well-done reps.'),
    bio: tx('Atsakingas už jėgos programą: kiekvienas ciklas trunka kelias savaites, kad progresas būtų matomas ir saugus.', 'Runs the strength programme: each cycle lasts several weeks so progress is visible and safe.'),
    formats: ['strength', 'functional'],
    image: { base: 'coach-lukas', widths: [480, 800], alt: tx('Treneris Lukas sukryžiavęs rankas šypsosi jėgos zonoje', 'Coach Lukas smiling with arms crossed in the strength area') },
  },
  {
    id: 'dovydas',
    name: 'Dovydas P.',
    role: tx('Kondicijos ir HIIT treneris', 'Conditioning and HIIT coach'),
    focus: [tx('Intervalai', 'Intervals'), tx('Ištvermė', 'Endurance'), tx('Tempas grupėje', 'Pace in a group')],
    quote: tx('Sunku gali būti smagu, kai žinai, kodėl tai darai.', 'Hard can be fun when you know why you are doing it.'),
    bio: tx('Kuria intervalų treniruotes, kuriose kiekvienas randa savo tempą — nuo lengvesnio varianto iki maksimumo.', 'Builds interval classes where everyone finds their own pace – from the easier option to all-out.'),
    formats: ['hiit', 'functional'],
    image: { base: 'coach-dovydas', widths: [480, 800], alt: tx('Treneris Dovydas juodais marškinėliais prie betoninės sienos', 'Coach Dovydas in a black T-shirt by a concrete wall') },
  },
];

export const coachById = (id: CoachId): Coach => {
  const c = coaches.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown coach: ${id}`);
  return c;
};
