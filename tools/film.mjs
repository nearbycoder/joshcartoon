// Shoot a cartoon as an mp4, with real voices and lip-sync, for looking at the animation.   node tools/film.mjs id,id [--from 0] [--secs 20] [--fps 24] [--w 960] [--out .cache/film] [--seed 1]
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1]; }, out = arg('out', '.cache/film'), fps = +arg('fps', 24), W = +arg('w', 960), from = +arg('from', 0), secs = +arg('secs', 20), seed = +arg('seed', 1), ids = A[0].split(','); mkdirSync(out, { recursive: true });
const server = await createServer({ server: { port: 0, hmr: false, watch: null }, logLevel: 'silent' }); await server.listen();
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable', args: process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=vulkan', '--enable-features=Vulkan', '--ignore-gpu-blocklist'] });
await Promise.all(Array.from({ length: Math.min(4, ids.length) }, async () => { for (let id; (id = ids.shift());) {
  const p = await browser.newPage(); p.on('pageerror', e => console.log(id, String(e))); await p.goto(server.resolvedUrls.local[0] + '?lab'); await p.waitForFunction(() => window.lab); await p.evaluate(a => window.lab.shoot(...a), [id, seed, W, fps]);
  const mp4 = `${out}/${id}.mp4`, ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', mp4 + '.v.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise(r => ff.on('close', r)); let n = 0, talk = [];
  for (;;) { const r = await p.evaluate(a => window.lab.roll(...a), [24, from, from + secs]); for (const f of r.frames) { ff.stdin.write(Buffer.from(f.split(',')[1], 'base64')); n++; } talk = r.talk; if (r.done) { if (r.err) console.log(id, r.err); break; } } ff.stdin.end(); await done;
  const cues = talk.filter(t => t.at < from + secs && t.at + t.dur > from && existsSync(`media/vo/${id}.mp3`)); const args = ['-y', '-loglevel', 'error', '-i', mp4 + '.v.mp4']; cues.forEach(c => { const cut = Math.max(0, from - c.at); args.push('-ss', String(c.cue + cut), '-t', String(c.dur - cut), '-i', `media/vo/${id}.mp3`); });
  if (cues.length) args.push('-filter_complex', cues.map((c, i) => `[${i + 1}:a]adelay=${Math.round(Math.max(0, c.at - from) * 1000)}:all=1[a${i}]`).join(';') + ';' + cues.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${cues.length}:normalize=0[a]`, '-map', '0:v', '-map', '[a]', '-c:a', 'aac'); args.push('-c:v', 'copy', '-t', String(n / fps), mp4); spawnSync('ffmpeg', args, { stdio: 'inherit' }); console.log(id, n, 'frames'); await p.close();
} })); await browser.close(); await server.close(); process.exit(0); void writeFileSync;
