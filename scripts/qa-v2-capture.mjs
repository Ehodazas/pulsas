// Captures v2 review material into .qa/v2: first-screen screenshots, state screenshots and a short
// screen recording with the three motion effects in sequence. Needs the dev server:
//   npx vite --port 5199 --host 127.0.0.1   then   node scripts/qa-v2-capture.mjs
import { chromium, devices } from '@playwright/test';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:5199/';
const OUT = '.qa/v2';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const MON_16 = new Date('2026-11-30T16:00:00+02:00');
const TUE_16 = new Date('2026-12-01T16:00:00+02:00');
const phone = { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, locale: 'lt-LT', timezoneId: 'Europe/Vilnius' };
const desk = { viewport: { width: 1440, height: 900 }, locale: 'lt-LT', timezoneId: 'Europe/Vilnius' };

const browser = await chromium.launch();

async function shot(ctxOpts, time, name, act) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  await page.clock.setFixedTime(time);
  await page.goto(BASE);
  await page.waitForSelector('[data-testid="pick-time"]');
  await page.waitForTimeout(1200); // fonts + the one-off pulse draw
  if (act) await act(page);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  await ctx.close();
}

await shot(phone, MON_16, '01-mobile-first-screen');
await shot(desk, MON_16, '02-desktop-first-screen');
await shot(phone, MON_16, '03-mobile-vakare', async (p) => {
  await p.getByTestId('part-vakare').click();
  await p.waitForTimeout(500);
});
await shot(phone, TUE_16, '04-mobile-full-waitlist');
await shot(phone, MON_16, '05-mobile-empty-state', async (p) => {
  // Same markup the card renders when no session matches (the sample data always has one).
  await p.evaluate(async () => {
    const { pickBodyHtml } = await import('/src/sections/picker.ts');
    document.querySelector('[data-pick-body]').innerHTML = pickBodyHtml(null, 'vakare');
    const book = document.querySelector('[data-pick-book]');
    book.textContent = 'Peržiūrėti tvarkaraštį';
    document.querySelector('[data-testid="part-vakare"]').setAttribute('aria-pressed', 'true');
  });
});
await shot({ ...phone, reducedMotion: 'reduce' }, MON_16, '06-mobile-reduced-motion-booking', async (p) => {
  await p.getByTestId('part-vakare').click();
  await p.getByTestId('pick-book').click();
  await p.waitForTimeout(100);
});
await shot(desk, MON_16, '07-desktop-booking', async (p) => {
  await p.getByTestId('part-vakare').click();
  await p.getByTestId('pick-book').click();
  await p.waitForTimeout(500);
});

// Screen recording: pulse signature → Vakare switch → registration sheet.
const rec = await browser.newContext({ ...phone, deviceScaleFactor: 2, recordVideo: { dir: OUT, size: { width: 390, height: 844 } } });
const page = await rec.newPage();
await page.clock.setFixedTime(MON_16);
await page.goto(BASE);
await page.waitForTimeout(1600);
await page.getByTestId('part-ryte').click();
await page.waitForTimeout(900);
await page.getByTestId('part-vakare').click();
await page.waitForTimeout(1200);
await page.getByTestId('pick-book').click();
await page.waitForTimeout(1600);
await rec.close();
const webm = readdirSync(OUT).find((f) => f.endsWith('.webm'));
if (webm) renameSync(`${OUT}/${webm}`, `${OUT}/08-motion-sequence-mobile.webm`);

await browser.close();
console.log(readdirSync(OUT).join('\n'));
