// ?lab: the headless test rig used by tools/check.mjs and tools/pictures.mjs. Never loaded on the real site.
import * as THREE from 'three';
import * as cast from './engine/actors';
import { Els, Stage } from './engine/stage';
import { ORIGINAL } from './secret/frog';
import { TOONS as ALL } from './toons';
import type { Toon } from './engine/stage';
import { loadPack } from './engine/sfx';
import { M, G } from './engine/ink';

/** ?lab=house2 loads just that shelf, so one broken file doesn't stop work on the others. */
const SHELVES = import.meta.glob<{ default: Toon[] }>('./toons/*.ts');
export async function lab(app: HTMLElement, fonts: Promise<unknown>) {
  const one = new URLSearchParams(location.search).get('lab'), TOONS = one ? (await SHELVES[`./toons/${one}.ts`]()).default : ALL;
  const all = new Map([...TOONS, ORIGINAL].map(t => [t.id, t]));
  const tick = (() => { const c = new MessageChannel(); let r: (() => void) | null = null; c.port1.onmessage = () => { const f = r; r = null; f?.(); }; return () => new Promise<void>(res => { r = res; c.port2.postMessage(0); }); })();
  let gl: THREE.WebGLRenderer | null = null, reel: ((n: number, from: number, to: number) => Promise<unknown>) | null = null;
  (window as any).lab = {
    /** A cutout of one character on a transparent background. */
    face(who: string, mood: cast.Mood, S = 640) {
      gl ??= new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); gl.setSize(S, S, false); gl.setClearAlpha(0); const sc = new THREE.Scene(), k = new THREE.DirectionalLight('#fff4df', 2.3); k.position.set(-5, 10, 8); sc.add(new THREE.HemisphereLight('#ffffff', '#c9b6d6', 1.9), k);
      const a = (cast as any)[who]() as cast.Actor; a.mood(mood).look(0.15, 0); a.rotation.y = 0.12; if (who === 'unit') a.arm('R', 2.5); if (who === 'hank' || who === 'gippy') { a.arm('L', 2.2); } if (who === 'brick') a.arm('R', 1.4, 0.4); sc.add(a); for (let i = 0; i < 40; i++) { (a as any).blink = 2; a.tick(0.05); } a.updateWorldMatrix(true, true); const b = new THREE.Box3(), c = new THREE.Vector3(), z = new THREE.Vector3(); b.setFromObject(a); b.getCenter(c); b.getSize(z);
      const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60), d = (Math.max(z.x, z.y) * 0.54) / Math.tan(0.1745) + z.z / 2; cam.position.set(c.x, c.y + 0.4, c.z + d); cam.lookAt(c); gl.render(sc, cam); return gl.domElement.toDataURL('image/png');
    },
    /** Start filming; roll() hands back frames. Uses the real voices when they're there, so the lips are right. */
    async shoot(id: string, seed: number, W: number, fps: number) {
      await fonts; const H = Math.round(W * 9 / 16); app.innerHTML = `<div class="screen" style="width:${W}px;height:${H}px"></div>`; const mk = (t: string) => document.createElement(t); const host = app.firstElementChild as HTMLElement; const els = { host, deck: mk('div'), caption: mk('p'), over: mk('div'), hud: mk('p'), goo: mk('canvas'), prompt: mk('p') } as unknown as Els; els.goo.className = 'goo'; els.over.className = 'over'; host.append(els.goo, els.over);
      const pack = await loadPack(id), s = new Stage(all.get(id)!, els, pack); s.auto = true; s.seed = seed * 7919 + 13; let fin = '', err = ''; s.onEnd = l => { fin = l; }; s.run().catch(e => { err = String(e?.stack ?? e).slice(0, 500); });
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!; let over = 0;
      reel = async (n, from, to) => { const frames: string[] = []; while (frames.length < n && !err && over < fps * 1.5 && s.now < to) { s.step(1 / fps); await tick(); if (fin) over++; if (s.now < from) continue; s.draw(); x.drawImage(host.querySelector('canvas:not(.goo)') as HTMLCanvasElement, 0, 0, W, H); x.drawImage(els.goo, 0, 0, W, H); const cap = els.caption.textContent; if (cap) { x.font = `800 ${W * 0.024}px "Barlow Semi Condensed"`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = W * 0.008; x.strokeStyle = '#1b1022'; x.fillStyle = '#fff'; x.strokeText(cap, W / 2, H * 0.94); x.fillText(cap, W / 2, H * 0.94); } frames.push(c.toDataURL('image/jpeg', 0.9)); } return { frames, done: frames.length < n, err, talk: s.said }; };
    },
    roll: (n: number, from: number, to: number) => reel!(n, from, to),
    ids: [...TOONS, ORIGINAL].map(t => t.id),
    async sim(id: string, seed: number, every = 0) {
      await fonts; app.innerHTML = '<div class="screen" style="width:640px;height:360px"></div>'; const mk = (t: string) => document.createElement(t); const host = app.firstElementChild as HTMLElement; const els = { host, deck: mk('div'), caption: mk('p'), over: mk('div'), hud: mk('p'), goo: mk('canvas'), prompt: mk('p') } as unknown as Els; els.over.className = 'over'; els.caption.className = 'caption'; els.hud.className = 'hud'; els.goo.className = 'goo'; host.append(els.goo, els.hud, els.caption, els.over, els.deck);
      const s = new Stage(all.get(id)!, els, null); s.auto = true; s.seed = seed * 7919 + 13; let fin = '', err = ''; s.onEnd = (l, sc) => { fin = l + (sc ? ' / ' + sc : ''); }; s.run().catch(e => { err = String(e?.stack ?? e).slice(0, 500); });
      const shots: { t: number; url: string; cap: string }[] = []; let thumbUrl = '', nx = every; const grab = () => { s.draw(); const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d')!; x.drawImage(host.querySelector('canvas:not(.goo)') as HTMLCanvasElement, 0, 0, 640, 360); x.drawImage(els.goo, 0, 0, 640, 360); return c.toDataURL('image/webp', 0.86); };
      for (let i = 0; i < 9000 && !fin && !err; i++) { s.step(1 / 20); await tick(); if (s.snapped && !thumbUrl) { s.poster(); thumbUrl = grab(); } if (every && s.now > nx) { nx += every; shots.push({ t: s.now, url: grab(), cap: els.caption.textContent ?? '' }); } }
      if (every) shots.push({ t: s.now, url: grab(), cap: fin }); const r = { id, seed, t: Math.round(s.now), fin, err: err || (fin ? '' : 'never ended; prompt: ' + els.prompt.textContent), snap: s.snapped, shots, thumb: thumbUrl }; s.destroy(); return r;
    },
  };
}
void M; void G;
