type Kid = Node | string | null | false | undefined;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, any> = {}, ...kids: Kid[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (v === undefined || v === false) continue; else if (k.startsWith('on')) (e as any)[k] = v; else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : String(v));
  e.append(...kids.filter((k): k is Node | string => k !== null && k !== false && k !== undefined)); return e;
}
export const base = import.meta.env.BASE_URL;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const face = (who: string) => `${base}faces/${who}.webp`;
export const thumb = (id: string) => `${base}thumbs/${id}.webp`;
const list = (key: string) => ({
  get(): string[] { try { return JSON.parse(localStorage.getItem(key) ?? '[]'); } catch { return []; } },
  add(id: string) { const now = this.get(); if (now.includes(id)) return false; try { localStorage.setItem(key, JSON.stringify([...now, id])); } catch {} return true; },
});
/** Something this tab should remember until it's closed. */
export function kept<T>(key: string, blank: T) { let now = blank; try { now = JSON.parse(sessionStorage.getItem(key) ?? 'null') ?? blank; } catch {} return { now, save() { try { sessionStorage.setItem(key, JSON.stringify(this.now)); } catch {} } }; }
export const seen = list('jc-seen'), basket = list('jc-eggs');
/** One more time through this cartoon. How many is that? */
export function tally(id: string) { try { const all = JSON.parse(localStorage.getItem('jc-runs') ?? '{}') as Record<string, number>; all[id] = (all[id] ?? 0) + 1; localStorage.setItem('jc-runs', JSON.stringify(all)); return all[id]; } catch { return 1; } }

/** Splatter on the whole page. Slides down, then somebody wipes it. */
let cv: HTMLCanvasElement | null = null, blobs: { x: number; y: number; r: number; v: number; c: string; len: number }[] = [], born = 0, running = false;
export function pageGoo(c = '#17b9a6', n = 14) {
  if (!cv) { cv = h('canvas', { class: 'pagegoo', 'aria-hidden': 'true' }); document.body.append(cv); }
  if (!running) { cv.width = innerWidth; cv.height = innerHeight; blobs = []; } const W = cv.width, H = cv.height, u = Math.min(W, 1100);
  for (let i = 0; i < n; i++) { const x = Math.random() * W, y = Math.random() * H * 0.7, r = u * (0.012 + Math.random() * 0.045); blobs.push({ x, y, r, v: r * (0.4 + Math.random()), c, len: 0 }); for (let j = 0; j < 6; j++) blobs.push({ x: x + (Math.random() - 0.5) * 5.4 * r, y: y + (Math.random() - 0.5) * 4.8 * r, r: r * (0.1 + Math.random() * 0.28), v: Math.random() * 3, c, len: 0 }); }
  born = performance.now(); if (running) return; running = true; const g = cv.getContext('2d')!;
  const f = (now: number) => {
    const age = (now - born) / 1000; if (age > 6.5) { running = false; cv!.remove(); cv = null; return; } requestAnimationFrame(f);
    g.globalAlpha = age > 5.5 ? 6.5 - age : 1; g.clearRect(0, 0, cv!.width, cv!.height);
    for (const pass of [0, 1]) for (const d of blobs) { if (!pass) { d.len += d.v * 0.045; d.v *= 0.988; } g.fillStyle = g.strokeStyle = pass ? d.c : '#1b1022'; const k = pass ? 0 : 3.5; g.beginPath(); g.arc(d.x, d.y, d.r + k, 0, 7); g.fill(); if (d.len > 1) { g.lineCap = 'round'; g.lineWidth = d.r * 0.62 + k * 2; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x, d.y + d.r + d.len); g.stroke(); g.beginPath(); g.arc(d.x, d.y + d.r + d.len, d.r * 0.42 + k, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(255,255,255,.5)'; for (const d of blobs) if (d.r > 10) { g.beginPath(); g.ellipse(d.x - d.r * 0.34, d.y - d.r * 0.36, d.r * 0.2, d.r * 0.11, -0.7, 0, 7); g.fill(); }
  }; requestAnimationFrame(f);
}
/** Things falling past the window. */
export function rain(make: () => HTMLElement, n: number, dur = 3.2) {
  const box = h('div', { class: 'rain', 'aria-hidden': 'true' }); document.body.append(box); if (calm) n = Math.min(n, 8);
  for (let i = 0; i < n; i++) { const e = make(); e.style.left = Math.random() * 100 + '%'; box.append(e); e.animate([{ transform: `translateY(-20vh) rotate(0)` }, { transform: `translate(${(Math.random() - 0.5) * 160}px, 115vh) rotate(${(Math.random() - 0.5) * 900}deg)` }], { duration: calm ? 1 : dur * (600 + Math.random() * 700), delay: calm ? 0 : Math.random() * 1400, fill: 'both', easing: 'cubic-bezier(.4,.1,.9,.8)' }); }
  setTimeout(() => box.remove(), dur * 1300 + 1600);
}
/** A dripping edge between two rooms. */
export function drip(color: string, seed = 1) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 1440 120'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('class', 'drip'); s.setAttribute('aria-hidden', 'true');
  let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 16807) % 2147483647) % 1000) / 1000; let d = 'M-20 -10V18', x = -20; while (x < 1450) { const w = 30 + rnd() * 44, len = rnd() < 0.34 ? 44 + rnd() * 36 : 22 + rnd() * 26, g = 16 + rnd() * 34; d += `V${len.toFixed(0)}a${(w / 2).toFixed(1)} ${(w / 2).toFixed(1)} 0 0 0 ${w.toFixed(1)} 0V24a${(g / 2).toFixed(1)} ${(g / 2.4).toFixed(1)} 0 0 1 ${g.toFixed(1)} 0`; x += w + g; } d += 'V-10Z';
  s.innerHTML = `<path d="${d}" fill="${color}" stroke="#1b1022" stroke-width="5" vector-effect="non-scaling-stroke"/>`; return s;
}
