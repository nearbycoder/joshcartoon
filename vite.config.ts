import { createReadStream, existsSync, statSync } from 'node:fs';
import type { ServerResponse } from 'node:http';
import { defineConfig, runnerImport } from 'vite';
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
/** The front page needs to know what the cartoons are called, not how they go. This reads the shelves and hands over everything but the play code. */
const catalog = (): Plugin => {
  const ID = '\0virtual:catalog', ENTRY = '\0shelves', SHELF = /\/src\/toons\/[^/]+\.ts$/; let root = '', dev = false, made: Promise<string> | null = null;
  const make = async () => {
    const entry: Plugin = { name: 'shelves', resolveId: id => (id === 'virtual:shelves' ? ENTRY : null), load: id => (id === ENTRY ? `export { TOONS, NEW, SERIES } from '/src/toons/index.ts'; export { ORIGINAL } from '/src/secret/frog.ts'; export const shelves = import.meta.glob(['/src/toons/*.ts', '!/src/toons/index.ts', '!/src/toons/news.ts'], { eager: true, import: 'default' });` : null) };
    const { module: m } = await runnerImport<any>('virtual:shelves', { root, configFile: false, logLevel: 'error', plugins: [entry] }), shelf = new Map<string, string>(); for (const f in m.shelves) for (const t of m.shelves[f]) shelf.set(t.id, f.match(/(\w+)\.ts$/)![1]);
    const card = (t: any) => ({ id: t.id, title: t.title, series: t.series, blurb: t.blurb, news: t.news, shelf: shelf.get(t.id) ?? '', cast: [...new Set(Object.values<string>(t.vo).map(v => v.split('|')[0]))] });
    return `export const SERIES = ${JSON.stringify(m.SERIES)}, NEW = new Set(${JSON.stringify([...m.NEW])}), ORIGINAL = ${JSON.stringify(card(m.ORIGINAL))}, TOONS = ${JSON.stringify(m.TOONS.map(card))};`;
  };
  return {
    name: 'catalog', configResolved(c) { root = c.root; dev = c.command === 'serve'; }, resolveId: id => (id === 'virtual:catalog' ? ID : null),
    // One broken shelf fails a build. While you're working it only empties the front page, so ?lab=<another shelf> still runs.
    async load(id) { if (id !== ID) return null; try { return await (made ??= make()); } catch (e) { made = null; if (!dev) throw e; this.warn(`no catalogue: ${(e as Error).message}`); return 'export const SERIES = [], NEW = new Set(), TOONS = [], ORIGINAL = { id: "", title: "", series: "", blurb: "", news: [""], shelf: "", cast: [] };'; } },
    hotUpdate({ file, modules }) { if (!SHELF.test(file)) return; made = null; const m = this.environment.moduleGraph.getModuleById(ID); if (m) this.environment.moduleGraph.invalidateModule(m); return m ? [...modules, m] : undefined; },
  };
};
export default defineConfig({ plugins: [media(), catalog()], build: { chunkSizeWarningLimit: 1500 }, server: { host: '127.0.0.1' } });
