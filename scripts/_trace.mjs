// Temporary profiling helper (not part of the site): lists Layout events during page load at 4x CPU throttle.
import { chromium, devices } from '@playwright/test';
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['Pixel 7'], viewport: { width: 412, height: 823 } });
const p = await ctx.newPage();
if (process.env.NOFONT) await p.route(/fonts.(googleapis|gstatic).com/, (r) => r.abort());
if (process.env.CSS) await p.addInitScript((css) => { const add = () => { const st = document.createElement("style"); st.textContent = css; document.head.append(st); }; if (document.head) add(); else document.addEventListener("readystatechange", add, { once: true }); }, process.env.CSS);
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await b.startTracing(p, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline.stack'] });
await p.goto(process.argv[2], { waitUntil: 'load' });
await p.waitForTimeout(3000);
const ev = JSON.parse((await b.stopTracing()).toString()).traceEvents;
const L = ev.filter((e) => e.name === 'Layout' && e.dur).sort((a, x) => a.ts - x.ts);
const t0 = L[0]?.ts ?? 0;
for (const e of L) {
  const st = e.args?.beginData?.stackTrace?.[0];
  console.log(`${Math.round((e.ts - t0) / 1000)}ms +${Math.round(e.dur / 1000)}ms dirty ${e.args?.beginData?.dirtyObjects}/${e.args?.beginData?.totalObjects}${st ? ` <- ${st.functionName}:${st.lineNumber}` : ''}`);
}
const total = L.reduce((s, e) => s + e.dur, 0) / 1000;
console.log(`layouts: ${L.length}, total ${Math.round(total)} ms`);
await b.close();
