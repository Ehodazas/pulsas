import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Lithuanian page → English page (same order). English pages live in /en/. */
const PAIRS: [lt: string, en: string][] = [
  ['index', 'index'],
  ['treniruotes', 'classes'],
  ['kainos', 'prices'],
  ['apie', 'about'],
  ['pirmas-kartas', 'first-visit'],
  ['isbandyk', 'try-free'],
];
const input = Object.fromEntries([
  ...PAIRS.map(([lt]) => [lt, resolve(__dirname, `${lt}.html`)]),
  ...PAIRS.map(([, en]) => [`en-${en}`, resolve(__dirname, `en/${en}.html`)]),
]);

/** Absolute site URL for hreflang alternates (must be fully qualified). Override with SITE_URL when deploying elsewhere. */
const SITE = (process.env.SITE_URL ?? 'https://ehodazas.github.io/pulsas/v2/').replace(/\/?$/, '/');
const pageUrl = (en: boolean, name: string) => SITE + (en ? 'en/' : '') + (name === 'index' ? '' : `${name}.html`);

/** Which menu item is "current" on a page (keys are the Lithuanian page names). */
const CURRENT: Record<string, string> = { index: 'tvarkarastis-none', 'pirmas-kartas': 'apie' };

/**
 * Shared header / footer / head: `<!--include:name-->` is replaced with partials/name(.en).html (dev and build).
 * Placeholders: {{root}} path to the site root, {{alt}} the same page in the other language (relative),
 * {{self}} / {{altabs}} absolute URLs for hreflang, {{lang}}, {{altlang}}.
 * The menu item of the current page gets aria-current="page".
 */
function includes(): Plugin {
  return {
    name: 'pulsas-includes',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const file = ctx.filename.replace(/\\/g, '/');
        const en = file.includes('/en/');
        const name = basename(file, '.html');
        const pair = PAIRS.find(([lt, e]) => (en ? e : lt) === name);
        if (!pair) throw new Error(`Unknown page ${file}`);
        const [lt, e] = pair;
        const alt = en ? (lt === 'index' ? '../' : `../${lt}.html`) : e === 'index' ? 'en/' : `en/${e}.html`;
        const nav = CURRENT[lt] ?? lt;
        return html.replace(/<!--include:(\w+)-->/g, (_, part: string) =>
          readFileSync(resolve(__dirname, `partials/${part}${en && part !== 'head' ? '.en' : ''}.html`), 'utf8')
            .replace(new RegExp(`data-nav="${nav}"`, 'g'), `data-nav="${nav}" aria-current="page"`)
            .replace(/\{\{root\}\}/g, en ? '../' : '')
            .replace(/\{\{alt\}\}/g, alt)
            .replace(/\{\{self\}\}/g, pageUrl(en, en ? e : lt))
            .replace(/\{\{altabs\}\}/g, pageUrl(!en, en ? lt : e))
            .replace(/\{\{lang\}\}/g, en ? 'en' : 'lt')
            .replace(/\{\{altlang\}\}/g, en ? 'lt' : 'en'),
        );
      },
    },
  };
}

// Relative base ('./') makes the build work on any GitHub Pages subpath
// (e.g. https://user.github.io/pulsas/v2/) without extra configuration.
export default defineConfig({
  base: process.env.BASE_PATH ?? './',
  plugins: [includes()],
  build: { target: 'es2020', assetsInlineLimit: 0, rollupOptions: { input } },
});
