// Plays every cartoon start to finish in headless Chrome, making different choices per seed.
//   node tools/check.mjs [--seeds 3] [--shelf house2] [--only id,id] [--thumbs] [--sheet dir --every 6]
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]?.startsWith('--') || !process.argv[i + 1] ? true : process.argv[i + 1]; };
const seeds = +arg('seeds', arg('thumbs') || arg('sheet') ? 1 : 3), only = arg('only'), sheet = arg('sheet'), every = sheet ? +arg('every', 6) : 0, WORKERS = +arg('workers', 6), seed0 = +arg('seed', 1);
const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'silent' }); await server.listen(); const url = server.resolvedUrls.local[0] + '?lab=' + (arg('shelf') ?? '');
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable', args: process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist', '--enable-gpu'] });
const first = await browser.newPage(); await first.goto(url); await first.waitForFunction(() => window.lab); let ids = await first.evaluate(() => window.lab.ids); await first.close(); if (only) ids = only.split(',');
const jobs = ids.flatMap(id => Array.from({ length: seeds }, (_, s) => [id, s + seed0])); let bad = 0, n = 0; const total = jobs.length; if (sheet) mkdirSync(sheet, { recursive: true }); if (arg('thumbs')) mkdirSync('public/thumbs', { recursive: true });
await Promise.all(Array.from({ length: Math.min(WORKERS, total) }, async () => {
  const page = await browser.newPage({ viewport: { width: 700, height: 500 } }); const log = []; page.on('console', m => m.type() === 'error' && log.push(m.text().slice(0, 160))); page.on('pageerror', e => log.push(String(e).slice(0, 160))); await page.goto(url); await page.waitForFunction(() => window.lab);
  for (let j; (j = jobs.shift());) { log.length = 0; const r = await page.evaluate(([id, s, e]) => window.lab.sim(id, s, e), [...j, every]).catch(e => ({ id: j[0], seed: j[1], err: String(e).slice(0, 400), shots: [] })); n++; const errs = [r.err, ...log].filter(Boolean); if (!r.snap) errs.push('no snap()'); if (errs.length) { bad++; console.log(`FAIL ${r.id} seed ${r.seed}: ${errs.join(' | ')}`); }
    if (process.argv.includes('--verbose')) console.log(`${r.id} ${r.t}s ${r.fin}`); const save = (p, u) => writeFileSync(p, Buffer.from(u.split(',')[1], 'base64')); if (arg('thumbs') && r.thumb) save(`public/thumbs/${r.id}.webp`, r.thumb); if (sheet) writeFileSync(`${sheet}/${r.id}.txt`, r.shots.map((s, i) => `${String(i).padStart(2, '0')}  ${s.t.toFixed(1)}s  ${s.cap}`).join('\n')); if (sheet) r.shots.forEach((s, i) => save(`${sheet}/${r.id}-${String(i).padStart(2, '0')}.webp`, s.url)); }
}));
console.log(`${n - bad}/${total} runs finished cleanly`); await browser.close(); await server.close(); process.exit(bad ? 1 : 0);
