// Studio contact & practical info. Everything here is PLACEHOLDER content for a demo project.

import { tx } from '../lib/i18n';

export const studio = {
  name: 'PULSAS',
  // Placeholder address on a reserved example domain — replace with the real inbox.
  email: 'labas@pulsas.example',
  location: {
    city: 'Vilnius',
    note: tx('Demonstracinis projektas — tikslus adresas nenurodomas.', 'Demo project – no exact address is given.'),
  },
  hours: [
    { days: tx('I–V', 'Mon–Fri'), time: '06:30–21:30' },
    { days: tx('VI', 'Sat'), time: '08:30–14:00' },
    { days: tx('VII', 'Sun'), time: '09:30–13:00' },
  ],
  hoursNote: tx('Pavyzdinės darbo valandos', 'Sample opening hours'),
};

export const arrival = [
  { title: tx('Atvyk 10 min. anksčiau', 'Arrive 10 minutes early'), text: tx('Spėsi persirengti, susipažinti su treneriu ir pasakyti, jei kas nors skauda.', 'You will have time to change, meet the coach and mention anything that hurts.') },
  { title: tx('Pasiimk mažai', 'Bring little'), text: tx('Sportinė apranga, švarūs bateliai, gertuvė ir rankšluostis. Spintelės ir dušai — vietoje.', 'Sportswear, clean shoes, a water bottle and a towel. Lockers and showers are on site.') },
  { title: tx('Sakyk, kad esi pirmą kartą', 'Say it is your first time'), text: tx('Treneris parodys lengvesnius variantus. Niekas nesitiki, kad viską mokėsi iškart.', 'The coach will show easier options. Nobody expects you to know everything at once.') },
];

export const faq = [
  {
    q: tx('Niekada nesportavau grupėje. Ar man tiks?', 'I have never trained in a group. Will it suit me?'),
    a: tx('Taip. Pradėk nuo treniruočių, pažymėtų „Pradedantiesiems“, arba nuo Mobility. Kiekvienas pratimas turi lengvesnį variantą, o treneris visada mato, kaip sekasi.', 'Yes. Start with classes marked "Beginners" or with Mobility. Every exercise has an easier option, and the coach always sees how you are doing.'),
  },
  {
    q: tx('Kaip atrodo pirmoji treniruotė?', 'What does the first class look like?'),
    a: tx('Atvyk 10 min. anksčiau — treneris paklaus apie traumas ir patirtį. Pradedama 10 min. apšilimu, pagrindinėje dalyje kiekvienam pratimui parodomas lengvesnis variantas, o pabaigoje — tempimas. Niekas nevertina, kiek keli: pirmą kartą svarbiausia judėti patogiai.', 'Arrive 10 minutes early – the coach will ask about injuries and experience. It starts with a 10-minute warm-up, every exercise in the main part has an easier option, and it ends with stretching. Nobody judges how much you lift: the first time, moving comfortably is what matters.'),
  },
  {
    q: tx('Ką atsinešti?', 'What should I bring?'),
    a: tx('Patogią sportinę aprangą, švarią avalynę salei, gertuvę ir rankšluostį. Įranga, kilimėliai ir volai — studijoje.', 'Comfortable sportswear, clean indoor shoes, a water bottle and a towel. Equipment, mats and rollers are in the studio.'),
  },
  {
    q: tx('Kaip atšaukti registraciją?', 'How do I cancel a booking?'),
    a: tx('Pavyzdinė taisyklė: atšaukti galima ne vėliau kaip prieš 6 valandas iki treniruotės, parašius el. paštu. Vėliau atšaukta treniruotė įskaičiuojama į paketą.', 'Sample rule: you can cancel up to 6 hours before the class by e-mail. A later cancellation counts towards your pack.'),
    sample: true,
  },
  {
    q: tx('Kurią treniruotę rinktis?', 'Which class should I choose?'),
    a: tx('Jei nori tvirtesnio kūno kasdienybei — Functional. Jei nori išmokti kelti štangą — Strength. Jei trūksta ištvermės — HIIT. Jei kūnas sukaustytas — Mobility. Neapsisprendi? Parašyk — patarsime.', 'For a stronger body in everyday life – Functional. To learn to lift a barbell – Strength. For more endurance – HIIT. If you feel stiff – Mobility. Not sure? Write to us and we will help.'),
  },
];
