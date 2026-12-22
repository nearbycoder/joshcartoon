// Cutouts of the cast (public/faces) and the reels that play when you hover a card (media/strips).   node tools/pictures.mjs [faces] [strips]   (ONLY=id,id for some of the reels)
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
const want = process.argv.slice(2), all = !want.length, server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'silent' }); await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable', args: process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist'] });
const open = async () => { const p = await browser.newPage(); await p.goto(server.resolvedUrls.local[0] + '?lab'); await p.waitForFunction(() => window.lab); return p; };
const magick = (args, input) => new Promise((ok, no) => { const c = spawn('magick', args, { stdio: ['pipe', 'inherit', 'inherit'] }); c.on('close', n => (n ? no(new Error('magick ' + n)) : ok())); c.stdin.end(input); }), bytes = u => Buffer.from(u.split(',')[1], 'base64');
if (all || want.includes('faces')) {
  mkdirSync('public/faces', { recursive: true }); const p = await open(); const CAST = { hank: 'angry', gippy: 'happy', clump: 'sad', vinny: 'smug', tort: 'bored', unit: 'ok', dale: 'sad', zane: 'smug', larry: 'smug', dot: 'happy', brick: 'happy', pam: 'happy', timmy: 'happy', judge: 'bored', santa: 'happy', bear: 'crazy', banana: 'crazy', frog: 'angry' };
  for (const [who, mood] of Object.entries(CAST)) await magick(['png:-', '-resize', '520x520', '-quality', '84', `public/faces/${who}.webp`], bytes(await p.evaluate(([w, m]) => window.lab.face(w, m, 1040), [who, mood]))); await p.close(); console.log('faces done');
}
if (all || want.includes('strips')) {
  mkdirSync('media/strips', { recursive: true }); const first = await open(), jobs = (await first.evaluate(() => window.lab.ids)).filter(i => !process.env.ONLY || process.env.ONLY.split(',').includes(i)); await first.close(); let n = 0;
  await Promise.all(Array.from({ length: 10 }, async () => { const p = await open(); for (let id; (id = jobs.shift());) { const r = await p.evaluate(i => window.lab.sim(i, 3, 1.5), id), s = r.shots.slice(1, -1), pick = Array.from({ length: 8 }, (_, i) => s[Math.floor((i + 0.5) / 8 * s.length)]); await p.evaluate(async urls => { const c = document.createElement('canvas'); c.width = 400 * 8; c.height = 225; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { const m = new Image(); m.src = urls[i]; await m.decode(); x.drawImage(m, i * 400, 0, 400, 225); } window.strip = c.toDataURL('image/webp', 0.72); }, pick.map(k => k.url)).then(async () => { const u = await p.evaluate(() => window.strip); (await import('node:fs')).writeFileSync(`media/strips/${id}.webp`, bytes(u)); n++; }); } })); console.log(n, 'strips done');
}
await browser.close(); await server.close(); process.exit(0);
