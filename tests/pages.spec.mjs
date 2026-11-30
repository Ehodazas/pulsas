// Multi-page structure: menu, direct page loads, links into the filtered timetable, old anchors, a11y.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = [
  { path: 'treniruotes.html', h1: 'Treniruotės' },
  { path: 'kainos.html', h1: 'Kainos' },
  { path: 'apie.html', h1: 'Apie studiją' },
  { path: 'pirmas-kartas.html', h1: 'Pirmas kartas' },
  { path: 'isbandyk.html', h1: 'Pirma treniruotė nemokamai', noNav: true },
];

test.describe('pages @pages', () => {
  test('menu has four clear items', async ({ page }) => {
    await page.goto('');
    const items = page.locator('.site-nav a');
    await expect(items).toHaveText(['Treniruotės', 'Tvarkaraštis', 'Kainos', 'Apie studiją']);
  });

  for (const p of pages) {
    test(`${p.path} opens directly, with prerendered content and one H1`, async ({ page }) => {
      await page.goto(p.path);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator(`.site-nav a[aria-current="page"]`)).toHaveCount(p.noNav ? 0 : 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    });
  }

  test('Treniruotės → format link opens the home timetable filtered by that format', async ({ page }) => {
    await page.goto('treniruotes.html');
    const pick = page.locator('[data-fmt-select="hiit"]');
    if (await pick.isVisible()) await pick.click(); // desktop index; phones show every format stacked
    await page.locator('#fmt-hiit [data-fmt-schedule]').click();
    await expect(page).toHaveURL(/\?format=hiit#tvarkarastis$/);
    await expect(page.locator('[data-timetable] [data-format="hiit"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('Kainos shows the single visit, plans and conditions', async ({ page }) => {
    await page.goto('kainos.html');
    await expect(page.locator('.plan')).toHaveCount(3);
    await expect(page.locator('.plan').first()).toContainText('Pirma treniruotė');
    await expect(page.locator('.plan').first()).toContainText('Nemokamai');
    await expect(page.locator('.terms__list')).toContainText('Pirma treniruotė nemokama');
    await expect(page.locator('.plan').first()).toContainText('Trumpas pokalbis su treneriu');
    await expect(page.locator('#terms-title')).toHaveText('Sąlygos');
  });

  test('Apie studiją → first visit and FAQ page', async ({ page }) => {
    await page.goto('apie.html');
    await page.locator('main a[href="pirmas-kartas.html"]').first().click();
    await expect(page.locator('h1')).toHaveText('Pirmas kartas');
    await expect(page.locator('.faq__item').first()).toBeVisible();
    await expect(page.locator('[data-first-offer]')).toContainText('Nemokamai');
  });

  test('GitHub Pages: extensionless addresses and reloads work', async ({ page }) => {
    test.skip(!process.env.BASE_URL, 'production build only');
    for (const p of pages) {
      const res = await page.goto(p.path.replace('.html', ''));
      expect(res.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await page.reload();
      await expect(page.locator('h1')).toHaveText(p.h1);
      await expect(page.locator('.site-footer')).toBeVisible();
    }
  });

  test('old one-page anchors still lead to the right place', async ({ page }) => {
    await page.goto('#narystes');
    await expect(page).toHaveURL(/kainos\.html$/);
    await page.goto('#info');
    await expect(page).toHaveURL(/pirmas-kartas\.html$/);
    await page.goto('#tvarkarastis');
    await expect(page.locator('#tvarkarastis')).toBeVisible();
  });
});

test.describe('accessibility @a11y', () => {
  // Static final state: axe would otherwise measure contrast mid-way through a reveal fade.
  test.use({ reducedMotion: 'reduce' });
  for (const path of ['', ...pages.map((p) => p.path)]) {
    test(`axe: ${path || 'index'}`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const serious = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
      expect(serious.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    });
  }
});
