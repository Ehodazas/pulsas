import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Every page of the site. Flat .html files keep relative asset paths simple on GitHub Pages subpaths. */
const pages = ['index', 'treniruotes', 'kainos', 'apie', 'pirmas-kartas', 'isbandyk'];

/**
 * Shared header / footer: `<!--include:header-->` is replaced with partials/header.html (dev and build).
 * The menu item of the current page gets aria-current="page".
 */
function includes(): Plugin {
  const current: Record<string, string> = { index: 'tvarkarastis-none', 'pirmas-kartas': 'apie' };
  return {
    name: 'pulsas-includes',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const page = basename(ctx.filename, '.html');
        const nav = current[page] ?? page;
        return html.replace(/<!--include:(\w+)-->/g, (_, name: string) =>
          readFileSync(resolve(__dirname, `partials/${name}.html`), 'utf8').replace(
            new RegExp(`data-nav="${nav}"`, 'g'),
            `data-nav="${nav}" aria-current="page"`,
          ),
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
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    rollupOptions: { input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)])) },
  },
});
