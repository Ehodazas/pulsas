// Build-time prerender: fills the <!--prerender:name--> markers in every built page (dist/*.html)
// with the same markup the app renders at runtime (src/sections/markup.ts). Crawlers and no-JS
// visitors get real content, and every page works when opened or reloaded directly.
// The app then re-renders those containers and attaches its event handlers.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] }, // no dependency pre-bundling needed for SSR of plain modules
});
try {
  const { prerenderTargets } = await server.ssrLoadModule('/src/sections/markup.ts');
  const pages = readdirSync('dist').filter((f) => f.endsWith('.html'));
  for (const page of pages) {
    const file = `dist/${page}`;
    let html = readFileSync(file, 'utf8');
    const found = [...html.matchAll(/<!--prerender:(\w+)-->/g)].map((m) => m[1]);
    for (const name of found) {
      const build = prerenderTargets[name];
      if (!build) throw new Error(`Unknown prerender marker in ${file}: ${name}`);
      // The dev server resolves the base to "/", the production build uses a relative base: keep image URLs relative.
      html = html.replace(`<!--prerender:${name}-->`, build().replace(/(["\s,])\/img\//g, '$1img/'));
    }
    if (html.includes('<!--include:')) throw new Error(`Unresolved include in ${file}`);
    writeFileSync(file, html);
    console.log(`prerender: ${page} – ${found.length} sections`);
  }
} finally {
  await server.close();
}
