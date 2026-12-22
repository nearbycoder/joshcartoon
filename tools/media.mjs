// Voices and hover reels are too heavy for git and for Vercel, so they live in an R2 bucket.   node tools/media.mjs
// Every build of ./media gets its own folder, named after what's in it, and src/media.json remembers which one. Nothing is overwritten.
//   BUCKET, PREFIX = where to put it. vercel.json's rewrite has to point at the same place.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const BUCKET = process.env.BUCKET ?? 'nearbycoder-media', PREFIX = process.env.PREFIX ?? 'joshcartoon', TYPES = { mp3: 'audio/mpeg', json: 'application/json', webp: 'image/webp' };
const files = ['vo', 'strips'].flatMap(d => readdirSync('media/' + d).sort().map(f => `${d}/${f}`)), sum = createHash('sha1'); for (const f of files) sum.update(f).update(readFileSync('media/' + f)); const version = sum.digest('hex').slice(0, 10);
const put = f => new Promise(ok => { let err = ''; const c = spawn('npx', ['--yes', 'wrangler', 'r2', 'object', 'put', `${BUCKET}/${PREFIX}/${version}/${f}`, '--file', `media/${f}`, '--content-type', TYPES[f.split('.').pop()], '--cache-control', 'public, max-age=31536000, immutable', '--remote'], { env: { ...process.env, WRANGLER_HIDE_BANNER: 'true' }, stdio: ['ignore', 'pipe', 'pipe'] }); c.stdout.on('data', d => { err += d; }); c.stderr.on('data', d => { err += d; }); c.on('close', n => ok(n ? err : '')); });
const todo = files.map(f => [f, 0]), lost = []; let n = 0; console.log(`${files.length} files → ${PREFIX}/${version}`);
await Promise.all(Array.from({ length: +(process.env.JOBS ?? 10) }, async () => { for (let j; (j = todo.shift());) { const e = await put(j[0]); if (!e) { if (++n % 40 === 0) console.log(n); } else if (j[1] < 3) todo.push([j[0], j[1] + 1]); else lost.push([j[0], e.slice(-300)]); } }));
if (lost.length) { console.error('failed:', lost); process.exit(1); } writeFileSync('src/media.json', JSON.stringify({ version }) + '\n'); console.log(`${n} uploaded, src/media.json → ${version}`);
