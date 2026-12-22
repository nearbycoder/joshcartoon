// The cartoon that isn't on the shelf.
import { frog } from '../engine/actors';
import { addBlender, Blender, table } from '../engine/props';
import type { Toon } from '../engine/stage';
import { FROG } from './lines';

export const ORIGINAL: Toon = {
  id: 'the-original', title: 'The Original', series: 'In a Blender', news: ['In 1999, an internet cartoon put a frog in a blender. Everything since has been a sequel', 'https://joecartoon.com'],
  blurb: 'He was doing this before you had broadband. He would like you to know that.', vo: FROG,
  async play(t) {
    t.scenery({ wall: '#7a8f5a', pattern: 'stripes', floor: '#6d5230', night: true }); t.music('lounge'); t.add(table(6.4, '#8a5a34'), 1.2, 0, 0); const b = addBlender(t, new Blender('#4c9a2c', 'CLASSIC'), 1.4), f = t.add(frog(), -3.2, 0, 0.8).mood('angry'); await t.close(f, 0.01, 7.4); await t.say('f1'); await t.wide(); f.mood('smug'); await t.say('f2'); t.fx('modem'); t.snap(); f.mood('angry'); await t.say('ask');
    while ((await t.pick([{ t: 'Put him in', c: '#7dff6b' }, 'Let him rest'], 'He’s looking at the blender. He’s looking at you.')) === 1) { f.mood('sad'); await t.say('rest'); }
    f.mood('happy'); t.fx('boing'); b.lid.position.y = 5.4; const s = f.scale.x; await t.move(f, { x: 1.4, y: 6.4, z: 0 }, 0.7, 'out'); void s; b.load(f); f.position.y = 3.6; f.scale.setScalar(0.86); await t.move(f, { y: 0.3 }, 0.35, 'in'); t.fx('squeak'); await t.move(b.lid, { y: 3.24 }, 0.25, 'in'); t.fx('punch'); t.actors.includes(f) || t.actors.push(f); await t.say('in', f); let top = -1;
    for (;;) { const k = await t.pick(['Nap', 'Stir', { t: 'Chop', c: '#ffd23e' }, { t: 'Purée', c: '#ff8a1f' }, { t: '1999', c: '#e2231a' }], 'Five speeds. He has notes on all of them.', { style: 'speeds' }); if (k === 4) break; b.power = 0.1 + k * 0.13; t.shake(0.2 + k * 0.15); const off = t.every(dt => { f.rotation.y += b.power * 26 * dt; }); f.mood(k < 2 ? 'bored' : 'crazy'); const l = Math.min(2, k > 0 ? k - 1 : 0); if (l > top || k > 2) await t.say('s' + l, f); else await t.wait(1); top = Math.max(top, l); off(); f.rotation.y = 0; b.power = 0; }
    b.power = 1; t.shake(1); f.mood('crazy'); const spin = t.every(dt => { f.rotation.y += 34 * dt; f.position.y = 0.4 + Math.abs(Math.sin(t.now * 22)) * 0.5; t.shake(0.45); }); await t.say('last', f); spin(); t.fx('splat'); b.color = '#6fbf3f'; b.full = 0.72; t.gone(f); f.removeFromParent(); f.dead = true; t.goo('#6fbf3f', 16); for (let i = 0; i < 4; i++) { t.splat(1.4, 5.2, 0, '#6fbf3f', 16, 6); await t.wait(0.15); } await t.wait(1); b.power = 0; t.music('sad'); await t.wait(0.8); await t.say('nar', null); t.music(null);
    const eye = frog(); eye.scale.setScalar(0.62); t.scene.add(eye); t.actors.push(eye); eye.position.set(1.4, 1.2, 0.1); eye.mood('bored'); b.lid.position.set(0.2, 5.6, 0); t.fx('pop'); await t.move(eye, { y: 4.15 }, 0.4, 'back'); await t.say('ok', eye); await t.end('The frog was fine. The frog is always fine.', 'EST. 1999. UNDEFEATED.');
  },
};
