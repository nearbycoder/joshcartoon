// Dump every scripted line so the voice pipeline has something to read.  bun tools/lines.ts > lines.json
(globalThis as any).document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }) }) };
const { TOONS } = await import('../src/toons/index');
const { EXTRA_VO } = await import('../src/secret/lines');
const out: object[] = [];
const dump = (toon: string, vo: Record<string, string>) => { for (const [key, raw] of Object.entries(vo)) { const [voice, how, text, spoken] = raw.split('|'); out.push({ toon, key, voice, how, text: spoken ?? text }); } };
for (const t of TOONS) dump(t.id, t.vo);
for (const [id, vo] of Object.entries(EXTRA_VO)) dump(id, vo);
console.log(JSON.stringify(out, null, 1));
