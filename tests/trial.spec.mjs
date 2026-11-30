// "Išbandyk nemokamai": nav CTA → offer page → choose (or let us choose) → registration with the 0 € offer attached.
import { test, expect } from '@playwright/test';

const MON_16 = new Date('2026-11-30T16:00:00+02:00'); // Europe/Vilnius
const TRIAL = 'isbandyk.html';

const openTrial = async (page) => {
  await page.clock.setFixedTime(MON_16);
  await page.goto(TRIAL);
  await expect(page.locator('.trial__slot').first()).toBeVisible();
};

test.describe('free first visit page @offer', () => {
  test('nav CTA "Išbandyk nemokamai" fits next to the menu and opens the offer page (not the hero)', async ({ page }) => {
    await page.clock.setFixedTime(MON_16);
    await page.goto('kainos.html');
    const cta = page.getByTestId('header-cta');
    await expect(cta).toHaveText('Išbandyk nemokamai');
    await expect(cta).toBeInViewport({ ratio: 1 });
    const menu = page.locator('[data-menu-toggle]');
    if (await menu.isVisible()) {
      const a = await cta.boundingBox();
      const m = await menu.boundingBox();
      expect(a.x + a.width).toBeLessThanOrEqual(m.x);
      expect(m.x + m.width).toBeLessThanOrEqual(page.viewportSize().width);
    }
    await cta.click();
    await expect(page).toHaveURL(/isbandyk\.html$/);
    await expect(page.locator('h1')).toHaveText('Pirma treniruotė nemokamai');
    await expect(page.locator('.trial-head__price')).toContainText('0 €');
    await expect(page.locator('[data-trial-terms]')).toContainText('Vieną kartą vienam žmogui');
  });

  test('"Nežinau" is the default and offers beginner-friendly sessions with free spots', async ({ page }) => {
    await openTrial(page);
    await expect(page.locator('[data-trial-format="any"]')).toHaveAttribute('aria-pressed', 'true');
    const slots = page.locator('.trial__slot');
    await expect(slots).toHaveCount(3);
    for (const text of await slots.allInnerTexts()) {
      expect(text).toMatch(/MOBILITY|FUNCTIONAL|STRENGTH/i);
      expect(text).not.toMatch(/Pažengusiems/);
      expect(text).toMatch(/liko [1-9]/);
    }
    await expect(slots.first()).toContainText('17:30');
  });

  test('choosing a format and a part of the day narrows the list from the timetable data', async ({ page }) => {
    await openTrial(page);
    await page.locator('[data-trial-format="mobility"]').click();
    await page.locator('[data-trial-part="vakare"]').click();
    const slots = page.locator('.trial__slot');
    await expect(slots.first()).toContainText('Mobility');
    for (const text of await slots.allInnerTexts()) {
      expect(text).toMatch(/Mobility/i);
      expect(Number(text.match(/(\d\d):\d\d/)[1])).toBeGreaterThanOrEqual(17);
    }
    await expect(page.locator('[data-trial-more]')).toHaveAttribute('href', './?format=mobility#tvarkarastis');
  });

  test('HIIT never offers a full or "Pažengusiems" session to a newcomer', async ({ page }) => {
    await openTrial(page);
    await page.locator('[data-trial-format="hiit"]').click();
    for (const text of await page.locator('.trial__slot').allInnerTexts()) {
      expect(text).toMatch(/HIIT/i);
      expect(text).not.toMatch(/Pažengusiems/);
    }
    // Monday 12:15 HIIT is full and "Pažengusiems": it must not be listed
    await expect(page.locator('[data-trial-book="d0-1215"]')).toHaveCount(0);
  });

  test('registration opens the existing form with the free first visit attached; demo submit is honest', async ({ page }) => {
    await openTrial(page);
    const book = page.locator('.trial__book').first();
    await book.click();
    const dialog = page.locator('dialog[data-register]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Nemokama pirma treniruotė');
    await expect(dialog).toContainText('0 € – pirma treniruotė (demo pasiūlymas)');
    await expect(dialog).toContainText('Pirmadienis, 17:30–18:30');
    await expect(dialog).toContainText('Treneris: Lukas R.');
    await expect(dialog).toContainText('pritaikytas automatiškai');
    await dialog.getByLabel(/Vardas ir pavardė/).fill('Testas Testaitis');
    await dialog.getByLabel(/El\. paštas/).fill('testas@pavyzdys.lt');
    await dialog.getByLabel(/Sutinku/).check();
    await dialog.getByRole('button', { name: 'Registruotis nemokamai' }).click();
    await expect(dialog).toContainText('Užklausa neišsiųsta — demo režimas');
    await expect(dialog.locator('[data-mail-open]')).toHaveAttribute('href', /Nemokama%20pirma%20treniruot/);
    await page.keyboard.press('Escape');
    await expect(book).toBeFocused();
  });

  test('phone: offer, choices and the first "Registruotis nemokamai" are reachable without extra steps', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('phone'), 'phones only');
    await openTrial(page);
    await expect(page.locator('.trial-head__price')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await page.locator('.trial__book').first().scrollIntoViewIfNeeded();
    await expect(page.locator('.trial__book').first()).toBeInViewport({ ratio: 1 });
  });

  test('the offer page has no second copy of its own CTA', async ({ page }) => {
    await openTrial(page);
    await expect(page.locator('.site-footer__cta')).toBeHidden();
    await expect(page.getByText('Išbandyk nemokamai', { exact: true })).toHaveCount(1);
  });
});
