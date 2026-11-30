// Captures review material into .qa/v2: first screens on both phone sizes and desktop, every page in full,
// and a short phone recording of the motion (pulse → time of day → rhythm scale → registration sheet).
//   node scripts/serve-pages.mjs 4321   then   node scripts/qa-v2-capture.mjs
import { chromium, devices } from '@playwright/test';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4321/pulsas/v2/';
const OUT = '.qa/v2';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const MON_16 = new Date('2026-11-30T16:00:00+02:00');
const ctxOpts = (w, h, phone) => ({
  ...(phone ? devices['Pixel 7'] : {}),
  viewport: { width: w, height: h },
  locale: 'lt-LT',
  timezoneId: 'Europe/Vilnius',
});
const browser = await chromium.launch();

async function shot(opts, path, name, { full = false, act } = {}) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  await page.clock.setFixedTime(MON_16);
  await page.goto(BASE + path);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  if (act) await act(page);
  if (full) {
    // reveal-on-scroll content: show it all for a full-page capture
    await page.evaluate(() => document.querySelectorAll('.has-reveal *').forEach((e) => e.classList.add('is-in')));
  }
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  await ctx.close();
}

await shot(ctxOpts(360, 640, true), '', '01-phone-360x640-first-screen');
await shot(ctxOpts(390, 844, true), '', '02-phone-390x844-first-screen');
await shot(ctxOpts(768, 1024, true), '', '03-tablet-768-first-screen');
await shot(ctxOpts(1440, 900, false), '', '03-desktop-first-screen');
for (const [path, name] of [['', 'index'], ['treniruotes.html', 'treniruotes'], ['kainos.html', 'kainos'], ['apie.html', 'apie'], ['pirmas-kartas.html', 'pirmas-kartas']]) {
  await shot(ctxOpts(390, 844, true), path, `page-390-${name}`, { full: true });
  await shot(ctxOpts(768, 1024, true), path, `page-768-${name}`, { full: true });
  await shot(ctxOpts(1440, 900, false), path, `page-1440-${name}`, { full: true });
}
await shot(ctxOpts(390, 844, true), '', '04-phone-registration-sheet', {
  act: async (p) => {
    await p.getByTestId('part-vakare').click();
    await p.getByTestId('pick-book').click();
    await p.waitForTimeout(500);
  },
});

// Recording (no fixed clock: it would freeze animation time).
const rec = await browser.newContext({ ...ctxOpts(390, 844, true), recordVideo: { dir: OUT, size: { width: 390, height: 844 } } });
const page = await rec.newPage();
await page.goto(BASE);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1400);
await page.getByTestId('part-vakare').click();
await page.waitForTimeout(900);
await page.locator('#ritmas').evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 60, behavior: 'smooth' }));
await page.waitForTimeout(900);
await page.locator('[data-rhythm-pick="hiit"]').click();
await page.waitForTimeout(1800);
await page.locator('[data-rhythm-pick="mobility"]').click();
await page.waitForTimeout(3300);
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
await page.waitForTimeout(900);
await page.getByTestId('pick-book').click();
await page.waitForTimeout(1500);
await rec.close();
const webm = readdirSync(OUT).find((f) => f.endsWith('.webm'));
if (webm) renameSync(`${OUT}/${webm}`, `${OUT}/05-motion-phone.webm`);

await browser.close();
console.log(readdirSync(OUT).join('\n'));
