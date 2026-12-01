// Build-time prerender: fills the <!--prerender:name--> markers in every built page with the same markup the app
// renders at runtime (src/sections/markup.ts). Lithuanian pages are dist/*.html, English pages dist/en/*.html.
// Each language gets its own module graph (globalThis.__PULSAS_LANG__ is read by src/lib/i18n.ts at import time).
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const LANGS = [
  { lang: 'lt', dir: 'dist' },
  { lang: 'en', dir: 'dist/en' },
];

for (const { lang, dir } of LANGS) {
  if (!existsSync(dir)) continue;
  globalThis.__PULSAS_LANG__ = lang;
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const { prerenderTargets } = await server.ssrLoadModule('/src/sections/markup.ts');
    for (const page of readdirSync(dir).filter((f) => f.endsWith('.html'))) {
      const file = `${dir}/${page}`;
      let html = readFileSync(file, 'utf8');
      if (!html.includes(`<html lang="${lang}"`)) throw new Error(`${file}: expected lang="${lang}"`);
      const found = [...html.matchAll(/<!--prerender:(\w+)-->/g)].map((m) => m[1]);
      for (const name of found) {
        const build = prerenderTargets[name];
        if (!build) throw new Error(`Unknown prerender marker in ${file}: ${name}`);
        html = html.replace(`<!--prerender:${name}-->`, build());
      }
      if (html.includes('<!--include:') || html.includes('{{')) throw new Error(`Unresolved include or placeholder in ${file}`);
      writeFileSync(file, html);
      console.log(`prerender [${lang}]: ${page} – ${found.length} sections`);
    }
  } finally {
    await server.close();
  }
}
delete globalThis.__PULSAS_LANG__;
