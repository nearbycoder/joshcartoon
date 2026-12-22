import { createReadStream, existsSync, statSync } from 'node:fs';
import type { ServerResponse } from 'node:http';
import { defineConfig } from 'vite';
import type { Connect, Plugin } from 'vite';

const LIVE = 'https://joshcartoon.com', TYPES: Record<string, string> = { mp3: 'audio/mpeg', json: 'application/json', webp: 'image/webp' };
/** Voices and hover reels aren't in the repo. Use ./media if you've recorded your own, otherwise borrow them from the live site. */
const media = (): Plugin => {
  const serve = async (req: Connect.IncomingMessage, res: ServerResponse, next: () => void) => {
    const m = req.url?.match(/^\/media\/[\w-]+\/([\w\-/]+\.(\w+))/); if (!m) return next(); const file = `media/${m[1]}`; res.setHeader('content-type', TYPES[m[2]] ?? 'application/octet-stream');
    if (existsSync(file)) { res.setHeader('content-length', statSync(file).size); return void createReadStream(file).pipe(res); }
    if (existsSync('media/vo')) { res.statusCode = 404; return void res.end(); }
    const r = await fetch(LIVE + req.url).catch(() => null); if (!r?.ok) { res.statusCode = 404; return void res.end(); } res.end(Buffer.from(await r.arrayBuffer()));
  };
  return { name: 'media', configureServer: s => void s.middlewares.use(serve), configurePreviewServer: s => void s.middlewares.use(serve) };
};
export default defineConfig({ plugins: [media()], build: { chunkSizeWarningLimit: 1500 }, server: { host: '127.0.0.1' } });
