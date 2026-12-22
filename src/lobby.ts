// The front page is a kitchen, and everything in it can be bothered.
import * as THREE from 'three';
import { G, M, grp, label, rnd, clamp, lerp, INK } from './engine/ink';
import { Actor, alive, bear, clump, dot, gippy, hank, vinny } from './engine/actors';
import { Blender, fridge, microwave, phone, toaster, xmasTree } from './engine/props';
import { Els, Stage } from './engine/stage';
import { loadPack, resume, sfx } from './engine/sfx';
import { LOBBY } from './secret/lines';
import { calm, pageGoo } from './ui';

const hat = (y: number, r = 0.5, z = 0) => { const g = grp(M(G.cone(r, r * 1.5), '#d3202f', { at: [0.06, r * 0.75, 0], rot: [0, 0, -0.16] }), M(G.ring(r * 0.92, r * 0.2), '#fffdf5', { rot: [1.5708, 0, 0] }), M(G.ball(r * 0.26), '#fffdf5', { at: [r * 0.36, r * 1.5, 0] })); g.position.set(0, y, z); g.rotation.z = -0.14; return g; };

export interface Lobby { stage: Stage; say(key: string): Promise<boolean>; stop(): void }
export function lobby(host: HTMLElement, bubble: HTMLElement, egg: (id: string) => void): Lobby {
  const mk = (t: string) => document.createElement(t), over = mk('div'); over.className = 'over'; host.append(over);
  const els = { host, over, caption: bubble, deck: mk('div'), hud: mk('p'), goo: mk('canvas'), prompt: mk('p') } as unknown as Els;
  let loaded: Promise<void> | null = null; const voices = () => loaded ??= loadPack('lobby').then(p => { s.pack = p; });
  const n: Record<string, number> = {}; const turn = (k: string, of: number) => { n[k] = (n[k] ?? -1) + 1; return n[k] % of; };
  const s = new Stage({ id: 'lobby', title: '', series: 'In a Blender', blurb: '', news: [''], vo: LOBBY, play: async t => {
    t.noFit = true; t.scenery({ wall: '#9fd3c7', wall2: '#84c2b4', pattern: 'tiles', floor: '#d98c4a', bare: true });
    // ---- the room
    const win = t.add(grp(M(G.box(4.5, 3.3, 0.2, 0.08), '#f3e2c4'), M(G.box(4, 2.8, 0.1, 0.03), '#2b3f7a', { at: [0, 0, 0.1], line: 0.004 }), M(G.ball(0.44), '#fff3b0', { at: [1.1, 0.7, 0.14], scale: [1, 1, 0.1], glow: 0.6, line: 0 }), M(G.dome(1.6), '#f4f8ff', { at: [-0.35, -1.38, 0.12], scale: [1, 0.6, 0.05], line: 0.004 })), 5.3, 4.6, -5.2);
    const flakes = Array.from({ length: calm ? 12 : 34 }, () => { const f = new THREE.Mesh(G.ball(0.05), new THREE.MeshBasicMaterial({ color: '#fff' })); f.position.set(rnd(-1.9, 1.9), rnd(-1.3, 1.3), 0.2); f.scale.setScalar(rnd(0.6, 1.5)); win.add(f); return f; }); win.add(M(G.box(0.12, 2.9, 0.16, 0.03), '#f3e2c4', { at: [0, 0, 0.24] }), M(G.box(4.1, 0.12, 0.16, 0.03), '#f3e2c4', { at: [0, 0, 0.24] }), M(G.box(4.8, 0.2, 0.5, 0.05), '#f3e2c4', { at: [0, -1.7, 0.2] }));
    t.every(dt => { for (const f of flakes) { f.position.y -= dt * 0.5 * f.scale.x; f.position.x += Math.sin(t.now + f.scale.y * 9) * dt * 0.1; if (f.position.y < -1.35) { f.position.y = 1.35; f.position.x = rnd(-1.9, 1.9); } } });
    t.add(M(G.box(12.4, 1.24, 1.7, 0.05), '#e8674b'), 0.5, 0.62, -1.3); t.add(M(G.box(12.7, 0.18, 1.95, 0.05), '#fbf6e6'), 0.5, 1.3, -1.25); for (let i = 0; i < 6; i++) { t.add(M(G.box(1.8, 0.92, 0.08, 0.04), '#f27d5f', { line: 0.005 }), -4.7 + i * 2.08, 0.62, -0.42); t.add(M(G.ball(0.08), '#ffd23e', { line: 0.004 }), -4.02 + i * 2.08, 0.86, -0.34); }
    t.add(xmasTree(), 8.3, 0, -2.4).scale.setScalar(1.15);
    const tile = t.add(M(G.box(0.72, 0.72, 0.12, 0.04), '#b5e0d6'), -0.1, 4.7, -5.3); tile.rotation.z = 0.12;
    // ---- the cast
    const fr = t.add(alive(fridge('#bfe0e6'), 'judge', '#bfe0e6', { at: [0.1, 3.0, 0.72], r: 0.24, gap: 0.36, lid: '#9cc6ce', brow: INK, mouthY: -0.9, mouthW: 0.9, mouthZ: 0.02 }, 3.6), -7.3, 0, -1).mood('bored');
    const to = t.add(alive(toaster('#dfe5ec'), 'robo', '#cfd6e0', { at: [0, 0.82, 0.5], r: 0.2, gap: 0.26, lid: '#b9c2cd', mouthY: -0.34, mouthW: 0.6, mouthZ: 0.02 }, 1.3), -4.5, 1.4, -1).mood('happy'); const slice = M(G.box(0.86, 0.8, 0.14, 0.1), '#d99a4a', { at: [0, 0.9, 0.12] }); to.add(slice);
    const mw = microwave(); t.add(mw.g, -1.75, 1.4, -1.1).scale.setScalar(0.56); mw.scr.set('0:07'); const be = t.add(bear().size(0.46), -1.9, 2.92, -1.2).mood('happy'); be.body.add(hat(2.62, 0.5));
    const bl = t.add(new Blender(), 1.75, 1.4, -1.1); bl.scale.setScalar(0.66); t.every(dt => bl.tick(dt)); let gp = gippy(); bl.load(gp).size(0.86); t.actors.push(gp); gp.mood('happy');
    const ph = t.add(phone('ON HOLD\n27 YRS', 0.52, '#17301f', '#7dff6b'), 4.4, 1.38, -0.9); ph.rotation.x = -0.16;
    const hk = t.add(hank(), -3.5, 0, 2.3).mood('bored'); hk.body.add(hat(1.86, 0.52, -0.1)); hk.arm('R', 0.9, 0.5); hk.parts.armR.add(grp(M(G.tube(0.2, 0.17, 0.34), '#fff', { at: [0, -0.62, 0.16] })));
    const cl = t.add(clump().size(0.98), 4.5, 0, 1.7).mood('ok'), dt2 = t.add(dot(), 7.1, 0, 0.9).mood('happy'); dt2.arm('L', 0.8, 1); dt2.body.add(M(G.tube(0.62, 0.5, 0.09), '#cfd6e0', { at: [-0.55, 1.12, 0.82] }), ...[0, 1, 2, 3].map(i => M(G.tube(0.16, 0.16, 0.07), '#b9793d', { at: [-0.75 + (i % 2) * 0.36, 1.2, 0.7 + Math.floor(i / 2) * 0.24] })));
    const vi = t.add(vinny().size(0.72), 0, 4, 1).mood('smug'); let dead = 0; t.every(dt => { if (dead > 0) { dead -= dt; if (dead <= 0) { vi.position.set(-9, 4.6, 1); vi.rotation.z = 0; vi.mood('angry'); } return; } const u = t.now * 0.42; const x = Math.sin(u) * 6.4, y = 3.5 + Math.sin(u * 2.3) * 0.7; vi.rotation.y = clamp((x - vi.position.x) * 12, -0.7, 0.7); vi.position.x = lerp(vi.position.x, x, dt * 2); vi.position.y = lerp(vi.position.y, y, dt * 3); vi.position.z = 0.8 + Math.cos(u) * 0.8; });
    // ---- everybody watches your mouse; the camera leans with it
    const far = () => clamp(9.1 / (t.cam.aspect * 0.2493), 17.2, 21), narrow = () => Math.max(0, 8.6 - t.cam.aspect * far() * 0.2493); let px = 0, want = 0, touched = false, grab: { x: number; w: number } | null = null; host.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { grab = { x: e.clientX, w: want }; touched = true; } }); host.addEventListener('pointermove', e => { if (grab) want = clamp(grab.w - ((e.clientX - grab.x) / host.clientWidth) * 9, -narrow(), narrow()); }); for (const k of ['pointerup', 'pointercancel'] as const) host.addEventListener(k, () => { grab = null; });
    const v = new THREE.Vector3(); t.every(dt => {
      const N = narrow(); if (N > 0.6) { if (!touched && !calm) want = Math.sin(t.now * 0.22 - 0.5) * N; } else want = t.pointer.inside ? clamp(t.pointer.x * 0.07, -0.5, 0.5) : 0; px = lerp(px, want, 1 - Math.exp(-dt * 5)); t.pos.set(px, 4.3, far()); t.look.set(px * 0.94, 3.75, 0);
      if (t.pointer.inside) for (const a of t.actors) { a.getWorldPosition(v); a.look(clamp((t.pointer.x - v.x) * 0.3, -1, 1), clamp((t.pointer.y - v.y - a.tall * 0.6) * 0.35, -1, 1)); }
    });
    // ---- bothering them
    let blending = false; const blend = async () => {
      if (blending) return; blending = true; egg('blend'); gp.mood('crazy'); sfx('buzz'); const st = t.every(dt => { bl.power = Math.min(1, bl.power + dt * 1.4); gp.rotation.y += bl.power * 26 * dt; gp.position.y = 0.3 + Math.abs(Math.sin(t.now * 20)) * 0.3 * bl.power; }); const m = t.motor(90); m.set(0.7); await t.say('gip1', gp); m.set(1); await t.wait(0.4); st(); t.gone(gp); gp.dead = true; sfx('splat'); sfx('boom'); bl.color = '#17b9a6'; bl.full = 0.6; pageGoo('#17b9a6', 16); for (let i = 0; i < 3; i++) { t.splat(1.75, 4.2, -1, '#17b9a6', 12, 5); await t.wait(0.12); } m.stop(); bl.power = 0; for (const a of [hk, cl, dt2]) a.mood('shock'); await t.wait(2.6); hk.mood('bored'); cl.mood('sad'); dt2.mood('happy'); bl.full = 0; bl.level = 0; gp = gippy(); bl.load(gp).size(0.05); t.actors.push(gp); gp.mood('happy'); sfx('tada'); await t.move(gp, { s: 0.86 }, 0.4, 'back'); await t.say('gip2', gp); blending = false;
    };
    const acts: [THREE.Object3D, string, number, number, () => void][] = [
      [hk, 'Hank the hamster', 1.0, 1, () => { const i = turn('h', 3); egg('hank'); hk.mood(['angry', 'smug', 'crazy'][i] as any); t.squash(hk); void t.say('hank' + i, hk); }],
      [bl, 'The blender', 2.6, 1.15, () => void blend()],
      [cl, 'Clump', 1.0, 1, () => { egg('clump'); t.squash(cl); void t.say('clump' + turn('c', 3), cl); }],
      [to, 'The toaster', 0.7, 0.6, () => { const i = turn('t', 3); to.mood(['happy', 'sad', 'angry'][i] as any); sfx('pop'); void t.move(slice, { y: 1.9 }, 0.16, 'out').then(() => t.move(slice, { y: 0.9 }, 0.5, 'in')); if (i === 2) { egg('toast'); t.toss(t.add(M(G.box(0.7, 0.66, 0.12, 0.1), '#d99a4a'), -4.5, 2.6, -0.8), [rnd(1, 4), 7, 4], { life: 7 }); } void t.say('toast' + i, to); }],
      [fr, 'The fridge', 2.1, 1.3, () => { egg('fridge'); t.squash(fr); void t.say('fridge' + turn('f', 2), fr); }],
      [be, 'The bear', 0.6, 0.6, () => { egg('bear'); be.mood('crazy'); t.squash(be); void t.say('bear' + turn('b', 2), be); }],
      [mw.g, 'The microwave', 0.75, 0.75, () => { sfx('beep'); mw.scr.set('POP!'); sfx('ding'); for (let i = 0; i < 16; i++) t.toss(t.add(M(G.ball(0.12), '#fff3d6'), -2 + rnd(-0.6, 0.6), 2.2, -0.3), [rnd(-3, 3), rnd(3, 8), rnd(1, 5)], { life: 6, r: 0.1 }); void t.wait(2).then(() => mw.scr.set('0:07')); }],
      [ph, 'The phone', 0.8, 0.6, () => { egg('phone'); sfx('ring'); void t.say('phone' + turn('p', 2), null); }],
      [dt2, 'Grandma Dot', 1.7, 1.05, () => { egg('dot'); t.squash(dt2); void t.say('dot' + turn('d', 2), dt2); }],
      [vi, 'Vinny the mosquito', 1.0, 0.75, () => { if (dead > 0) return; egg('vinny'); sfx('slap'); void t.say('swat', vi); dead = 5; vi.mood('dead'); void t.move(vi, { y: 0.2, rz: 2.8 }, 0.7, 'in').then(() => { sfx('squeak'); t.splat(vi.position.x, 0.4, 1, '#c43b3b', 8, 3); }); }],
      [win, 'The window', 0, 1.35, () => { egg('window'); sfx('glass'); pageGoo('#f4f8ff', 5); }],
      [tile, 'A loose tile', 0, 0.45, () => { const i = turn('w', 2); egg('tile'); if (i === 0) { sfx('crunch'); const hole = t.add(M(G.box(0.7, 0.7, 0.02, 0.02), '#1b1022', { line: 0 }), -0.1, 4.7, -5.36); for (const x of [-0.13, 0.13]) hole.add(new THREE.Mesh(G.ball(0.075), new THREE.MeshBasicMaterial({ color: '#fff' })).translateX(x).translateZ(0.05)); void t.move(tile, { y: 2.2, rz: 1.4, z: -3.4 }, 0.5, 'in'); tile.scale.setScalar(0.9); void t.wait(4).then(() => { void t.move(tile, { y: 4.7, z: -5.3, rz: 0.12 }, 0.6); void t.wait(0.6).then(() => t.gone(hole)); }); } void t.say('wall' + i, null); }],
    ];
    void t.tap(acts.map(([o, name, dy, r]) => ({ o, name, dy, r, quiet: true })), '', { need: Infinity, onTap: i => { resume(); void voices().then(() => acts[i][4]()); return false; } });
    await t.until(() => false);
  } }, els, null);
  const io = new IntersectionObserver(([e]) => { s.paused = !e.isIntersecting || document.hidden; onScreen = e.isIntersecting; }); let onScreen = true; io.observe(host); s.start();
  return { stage: s, async say(key) { if (!onScreen || s.dead) return false; await voices(); void s.say(key, undefined); return true; }, stop() { io.disconnect(); s.destroy(); } };
}
