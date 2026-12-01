// English version (/en/): every page in English, language switch both ways, the free-first-class path in English.
import { test, expect } from '@playwright/test';

const MON_16 = new Date('2026-11-30T16:00:00+02:00'); // Europe/Vilnius
const PAGES = [
  { en: 'en/index.html', lt: 'index.html', h1: /Move to your\s*own rhythm/i },
  { en: 'en/classes.html', lt: 'treniruotes.html', h1: 'Classes' },
  { en: 'en/prices.html', lt: 'kainos.html', h1: 'Prices' },
  { en: 'en/about.html', lt: 'apie.html', h1: 'About the studio' },
  { en: 'en/first-visit.html', lt: 'pirmas-kartas.html', h1: 'First visit' },
  { en: 'en/try-free.html', lt: 'isbandyk.html', h1: 'First class free' },
];
const LT_LETTERS = /[ąčęėįšųūžĄČĘĖĮŠŲŪŽ]/;

test.describe('English version @en', () => {
  for (const p of PAGES) {
    test(`${p.en}: English only, one H1, no sideways scroll`, async ({ page }) => {
      await page.clock.setFixedTime(MON_16);
      await page.goto(p.en);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await page.waitForTimeout(300);
      // Only the switch back to Lithuanian (marked lang="lt") may contain Lithuanian letters.
      const text = await page.evaluate(() => {
        const clone = document.body.cloneNode(true);
        clone.querySelectorAll('[lang="lt"], script').forEach((n) => n.remove());
        return clone.textContent;
      });
      expect(text).not.toMatch(LT_LETTERS);
      expect(text).not.toContain('„'); // Lithuanian opening quote
      // CSS-generated labels (badges) come from data attributes: check them too
      const generated = await page.evaluate(() => [...document.querySelectorAll('[data-badge]')].map((n) => n.getAttribute('data-badge')).join(' '));
      expect(generated).not.toMatch(LT_LETTERS);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
      await expect(page.locator(`link[rel="alternate"][hreflang="lt"]`)).toHaveCount(1);
    });
  }

  // The visible header button from 380 px; on narrower phones the first link in the menu.
  const switchTo = async (page, hreflang) => {
    await page.waitForLoadState('load'); // CSS decides which of the two switches is shown
    const button = page.getByTestId('lang-switch');
    if (await button.isVisible()) {
      await expect(button).toBeInViewport({ ratio: 1 });
      return button.click();
    }
    await page.locator('[data-menu-toggle]').click();
    return page.locator(`.mobile-menu__lang[hreflang="${hreflang}"]`).click();
  };

  test('language button goes to the same page in the other language and back', async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p.lt);
      await switchTo(page, 'en');
      await expect(page).toHaveURL(new RegExp(p.en.replace('index.html', '(index\\.html)?').replace('.', '\\.') + '$'));
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await switchTo(page, 'lt');
      await expect(page.locator('html')).toHaveAttribute('lang', 'lt');
    }
  });

  test('Lithuanian header shows a visible "EN" button from 380 px', async ({ page }) => {
    await page.goto('');
    const button = page.getByTestId('lang-switch');
    if (page.viewportSize().width >= 380) {
      await expect(button).toBeVisible();
      await expect(button).toHaveText(/EN/);
      const b = await button.boundingBox();
      const cta = await page.getByTestId('header-cta').boundingBox();
      expect(b.x + b.width).toBeLessThanOrEqual(cta.x); // no overlap with the offer button
      expect(b.height).toBeGreaterThanOrEqual(40);
    } else {
      await expect(button).toBeHidden();
      await page.locator('[data-menu-toggle]').click();
      await expect(page.locator('.mobile-menu__lang')).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  });

  test('English home card and timetable', async ({ page }) => {
    await page.clock.setFixedTime(MON_16);
    await page.goto('en/');
    await expect(page.getByTestId('pick-day')).toHaveText('Today');
    await expect(page.getByTestId('pick-spots')).toHaveText('3 spots left');
    await expect(page.getByTestId('pick-level')).toHaveText('Beginners');
    await expect(page.getByTestId('pick-book')).toHaveText('Book this class');
    await page.getByTestId('part-vakare').click();
    await expect(page.locator('[data-pick-label]')).toHaveText('Next evening class');
    await page.getByTestId('pick-all').click();
    await expect(page.locator('#schedule')).toBeInViewport();
    await expect(page.locator('[data-timetable] [data-view="week"]')).toHaveText('Week');
  });

  test('English free-first-class path: nav CTA → choose → form → honest demo result', async ({ page }) => {
    await page.clock.setFixedTime(MON_16);
    await page.goto('en/prices.html');
    await page.getByTestId('header-cta').click();
    await expect(page).toHaveURL(/en\/try-free\.html$/);
    await expect(page.locator('.trial-head__price')).toContainText('€0');
    await expect(page.locator('[data-trial-format="any"]')).toContainText('Not sure – pick for me');
    await page.locator('.trial__book').first().click();
    const dialog = page.locator('dialog[data-register]');
    await expect(dialog).toContainText('Free first class');
    await expect(dialog).toContainText('€0 – first class (demo offer)');
    await expect(dialog).toContainText('Monday, 17:30–18:30');
    await dialog.getByLabel(/Full name/).fill('Test Person');
    await dialog.getByLabel(/E-mail/).fill('test@example.com');
    await dialog.getByLabel(/I agree/).check();
    await dialog.getByRole('button', { name: 'Book for free' }).click();
    await expect(dialog).toContainText('Request not sent – demo mode');
    const href = decodeURIComponent((await dialog.locator('[data-mail-open]').getAttribute('href')) ?? '');
    expect(href).toContain('Free first class: Strength');
    expect(href).toContain('Offer: first class free (€0)');
  });
});
