// Builds the single self-hosted font file: Archivo variable (SIL OFL 1.1) subset to the characters the site
// uses in Lithuanian and English, keeping the wdth (62–125) and wght (400–900) axes.
// Source: https://github.com/google/fonts/tree/main/ofl/archivo  →  .cache/fonts/Archivo-var.ttf
// Run: node scripts/subset-font.mjs
import subsetFont from 'subset-font';
import { readFileSync, writeFileSync } from 'node:fs';

const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const lithuanian = 'ĄČĘĖĮŠŲŪŽąčęėįšųūž';
const typography = '–—„“”‘’…·•€→←↑↓✕×°№ ©✓';
const text = ascii + lithuanian + typography;

const src = readFileSync('.cache/fonts/Archivo-var.ttf');
const out = await subsetFont(src, text, {
  targetFormat: 'woff2',
  variationAxes: { wdth: { min: 62, max: 125 }, wght: { min: 400, max: 900 } },
});
writeFileSync('public/fonts/archivo-lt-en.woff2', out);
console.log(`public/fonts/archivo-lt-en.woff2: ${(out.length / 1024).toFixed(1)} KB (${[...text].length} characters)`);
