// Serves dist/ the way GitHub Pages serves the v2 preview: under /pulsas/v2/, with "/kainos" resolving to
// kainos.html and a 404 for anything else. Used to test direct links and reloads on the production build.
//   node scripts/serve-pages.mjs [port]   →   http://127.0.0.1:4321/pulsas/v2/
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const PORT = Number(process.argv[2] ?? 4321);
const PREFIX = '/pulsas/v2/';
const ROOT = 'dist';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (!url.pathname.startsWith(PREFIX)) return res.writeHead(404).end('Not found');
  let rel = decodeURIComponent(url.pathname.slice(PREFIX.length));
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  let file = normalize(join(ROOT, rel));
  if (!file.startsWith(ROOT)) return res.writeHead(403).end();
  if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`; // GitHub Pages: /kainos → kainos.html
  if (!existsSync(file) || statSync(file).isDirectory()) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}${PREFIX}`));
