// Home page: nearest-session card, Ryte / Dieną / Vakare, registration, first screen fit.
// Features and tags: DESIGN.md "Business functionality". Times use the sample timetable in src/data/sessions.ts.
import { test, expect } from '@playwright/test';

// Europe/Vilnius
const MON_10 = new Date('2026-11-30T10:00:00+02:00');
const MON_16 = new Date('2026-11-30T16:00:00+02:00');
const TUE_16 = new Date('2026-12-01T16:00:00+02:00');

// A fixed clock also freezes requestAnimationFrame time, so motion tests pass time = null.
const open = async (page, time, waitUntil = 'load') => {
  if (time) await page.clock.setFixedTime(time);
  await page.goto('', { waitUntil });
  await expect(page.getByTestId('pick-time')).toBeVisible();
};
const card = (page) => page.getByTestId('picker');
const isPhone = (testInfo) => testInfo.project.name.startsWith('phone');

test.describe('first screen @picker', () => {
  test('nearest session: day, time, coach, spots, level, price and the coral CTA', async ({ page }) => {
    await open(page, MON_16);
    await expect(page.getByTestId('pick-day')).toHaveText('Šiandien');
    await expect(page.getByTestId('pick-time')).toContainText('17:30');
    await expect(page.getByTestId('pick-name')).toContainText('Strength');
    await expect(card(page)).toContainText('Lukas R.');
    await expect(page.getByTestId('pick-spots')).toHaveText('Liko 3 vietos');
    await expect(page.getByTestId('pick-level')).toHaveText('Pradedantiesiems');
    await expect(page.getByTestId('pick-offer')).toContainText('Pirma treniruotė nemokamai');
    await expect(page.getByTestId('pick-offer')).toContainText('demo');
    await expect(page.getByTestId('pick-book')).toHaveText('Registruotis į treniruotę');
    await expect(page.getByTestId('pick-first')).toHaveAttribute('href', 'pirmas-kartas.html');
  });

  test('the hero H1 is the largest heading on the page', async ({ page }) => {
    await open(page, MON_16);
    const sizes = await page.evaluate(() =>
      [...document.querySelectorAll('h1, h2, h3')].map((h) => ({ h1: h.tagName === 'H1', size: parseFloat(getComputedStyle(h).fontSize) })),
    );
    const h1 = sizes.find((s) => s.h1).size;
    expect(Math.max(...sizes.filter((s) => !s.h1).map((s) => s.size))).toBeLessThan(h1);
  });

  for (const fonts of ['loaded', 'blocked']) {
    test(`phone: the whole CTA is in the first screen and clickable (web font ${fonts})`, async ({ page }, testInfo) => {
      test.skip(!isPhone(testInfo), 'phone sizes only');
      if (fonts === 'blocked') await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
      await open(page, MON_16); // Monday 17:30 has a focus line: the tallest card content
      if (fonts === 'loaded') await page.evaluate(() => document.fonts.ready);
      const vh = page.viewportSize().height;
      const box = await page.getByTestId('pick-book').boundingBox();
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual(vh);
      expect(box.height).toBeGreaterThanOrEqual(44);
      // Clickable at its centre without scrolling: nothing covers it.
      const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('[data-pick-book]') !== null, {
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
      });
      expect(hit).toBe(true);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    });
  }

  test('phone: the CTA does not move when the web font arrives late', async ({ page }, testInfo) => {
    test.skip(!isPhone(testInfo), 'phone sizes only');
    let release;
    const gate = new Promise((r) => (release = r));
    await page.route(/fonts\.gstatic\.com/, async (r) => {
      await gate;
      await r.continue();
    });
    await open(page, MON_16, 'domcontentloaded'); // the held font would also hold the load event
    const before = await page.getByTestId('pick-book').boundingBox();
    const titleBefore = await page.locator('#hero-title').boundingBox();
    expect(await page.evaluate(() => document.fonts.check('860 50px Archivo'))).toBe(false);
    release();
    await page.waitForFunction(() => document.fonts.check('860 50px Archivo'), null, { timeout: 15_000 });
    await page.waitForTimeout(150);
    const after = await page.getByTestId('pick-book').boundingBox();
    const titleAfter = await page.locator('#hero-title').boundingBox();
    expect(Math.abs(after.y - before.y)).toBeLessThan(1);
    expect(Math.abs(titleAfter.height - titleBefore.height)).toBeLessThan(1); // still two lines
    expect(after.y + after.height).toBeLessThanOrEqual(page.viewportSize().height);
  });

  test('phone: photo comes after the card; desktop keeps the photo on the right', async ({ page }, testInfo) => {
    await open(page, MON_16);
    const cardBox = await card(page).boundingBox();
    const photo = await page.locator('.hero__media').boundingBox();
    if (page.viewportSize().width < 900) expect(photo.y).toBeGreaterThan(cardBox.y + cardBox.height);
    else expect(photo.x).toBeGreaterThan(cardBox.x + cardBox.width);
  });
});

test.describe('free first visit CTA @offer', () => {
  test('header shows "Išbandyti nemokamai" next to the menu and leads to choosing a session', async ({ page }) => {
    await page.clock.setFixedTime(MON_16);
    await page.goto('kainos.html');
    const cta = page.getByTestId('header-cta');
    await expect(cta).toHaveText('Išbandyti nemokamai');
    await expect(cta).toBeInViewport({ ratio: 1 });
    const vw = page.viewportSize().width;
    const menu = page.locator('[data-menu-toggle]');
    if (await menu.isVisible()) {
      const a = await cta.boundingBox();
      const m = await menu.boundingBox();
      expect(a.x + a.width).toBeLessThanOrEqual(m.x); // no overlap with the menu button
      expect(m.x + m.width).toBeLessThanOrEqual(vw);
    }
    await cta.click();
    await expect(page).toHaveURL(/#pasirinkti$/);
    await expect(page.getByTestId('pick-time')).toBeVisible();
    await expect(page.getByTestId('pick-book')).toBeInViewport();
    await page.getByTestId('pick-book').click();
    await expect(page.locator('dialog[data-register]')).toContainText('Pirma treniruotė nemokamai');
  });

  test('one header offer: no promo bars or popups', async ({ page }) => {
    await page.goto('');
    await expect(page.getByText('Išbandyti nemokamai')).toHaveCount(1);
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });
});

test.describe('time of day @picker', () => {
  test('Ryte / Dieną / Vakare update the whole card, level included', async ({ page }) => {
    await open(page, MON_16);
    await page.getByTestId('part-ryte').click();
    await expect(page.getByTestId('pick-day')).toHaveText('Rytoj');
    await expect(page.getByTestId('pick-time')).toContainText('07:00');
    await expect(page.getByTestId('pick-level')).toHaveText('Visi lygiai');
    await expect(card(page).locator('[data-pick-label]')).toHaveText('Artimiausia rytinė treniruotė');
    await page.getByTestId('part-diena').click();
    await expect(page.getByTestId('pick-time')).toContainText('12:15');
    await expect(page.getByTestId('pick-name')).toContainText('Mobility');
    await page.getByTestId('part-vakare').click();
    await expect(page.getByTestId('pick-time')).toContainText('17:30');
    await expect(page.getByTestId('pick-level')).toHaveText('Pradedantiesiems');
    await expect(page.getByTestId('part-vakare')).toHaveAttribute('aria-pressed', 'true');
  });

  test('rapid clicks end on the last choice; card height and CTA stay put', async ({ page }) => {
    await open(page, MON_10);
    const box0 = await card(page).boundingBox();
    const btn0 = await page.getByTestId('pick-book').boundingBox();
    await page.getByTestId('part-ryte').click();
    await page.getByTestId('part-diena').click();
    await page.getByTestId('part-vakare').click();
    await expect(page.getByTestId('pick-time')).toContainText('17:30');
    await page.waitForTimeout(400);
    const box1 = await card(page).boundingBox();
    const btn1 = await page.getByTestId('pick-book').boundingBox();
    expect(Math.abs(box1.height - box0.height)).toBeLessThan(1);
    expect(Math.abs(btn1.y - btn0.y)).toBeLessThan(1);
    const bar = await card(page).locator('[data-pick-indicator]').boundingBox();
    const tab = await page.getByTestId('part-vakare').boundingBox();
    expect(Math.abs(bar.x - tab.x)).toBeLessThan(1.5);
  });

  test('clear message when nothing matches', async ({ page }) => {
    test.skip(!!process.env.BASE_URL, 'imports source modules: dev server only');
    await open(page, MON_16);
    const res = await page.evaluate(async () => {
      const { findNext } = await import('/src/lib/next-session.ts');
      const { pickBodyHtml } = await import('/src/sections/picker.ts');
      return { none: findNext('vakare', new Date(), []), html: pickBodyHtml(null, 'vakare') };
    });
    expect(res.none).toBeNull();
    expect(res.html).toContain('Artimiausią savaitę vakarinių treniruočių nėra');
  });

  test('"Visas tvarkaraštis" opens that day in the timetable and marks the session', async ({ page }) => {
    await open(page, MON_16);
    await page.getByTestId('part-ryte').click();
    await page.getByTestId('pick-all').click();
    await expect(page.locator('#tt-tab-1')).toHaveAttribute('aria-selected', 'true');
    const slot = page.locator('.slot.is-focus');
    await expect(slot).toHaveCount(1);
    await expect(slot).toContainText('07:00');
    await expect(slot).toBeInViewport();
  });
});

test.describe('registration @booking', () => {
  test('evening choice → form for exactly that session, with time, coach and when the spot is confirmed', async ({ page }) => {
    await open(page, MON_10);
    await page.getByTestId('part-vakare').click();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.getByTestId('pick-book').click();
    const dialog = page.locator('dialog[data-register]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Registracijos užklausa');
    await expect(dialog).toContainText('Strength');
    await expect(dialog).toContainText('Pirmadienis, 17:30–18:30');
    await expect(dialog).toContainText('Treneris: Lukas R.');
    await expect(dialog).toContainText('Pradedantiesiems');
    await expect(dialog).toContainText('Pirma treniruotė nemokamai, vėliau 15 € (demo)');
    await expect(dialog).toContainText('Vieta patvirtinama tik tada, kai studija atsako el. laišku');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('pick-book')).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  });

  test('demo submit says exactly what happened, including the e-mail draft', async ({ page }) => {
    await open(page, MON_16);
    await page.getByTestId('pick-book').click();
    const dialog = page.locator('dialog[data-register]');
    await dialog.getByLabel(/Vardas ir pavardė/).fill('Testas Testaitis');
    await dialog.getByLabel(/El\. paštas/).fill('testas@pavyzdys.lt');
    await dialog.getByLabel(/Sutinku/).check();
    await dialog.getByRole('button', { name: 'Siųsti užklausą' }).click();
    await expect(dialog).toContainText('Užklausa neišsiųsta — demo režimas');
    await expect(dialog).toContainText('studija tavo užklausos negavo, vieta nerezervuota');
    const mail = dialog.locator('[data-mail-open]');
    await expect(mail).toHaveAttribute('href', /^mailto:/);
    await mail.evaluate((a) => a.addEventListener('click', (e) => e.preventDefault())); // do not launch a mail app in tests
    await mail.click();
    await expect(dialog.locator('[data-mail-status]')).toContainText('Svetainė nieko neišsiuntė');
  });

  test('full session leads to the waitlist', async ({ page }) => {
    await open(page, TUE_16);
    await expect(page.getByTestId('pick-spots')).toHaveText('Vietų nebėra');
    await expect(page.getByTestId('pick-book')).toHaveText('Į laukiančiųjų sąrašą');
    await page.getByTestId('pick-book').click();
    const dialog = page.locator('dialog[data-register]');
    await expect(dialog).toContainText('Laukiančiųjų sąrašas');
    await expect(dialog).toContainText('Antradienis, 17:30');
    await expect(dialog).toContainText('vieta tavo tik gavus tokį laišką');
  });
});

test.describe('timetable @timetable', () => {
  test('day view by default, week view on request, filters kept', async ({ page }) => {
    await open(page, MON_16);
    const tt = page.locator('[data-timetable]');
    await expect(tt).toHaveAttribute('data-mode', 'day');
    await tt.locator('[data-format="hiit"]').click();
    await tt.locator('[data-view="week"]').click();
    await expect(tt).toHaveAttribute('data-mode', 'week');
    await expect(tt.locator('.wslot').first()).toContainText('HIIT');
    await expect(tt.locator('[data-format="hiit"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('changing the day slides the highlight and keeps the list start in place', async ({ page }) => {
    await open(page, MON_16);
    const tt = page.locator('[data-timetable]');
    await tt.scrollIntoViewIfNeeded();
    const pageY = () => tt.locator('.slots').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const top0 = await pageY();
    await tt.locator('[data-day="3"]').click();
    await page.waitForTimeout(350);
    const top1 = await pageY();
    expect(Math.abs(top1 - top0)).toBeLessThan(1);
    const ind = await tt.locator('[data-indicator]').boundingBox();
    const tab = await tt.locator('[data-day="3"]').boundingBox();
    expect(Math.abs(ind.x - tab.x)).toBeLessThan(1.5);
    await expect(tt.locator('#tt-tab-3')).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('motion @motion', () => {
  test('pulse draws once; rhythm scale morphs to HIIT and explains it', async ({ page }) => {
    await open(page, null);
    await expect(page.locator('.pulse')).toHaveClass(/is-go/);
    expect(await page.locator('.pulse__line').evaluate((el) => getComputedStyle(el).animationIterationCount)).toBe('1');
    const line = page.locator('[data-rhythm-line]');
    const d0 = await line.getAttribute('d');
    await page.locator('[data-rhythm-pick="hiit"]').click();
    await page.waitForTimeout(150);
    const mid = await line.getAttribute('d');
    await page.waitForTimeout(600);
    const d1 = await line.getAttribute('d');
    // Mid-morph sampling depends on frame timing (a busy page can finish the 480 ms morph before we look),
    // so only require that the line left the Mobility shape and ended on a different, settled one.
    expect(mid === d0 && d1 === d0).toBe(false);
    expect(d1).not.toBe(d0);
    await expect(page.locator('[data-rhythm-info]')).toContainText('HIIT');
    await expect(page.locator('[data-rhythm-info]')).toContainText('Trumpi intervalai');
  });
});

test.describe('reduced motion @motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('static final states: line, card swap, rhythm, dialog', async ({ page }) => {
    await open(page, MON_16);
    expect(await page.locator('.pulse__line').evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
    await page.getByTestId('part-vakare').click();
    expect(await page.locator('[data-pick-body]').evaluate((el) => el.getAnimations().length)).toBe(0);
    const line = page.locator('[data-rhythm-line]');
    await page.locator('[data-rhythm-pick="hiit"]').click();
    const d1 = await line.getAttribute('d');
    await page.waitForTimeout(300);
    expect(await line.getAttribute('d')).toBe(d1); // no morph: final rhythm at once
    await page.getByTestId('pick-book').click();
    expect(await page.locator('dialog[data-register]').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  });
});
