// v2 first screen: nearest session card, Ryte / Dieną / Vakare, booking, timetable link, reduced motion.
// Features and tags: DESIGN.md "Business functionality". Times use the sample timetable in src/data/sessions.ts.
import { test, expect } from '@playwright/test';

// Monday 2026-11-30 and Tuesday 2026-12-01, Europe/Vilnius
const MON_10 = new Date('2026-11-30T10:00:00+02:00');
const MON_16 = new Date('2026-11-30T16:00:00+02:00');
const TUE_16 = new Date('2026-12-01T16:00:00+02:00');

const open = async (page, time) => {
  await page.clock.setFixedTime(time);
  await page.goto('');
  await expect(page.getByTestId('pick-time')).toBeVisible();
};
const card = (page) => page.getByTestId('picker');

test.describe('nearest session card @picker', () => {
  test('shows the nearest upcoming session with day, time and an action', async ({ page }) => {
    await open(page, MON_16);
    await expect(page.getByTestId('pick-day')).toHaveText('Šiandien');
    await expect(page.getByTestId('pick-time')).toContainText('17:30');
    await expect(page.getByTestId('pick-name')).toContainText('Strength');
    await expect(page.getByTestId('pick-spots')).toHaveText('Liko 3 vietos');
    await expect(page.getByTestId('pick-book')).toHaveText('Rezervuoti');
    // First mobile screen: card time, action and the full-timetable link are visible without scrolling.
    await expect(page.getByTestId('pick-book')).toBeInViewport();
    await expect(page.getByTestId('pick-all')).toBeInViewport();
  });

  test('Ryte / Dieną / Vakare pick the nearest session in that part of the day', async ({ page }) => {
    await open(page, MON_16);
    await page.getByTestId('part-ryte').click();
    await expect(page.getByTestId('pick-day')).toHaveText('Rytoj');
    await expect(page.getByTestId('pick-time')).toContainText('07:00');
    await expect(card(page).locator('[data-pick-label]')).toHaveText('Artimiausia rytinė treniruotė');
    await page.getByTestId('part-diena').click();
    await expect(page.getByTestId('pick-time')).toContainText('12:15');
    await expect(page.getByTestId('pick-name')).toContainText('Mobility');
    await page.getByTestId('part-vakare').click();
    await expect(page.getByTestId('pick-day')).toHaveText('Šiandien');
    await expect(page.getByTestId('pick-time')).toContainText('17:30');
    await expect(page.getByTestId('part-vakare')).toHaveAttribute('aria-pressed', 'true');
  });

  test('rapid clicks end on the last choice; card height and button stay put', async ({ page }) => {
    await open(page, MON_10);
    const box0 = await card(page).boundingBox();
    const btn0 = await page.getByTestId('pick-book').boundingBox();
    await page.getByTestId('part-ryte').click();
    await page.getByTestId('part-diena').click();
    await page.getByTestId('part-vakare').click();
    await expect(page.getByTestId('pick-time')).toContainText('17:30');
    await page.waitForTimeout(400); // let the 200 ms slide finish
    const box1 = await card(page).boundingBox();
    const btn1 = await page.getByTestId('pick-book').boundingBox();
    expect(Math.abs(box1.height - box0.height)).toBeLessThan(1);
    expect(Math.abs(btn1.y - btn0.y)).toBeLessThan(1);
    // The coral bar sits under "Vakare".
    const bar = await card(page).locator('[data-pick-indicator]').boundingBox();
    const tab = await page.getByTestId('part-vakare').boundingBox();
    expect(Math.abs(bar.x - tab.x)).toBeLessThan(1.5);
    expect(Math.abs(bar.width - tab.width)).toBeLessThan(1.5);
  });

  test('clear message when no session matches', async ({ page }) => {
    await open(page, MON_16);
    const res = await page.evaluate(async () => {
      const { findNext } = await import('/src/lib/next-session.ts');
      const { pickBodyHtml } = await import('/src/sections/picker.ts');
      return { none: findNext('vakare', new Date(), []), html: pickBodyHtml(null, 'vakare') };
    });
    expect(res.none).toBeNull();
    expect(res.html).toContain('Artimiausią savaitę vakarinių treniruočių nėra');
    expect(res.html).toContain('Pasirink kitą laiką');
  });

  test('"Visas tvarkaraštis" opens the timetable on that day and marks the session', async ({ page }) => {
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

test.describe('booking from the card @booking', () => {
  test('evening: registration opens for exactly that session', async ({ page }) => {
    await open(page, MON_10);
    await page.getByTestId('part-vakare').click();
    await page.getByTestId('pick-book').click();
    const dialog = page.locator('dialog[data-register]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Registracijos užklausa');
    await expect(dialog).toContainText('Pirmadienis, 17:30–18:30');
    await expect(dialog).toContainText('Strength');
    await expect(page.locator('#reg-name')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('pick-book')).toBeFocused();
  });

  test('full session leads to the waitlist', async ({ page }) => {
    await open(page, TUE_16);
    await expect(page.getByTestId('pick-name')).toContainText('Functional');
    await expect(page.getByTestId('pick-spots')).toHaveText('Vietų nebėra');
    await expect(page.getByTestId('pick-book')).toHaveText('Į laukiančiųjų sąrašą');
    await page.getByTestId('pick-book').click();
    await expect(page.locator('dialog[data-register]')).toContainText('Laukiančiųjų sąrašas');
    await expect(page.locator('dialog[data-register]')).toContainText('Antradienis, 17:30');
  });
});

test.describe('reduced motion @motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('final line, instant swap and an unanimated dialog', async ({ page }) => {
    await open(page, MON_16);
    const line = page.locator('.pulse__line');
    expect(await line.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    expect(await line.evaluate((el) => getComputedStyle(el).clipPath)).toBe('none');
    await page.getByTestId('part-vakare').click();
    expect(await page.locator('[data-pick-body]').evaluate((el) => el.getAnimations().length)).toBe(0);
    await page.getByTestId('pick-book').click();
    expect(await page.locator('dialog[data-register]').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  });
});

test.describe('motion on @motion', () => {
  test('pulse draws once and the switch animates', async ({ page }) => {
    await open(page, MON_16);
    await expect(page.locator('.pulse')).toHaveClass(/is-go/);
    expect(await page.locator('.pulse__line').evaluate((el) => getComputedStyle(el).animationName)).toBe('pulse-draw');
    expect(await page.locator('.pulse__line').evaluate((el) => getComputedStyle(el).animationIterationCount)).toBe('1');
    await page.getByTestId('part-ryte').click();
    expect(await page.locator('[data-pick-body]').evaluate((el) => el.getAnimations().length)).toBe(1);
  });
});
