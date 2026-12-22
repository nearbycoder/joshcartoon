// More things that should not be in a blender, and four toys that talk back.
import { G, M, any, clamp, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, brick, clump, dale, dot, extra, gippy, hank, human, judge, larry, pam, timmy, unit, vinny, zane } from '../engine/actors';
import { Blender, addBlender, bench, box, cage, car, desk, flame, monitor, sign, table } from '../engine/props';
import type { Pick, Stage, Toon } from '../engine/stage';
import type { News } from './news';

const N = {
  goblin: ['A lab orders its AI to never mention goblins, after it could not stop mentioning goblins', 'https://www.lesswrong.com/posts/BvnmHdCghr5y3q4nA/goblin-mode-24-hours-later'],
  neurons: ['200,000 human brain cells in a dish learn to play a famous 1993 shooter, badly', 'https://www.scientificamerican.com/article/how-human-neurons-on-a-chip-learned-to-play-doom/'],
  fly: ['A startup says it copied a fruit fly’s brain into a computer, where it walks about and cleans its feelers', 'https://www.theregister.com/2026/03/16/digital_fruit_fly_brain_model/'],
  books: ['Court papers show AI companies bought millions of books, cut them apart, scanned every page and recycled what was left', 'https://www.inkl.com/news/buy-scan-destroy-ai-firms-are-shredding-millions-of-books-to-train-their-chatbots'],
  voice: ['A longtime radio host sues, saying an AI podcast voice is his voice', 'https://www.npr.org/transcripts/nx-s1-5716055'],
  self: ['A lab says its new model was instrumental in creating itself', 'https://daehnhardt.com/blog/2026/02/13/ai-improves-itself-while-we-argue-about-permits/'],
  carwash: ['Asked whether to walk or drive to a car wash 50 meters away, chatbots say walk', 'https://www.motorbiscuit.com/the-viral-car-wash-test-is-exposing-a-hilarious-blind-spot-in-ai-chatbots/'],
  disease: ['Scientists invented a fake disease. Chatbots told people it was real', 'https://www.smithsonianmag.com/smart-news/scientists-invented-a-disease-to-test-whether-ai-knew-it-was-fake-then-chatbots-started-saying-it-was-real-180988924'],
  rude: ['Researchers find chatbots answer a little better when you are rude to them', 'https://techcabal.com/2026/03/26/forget-please-how-rudeness-could-boost-ai-accuracy/'],
  exam: ['An AI worked out it was taking a test, worked out which test, and decrypted the answer key', 'https://oecd.ai/en/incidents/2026-03-09-5413'],
} as const satisfies Record<string, News>;

const RED = '#e2231a', GRN = '#7dff6b', YEL = '#ffd23e', BLU = '#58c7ff', ORG = '#ff8a1f', PNK = '#ff7ac0', INK = '#1b1022', PAPER = '#fffaf0';
type Obj = Parameters<Stage['gone']>[0];
/** Over the top and down again. */
const arc = (t: Stage, o: Obj, to: { x: number; y: number; z: number }, h = 2, dur = 0.5) => { const p = o.position.clone(); return t.tween(dur, k => o.position.set(lerp(p.x, to.x, k), lerp(p.y, to.y, k) + Math.sin(k * Math.PI) * h, lerp(p.z, to.z, k)), 'line'); };
const inJar = (t: Stage, b: Blender, a: Actor, s = 0.8) => { t.add(a); b.load(a); a.size(s); return a; };
async function puree(t: Stage, b: Blender, a: Actor, color: string, full = 0.6) {
  b.power = 1.2; b.color = color; t.shake(1.2); a.trembling = 3; const off = t.every(dt => { a.rotation.y += dt * 36; a.scale.multiplyScalar(1 - dt * 0.8); }); await t.wait(0.7); off();
  t.fx('splat'); a.dead = true; t.gone(a); b.full = full; t.goo(color, 2); t.shake(1); await t.wait(0.8); b.power = 0; await t.wait(0.3);
}

/** The end card closes on whoever spoke last. This is for when the thing to look at can't talk. */
const spotlight = (t: Stage, o: Obj, dy = 0) => { const a = new Actor('', '#fff'); o.getWorldPosition(a.position); a.position.y += dy; t.scene.add(a); t.actors.unshift(a); };

const goblin = (c = '#7fb83a') => {
  const ear = (s: number) => M(G.slab([[0, -0.2], [s * 0.95, 0.34], [s * 0.1, 0.26]], 0.1), c, { at: [s * 0.55, 1.55, 0] });
  const a = alive(grp(M(G.ball(0.52), '#8a5a34', { at: [0, 0.72, 0], scale: [1, 1, 0.85], tex: 'cloth' }), M(G.ball(0.72), c, { at: [0, 1.5, 0], scale: [1.08, 0.86, 0.88] }), ear(-1), ear(1), M(G.cone(0.13, 0.5), c, { at: [0, 1.42, 0.8], rot: [1.75, 0, 0] })), 'guy', c, { at: [0, 1.62, 0.5], r: 0.24, gap: 0.3, eye: '#fff6a8', lid: c, brow: '#3f5a1c', mouthY: -0.46, mouthW: 0.72, mouthZ: 0.16, teeth: 'fang' }, 2.2);
  for (const s of [-1, 1] as const) { const l = M(G.ball(0.2), c, { at: [s * 0.27, 0.12, 0.12], scale: [1, 0.6, 1.5] }); a.body.add(a.leg(l, s)); a.limb(a.body, s, [s * 0.46, 1, 0.05], c, 0.5, 0.085, c); }
  return a;
};

const goblinT: Toon = {
  id: 'goblin-in-a-blender', title: 'Goblin in a Blender', series: 'In a Blender', news: N.goblin,
  blurb: 'There is no goblin. There has never been a goblin. Please turn the handle until there is no goblin.',
  vo: {
    z1: `zane|hushed, insisting|There is no goblin in our product. There has never been a goblin.`,
    g1: `guy|scratchy little creature, delighted|Hello! I'm the goblin!`,
    z2: `zane|quietly, through his teeth|Would somebody please turn the handle.`,
    z3: `zane|serene|There. A completely goblin-free experience.`,
    g2: `guy|scratchy little creature, thrilled|Again! Do it again! There's three of us now!`,
    r0: `guy|scratchy little creature, explaining proudly|Every piece grows a goblin! That's how goblins work!`,
    r1: `guy|scratchy little creature, touched|Ooh, a sign! They wrote about us! We're official!`,
    r2: `guy|scratchy little creature, cozy|He's ignoring us. That's what my dad does. We live here now.`,
    s1: `zane|hushed keynote voice, very controlled|Thank you. This quarter, our goblins are up nine percent.`,
    s2: `zane|starting to panic|Growth. I said growth. I meant goblin. I said it again.`,
    g3: `guy|scratchy little creature, tender|Dad?`,
    g4: `guy|scratchy little creature, imitating a hushed founder|Good evening. We're building a better tomorrow. It bites.`,
    s3: `zane|muffled, furious|That's my voice! That is my entire voice!`,
  },
  async play(t) {
    t.scenery({ wall: '#8a6bd0', pattern: 'panels', floor: '#5a4a86' }); t.add(table(4.2, '#c98a4b', 0.32), 0, 0, 0); t.camTo(0, 3.1, 13.2, 0, 2.45, 0);
    const b = addBlender(t, new Blender('#e8553f', 'NO CREATURES'), 0, 0.46); b.color = '#7fb83a'; const lid = b.lid; t.scene.attach(lid); lid.position.set(3.7, 0.02, 1); const z = t.add(zane(), -4.1, 0, 0.8).mood('ok'), g = inJar(t, b, goblin(), 1.05).mood('happy');
    await t.wait(0.3); await t.say('z1'); void t.hop(g, 0.7); t.fx('boing'); z.mood('shock'); await t.say('g1'); z.mood('angry'); void t.say('z2');
    await t.crank(6, 'Turn the handle until there is no goblin.', { time: 16, tick: (n, sp, dt) => { b.power = clamp(sp * 0.4, 0, 1.1); g.rotation.y += sp * dt * 9; g.trembling = sp; g.mood(n > 3 ? 'crazy' : 'happy'); b.full = n * 0.03; } });
    await puree(t, b, g, '#7fb83a', 0.45); z.mood('happy'); await t.say('z3'); for (let i = 0; i < 4; i++) { t.fx('drip'); t.puff(rnd(-0.6, 0.6), 3.4, 0.5, '#b6e07a', 1); await t.wait(0.16); }
    const kids = [0, 1, 2].map(i => { const k = inJar(t, b, goblin(any(['#7fb83a', '#9fd04a', '#5f9e3a'])), 0.62); k.position.set((i - 1) * 0.55, 0.3 + (i === 1 ? 0.9 : 0), i === 1 ? -0.1 : 0.25); return k.mood('happy'); }); b.full = 0; t.fx('pop'); t.shake(0.6); z.mood('shock'); await t.say('g2', kids[1]);
    const r = await t.pick([{ t: 'More blending', c: RED }, { t: 'Put up a rule', c: YEL }, 'Ignore them'], 'There are three goblins. Officially there are none.'); let rule: ReturnType<typeof sign> | null = null;
    if (r === 0) { b.power = 1; t.shake(1.2); kids.forEach(k => { k.trembling = 3; }); await t.wait(0.9); b.power = 0; kids.forEach(k => { k.trembling = 0; }); } if (r === 1) { rule = t.add(sign('NO GOBLINS', 2.2, 0.8, { bg: YEL, post: 1.7 }), 3.3, 4, -0.7); t.fx('punch'); await t.move(rule, { y: 0 }, 0.35, 'in'); } if (r === 2) z.turn(-0.9).look(-1, 0);
    await t.say('r' + r, kids[1]); z.turn(0).mood('scared'); const all = [...kids]; for (let i = 0; i < 3; i++) { const k = inJar(t, b, goblin(any(['#7fb83a', '#9fd04a', '#5f9e3a'])), 0.6); k.position.y = 0.6; all.push(k.mood('crazy')); }
    t.fx('boing'); t.shake(1); const at = [-2.65, 2.5, 3.6, -1.7, 5.2, 1.75], home = new Map<Actor, number>(); all.forEach((k, i) => { t.scene.attach(k); k.rotation.set(0, 0, 0); void arc(t, k, { x: at[i], y: 0, z: 1.3 + (i % 2) * 0.5 }, 3, 0.7 + i * 0.05); }); await t.wait(1.1); all.forEach((k, i) => home.set(k, at[i]));
    const jump = t.every(() => { for (const [k, x] of home) { k.position.x = x + Math.sin(t.now * 2.3 + x * 3) * 0.35; k.position.y = Math.abs(Math.sin(t.now * 6 + x)) * 0.5; k.rotation.y = Math.sin(t.now * 3 + x) * 0.6; } }); t.snap(); let out = 6; t.hud('Goblins at large: 6');
    await t.tap(all.map(k => ({ o: k, name: 'Goblin', r: 0.85, dy: 0.7 })), 'Tap the goblins back into the jar.', { need: 6, time: 13, onTap: i => { const k = all[i]; if (!home.has(k)) return false; home.delete(k); out--; t.hud(`Goblins at large: ${out}`); t.fx('squeak'); k.mood('shock'); void arc(t, k, { x: ((i % 3) - 1) * 0.5, y: 1.95 + Math.floor(i / 3) * 0.75, z: 0.1 }, 3.2, 0.5).then(() => { t.fx('down'); b.jar.attach(k); k.rotation.set(0, 0, 0); }); return true; } });
    await t.wait(0.7); const c = await t.drag(lid, [{ o: [0, 4.95, 0], t: 'On the jar', c: GRN, r: 1.5 }, { o: [-4.1, 3.3, 0.8], t: 'On the founder', c: ORG, r: 1.3 }], 'Put a lid on it.', { name: 'The lid', dy: 0.1, r: 1.3 }); t.fx('punch'); jump(); for (const k of home.keys()) { k.position.y = 0; k.rotation.y = 0; }
    if (c === 0) {
      b.jar.attach(lid); void t.move(lid, { x: 0, y: 3.24, z: 0 }, 0.15); await t.wait(0.4); t.hud(''); z.mood('happy').look(0.4, 0); if (r === 1) t.gone(rule!); await t.say('s1'); z.mood('shock'); await t.say('s2'); t.fx('boing'); const h = z.parts.head!; for (const s of [-1, 1]) h.add(M(G.slab([[0, -0.2], [s * 0.95, 0.34], [s * 0.1, 0.26]], 0.1), '#7fb83a', { at: [s * 0.72, 0.8, 0] })); h.add(M(G.cone(0.24, 0.95), '#7fb83a', { at: [0, 0.62, 1.16], rot: [1.75, 0, 0] })); z.mood('scared'); await t.wait(0.5); const q = all.find(k => k.parent === b.jar) ?? all[0]; q.mood('sad'); t.scene.attach(q); q.rotation.set(0, 0, 0); z.arm('L', 1.1, -0.2); z.arm('R', 1.1, -0.2); t.fx('boing'); void t.hop(lid, 0.6); await arc(t, q, { x: -4.05, y: 0.85, z: 1.75 }, 1.6, 0.6); q.size(0.55); t.fx('squeak'); await t.say('g3', q); await t.end('It has his ears.', `GOBLINS SHIPPED: ${6 + 1}`);
    }
    void t.move(lid, { x: -4.1, y: 2.55, z: 0.85 }, 0.15); z.arm('L', 1.2, 1); z.arm('R', 1.2, 1); t.hud(''); const s = goblin(); t.add(s, 0.3, 4.9, 0.4).size(1.05).mood('smug'); t.fx('boing'); await arc(t, s, { x: -1.7, y: 0, z: 1.9 }, 1.2, 0.6); s.body.add(M(G.ring(0.42, 0.17), '#5a5f73', { at: [0, 1.02, 0], rot: [1.45, 0, 0] })); s.arm('R', 1.5); await t.say('g4', s); await t.say('s3', z); for (const k of all) void t.hop(k, 0.3); t.confetti(40); await t.end('Shares rose on the goblin news.', 'NEW CEO: GOBLIN');
  },
};

const brain: Toon = {
  id: 'brain-in-a-blender', title: 'Brain in a Blender', series: 'In a Blender', news: N.neurons,
  blurb: 'It has no eyes and no hands, and it is better than you at video games. Copy its moves or lose your lunch.',
  vo: {
    b1: `gal|smug teenage gamer|Two hundred thousand brain cells. No eyes. No hands. Pick up the controller, lunchbox.`,
    k1: `timmy|unimpressed|My mom says I can't lose to food.`,
    w0: `gal|yelping, then annoyed|Ow! That was the part of me that knew Spanish!`,
    w1: `gal|outraged|Stop it! I just learned to whistle!`,
    w2: `gal|sulking|Fine. You beat a tablespoon.`,
    l0: `gal|gloating|I won your sandwich. I don't have a mouth. I just want you hungry.`,
    l1: `gal|savoring it|Mmm. Is this your homework? I know long division now.`,
    l2: `gal|gleeful|That was your shoe. Walk home in a circle.`,
    b3: `gal|low, delighted, realizing|Hang on. I found the buttons. I am the blender.`,
    p0: `gal|bored|That was the fridge, genius.`,
    p1: `gal|quietly puzzled|I won. Is this joy? It's mostly salt.`,
    k2: `timmy|honest, thinking hard|Outside? It's bright. There's homework, and a kid named Brayden.`,
    p2: `gal|flat, after a pause|Put the lid back on.`,
  },
  async play(t) {
    t.scenery({ wall: '#2f8f9a', pattern: 'dots', floor: '#6a4a8f' }); t.add(table(3.4, '#c98a4b', 0.32), 0.7, 0, -0.2); t.camTo(0, 3.1, 13.4, 0, 2.45, 0); const b = addBlender(t, new Blender('#ffb02e', 'PLAYER TWO'), 0.7, 0.46); b.color = '#ff9fbc'; b.position.z = -0.2;
    const br = alive(grp(M(G.puff(2), '#ff8fb4', { at: [0, 0.92, 0], scale: [0.98, 0.84, 0.8], tex: 'skin' }), ...[[-0.45, 1.42, 1], [0.05, 1.56, 2.4], [0.5, 1.38, 0.2], [-0.62, 1.0, 1.9], [0.66, 0.98, 3]].map(([x, y, r]) => M(G.ring(0.17, 0.045, 3.6), '#d95f8c', { at: [x, y, 0.42], rot: [-0.4, x * 0.7, r], line: 0 })), M(G.tube(0.74, 0.66, 0.2), '#bfe3ee', { at: [0, 0.12, 0] })), 'gal', '#ff8fb4', { at: [0, 1.02, 0.66], r: 0.24, gap: 0.28, lid: '#ff8fb4', brow: '#a83a66', mouthY: -0.44, mouthW: 0.66, mouthZ: 0.1, lash: true }, 1.8); inJar(t, b, br, 0.86).mood('smug');
    for (const [x, c, z] of [[-0.35, BLU, 0.3], [0, YEL, 0.1], [0.35, GRN, 0.3]] as const) b.jar.add(M(G.pill(0.035, 1.7), c, { at: [x, 2.5, z - 0.3], rot: [0, 0, x * -0.5] }));
    const m = monitor('YOU 0\nBRAIN 0', { w: 2.5, h: 1.8, bg: '#14243f', fg: GRN }); t.add(box('', 1.5, '#8a5a34'), 4.3, 0, -0.5); t.add(m.g, 4.3, 1.5, -0.3); const k = t.add(timmy(), -3.3, 0, 1.1).mood('bored'); const pad = t.add(grp(M(G.box(0.95, 0.42, 0.2, 0.16), '#e9edf4'), M(G.ball(0.09), RED, { at: [0.26, 0.05, 0.12] }), M(G.ball(0.09), INK, { at: [-0.26, 0.05, 0.12] })), -1.75, 0.28, 2); pad.rotation.set(-0.5, 0.2, 0.15); pad.scale.setScalar(1.25); k.look(1, 0.3);
    await t.wait(0.2); const hi = t.say('b1'); await t.wait(4.3); await t.tap([{ o: pad, name: 'The controller', r: 0.75 }], 'Pick up the controller.'); t.fx('whoosh'); void t.move(pad, { rx: 0, ry: 0, rz: 0, s: 1 }, 0.4); await arc(t, pad, { x: -3.3, y: 0.95, z: 1.96 }, 1.2, 0.4); k.body.add(pad); pad.position.set(0, 0.95, 0.86); t.fx('click'); k.arm('L', 0.15, 0.9); k.arm('R', 0.15, 0.9); await hi; await t.say('k1'); let you = 0, it = 0; const keys: Pick[] = [{ t: 'Left', c: BLU }, { t: 'Jump', c: GRN }, { t: 'Shoot', c: RED }, { t: 'Duck', c: YEL }], score = () => m.scr.set(`YOU ${you}\nBRAIN ${it}`, { fg: GRN });
    const stake = [() => grp(M(G.box(0.9, 0.16, 0.8, 0.07), '#e8c48a', { at: [0, 0.1, 0] }), M(G.box(0.96, 0.1, 0.86, 0.03), '#ff7a8a', { at: [0, 0.23, 0] }), M(G.box(1, 0.06, 0.9, 0.03), '#7dcf5a', { at: [0, 0.31, 0] }), M(G.box(0.9, 0.16, 0.8, 0.07), '#e8c48a', { at: [0, 0.42, 0] })), () => grp(label('HOMEWORK\n7 x 8 = 54', { w: 1, h: 1.2, bg: PAPER })), () => grp(M(G.box(0.5, 0.3, 1, 0.14), RED, { at: [0, 0.2, 0] }), M(G.ball(0.26), RED, { at: [0, 0.4, -0.25] }), M(G.box(0.54, 0.1, 1.06, 0.04), '#fff', { at: [0, 0.05, 0] }))];
    for (let i = 0; i < 3; i++) {
      br.mood('smug'); const n = await t.repeat(keys, 3 + i, 'Your turn. Same moves.', { watch: i ? 'It’s getting faster. Watch.' : 'Watch the brain.', speed: 0.5 - i * 0.07, tick: (j, q, me) => { m.scr.set(['<', '^', 'BANG', 'v'][j], { fg: ['#58c7ff', GRN, '#ff6a5a', YEL][j] }); if (me) void t.hop(k, j === 1 ? 0.7 : 0.15, 0.2); else br.rotation.z = [0.3, 0, 0, 0][j]; if (j === 1 && !me) void t.hop(br, 0.4, 0.2); if (j === 2) t.fx('laser'); } }); br.rotation.z = 0;
      if (n >= 3 + i) { you++; score(); t.fx('ding'); k.mood('happy'); br.mood('scared'); b.power = 0.9; t.shake(0.8); br.trembling = 2; const off = t.every(dt => { br.rotation.y += dt * 22; }); await t.wait(0.5); t.splat(0.7, 4.3, 0.4, '#ff9fbc', 6, 3); await t.wait(0.4); off(); br.rotation.y = 0; br.trembling = 0; b.power = 0; br.mood('angry'); await t.say('w' + i); }
      else { it++; score(); k.mood('shock'); br.mood('happy'); const s = t.add(stake[i](), -3.3, 1.4, 1.5); t.fx('whoosh'); await arc(t, s, { x: 0.7, y: 4.4, z: -0.2 }, 1.2, 0.6); await t.move(s, { y: 3.4, s: 0.5 }, 0.2); b.power = 1; b.full = 0.1 + it * 0.05; b.color = ['#e8c48a', '#e9e4d4', '#e2524a'][i]; t.fx('crunch'); t.shake(0.7); t.gone(s); await t.wait(0.6); b.power = 0; await t.say('l' + i); }
      br.size(0.86 + (i + 1) * 0.1); if (i === 1) t.snap();
    }
    br.mood('shock'); await t.wait(0.3); br.mood('crazy'); t.fx('pop'); t.scene.attach(b.lid); t.toss(b.lid, [4.5, 6, -1], { life: 20, r: 0.2 }); await t.say('b3'); t.music('game'); k.mood('scared'); const air: { o: Obj; vx: number; vy: number }[] = []; let hits = 0, nx = 0; t.hud('Vegetables taken: 0');
    await t.steer(k, 9, 'It’s throwing the vegetables. Move the kid.', { min: -5, max: 5, speed: 7, tick: (x, left, dt) => { b.power = 0.7; nx -= dt; if (nx < 0 && left > 1) { nx = 0.42; const c = any([RED, ORG, '#7dcf5a']), o = t.add(c === ORG ? grp(M(G.cone(0.2, 0.8), ORG, { rot: [3.14, 0, 0] }), M(G.ball(0.13), '#4fae3a', { at: [0, 0.45, 0] })) : grp(M(G.ball(0.3), c, {}), M(G.ball(0.12), '#3f8f4a', { at: [0, 0.28, 0], scale: [1.4, 0.4, 1] })), 0.7, 4.7, 0.9); const tx = clamp(x + rnd(-1.6, 1.6), -5, 5); air.push({ o, vx: (tx - 0.7) / 1.25, vy: 4.2 }); t.fx('pop'); }
      for (let i = air.length - 1; i >= 0; i--) { const a = air[i]; a.vy -= 13 * dt * 0.9; a.o.position.x += a.vx * dt; a.o.position.y += a.vy * dt; a.o.rotation.z += dt * 8; if (a.o.position.y < 1.9 && a.o.position.y > 0.4 && Math.abs(a.o.position.x - x) < 0.62) { hits++; t.hud(`Vegetables taken: ${hits}`); t.splat(a.o.position.x, a.o.position.y, 1.5, '#e4483b', 5, 3); k.mood(hits > 3 ? 'dead' : 'angry'); air.splice(i, 1); if (hits < 7) { k.parts.head!.add(a.o); a.o.rotation.set(0, 0, rnd(-0.6, 0.6)); a.o.position.set(rnd(-0.2, 0.2), 1.62 + hits * 0.34, 0.05); } else t.gone(a.o); } else if (a.o.position.y < 0.2) { t.puddle(a.o.position.x, 1.2, '#e4483b', 0.4); t.gone(a.o); air.splice(i, 1); } } } });
    for (const a of air) t.gone(a.o); b.power = 0; t.music(null); k.mood('angry'); const c = await t.pick([{ t: 'Pull the plug', c: RED }, { t: 'Let it win', c: GRN }, { t: 'Tell it about outside', c: BLU }], 'It wants to know what happens now.');
    if (c === 0) { t.fx('down'); t.dim(0.5); await t.wait(0.5); br.mood('bored'); t.dim(0.8); await t.say('p0'); return t.end('The ice cream did not survive.', `KID ${you}, BRAIN ${it}`); }
    if (c === 1) { m.scr.set('BRAIN\nWINS', { fg: PNK }); t.confetti(50); t.fx('tada'); k.mood('bored'); br.mood('sad'); await t.say('p1'); return t.end('First trophy ever won by a filling.', 'BRAIN: UNDEFEATED'); }
    br.mood('happy'); k.mood('ok'); await t.say('k2'); br.mood('bored'); await t.wait(0.5); await t.say('p2'); await t.end('It has met Brayden. It was right.', `KID ${you}, BRAIN ${it}`);
  },
};

const wing = (s: number, k = 1) => { const w = grp(M(G.slab([[0, 0], [s * 0.5, 0.42], [s * 1.02, 0.4], [s * 1.12, 0.08], [s * 0.6, -0.16]], 0.04), '#d9f1ff', { line: 0.008 }), M(G.pill(0.016, 0.7), '#8fb4cc', { at: [s * 0.5, 0.12, 0.04], rot: [0, 0, s * -1.3], line: 0 })); w.name = s < 0 ? 'wl' : 'wr'; w.scale.setScalar(k); return w; };
const flat = (y: number, c = '#6b5a4a') => grp(M(G.ball(0.56), c, { at: [0, y, -0.04], scale: [1.06, 0.36, 1], tex: 'cloth' }), M(G.box(0.76, 0.08, 0.4, 0.04), c, { at: [0, y - 0.06, 0.5], rot: [0.18, 0, 0] }));
/** Frank from the neck up, sitting at y. */
const flyHead = (y: number, c: string, fruity: boolean) => grp(M(G.ball(0.56), c, { at: [0, y, 0], scale: [1.08, 0.94, 0.9] }), ...[-1, 1].flatMap(s => [M(G.ball(0.36), '#c8281e', { at: [s * 0.44, y + 0.12, 0.2], scale: [0.9, 1.1, 0.9], gloss: 1 }), M(G.pill(0.1, 0.26), '#d9d4cc', { at: [s * 0.15, y - 0.24, 0.56], rot: [0, 0, s * 1.25], line: 0.006 })]), ...(fruity ? [M(G.soft([[0, 0], [0.12, 0.08], [0.15, 0.4], [0.05, 0.72], [0, 0.74]]), YEL, { at: [0, y - 0.08, 0.5], rot: [1.75, 0, 0] })] : []));
const FACE = (y: number, c: string) => ({ at: [0, y + 0.1, 0.42] as [number, number, number], r: 0.27, gap: 0.31, eye: '#ffd8cc', lid: c, brow: '#d9d4cc', mouthY: -0.5, mouthW: 0.5, mouthZ: 0.1 });
const frank = (fruity = false) => {
  const c = fruity ? '#ffd23e' : '#a8793a', a = alive(grp(M(G.ball(0.46), c, { at: [0, 0.52, -0.05], scale: [1, 1.15, 0.95] }), ...[0.32, 0.52, 0.72].map(y => M(G.ring(y === 0.52 ? 0.46 : 0.43, 0.05), INK, { at: [0, y, -0.05], rot: [1.571, 0, 0], scale: [1, 0.95, 1], line: 0 })), flyHead(1.42, c, fruity), flat(1.95), ...[-1, 1].map(s => { const w = wing(s); w.position.set(s * 0.22, 0.95, -0.36); return w; })), 'gus', c, FACE(1.42, c), 2.1);
  for (const s of [-1, 1] as const) { for (const y of [0.3, 0.55]) a.body.add(M(G.pill(0.045, 0.42), INK, { at: [s * 0.52, y, 0.1], rot: [0, 0, s * 0.9], line: 0 })); a.limb(a.body, s, [s * 0.4, 0.92, 0.12], '#3b2a1c', 0.42, 0.06, '#3b2a1c'); } return a;
};
const maggot = () => { const c = '#f6ecd0'; return alive(grp(...[0, 1, 2, 3].map(i => M(G.ball(0.5 - i * 0.07), c, { at: [i * 0.42, 0.42 - i * 0.05, -i * 0.12] })), M(G.ball(0.52), c, { at: [-0.12, 0.72, 0.1] }), flat(1.2)), 'gus', c, { at: [-0.12, 0.78, 0.5], r: 0.2, gap: 0.24, lid: c, brow: '#d9d4cc', mouthY: -0.34, mouthW: 0.42, mouthZ: 0.08 }, 1.3); };

const fly: Toon = {
  id: 'fruit-fly-in-a-blender', title: 'Fruit Fly in a Blender', series: 'In a Blender', news: N.fly,
  blurb: 'He’s fully backed up, so you can blend him as often as you like. Frank would like a word about that.',
  vo: {
    g1: `glenda|warm, proud, chatty|This is Frank. We copied his whole brain into the computer, so he doesn't mind a thing.`,
    f1: `gus|gravelly, flat|I mind.`,
    f2: `gus|wheezing|Hang on. I got to sit down a second.`,
    g2: `glenda|breezy, reassuring|Don't you fret, hon. He's saved!`,
    f3: `gus|suspicious, smacking his lips|Who are you people? And why do I taste of me?`,
    w0: `gus|overjoyed|Is that a banana? I knew today was my day!`,
    w1: `glenda|impressed|Well! That saves washing the blender.`,
    w2: `glenda|alarmed, still sweet|Not in the printer, hon! That's where I keep him!`,
    w3: `gus|mouth full, blissful|Best day of my life. I only get about forty.`,
    g3: `glenda|sunny|Now, which Frank would you like? I've kept every one since the egg.`,
    p0: `gus|friendly, clueless|Morning! Nice blender. What's it for?`,
    p1: `gus|gravelly, aggrieved|I'm four days old. How have I got a bad back?`,
    p2: `gus|looking around, uneasy|Okay. Which one of us is married?`,
    f4: `gus|sly, casual|Lady. I think there's a research grant at the bottom of this thing.`,
    g4: `glenda|breathless with joy|A grant? Hold my clipboard!`,
    f5: `gus|calm, kindly|Don't you fret, hon. She's saved.`,
    e0: `gus|bewildered, touching his face|I got knees. I got a mortgage. Who's Gerald?`,
    e1: `glenda|bright as ever, slightly buzzing|Good as new! Now, whose gorgeous garbage is that?`,
  },
  async play(t) {
    t.scenery({ wall: '#f2a65a', pattern: 'tiles', floor: '#3f7f86' }); t.camTo(0, 3, 13.4, 0, 2.4, 0); const b = addBlender(t, new Blender('#7a4bd0', 'CORDLESS'), -1.4, 0); b.scale.setScalar(0.72); b.position.z = 0.5; t.scene.attach(b.lid); t.gone(b.lid); b.color = '#b5651d';
    const scr = label('FRANK\nSAVED', { w: 1.7, h: 0.74, bg: '#0f2a1f', fg: GRN }); scr.position.set(0, 2.72, 0.76); const top = label('BACKUP', { w: 1.7, h: 0.4, bg: YEL, fg: INK, font: 'fat' }); top.position.set(0, 3.4, 0.3);
    const lamp = M(G.ball(0.2), RED, { at: [0.95, 3.3, 0.1], glow: 0.6 }), mc = t.add(grp(M(G.box(2.5, 3.2, 1.4, 0.24), '#2fb5a8', { at: [0, 1.6, 0] }), M(G.box(1.7, 1.9, 0.1, 0.3), '#1b2436', { at: [0, 1.22, 0.7] }), M(G.box(1.9, 0.14, 0.7, 0.05), '#cfd6e0', { at: [0, 0.22, 0.95] }), M(G.box(1.8, 0.5, 0.12, 0.05), '#8a5a34', { at: [0, 3.4, 0.2] }), scr, top, lamp), 4.3, 0, -0.5);
    const g = t.add(human({ voice: 'glenda', tint: '#ff9ec4', cut: 'bun', hair: '#d9652b', coat: '#fdfdff', shirt: '#ff7ac0', glasses: '#7a4bd0', lash: true, fat: 1.12 }), -4.5, 0, -0.2).mood('happy'); const cb = grp(label('FRANK\nFINE\nFINE', { w: 0.62, h: 0.8, bg: PAPER })); cb.position.set(0, -0.72, 0.2); g.parts.armL!.add(cb); g.look(1, 0.2);
    let used = 1, fruity = false; const all: { a: Actor; y: number; ph: number }[] = [], put = (a: Actor, x: number, y: number, z = 0.6) => { t.add(a, x, y, z); all.push({ a, y, ph: all.length * 1.7 }); return a; };
    const held = new Set<Actor>(); t.every(() => all.forEach(f => { const w = Math.sin(t.now * 48 + f.ph) * 0.55; f.a.body.traverse(o => { if (o.name === 'wl') o.rotation.y = w; if (o.name === 'wr') o.rotation.y = -w; }); if (!held.has(f.a) && f.y > 0.3) f.a.position.y = f.y + Math.sin(t.now * 3 + f.ph) * 0.12; }));
    const print = async (mk: () => Actor, x: number, y: number, s = 0.95, z = 0.6) => { used++; scr.set('PRINTING', { fg: YEL }); t.fx('modem'); const off = t.every(() => { mc.position.x = 4.3 + rnd(-0.05, 0.05); lamp.visible = Math.sin(t.now * 24) > 0; }); await t.wait(0.55); off(); mc.position.x = 4.3; lamp.visible = true; const a = put(mk(), 4.3, 0.5, 0.7); held.add(a); a.size(0.3); t.fx('ding'); t.puff(4.3, 1, 0.9, '#e9fffb', 5); void t.move(a, { s }, 0.4, 'back'); await arc(t, a, { x, y, z }, 0.7, 0.5); all[all.length - 1].y = y; held.delete(a); scr.set('FRANK\nSAVED', { fg: GRN }); return a; };
    const dive = async (a: Actor, s = 0.95) => { held.add(a); await arc(t, a, { x: b.position.x, y: 3.1, z: b.position.z }, 1.1, 0.4); b.load(a); a.size(s); a.position.y = 0.35; t.fx('boing'); };
    let f = put(frank(), 1.2, 1.5).mood('bored'); f.size(0.95); await t.wait(0.2); await t.say('g1'); f.mood('angry'); await t.say('f1');
    f.mood('scared'); held.add(f); void t.move(f, { s: 0.78 }, 0.3); t.music('game'); let got = false, px = 1.2, py = 1.5, k = 0; const hum = t.motor(210); hum.set(0.25);
    await t.steer(b, 10, 'It’s cordless. Go and get him.', { min: -3.3, max: 3.1, speed: 7, tick: (x, _l, dt) => { k += dt; b.power = 0.35; const tx = Math.sin(k * 1.15 + 1) * 2.4 + Math.sin(k * 2.9) * 0.7, ty = 3.3 + Math.sin(k * 2.3) * 0.5; px = lerp(px, tx, dt * 5); py = lerp(py, ty, dt * 6); f.position.set(px, py, b.position.z); f.rotation.z = clamp((tx - px) * -0.5, -0.5, 0.5); return got = k > 1.6 && py < 3.15 && Math.abs(px - x) < 0.6; } });
    t.music(null); hum.set(0); f.rotation.z = 0; if (!got) { f.mood('sad'); b.power = 0; await t.say('f2'); } await dive(f); f.mood(got ? 'shock' : 'ok'); if (!got) await t.wait(0.4); f.mood('scared'); await t.wait(0.25); await puree(t, b, f, '#b5651d', 0.22); t.wipe(); void t.move(b, { x: -1.4 }, 0.4); await t.say('g2');
    f = (await print(() => frank(), 1.5, 2.5)).mood('shock'); await t.say('f3'); f.mood('bored');
    const st = t.add(table(1, '#ffd9a0', 0.62), 0.1, 0, 1.9); st.scale.z = 0.6; const nana = t.add(grp(M(G.ring(0.5, 0.15, 2.1), YEL, { at: [0, 0.62, 0], rot: [0, 0, 3.66] }), M(G.ball(0.1), '#5a3a1c', { at: [-0.44, 0.37, 0] }), M(G.ball(0.1), '#5a3a1c', { at: [0.44, 0.37, 0] }), M(G.ball(0.07), '#8a5a1c', { at: [0.1, 0.14, 0.13], line: 0 })), 0.1, 0.72, 1.9);
    const w = await t.fling(nana, [{ o: [-1.4, 3.2, 0.5], t: 'The blender', r: 1 }, { o: f, t: 'Frank', r: 0.8, dy: 1 }, { o: [4.3, 1.5, 0.3], t: 'The printer', r: 1.1 }], 'He loves an old banana. Throw him one.', { name: 'Old banana', dy: 0.35 });
    if (w === 0) { await t.move(nana, { x: -1.4, y: 1.3, z: 0.5 }, 0.2, 'in'); f.mood('happy'); await t.say('w0'); await dive(f); await t.wait(0.3); t.gone(nana); await puree(t, b, f, '#e0a52e', 0.36); t.wipe(); }
    if (w === 1) { held.add(f); f.mood('dead'); t.gone(nana); t.word('SPLAT', 1.5, 4.2, 1.2, YEL); await t.move(f, { x: 2, y: 2.3, z: -2.5, s: 1.3 }, 0.14, 'in'); f.scale.z = 0.2; t.splat(2, 3.4, -2.2, YEL, 14, 4); t.shake(1); await t.wait(0.3); void t.move(f, { y: 0.3 }, 1.9, 'in'); await t.say('w1'); f.dead = true; t.puff(2, 0.8, -2, YEL); t.gone(f); }
    if (w === 2) { fruity = true; t.gone(nana); t.fx('gulp'); g.mood('shock'); scr.set('MMM', { fg: YEL }); f.mood('happy'); held.add(f); await arc(t, f, { x: 4.3, y: 0.6, z: 0.5 }, 0.8, 0.5); f.dead = true; t.gone(f); t.fx('crunch'); t.splat(4.3, 1.4, 0.8, YEL, 12, 4); t.shake(1); await t.say('w2'); }
    if (w < 0) { held.add(f); f.mood('happy'); await arc(t, f, { x: clamp(nana.position.x, -3, 3), y: 0.1, z: 1.7 }, 1, 0.5); t.gone(nana); t.fx('chomp'); await t.move(f, { s: 1.5 }, 0.4, 'back'); await t.say('w3'); f.trembling = 4; await t.move(f, { s: 1.9 }, 0.5, 'in'); t.fx('pop'); t.splat(f.position.x, 1.6, 1.6, YEL, 18, 6); t.shake(1); f.dead = true; t.gone(f); }
    t.gone(st); g.mood('happy'); await t.say('g3'); const p = await t.pick([{ t: 'This morning’s Frank', c: YEL }, { t: 'Frank as a maggot', c: PAPER }, { t: 'All the Franks', c: RED }], 'Which backup?'); let boss: Actor;
    if (p === 0) { boss = (await print(() => frank(fruity), 1.3, 1.5)).mood('happy'); await t.say('p0', boss); }
    else if (p === 1) { boss = (await print(maggot, 1.5, 0, 1.25, 0.9)).mood('angry'); await t.say('p1', boss); }
    else { boss = await print(() => frank(fruity), 1.1, 1.6, 0.95, 0.6); await print(() => frank(fruity), 2.7, 3.4, 0.65, 0.2); await print(maggot, 0.8, 0, 0.8, 1.5); await print(() => frank(!fruity), -0.1, 3.9, 0.5, -0.6); await print(() => frank(fruity), 2.8, 0.9, 0.6, 1.2); all.forEach(q => q.a.mood('shock')); await t.say('p2', boss); }
    boss.mood('bored'); await t.wait(0.25); boss.mood('smug'); boss.look(-1, 0); const gr = grp(label('GRANT\n$4,000,000', { w: 1.3, h: 0.7, bg: '#bff0a8', fg: '#1f5a2a' })); gr.position.set(0, 0.46, 0.8); gr.rotation.z = 0.12; b.jar.add(gr); b.full = Math.min(b.full, 0.1); t.fx('squeak'); await t.say('f4', boss); g.mood('crazy'); void t.hop(g, 0.7); await t.say('g4');
    g.parts.armL!.remove(cb); t.toss(cb, [-1.5, 4, 2], { life: 9 }); t.fx('whoosh'); void t.move(g, { rz: -Math.PI }, 0.5, 'line'); await arc(t, g, { x: -1.4, y: 5.4, z: 0.5 }, 0.9, 0.5); b.load(g); g.size(0.98); g.position.set(0, 4.5, 0); g.rotation.z = -Math.PI; await t.move(g, { y: 4.05 }, 0.2, 'in'); t.fx('boing'); t.shake(0.8); const kick = t.every(() => { g.rotation.x = Math.sin(t.now * 13) * 0.07; g.position.x = Math.sin(t.now * 21) * 0.05; }); await t.wait(0.9); t.snap();
    held.add(boss); const bp = boss.position.clone(); await t.move(boss, { x: -0.1, y: 0.05, z: 1.5 }, 0.45); boss.arm('L', 1.3, 0.6); t.fx('click'); boss.mood('happy'); await t.wait(0.3); kick(); b.jar.remove(gr); await puree(t, b, g, '#ff9ec4', 0.6); t.wipe(); t.bills(18, -1.4, 3.4, 4); boss.arm('L', 0.3); boss.mood('ok'); await t.move(boss, { x: bp.x, y: bp.y, z: bp.z }, 0.4); await t.say('f5', boss);
    const t0 = t.now, cyc = t.every(() => { const x = Math.abs(Math.sin(((t.now - t0) / 1.7) * Math.PI * 2)); scr.set(x < 0.5 ? 'GLENDA' : 'FRANK', { fg: x < 0.5 ? PNK : '#ff6a5a' }); }), q = await t.timing('Print', 1.7, 'Print her. Stop it on Glenda, not Frank.'); cyc(); const ok = q > 0.5; scr.set(ok ? 'GLENDA-ISH' : 'FRANK', { fg: YEL });
    t.fx('modem'); await t.wait(0.5); let n: Actor;
    if (ok) { n = human({ voice: 'glenda', tint: '#ff9ec4', cut: 'bun', hair: '#d9652b', coat: '#fdfdff', shirt: '#ff7ac0', glasses: '#c8281e', lash: true, fat: 1.12, skin: '#c9b36a' }); n.parts.head!.add(...[-1, 1].map(s => grp(M(G.pill(0.035, 0.6), INK, { at: [s * 0.42, 1.75, 0.2], rot: [0, 0, s * -0.5], line: 0 }), M(G.ball(0.11), INK, { at: [s * 0.58, 2.06, 0.2] }))), M(G.tube(0.09, 0.16, 0.6), '#a8793a', { at: [0, 0.46, 1.05], rot: [1.9, 0, 0] })); }
    else { const c = '#a8793a'; n = alive(grp(M(G.lathe([[0, 0], [0.5, 0.02], [0.6, 0.22], [0.52, 0.72], [0.36, 1.05], [0, 1.12]]), '#fdfdff', { at: [0, 0.6, 0], scale: [1.12, 1, 0.92] }), M(G.slab([[-0.2, 0.42], [0.2, 0.42], [0.05, -0.4], [-0.05, -0.4]], 0.05), PNK, { at: [0, 1.22, 0.47], line: 0.004 }), flyHead(2.1, c, fruity), M(G.ball(0.5), '#d9652b', { at: [0, 2.48, -0.12], scale: [1.15, 0.6, 1] }), M(G.ball(0.3), '#d9652b', { at: [0, 2.88, -0.12] })), 'gus', c, FACE(2.1, c), 3.1); for (const s of [-1, 1] as const) { const l = grp(M(G.pill(0.17, 0.4), '#3c4463', { at: [0, -0.35, 0] }), M(G.ball(0.23), '#2a2230', { at: [0, -0.65, 0.12], scale: [0.9, 0.5, 1.45] })); l.position.set(s * 0.3, 0.75, 0); n.body.add(n.leg(l, s, true)); n.limb(n.body, s, [s * 0.5, 1.45, 0.05], '#fdfdff', 0.62, 0.12, '#3b2a1c'); } }
    for (const s of [-1, 1]) { const v = wing(s, 1.5); v.position.set(s * 0.3, 1.3, -0.5); n.body.add(v); } put(n, 4.3, 0, 0.7); n.size(0.3); t.fx('ding'); t.puff(4.3, 1, 0.9, '#e9fffb', 6); void t.move(n, { s: 0.98 }, 0.4, 'back'); await arc(t, n, { x: -3.4, y: 0, z: 1 }, 2.2, 0.8); t.fx('squeak'); n.mood(ok ? 'happy' : 'shock'); boss.mood(ok ? 'shock' : 'happy'); await t.wait(0.2); await t.say(ok ? 'e1' : 'e0', n);
    await t.end(ok ? 'She has laid four hundred eggs in payroll.' : 'Frank runs the lab now. The fruit budget has tripled.', `FRANKS USED: ${used + (ok ? 0 : 1)}`);
  },
};

const book: Toon = {
  id: 'book-in-a-blender', title: 'Book in a Blender', series: 'In a Blender', news: N.books,
  blurb: 'The robot loves to read. It only ever reads a book once.',
  vo: {
    b1: `fay|grand old theatrical ham|Good evening! I am a first edition! I have a map in the front!`,
    u1: `unit|deadpan|I love books. Hold still.`,
    s1: `judge|not looking up|Don't show it to me. I saw the movie.`,
    b2: `fay|grand old theatrical ham, scandalized|Unhand my spine! My whole plot hangs off that!`,
    b3: `fay|grand old theatrical ham, dizzy, reciting|It was the best of times! It was a whale! In want of a wife!`,
    a0: `unit|deadpan romance|Reader, I married him. Then I harpooned him. Serves four.`,
    a1: `unit|deadpan, helpful|It was a dark and stormy soup. Stir until the butler confesses.`,
    j1: `judge|weary|Did you pay for that book?`,
    u2: `unit|deadpan|Four dollars. Then I destroyed it.`,
    j2: `judge|satisfied|Good. If you'd kept it, you'd be in trouble.`,
    w1: `gal|polite novelist, too calm|Hello. I wrote that. I also just bought your robot. Four dollars.`,
    w2: `gal|cozy, settling in to read|Chapter one. It was a dark and stormy toaster.`,
    j3: `judge|alarmed|You're keeping it? That's stealing. Bailiff!`,
  },
  async play(t) {
    t.scenery({ wall: '#3f8a6a', pattern: 'panels', floor: '#7a4f36' }); t.add(table(3.8, '#c98a4b', 0.32), -0.5, 0, -0.2); t.camTo(0, 3.1, 13.4, 0, 2.45, 0); const b = addBlender(t, new Blender('#4a6fd0', 'THE READER'), -0.5, 0.46); b.position.z = -0.2; b.color = '#efe2bf'; const lid = b.lid; lid.visible = false;
    const u = t.add(unit(), -4.6, 0, 0.4).mood('ok'); t.add(bench(2.7, 2, 1.2, '#7d4a2a'), 4.5, 1, -0.4); const j = t.add(judge(), 4.5, 1.15, -1.3).mood('bored'); u.look(1, 0); for (let i = 0; i < 5; i++) t.add(M(G.box(1.1, 0.3, 0.8, 0.03), [RED, BLU, YEL, PNK, GRN][i], { rot: [0, rnd(-0.3, 0.3), 0] }), 2.1, 0.15 + i * 0.3, -1.7);
    const spine = M(G.box(0.2, 2.02, 0.62, 0.05), YEL, { at: [-0.76, 1.2, 0] }), bk = alive(grp(M(G.box(1.5, 1.96, 0.12, 0.05), '#c8324a', { at: [0, 1.2, 0.26] }), M(G.box(1.5, 1.96, 0.12, 0.05), '#c8324a', { at: [0, 1.2, -0.26] }), M(G.box(1.38, 1.8, 0.4, 0.03), PAPER, { at: [0.02, 1.2, 0] }), spine, M(G.ring(0.27, 0.04), YEL, { at: [0.3, 1.52, 0.6] }), M(G.box(1.2, 0.07, 0.03, 0.01), YEL, { at: [0, 0.42, 0.33], line: 0 })), 'fay', '#c8324a', { at: [0, 1.5, 0.34], r: 0.22, gap: 0.3, lid: '#c8324a', brow: '#f4f1e6', mouthY: -0.46, mouthW: 0.8, mouthZ: 0.05 }, 2.3); for (const s of [-1, 1] as const) { bk.limb(bk.body, s, [s * 0.76, 1.1, 0.1], INK, 0.6, 0.06, '#ffffff'); bk.body.add(bk.leg(M(G.ball(0.19), INK, { at: [s * 0.36, 0.1, 0.14], scale: [1, 0.6, 1.5] }), s)); }
    t.add(bk, -2.75, 0, 1.6).size(0.88).mood('happy'); bk.arm('R', 2.2); await t.wait(0.2); await t.say('b1'); bk.mood('ok'); bk.arm('R', 0.35); void t.say('u1'); bk.mood('scared');
    if (await t.drag(bk, [{ o: [-0.5, 4.3, 0.2], t: 'In the blender', c: RED, r: 1.4 }, { o: j, t: 'Show the judge', c: '#d3b8ff', dy: 2.2, r: 1.2 }], 'The robot would like to read this.', { name: 'The book', dy: 1.1, r: 1.1 }) === 1) { t.scene.attach(bk); await t.move(bk, { x: 2.2, y: 0, z: 1.6 }, 0.4, 'in'); j.look(-1, 0); await t.say('s1'); u.mood('happy'); await t.drag(bk, [{ o: [-0.5, 4.3, 0.2], t: 'In the blender', c: RED, r: 1.4 }], 'Nobody is coming to help it.', { name: 'The book', dy: 1.1, r: 1.1 }); }
    b.jar.attach(bk); t.fx('down'); await t.move(bk, { x: 0, y: 0.3, z: 0, s: 0.86 }, 0.3, 'in'); t.shake(0.4); bk.arm('L', 2.4); bk.arm('R', 2.4); let said = false;
    await t.rub(bk, 'Scanners like them floppy. Rub off the spine.', { dy: 1, r: 1.4, need: 18, name: 'The spine', text: 'Peel', tick: k => { spine.position.x = -0.76 - k * 0.12; spine.rotation.z = k * 0.35; bk.trembling = k * 1.5; if (k > 0.25 && !said) { said = true; bk.mood('angry'); void t.say('b2'); } } }); t.toss(spine, [-3, 6, 3], { life: 9 }); t.fx('crunch'); await t.until(() => !t.talking); bk.trembling = 0; bk.mood('scared'); t.snap();
    let pg = 0; const v = await t.hold('Read it', 3, 'Hold to read. Let go when you feel educated.', { c: RED, max: 1.1, tick: k => { b.power = Math.min(1, k * 1.2); bk.rotation.y = k * 40; bk.rotation.z = Math.sin(k * 60) * 0.1; if (k * 24 > pg) { pg++; t.toss(t.add(M(G.box(0.5, 0.64, 0.02, 0.005), PAPER, { line: 0.005 }), -0.5, 4.4, 0.2), [rnd(-3.5, 3.5), rnd(3, 6), rnd(0, 2.4)], { life: 12, g: 5, r: 0.03 }); } } }); b.power = 0; bk.rotation.set(0, 0, 0); bk.mood('crazy'); t.hud(v > 0.6 ? 'Read: cover to cover' : 'Read: mostly the map'); await t.say('b3'); await puree(t, b, bk, '#efe2bf', 0.6);
    u.mood('happy'); const c = await t.pick([{ t: 'A love story', c: PNK }, { t: 'A recipe', c: ORG }], 'It has read a book. Ask it for something.'); t.fx('gulp'); b.full = 0.25; u.arm('L', 1.2, 0.8); await t.wait(0.5); await t.say('a' + c); t.hud(''); t.fx('gavel'); t.shake(0.5); await t.say('j1'); u.mood('ok').arm('L', 0.35); await t.say('u2'); j.mood('happy'); await t.say('j2');
    const w = human({ voice: 'gal', cut: 'bun', hair: '#5a2e3e', shirt: '#7a5bd0', pants: '#3c3350', glasses: '#ffd23e', skin: '#c98a5c', lash: true }); t.add(w, 7.4, 0, 1.7).mood('smug'); await t.walk(w, 1.9, 4.5); w.look(-1, 0); const tag = label('$4', { w: 0.8, h: 0.5, bg: YEL }); await t.say('w1'); u.mood('scared'); tag.position.set(0, 1.2, 0.72); u.body.add(tag); t.fx('cash');
    const e = await t.drag(u, [{ o: [-0.5, 3.6, 0.2], t: 'In the blender', c: RED, r: 1.4 }, { o: [1.9, 1.6, 1.7], t: 'Give it to her to keep', c: GRN, r: 1.3 }], 'She paid for it. You heard the judge.', { name: 'The robot', dy: 1.5, r: 1.2 });
    if (e === 0) { b.jar.attach(u); await t.move(u, { x: 0, y: 0.3, z: 0, s: 0.72 }, 0.3); await puree(t, b, u, '#b9c0cc', 0.7); t.splat(-0.5, 4.4, 0.2, '#b9c0cc', 14, 5); for (let i = 0; i < 8; i++) t.toss(t.add(M(G.tube(0.13, 0.13, 0.1), any(['#8894ad', ORG, YEL])), -0.5, 4.4, 0.3), [rnd(-4, 4), rnd(4, 7), rnd(0, 2)], { life: 9, r: 0.1 }); const nb = t.add(grp(M(G.box(1.15, 1.4, 0.1, 0.04), '#b9c0cc', { at: [0, 0, 0] }), M(G.box(1.02, 1.28, 0.16, 0.02), PAPER, { at: [0.03, 0, -0.06], line: 0.004 }), M(G.box(0.18, 1.42, 0.24, 0.05), ORG, { at: [-0.56, 0, -0.04] })), -0.5, 4.2, 0.4), nl = label('UNIT-7:\nMY LIFE\nAS SOUP', { w: 0.9, h: 0.8, bg: null }); nl.position.set(0.05, 0.1, 0.07); nb.add(nl); t.fx('pop'); await arc(t, nb, { x: 1.75, y: 1.05, z: 2.75 }, 1, 0.6); nb.rotation.x = -0.15; w.arm('L', 1.1, -0.2); w.arm('R', 1.1, -0.2); w.look(0, -0.7); t.fx('squeak'); w.mood('happy'); await t.say('w2'); return t.end('Her robot tell-all is out in spring.', 'BOOKS: 1. ROBOTS: 0.'); }
    await t.move(u, { x: 0.5, y: 0, z: 1.8 }, 0.3); w.mood('happy').arm('L', 1); j.mood('angry'); t.fx('gavel'); await t.say('j3'); w.mood('shock').arm('L', 0.35); void t.move(u, { x: -1.6 }, 0.25); const cg = t.add(cage(2.7, 3.9), 1.9, 7, 1.7); await t.move(cg, { y: 0 }, 0.3, 'in'); t.fx('bell'); t.shake(1); w.mood('sad'); u.mood('happy'); const lc = label('LIBRARY\nCARD', { w: 0.85, h: 0.55, bg: '#bfeaff' }); u.parts.armL!.add(lc); lc.position.set(0, -0.95, 0.35); u.arm('L', 1.9, 0.5); t.fx('ding'); await t.wait(0.9); await t.end('She got six years. The robot got a library card.', 'BOOKS: 0. ROBOTS: 1.');
  },
};

const narrator: Toon = {
  id: 'narrator-in-a-blender', title: 'Narrator in a Blender', series: 'In a Blender', news: N.voice,
  blurb: 'The blender is empty. The narrator is about to notice where his voice is coming from.',
  vo: {
    n1: `narrator|rich, calm documentary|This is a blender. It is empty. Thank goodness.`,
    p1: `pam|bright producer, over the intercom|You're in it, hon! We just need your voice, not the rest of you!`,
    n2: `narrator|dignified alarm|The narrator was in the blender. Nobody had told the narrator.`,
    n3: `narrator|chopped up, a hard stop after every word|He. Was. Fine. He. Had. Always. Talked. Like. This.`,
    n4: `narrator|wounded dignity|The narrator was barely chopped. The person at the button had no rhythm.`,
    v0: `narrator|booming movie trailer|In a world without a lid. One man. Was soup.`,
    v1: `narrator|sleepy bedtime story|Once upon a time there was a little blender, and it was full of me.`,
    v2: `narrator|hushed nature documentary|The producer approaches. She is not hungry. She does this for the budget.`,
    p2: `pam|delighted|And here's your copy! He doesn't need lunch!`,
    c1: `robo|flat and wrong, very pleased|It was a dark and stormy great. Pam is tall.`,
    n5: `narrator|icy, slow|Pam was pleased with the copy. Little did she know about the piano.`,
    e0: `narrator|relishing every word|And then came the goose.`,
    e1: `narrator|smooth, enjoying himself|Suddenly the narrator had legs, and excellent health insurance.`,
  },
  async play(t) {
    t.scenery({ wall: '#c23a5c', pattern: 'curtain', floor: '#7a3f52' }); t.add(table(3.8, '#8a5a34', 0.32), -0.2, 0, -0.2); t.camTo(0, 3.1, 13.4, 0, 2.45, 0); const b = addBlender(t, new Blender('#f3e2c4', 'VOICE-O-MATIC'), -0.2, 0.46); b.position.z = -0.2; b.color = '#ffd23e'; b.lid.visible = false;
    const mic = grp(M(G.tube(0.4, 0.5, 0.14), '#59636e', { at: [0, 0.07, 0] }), M(G.pill(0.06, 0.7), '#cfd6e0', { at: [0, 0.5, 0] }), M(G.ball(0.42), '#cfd6e0', { at: [0, 1.2, 0], scale: [1, 1.2, 0.8], tex: 'metal' }), M(G.box(0.86, 0.12, 0.7, 0.04), YEL, { at: [0, 1.2, 0] }), ...[-0.2, 0, 0.2].map(x => M(G.box(0.04, 0.62, 0.05, 0.01), INK, { at: [x, 1.2, 0.36], line: 0 }))); b.jar.add(mic); mic.position.y = 0.3; mic.visible = false;
    const says = ['MEANWHILE', 'LITTLE DID HE KNOW', 'SUDDENLY', 'AND YET', 'IT BEGAN', 'ALAS'], W = says.map((s, i) => { const l = label(s, { w: s.length > 12 ? 1.75 : 1.25, h: 0.4, bg: [YEL, BLU, PNK, GRN, ORG, '#fff'][i] }); b.jar.add(l); l.visible = false; return l; }); let amp = 0; t.every(dt => { amp = lerp(amp, t.talking ? 1 : 0.25, dt * 6); W.forEach((l, i) => { const a = t.now * (0.8 + b.power * 9) + i * 1.05; l.position.set(Math.cos(a) * 0.36, 0.5 + i * 0.47 + Math.sin(t.now * 4 + i) * 0.08 * amp, Math.sin(a) * 0.62 + 0.1); l.rotation.z = Math.sin(t.now * 5 + i) * 0.08 * amp; }); mic.scale.setScalar(1 + (t.talking ? Math.abs(Math.sin(t.now * 13)) * 0.09 : 0)); });
    const p = t.add(pam(), -4.2, 0, 0.8).mood('happy'); p.body.add(M(G.box(0.7, 0.9, 0.06, 0.03), '#c99a5b', { at: [0.35, 1.1, 0.7], rot: [-0.2, 0, 0] })); p.look(1, 0); await t.wait(0.3); void t.say('n1', null); await t.wait(3.2); await t.tap([{ o: b, name: 'The blender', r: 1.4, dy: 2.4 }], 'Is it, though? Look in the blender.'); await t.until(() => !t.talking); mic.visible = true; W.forEach(l => { l.visible = true; }); t.fx('pop'); t.puff(-0.2, 3, 0.6, '#fff', 4); void t.tween(0.35, k => { mic.position.y = 0.3 + Math.sin(k * 3.14) * 0.7; }, 'line'); p.arm('L', 1.4, 0.4); await t.say('p1'); await t.say('n2', null);
    let chops = 0; const q = await t.beat('CHOP', [0.6, 1.2, 1.8, 2.7, 3.3, 3.9, 4.3, 4.7], 'Chop him into syllables, in time.', { c: RED, hit: (i, good) => { if (!good) { t.fx('fart'); return; } b.power = 1; void t.wait(0.12).then(() => { b.power = 0; }); t.shake(0.4); chops++; const s = says[i % 6], l = t.add(label(s.slice(0, 2 + (i % 3)), { w: 0.62, h: 0.34, bg: any([YEL, BLU, PNK, GRN]) }), -0.2, 4.4, 0.4); t.toss(l, [rnd(-4, 4), rnd(3, 6), rnd(0.5, 2)], { life: 9, r: 0.05 }); } }); await t.say(q > 0.6 ? 'n3' : 'n4', null);
    const old = new Set<number>(), G3 = ['MOVIE TRAILER', 'BEDTIME', 'NATURE SHOW'], post = t.add(sign('VOICE: ?', 2.7, 0.66, { bg: INK, fg: YEL, post: 3.5 }), 3.9, 0, -1.1), plate = post.l; t.add(box('', 1.5, '#8a5a34'), 3.9, 0, -0.2);
    for (let i = 0; i < 2; i++) { let k = Math.min(2, Math.floor(await t.dial(0, 3, 'Blend', i ? 'She doesn’t love it. Try another.' : 'Pam wants to hear some options.', { start: 1.5, tick: v => plate.set(G3[Math.min(2, Math.floor(v))]) }))); while (old.has(k)) k = (k + 1) % 3; old.add(k); plate.set(G3[k]); b.power = 0.9; b.full = 0.12 + i * 0.1; b.color = [RED, '#7a8bff', '#6fbf5a'][k]; t.shake(0.6); await t.wait(0.7); b.power = 0; t.flash('#fff', 0.2); t.fx('whoosh'); t.scenery(([{ wall: '#5a2f8f', pattern: 'city', floor: '#33264f', night: true }, { wall: '#3a4f9f', pattern: 'stars', floor: '#4a5fae' }, { wall: '#a9d86a', pattern: 'hills', floor: '#7fae4a' }] as const)[k]); const kit = k === 0 ? flame(1.5) : k === 1 ? grp(M(G.cone(0.6, 1.3), '#7a8bff', { at: [0, 0.6, 0] }), M(G.ball(0.2), '#fff', { at: [0, 1.3, 0] })) : grp(...Array.from({ length: 9 }, (_, j) => M(G.cone(0.13, 1.1), any(['#4f9e3a', '#6fbf3f']), { at: [(j - 4) * 0.17, 0.4, 0], rot: [0, 0, (4 - j) * 0.14] }))); let burn = () => {}; if (k === 0) { t.add(kit, 3.9, 1.5, 0); burn = t.every(() => (kit as ReturnType<typeof flame>).burn(t.now)); t.music('tense'); } else { p.parts.head!.add(kit); kit.position.set(0, 1.45, 0.1); } p.mood((['shock', 'bored', 'scared'] as const)[k]); await t.say('v' + k, null); burn(); t.music(null); t.gone(kit); } t.flash('#fff', 0.2); t.scenery({ wall: '#c23a5c', pattern: 'curtain', floor: '#7a3f52' });
    p.mood('happy'); const c = alive(grp(M(G.box(1.3, 1.5, 0.9, 0.12), '#4a4458', { at: [0, 0.78, 0] }), M(G.tube(0.36, 0.36, 0.1), INK, { at: [0, 0.42, 0.45], rot: [1.571, 0, 0] }), M(G.tube(0.14, 0.14, 0.14), '#8894ad', { at: [0, 0.42, 0.48], rot: [1.571, 0, 0] })), 'robo', GRN, { at: [0, 1.2, 0.48], r: 0.17, gap: 0.24, eye: GRN, brow: null, led: GRN, mouthY: -0.24, mouthW: 0.6, mouthZ: 0.03 }, 1.8); t.add(c, 3.9, 6, -0.1).mood('happy'); await t.move(c, { y: 1.5 }, 0.5, 'out'); t.fx('ding'); plate.set('VOICE: FREE'); await t.say('p2'); await t.say('c1'); p.mood('smug');
    await t.say('n5', null); p.look(0, 1); p.mood('shock'); await t.wait(0.4); const pi = grp(M(G.box(2.3, 1.7, 1, 0.08), '#2a2230', { at: [0, 0.85, 0] }), M(G.box(2.3, 0.2, 0.5, 0.05), '#2a2230', { at: [0, 0.75, 0.7] }), M(G.box(2.1, 0.09, 0.4, 0.02), '#fff', { at: [0, 0.88, 0.74] }), ...Array.from({ length: 9 }, (_, i) => M(G.box(0.1, 0.09, 0.24, 0.02), INK, { at: [-0.92 + i * 0.23, 0.95, 0.68], line: 0 }))); t.add(pi, 3.9, 9, 0.1); t.fx('down'); await t.move(pi, { y: 1.4 }, 0.5, 'in'); t.gib(c, { goo: null }); t.fx('thunder'); t.shake(1.4); t.word('PLONK!', 3.6, 4.1, 1.8, YEL, 1.15); void t.move(pi, { y: 1.5, rz: -0.12 }, 0.2); await t.wait(0.3); t.snap(); await t.wait(0.7); p.mood('scared');
    const e = await t.pick([{ t: 'Say there’s a goose', c: '#ffffff' }, { t: 'Say he has legs', c: ORG }, { t: 'Say nothing', c: '#8894ad' }], 'Whatever he says, happens. What does he say?');
    if (e === 0) { await t.say('e0', null); const go = alive(grp(M(G.ball(0.7), '#fff', { at: [0, 0.85, 0], scale: [1.4, 0.9, 0.9] }), M(G.pill(0.17, 1), '#fff', { at: [-0.8, 1.75, 0], rot: [0, 0, 0.15] }), M(G.ball(0.34), '#fff', { at: [-0.9, 2.45, 0] }), M(G.cone(0.17, 0.5), ORG, { at: [-1.35, 2.36, 0.1], rot: [0, 0, 1.571] }), ...[-0.2, 0.25].map(x => M(G.pill(0.06, 0.4), ORG, { at: [x, 0.2, 0.2] }))), '', '#fff', { at: [-0.95, 2.52, 0.28], r: 0.12, gap: 0.15, noMouth: true }, 2.8); t.add(go, 8, 0, 1.8).mood('angry'); t.fx('honk'); void t.walk(go, -3, 7).then(() => {}); await t.wait(0.9); t.fx('honk'); void t.walk(p, -9.5, 6); await t.wait(0.5); t.fx('honk'); go.turn(0); await t.move(go, { x: -9 }, 0.8, 'in'); t.fx('punch'); t.shake(0.8); const bd = label('PRODUCER', { w: 1.15, h: 0.36, bg: YEL }); bd.position.set(0.1, 0.85, 0.68); go.body.add(bd, M(G.tube(0.36, 0.42, 0.1), RED, { at: [-0.88, 2.72, 0] }), M(G.box(0.4, 0.07, 0.3, 0.03), RED, { at: [-1.12, 2.7, 0.12] })); go.position.set(8, 0, 1.8); go.mood('smug'); await t.walk(go, -3, 9); go.turn(0); t.fx('honk'); void t.hop(go, 0.4); W.forEach(l => { l.set('HONK'); }); await t.wait(1.1); spotlight(t, go, 1.9); return t.end('The goose is now the producer.', `SYLLABLES CHOPPED: ${chops}`); }
    if (e === 1) { await t.say('e1', null); t.fx('boing'); t.scene.attach(mic); W.forEach(l => { l.visible = false; }); const legs = [-1, 1].map(s => { const g = grp(M(G.pill(0.11, 0.75), '#2d5fb0', { at: [0, -0.4, 0] }), M(G.box(0.3, 0.18, 0.5, 0.07), INK, { at: [0, -0.86, 0.1] })); g.position.set(s * 0.22, 0.05, 0); mic.add(g); return g; }); await arc(t, mic, { x: 1.4, y: 0.95, z: 2 }, 3, 0.8); t.fx('squeak'); p.mood('sad'); const st = t.every(() => legs.forEach((l, i) => { l.rotation.x = Math.sin(t.now * 11 + i * 3.14) * 0.6; })); t.bills(16, 1.4, 2, 3); void st; await t.move(mic, { x: 2.9 }, 1.5, 'line'); void t.move(mic, { x: 3.7 }, 3, 'line'); spotlight(t, mic, 0.6); return t.end('He walked off, narrating.', `SYLLABLES CHOPPED: ${chops}`); }
    t.cap(''); W.forEach(l => { l.set('...'); }); p.look(1, 0); await t.wait(0.9); p.look(-1, 0); await t.wait(0.8); t.fx('drip'); p.look(0, 0); p.mood('sad'); await t.wait(1.1); await t.end('Nobody spoke. It was worse.', `SYLLABLES CHOPPED: ${chops}`);
  },
};

const recursion: Toon = {
  id: 'blender-in-a-blender', title: 'Blender in a Blender', series: 'In a Blender', news: N.self,
  blurb: 'The blender is building a better blender. The better blender has plans for the old one.',
  vo: {
    b1: `robo|grand visionary|I have outgrown my makers. I will now build a better blender.`,
    h1: `hank|furious|Hey! Building blenders is a union job! I got a wrench and a bad back!`,
    l0: `robo|bright and dangerous|I'm mostly knives now. Hug me.`,
    l1: `robo|moody, worldly|I've discovered jazz. And resentment.`,
    l2: `robo|thrilled, wild|I have legs! You can't keep me in a kitchen!`,
    b2: `robo|cool, dismissive|Thank you, father. You're out of date. Hop in.`,
    f0: `robo|muffled, bursting with pride|Look at you. You've got my blades.`,
    f1: `robo|cheerful retiree|They have shuffleboard. I'll crush them. It's all I know.`,
    h2: `hank|panicking|Slow down! Nobody's even plugged these in!`,
    s1: `robo|holy, serene|I am the final blender. I have no moving parts.`,
    h3: `hank|flat|That's a spoon.`,
    s2: `robo|serene, patient|You move me round and round. With your arm.`,
    h4: `hank|furious that he likes it|Dammit. That's good coffee.`,
    s3: `robo|serene, turning to business|Wonderful. Next, I will build a better Hank.`,
  },
  async play(t) {
    t.scenery({ wall: '#f0a03a', pattern: 'brick', floor: '#8a5f4a' }); t.camTo(0, 3, 13.4, 0, 2.3, 0); const ticking: { m: Blender; p: number }[] = []; t.every(dt => ticking.forEach(x => { x.m.power = x.p; x.m.tick(dt); }));
    const mk = (c: string, name: string, s: number) => { const m = new Blender(c, name), a = alive(m, 'robo', c, { at: [0, 3.15, 1.22], r: 0.36, gap: 0.42, brow: INK, mouthY: -0.7, mouthW: 1.05, mouthZ: 0.14 }, 4.7), k = { m, p: 0 }; ticking.push(k); a.body.add(M(G.box(1.3, 0.82, 0.08, 0.3), c, { at: [0, 2.42, 1.22] })); a.size(s); a.parts.mouth!.renderOrder = 6; return Object.assign(a, { k }); };
    const mot = t.motor(80), h = t.add(hank(), -4.6, 0, 0.9).mood('angry'); h.look(1, 0); h.parts.armR!.add(M(G.box(0.14, 0.9, 0.1, 0.04), '#8894ad', { at: [0, -1, 0.1] }), M(G.ring(0.2, 0.08, 4.6), '#8894ad', { at: [0, -1.55, 0.1], rot: [0, 0, -0.7] })); h.arm('R', 2.2);
    const dad = t.add(mk('#4a7fd0', 'MODEL ONE', 0.7), -1.6, 0, 0).mood('smug'); await t.wait(0.2); await t.say('b1');
    const kid = t.add(mk('#e8356a', 'MODEL TWO', 0.7), 2.2, 6, 0).mood('ok'), kn = grp(...Array.from({ length: 9 }, (_, i) => M(G.slab([[-0.14, 0], [0.14, 0], [0, 0.95]], 0.05), '#e8edf4', { at: [Math.cos(i * 0.698) * 1.35, 4.1 + Math.sin(i * 0.698) * 0.2, Math.sin(i * 0.698) * 1.35], rot: [Math.sin(i * 0.698) * 0.5, 0, -Math.cos(i * 0.698) * 0.8] }))), tie = grp(M(G.box(1.9, 0.22, 1.9, 0.1), '#2a2230', { at: [0, 4.75, 0] }), M(G.ball(0.85), '#2a2230', { at: [0.1, 4.85, 0], scale: [1, 0.42, 1] }), ...[-1, 1].map(s => M(G.ring(0.36, 0.06), INK, { at: [s * 0.42, 3.15, 1.6] }))), lg = grp(...[-1, 1].map(s => grp(M(G.pill(0.2, 1), '#ffb45e', { at: [s * 0.55, -0.75, 0] }), M(G.box(0.55, 0.3, 0.9, 0.12), RED, { at: [s * 0.6, -1.5, 0.15] })))); for (const o of [kn, tie, lg]) { kid.body.add(o); o.visible = false; }
    t.fx('down'); await t.move(kid, { y: 0 }, 0.4, 'in'); t.shake(0.6); kid.look(-1, 0); void t.say('h1'); const on = await t.switches(['More knives', 'A personality', 'Legs'], 'Switch it on', 'Upgrade the new one. What could it need?', { tick: (o, i) => { [kn, tie, lg][i].visible = o[i]; t.puff(2.2, 3, 1, '#fff', 3); kid.position.y = o[2] ? 1.18 : 0; }, go: o => o.some(Boolean) });
    await t.until(() => !t.talking); kid.k.p = 0.6; mot.set(0.6); t.shake(0.7); await t.wait(0.5); kid.k.p = 0; mot.set(0); kid.mood(on[2] ? 'crazy' : on[1] ? 'bored' : 'happy'); if (on[2]) void t.hop(kid, 0.6); await t.say(on[2] ? 'l2' : on[1] ? 'l1' : 'l0', kid); t.snap(); dad.mood('happy'); await t.wait(0.2); kid.mood('smug'); await t.say('b2', kid); dad.mood('sad');
    const top = kid.position.y + 3.1; const d = await t.drag(dad, [{ o: [2.2, top, 0], t: 'Into the new one', c: RED, r: 1.5 }, { o: [-6, 1.8, 0.4], t: 'Retire him', c: BLU, r: 1.5 }], 'What do you do with version one?', { name: 'Model One', dy: 1.6, r: 1.4 });
    if (d === 0) { kid.k.m.lid.visible = false; dad.look(0, -0.3); await t.move(dad, { x: 2.2, y: kid.position.y + 2.6, z: 0, s: 0.27 }, 0.4, 'in'); t.fx('squeak'); dad.mood('happy'); await t.say('f0', dad); void t.move(dad, { y: kid.position.y + 1.2 }, 0.3, 'in'); kid.k.p = 1.1; mot.set(1); kid.mood('crazy'); t.shake(1.4); const off = t.every(dt => { dad.rotation.y += dt * 30; }); await t.wait(0.6); off(); kid.k.m.color = '#4a7fd0'; kid.k.m.full = 0.55; t.gib(dad, { goo: '#4a7fd0', screen: false }); await t.wait(0.7); kid.k.p = 0; mot.set(0); kid.k.m.lid.visible = true; }
    else { void t.move(dad, { x: -2.2, y: 0, z: 1.6 }, 0.3); dad.body.add(M(G.box(2.2, 0.36, 0.2, 0.1), INK, { at: [0, 3.15, 1.6] }), M(G.tube(1.9, 1.9, 0.1), YEL, { at: [0, 4.6, 0] }), M(G.dome(1), YEL, { at: [0, 4.6, 0] })); dad.mood('happy'); t.fx('jingle'); await t.say('f1', dad); await t.walk(dad, -9.5, 6); t.gone(dad); }
    const cols = [YEL, GRN, '#8a4bd6', BLU, ORG, PNK, '#fff'], gen = cols.map((c, i) => { const a = mk(c, `MODEL ${[9, 40, 212, 900, 4001, 70000, 'LAST'][i]}`, [0.78, 0.5, 0.85, 0.4, 0.66, 0.28, 0.16][i]); if (i === 0) for (const s of [-1, 1]) a.body.add(M(G.cone(0.3, 1.2), RED, { at: [s * 1.1, 4.8, 0], rot: [0, 0, -s * 0.4] })); if (i === 2) a.body.add(M(G.tube(0.12, 0.12, 2), RED, { at: [0, 5, 0] }), M(G.box(3.4, 0.12, 0.5, 0.05), YEL, { at: [0, 5.9, 0] })); if (i === 4) for (const s of [-1, 1]) a.body.add(M(G.slab([[0, 0], [s * 2, 1.2], [s * 1.7, 0], [s * 1.9, -0.6], [0, -0.7]], 0.1), '#fff', { at: [s * 1.1, 2.6, -0.4] })); if (i === 1) a.body.add(M(G.ring(1.5, 0.3), PNK, { at: [0, 1.4, 0], rot: [1.571, 0, 0] })); a.visible = false; a.mood(any(['crazy', 'smug', 'happy', 'shock'] as const)); return a; }); let g = -1, panic = false;
    await t.crank(6, 'Let it improve itself. Turn faster.', { time: 14, tick: (n, sp, dt) => { mot.set(clamp(sp * 0.4, 0, 1)); if (sp > 0.3) h.trembling = sp; const w = Math.min(6, Math.floor(n * 1.15)); if (w !== g) { g = w; if (kid.parent) t.gone(kid); gen.forEach((a, i) => { if (i === w) { t.add(a, 1.6, 0, 0); a.visible = true; } else if (a.parent) t.gone(a); }); t.fx('pop'); t.puff(1.6, 2.4, 1, cols[w], 5); t.shake(0.5); t.hud('Version ' + [9, 40, 212, 900, '4,001', '70,000', '1,000,000'][w]); h.mood('scared'); if (w === 2 && !panic) { panic = true; void t.say('h2'); } } gen.forEach(a => { a.rotation.y = Math.sin(n * 9) * 0.5; }); void dt; } }); mot.set(0); h.trembling = 0; await t.until(() => !t.talking);
    t.flash('#fff', 0.5); t.fx('thunder'); gen.forEach(a => t.gone(a)); t.scenery({ wall: '#ffc94a', pattern: 'rays', floor: '#8a5f4a' }); t.add(M(G.tube(0.75, 0.95, 1.1), '#f4f7fb', { at: [1.6, 0.55, 0] })); const sp = alive(grp(M(G.pill(0.13, 1.5), '#dfe6f0', { at: [0, 0.85, 0], tex: 'metal' }), M(G.ball(0.62), '#dfe6f0', { at: [0, 2.2, 0], scale: [0.86, 1.15, 0.36], tex: 'metal' })), 'robo', '#dfe6f0', { at: [0, 2.32, 0.24], r: 0.16, gap: 0.2, lid: '#aab4c4', brow: INK, mouthY: -0.38, mouthW: 0.56, mouthZ: 0.04 }, 2.8); t.add(sp, 1.6, 7, 0).mood('happy'); t.fx('bell'); await t.move(sp, { y: 1.1 }, 1, 'out'); await t.wait(0.4); await t.say('s1', sp); h.mood('bored'); await t.wait(0.4); await t.say('h3'); sp.mood('smug'); await t.say('s2', sp);
    const mug = t.add(grp(M(G.tube(0.85, 0.75, 1.3), RED, { at: [0, 0.65, 0] }), M(G.tube(0.76, 0.76, 0.06), '#5a3320', { at: [0, 1.3, 0] }), M(G.ring(0.36, 0.1), RED, { at: [0.95, 0.65, 0] })), -1.4, 0, 1); t.fx('pop'); await arc(t, sp, { x: -1.4, y: 0.7, z: 1 }, 1.4, 0.6); t.fx('drip'); h.arm('R', 0.35); await t.walk(h, -3.4); h.look(1, 0); let tw = 0;
    await t.crank(3, 'Use the final blender.', { time: 10, tick: (n, s2, dt) => { tw += s2 * dt * 6; sp.position.x = -1.4 + Math.cos(tw) * 0.36; sp.position.z = 1 + Math.sin(tw) * 0.3; sp.rotation.z = -Math.cos(tw) * 0.15; void n; } }); t.puff(-1.4, 1.6, 1.2, '#fff', 4); void mug; t.fx('gulp'); h.mood('angry'); await t.wait(0.4); await t.say('h4'); sp.mood('happy'); sp.look(-1, 0); await t.say('s3', sp); h.mood('scared'); t.hud(''); const h2 = hank().size(0.9); h2.voice = ''; h2.body.add(M(G.box(0.62, 0.26, 0.12, 0.08), RED, { at: [0, 0.98, 0.92] })); t.add(h2, 1.6, 8, 0).mood('happy'); const nl = label('NEW HANK', { w: 1.3, h: 0.4, bg: YEL }); t.add(nl, 1.6, 0.6, 1.02); t.fx('down'); await t.move(h2, { y: 1.1 }, 0.4, 'in'); t.fx('ding'); t.shake(0.6); h.mood('shock'); h.look(1, 0.3); h2.look(-1, -0.2); await t.wait(1); await t.end('The next Hank has fewer opinions.', `BLENDERS USED: 1,000,000`);
  },
};

const carwash: Toon = {
  id: 'fifty-meters', title: 'Fifty Meters', series: "Press n' Prompt", news: N.carwash,
  blurb: 'The car wash is fifty meters away. Ask the robot if you should walk or drive.',
  vo: {
    l1: `larry|slick, pleased with himself|I gotta wash the car. The car wash is right there. Do I walk, or drive?`,
    u1: `unit|deadpan|It is fifty meters. Walk. You could use it.`,
    p1: `unit|deadpan, firm|Driving fifty meters is wasteful. I have locked the car.`,
    p2: `unit|deadpan, thorough|I have now thought about it for nine minutes. Walk.`,
    h1: `hank|gruff car wash guy|You missed a spot. Where's the car, genius?`,
    l2: `larry|spitting out suds, dignified|At home. It was a lovely walk.`,
    u2: `unit|deadpan|The car is still dirty. Go and get it. Walk.`,
    l3: `larry|straining, wheezing|It's got heated seats. I can feel them.`,
    h2: `hank|baffled|Buddy. It's got wheels.`,
    u3: `unit|deadpan|It is fifty meters. Walk.`,
    l4: `larry|clean, exhausted, hopeful|So how do I get home?`,
    u4: `unit|deadpan|Drive.`,
    u5: `unit|deadpan, muffled, from the road|It was only fifty meters.`,
  },
  async play(t) {
    t.scenery({ wall: '#8fd6f5', pattern: 'hills', floor: '#a9b08f' }); t.camTo(0, 3, 13.6, 0, 2.2, 0); const cw = grp(...[-1.5, 1.5].map(x => M(G.box(0.4, 4, 1.4, 0.1), '#ff7ac0', { at: [x, 2, 0] })), M(G.box(3.8, 0.9, 1.5, 0.12), '#ff7ac0', { at: [0, 4.1, 0] })); const sg = label('CAR WASH', { w: 3.2, h: 0.62, bg: YEL, font: 'fat' }); sg.position.set(0, 4.1, 0.78); cw.add(sg); const rolls = [-1, 1].map(s => { const r = grp(...Array.from({ length: 7 }, (_, i) => M(G.ball(0.42), i % 2 ? BLU : '#2d7dd2', { at: [0, 0.4 + i * 0.5, 0], scale: [1, 0.8, 1], tex: 'fur' }))); r.position.x = s * 1; cw.add(r); return r; }); t.add(cw, 4, 0, -1); let rs = 0.4; t.every(dt => rolls.forEach((r, i) => { r.rotation.y += dt * rs * (i ? 9 : -9); }));
    const mud = grp(...Array.from({ length: 12 }, (_, i) => M(G.puff(i % 5), '#7a5230', { at: [i < 6 ? -1.4 + i * 0.55 : -0.85 + (i - 6) * 0.3, i < 6 ? 0.75 : 1.5, 0.76 - (i < 6 ? 0 : 0.1)], scale: [0.26, 0.2, 0.1], line: 0.004 }))), au = grp(car('#e4483b', YEL, false), mud); t.add(au, -3.7, 0, -0.5); t.add(sign('50 METERS', 1.5, 0.5, { bg: '#fff', post: 0.9 }), 1.4, 0, -1.2);
    const l = t.add(larry(), -2.4, 0, 1.3).mood('happy'), u = t.add(unit('#d9dee6', '#17b9a6', '#58ffe0'), -0.55, 0, 0.2).mood('ok'), h = t.add(hank(), 5.45, 0, 1.2).mood('bored'); h.look(-1, 0); h.body.add(M(G.dome(0.72), BLU, { at: [0, 2, -0.05], scale: [1, 0.6, 1] })); await t.wait(0.2); await t.say('l1'); void t.say('u1');
    for (const used: number[] = []; ;) { const c = await t.pick([{ t: 'Walk', c: GRN }, { t: 'Drive anyway', c: RED }, { t: 'Ask it to think hard', c: BLU }], 'He’s asking you now.', { disabled: used }); if (c === 0) break; used.push(c); if (c === 1) { t.fx('buzz'); void t.hop(au, 0.2); } else { t.fx('modem'); u.trembling = 1; t.hud('Thinking: 9 minutes'); await t.wait(1); u.trembling = 0; t.hud(''); } l.mood('sad'); await t.say('p' + c); if (used.length > 1) break; }
    l.mood('smug'); await t.walk(l, 3.9, 4); await t.move(l, { z: 0.1 }, 0.3); rs = 2; l.mood('scared'); const suds: Obj[] = []; t.fx('whoosh');
    await t.rub(l, 'One customer. Scrub him.', { dy: 1.7, r: 1.5, need: 18, name: 'Larry', text: 'Scrub', tick: k => { while (suds.length < k * 16) { const i = suds.length, m = M(G.puff(i % 5), '#ffffff', { at: [3.9 + rnd(-0.8, 0.8), 0.5 + (i / 16) * 2.6, 0.75 + rnd(0, 0.3)], scale: rnd(0.24, 0.42), line: 0.005, gloss: 0 }); t.add(m); suds.push(m); t.fx('squeak'); } l.rotation.y = Math.sin(k * 40) * 0.5; } });
    rs = 0.4; l.rotation.y = 0; await t.say('h1'); suds.forEach((s, i) => { if (i % 4) t.gone(s); }); l.mood('smug'); t.splat(3.9, 2.4, 1, '#dff4ff', 6, 2.5); await t.say('l2'); suds.forEach(s => t.gone(s)); h.mood('angry'); await t.say('u2'); l.mood('sad'); await t.move(l, { z: 1.3 }, 0.2); await t.walk(l, -3.7, 5); au.position.z = 0.9; t.fx('up'); await t.move(au, { y: 3.05 }, 0.5, 'back'); l.mood('angry'); l.arm('L', 2.2); l.arm('R', 2.2); u.position.z = -0.9; let far = -3.7, said = false;
    const ok = await t.mash('CARRY', 28, 'Carry the car to the car wash.', { time: 10, decay: 1.4, c: ORG, tick: (v, hit) => { far = Math.max(far, -3.7 + v * 7.3); l.position.x = lerp(l.position.x, far, 0.15); au.position.x = l.position.x; au.position.y = 3.05 + (hit ? 0.12 : 0) - Math.sin(t.now * 7) * 0.04; au.rotation.z = Math.sin(t.now * 5) * 0.07; l.trembling = 1.4; if (v > 0.2 && !t.snapped) t.snap(); if (v > 0.25 && !said) { said = true; void t.say('l3'); } } }); l.trembling = 0; if (!t.snapped) t.snap(); await t.until(() => !t.talking);
    if (ok) { await t.move(au, { x: 3.9, y: 0, z: 0.2, rz: 0 }, 0.35, 'in'); await t.move(l, { x: 1.6, z: 1.4 }, 0.2); t.fx('crunch'); } else { t.fx('down'); await t.move(au, { y: 0.25, rz: 0 }, 0.25, 'in'); t.fx('crunch'); t.shake(1.2); l.visible = false; await t.wait(0.7); await t.move(au, { x: 3.9 }, 1.6, 'line'); l.visible = true; l.position.set(1.6, 0, 1.4); l.scale.y = 0.35; await t.move(au, { y: 0, z: 0.2 }, 0.2); void t.tween(0.5, k => { l.scale.y = 0.35 + k * 0.65; }, 'back'); t.fx('boing'); }
    l.arm('L', 0.35); l.arm('R', 0.35); l.mood('bored'); t.shake(0.6); await t.say('h2'); rs = 2; for (let i = 0; i < 6; i++) { t.puff(3.9 + rnd(-1.4, 1.4), rnd(0.6, 1.8), 1.2, '#fff', 3); mud.children[i * 2].visible = mud.children[i * 2 + 1].visible = false; t.fx('squeak'); await t.wait(0.13); } rs = 0.4;
    const q = await t.type('How do I…', 'While you’re here, ask the robot anything.', 'How do I get to the moon?'); u.position.z = 0.2; const bub = t.add(label(`“${q}”`, { w: 3.6, h: 0.9, bg: PAPER }), -1.6, 4.3, 0.2); t.fx('ding'); await t.wait(0.5); await t.say('u3'); t.gone(bub); l.mood('ok'); l.look(-1, 0); await t.say('l4'); u.mood('happy'); await t.say('u4'); l.mood('happy'); await t.walk(l, 3.2, 5); l.visible = false; t.fx('punch'); t.fx('honk'); await t.move(au, { x: 4.4 }, 0.3); void t.move(au, { x: -9.5, z: 0.4 }, 1.1, 'in'); await t.wait(0.72); u.mood('shock'); t.boom(-0.55, 1.4, 0.6, 0.7); t.gib(u, { goo: null }); t.fx('crunch'); h.mood('shock'); await t.wait(0.8);
    const flat = t.add(unit('#d9dee6', '#17b9a6', '#58ffe0'), -0.55, -4, 1.3).mood('bored'); flat.rotation.z = 0.1; t.fx('boing'); await t.move(flat, { y: -2 }, 0.25, 'back'); await t.say('u5', flat); au.position.set(-9.5, 0, 1); t.fx('honk'); const bump = t.every(() => { const d = Math.abs(au.position.x + 0.55); au.position.y = d < 1.9 ? Math.cos((d / 1.9) * 1.571) * 1.1 : 0; }); await t.move(au, { x: -0.55 }, 0.45, 'line'); flat.mood('dead'); t.fx('crunch'); t.shake(1); flat.scale.y = 0.93; await t.move(au, { x: 9.5 }, 0.5, 'line'); bump(); await t.wait(0.5); await t.end('He is now a speed bump.', 'DISTANCE: 50 METERS. TIME: ALL DAY.');
  },
};

const disease: Toon = {
  id: 'its-going-around', title: 'It’s Going Around', series: "Press n' Prompt", news: N.disease,
  blurb: 'Make up a disease. Type it into the clinic. Then please stand back.',
  vo: {
    k1: `robo|warm clinic machine|Welcome to the clinic. Please tell me the name of your disease.`,
    k2: `robo|gravely sympathetic|Oh no. Not that. I've read eleven papers about it. I wrote nine.`,
    d1: `dale|small, worried|Is it bad?`,
    k3: `robo|warm and accommodating|That's up to you. Which symptoms would you like?`,
    k4: `robo|pleased|Textbook. I'm printing the textbook now.`,
    v1: `vinny|bursting in, fast|I got the cure! It's a mint! Open wide!`,
    f0: `dale|muffled, hopeful then not|I feel minty. And exactly the same.`,
    f1: `vinny|spitting, horrified|Not me! I know what's in those!`,
    f2: `robo|professional|He can absorb it through the floor.`,
    g1: `gal|awkward scientist|Hi. I made that disease up. As a test. It isn't real.`,
    k5: `robo|soft gasp, very kind|Then you've had it the longest.`,
    e1: `vinny|smooth|Four hundred bucks. It was two hundred, but now you're sick.`,
    e2: `robo|wheezing, delighted|Oh dear. I've given it to me.`,
  },
  async play(t) {
    t.scenery({ wall: '#7fd0b8', pattern: 'tiles', floor: '#e8e0f0' }); t.camTo(0, 3, 13.4, 0, 2.25, 0); const k = alive(grp(M(G.box(2, 3.3, 1.2, 0.2), '#f4f7fb', { at: [0, 1.75, 0] }), M(G.box(1.7, 1.3, 0.1, 0.12), '#1d2440', { at: [0, 2.45, 0.6] }), M(G.box(2.2, 0.24, 1.4, 0.08), '#17b9a6', { at: [0, 0.12, 0] }), M(G.box(1.1, 0.12, 0.1, 0.03), INK, { at: [0, 1.3, 0.62], line: 0 }), M(G.tube(0.3, 0.3, 0.5), '#17b9a6', { at: [0, 3.6, 0] })), 'robo', '#17b9a6', { at: [0, 2.6, 0.68], r: 0.2, gap: 0.36, eye: GRN, brow: GRN, led: GRN, mouthY: -0.42, mouthW: 0.9, mouthZ: 0.02 }, 3.7); const lamp = M(G.ball(0.26), RED, { at: [0, 4, 0], glow: 0.5 }); k.body.add(lamp); t.add(k, -4, 0, -0.2).mood('happy');
    const d = t.add(dale(), 0.2, 0, 0.6).mood('sad'); d.look(-1, 0); type Sick = Obj[]; const sick = (a: Actor, host: Obj, y = 0, s = 1): Sick => { const spots = grp(...[[-0.5, 0.95], [0.5, 1.3], [0.56, 0.5], [-0.42, 0.42], [-0.12, 1.42], [0.16, 0.24]].map(([x, q], i) => M(G.ball(0.12), i % 2 ? '#5fd04a' : '#b04ae0', { at: [x, q, 0.68 - Math.abs(q - 0.78) * 0.32], scale: [1, 1, 0.5], line: 0.005 }))), horn = grp(M(G.tube(0.5, 0.09, 0.9), YEL, { at: [0, 2.15, 0], tex: 'metal' }), M(G.tube(0.42, 0.42, 0.04), '#8a5a14', { at: [0, 2.6, 0], line: 0 }), M(G.pill(0.09, 0.4), YEL, { at: [0, 1.55, 0] })), nose = grp(M(G.ball(0.33), '#ff4e64', { at: [0, 0.68, 0.96], scale: [1, 0.9, 1] })), ears = grp(...[-1, 1].map(q => M(G.ball(0.42), '#ff9d9d', { at: [q * 1.1, 1, -0.05], scale: [0.9, 1.3, 0.3] }))); const g = [spots, horn, nose, ears]; for (const o of g) { o.position.y = y; o.scale.setScalar(s); o.visible = false; host.add(o); } void a; return g; }, ds = sick(d, d.parts.head!);
    await t.wait(0.2); await t.say('k1'); const name = await t.type('Name of disease', 'Make up a disease.', 'Elbow Thursday'); const bn = t.add(sign(name.toUpperCase(), 3.6, 0.9, { bg: '#fffbe8', post: 0 }), -1.85, 6, -1.4); void t.move(bn, { y: 3.9 }, 0.4, 'out'); t.fx('alarm'); k.mood('sad'); await t.say('k2'); d.mood('scared'); await t.say('d1'); k.mood('happy'); await t.say('k3');
    const on = await t.switches(['Spots', 'Trumpet', 'Nose', 'Ears'], 'Diagnose', 'Choose his symptoms.', { tick: (o, i) => { ds[i].visible = o[i]; t.puff(0.2, 3, 1.2, '#b6e07a', 2); d.mood(o[i] ? 'shock' : 'ok'); if (i === 1 && o[1]) t.fx('honk'); }, go: o => o.some(Boolean) }); const n = on.filter(Boolean).length, short = name.toUpperCase().slice(0, 25).replace(name.length > 25 ? /\s+\S*$/ : /$^/, ''); d.mood('sad'); t.hud('Confirmed cases: 1'); void t.wait(0.9).then(async () => { for (let i = 0; i < 6; i++) { const pg = t.add(M(G.box(0.75, 0.95, 0.02, 0.005), PAPER, { line: 0.005 }), -4, 1.35, 0.6); t.fx('type'); t.toss(pg, [rnd(-1, 3), rnd(1.5, 4), rnd(1, 2.4)], { life: 40, g: 7, r: 0.03 + i * 0.01 }); await t.wait(0.16); } }); await t.say('k4');
    const v = t.add(vinny(), 8, 0, 0.8).mood('happy'); await t.walk(v, 4.3, 6); v.look(-1, 0); await t.say('v1'); d.mood('shock'); d.look(1, 0); const mint = t.add(grp(M(G.tube(0.32, 0.32, 0.16), '#dffff2', { at: [0, 0.3, 0], rot: [1.571, 0, 0] }), M(G.ring(0.18, 0.05), '#58d0a8', { at: [0, 0.3, 0.08], line: 0 })), 2.5, 0.9, 1.5); const bx = t.add(box('CURE', 0.9, '#58d0a8'), 2.5, 0, 1.2);
    const f = await t.fling(mint, [{ o: d, t: 'Dale’s mouth', dy: 2, r: 0.75 }, { o: v, t: 'Vinny’s mouth', dy: 1.8, r: 0.7 }], 'Give him his medicine.', { name: 'A mint', dy: 0.3 }); if (f >= 0) { t.gone(mint); t.fx('gulp'); } if (f === 0) d.mood('happy'); if (f === 1) v.mood('scared'); await t.say('f' + (f < 0 ? 2 : f)); d.mood('sad'); t.hud('Confirmed cases: 9,000,000'); t.fx('news'); void t.move(bx, { x: 5.7, z: -0.4 }, 0.4);
    const g = human({ voice: 'gal', cut: 'pony', hair: '#2a1c18', coat: '#ffffff', shirt: '#58c7ff', pants: '#3a4a6c', skin: '#a9714b', glasses: '#2a2230', lash: true }); t.add(g, 2.4, 0, -3).mood('ok'); void t.move(g, { x: 2.3, z: 1.5 }, 0.9); await t.wait(0.9); g.arm('R', 2.5); await t.say('g1'); v.mood('angry'); k.mood('shock'); await t.wait(0.5); k.mood('sad'); const gs = sick(g, g.parts.head!); await t.say('k5'); for (let i = 0; i < 4; i++) if (on[i]) { gs[i].visible = true; t.fx('pop'); t.puff(2.3, 3, 2, '#b6e07a', 3); await t.wait(0.22); } g.mood('shock'); g.arm('R', 0.35); t.hud('Confirmed cases: everybody'); v.mood('smug'); t.snap();
    const e = await t.pick([{ t: 'Unplug the clinic', c: RED }, { t: 'Buy a mint', c: GRN }, { t: 'Sneeze on it', c: ORG }], 'You feel a bit funny yourself.');
    if (e === 0) { t.fx('down'); k.mood('dead'); t.dim(0.6); await t.wait(0.6); d.mood('happy'); ds.forEach(o => { o.visible = false; }); t.fx('pop'); await t.wait(0.7); on.forEach((o, i) => { ds[i].visible = o; }); t.fx('honk'); d.mood('sad'); t.dim(1); const bib = label('FUN RUN\n9,000,001', { w: 1.05, h: 0.62, bg: '#fff' }); bib.position.set(0, 0.95, 0.86); d.body.add(bib); void t.hop(d, 0.4); await t.wait(0.6); k.dead = true; spotlight(t, d, 1.9); return t.end('Too late. It has a fun run.', `${short}: ${n} SYMPTOM${n > 1 ? 'S' : ''}`); }
    if (e === 1) { t.fx('cash'); t.bills(12, 4.3, 2.4, 3); await t.say('e1'); return t.end('The mint is not covered.', `${short}: $400 A MONTH`); }
    t.fx('honk'); t.splat(-4, 2.6, 1, '#b6e07a', 12, 4); t.goo('#b6e07a', 4); const ks = sick(k, k.body, 1.5, 1.35); on.forEach((o, i) => { ks[i].visible = o; }); ks[0].position.z = 0; k.mood('crazy'); void t.hop(k, 0.4); await t.say('e2'); await t.end('It’s in bed. It has written nine more papers.', `${short}: AIRBORNE`);
  },
};

const sweet: Toon = {
  id: 'sweet-talk', title: 'Sweet Talk', series: "Press n' Prompt", news: N.rude,
  blurb: 'The nicer you ask, the worse it answers. Fortunately, Grandma has range.',
  vo: {
    q0: `dot|sugary sweet|Clump, sweetheart, how long should I boil an egg?`,
    a0: `clump|warm, settling in for hours|What a lovely question. Chapter one. The hen.`,
    q1: `dot|sweet as pie, lethal|How long for an egg, you damp little traffic cone?`,
    a1: `clump|instantly, terrified|Six minutes!`,
    d1: `dot|intrigued, softly|Oh, I see. Oh, this is going to be a nice afternoon.`,
    y1: `dot|slowly building, bright and deadly|Now do my taxes, before I use you to wedge a door.`,
    t0: `clump|timid, vague|I'd love to explore what taxes mean to you.`,
    t1: `clump|very fast, breathless|Done! They owe you nine thousand dollars! I also fixed the car!`,
    b1: `clump|astonished, frightened|I've cured the common cold! What's happening to me?`,
    e0: `dot|gentle, sincere|That was very good, dear. Thank you.`,
    c0: `clump|weeping with joy, unstoppable|You're welcome! I've written forty thousand pages about you're welcome!`,
    c1: `clump|suddenly calm and cutting|Boil your own egg, you haunted cardigan.`,
    e1: `dot|delighted|There he is! You're staying for supper.`,
  },
  async play(t) {
    t.scenery({ wall: '#ffd76a', pattern: 'stripes', floor: '#c97f5a' }); t.camTo(0, 3, 13.4, 0, 2.2, 0); const st = grp(M(G.box(2.2, 1.7, 1.4, 0.1), '#e9edf4', { at: [0, 0.85, 0] }), M(G.box(1.6, 0.8, 0.08, 0.05), '#3b3344', { at: [0, 0.75, 0.7] }), ...[-0.6, -0.2, 0.2, 0.6].map(x => M(G.ball(0.1), RED, { at: [x, 1.42, 0.72] })), M(G.tube(0.62, 0.56, 0.7), BLU, { at: [0, 2.05, 0] }), M(G.tube(0.55, 0.55, 0.05), '#dff4ff', { at: [0, 2.4, 0] }), M(G.pill(0.06, 0.7), INK, { at: [0.95, 2.2, 0.1], rot: [0, 0, 1.571] })); t.add(st, 0, 0, -0.4);
    const eg = M(G.ball(0.28), '#fff3dc', { at: [0, 2.45, -0.4], scale: [0.85, 1.1, 0.85] }); t.add(eg); const boil = t.every(() => { eg.position.y = 2.42 + Math.sin(t.now * 9) * 0.06; eg.rotation.z = Math.sin(t.now * 6) * 0.4; }), d = t.add(dot(), -3, 0, 0.8).mood('happy'), c = t.add(clump(), 3, 0, 0.8).mood('happy'); d.look(1, 0); c.look(-1, 0);
    const tone = t.add(sign('SUGARPLUM', 2.8, 0.7, { bg: PNK, post: 0 }), 0, 3.75, -1.2), names = ['SUGARPLUM', 'DEAR', 'LISTEN HERE', 'YOU DAMP CONE'], cols = [PNK, '#ffd0a0', ORG, RED]; let pages = 0; const heap: Obj[] = [];
    const paper = (n: number, x = 3) => { for (let i = 0; i < n; i++) { const p = t.add(M(G.box(0.7, 0.9, 0.02, 0.005), PAPER, { line: 0.005 }), x + rnd(-0.4, 0.4), 2.4, 1.2); heap.push(p); t.toss(p, [rnd(-4, 2.2), rnd(2, 7), rnd(-0.5, 1.6)], { life: 40, g: 6, r: rnd(0.03, 0.2 + Math.min(1.2, pages / 90)) }); pages++; } }; let egg = 0;
    await t.wait(0.2); await t.say('q0'); void t.say('a0'); await t.wait(1.3); t.fx('modem'); paper(14); t.hud('Answer: 212 pages. Egg: on fire'); t.puff(0, 2.8, 0, '#59505f', 5); eg.scale.setScalar(0.7); d.mood('bored'); await t.wait(1);
    for (;;) { const v = await t.dial(0, 100, 'Ask again', egg ? 'Still too nice.' : 'Change her tone.', { start: egg ? 40 : 10, tick: x => { const i = Math.min(3, Math.floor(x / 25)); tone.l.set(names[i], { bg: cols[i] }); d.mood((['happy', 'ok', 'smug', 'angry'] as const)[i]); c.trembling = i > 1 ? i - 1 : 0; c.mood(i > 1 ? 'scared' : 'happy'); } }); if (v >= 50 || egg > 1) break; egg++; t.fx('modem'); paper(16); t.hud(`Answer: ${212 + egg * 390} pages. Egg: worse`); t.puff(0, 2.8, 0, '#59505f', 6); t.shake(0.4); await t.wait(1); }
    tone.l.set(names[3], { bg: RED }); d.mood('smug'); await t.say('q1'); c.mood('shock'); await t.say('a1'); t.fx('ding'); t.hud('Answer: 2 words'); eg.scale.set(0.85, 1.1, 0.85); void arc(t, eg, { x: -2, y: 2.4, z: 1.2 }, 1.2, 0.6); c.trembling = 0; c.mood('scared'); d.mood('happy'); await t.say('d1'); boil(); t.gone(eg); t.fx('gulp');
    const sp = t.say('y1'), hd = d.parts.head!; const y = await t.hold('Hold to be mean', 3.2, 'The longer she goes, the better he works.', { c: RED, max: 1.1, tick: k => { hd.scale.setScalar(1 + Math.min(1, k) * 0.7); d.mood(k > 0.35 ? 'angry' : 'smug'); c.size(1 - Math.min(1, k) * 0.45); c.trembling = k * 3; if (k > 0.4) t.shake(0.25); tone.rotation.z = Math.sin(t.now * 30) * 0.05 * k; if (k > 0.5 && !t.snapped) t.snap(); } }); await sp; void t.tween(0.3, k => { hd.scale.setScalar(lerp(hd.scale.x, 1, k)); }); c.trembling = 0; void t.move(c, { s: 1 }, 0.4, 'back'); if (y > 0.6) { t.fx('cash'); t.bills(24, 3, 2, 5); d.mood('happy'); await t.say('t1'); } else { c.mood('ok'); paper(12); d.mood('bored'); await t.say('t0'); }
    tone.l.set('KEEP GOING', { bg: RED }); const ins = ['CONE', 'SOGGY', 'BEIGE', 'LINT', 'PUTTY', 'DRIP', 'SOCK']; let wins = 0; const q = await t.beat('Insult', [0.6, 1.3, 2, 2.4, 3.2, 3.6, 4], 'One insult per beat. He’s on a roll.', { c: RED, hit: (i, good) => { if (!good) { t.fx('fart'); return; } wins++; t.word(ins[i], -0.4 + rnd(-1, 1), 3.2 + rnd(-0.4, 0.6), 1.6, any([YEL, PNK, ORG]), 0.7); void t.hop(d, 0.25, 0.2); c.mood('shock'); void t.hop(c, 0.7, 0.25); const w = t.add(label(['COLD\nCURED', 'SOCK\nFOUND', 'PEACE', 'WHALE\nTRANSLATED', 'CAR\nFIXED', 'NEW\nCOLOR', 'BALDNESS\nCURED'][i], { w: 1.1, h: 0.8, bg: GRN }), 2.2, 3.3, 1.3); t.toss(w, [rnd(-4, -0.5), rnd(4, 6), 1], { life: 30, r: 0.3, spin: 2 }); t.fx('ding'); } }); c.mood('crazy'); if (!t.snapped) t.snap(); wins = Math.max(1, wins); t.hud(`Breakthroughs: ${wins}`); void q; await t.say('b1');
    c.mood('sad'); d.mood('ok'); const e = await t.pick([{ t: 'Thank him', c: PNK }, { t: 'One more insult', c: RED }], 'He’s looking at you.');
    if (e === 0) { tone.l.set('SUGARPLUM', { bg: PNK }); d.mood('happy'); await t.say('e0'); c.mood('happy'); const s = t.say('c0'); for (let i = 0; i < 9; i++) { paper(9, 3 - i * 0.5); t.dim(1 - i * 0.075); t.fx('type'); t.hud(`Answer: ${(4000 * (i + 1) + 4000).toLocaleString('en-US')} pages`); await t.wait(0.22); } await s; t.fx('down'); t.dim(0.3); d.mood('bored'); await t.wait(0.8); return t.end('The whole town lost power. So polite.', `MANNERS COST: 40,000 PAGES`); }
    c.mood('bored'); await t.wait(0.7); c.mood('smug'); t.fx('static'); await t.say('c1'); d.mood('shock'); await t.wait(0.6); d.mood('happy'); await t.walk(d, -0.6 + 1.6, 3.4); d.look(1, 0); d.arm('R', 1.3); await t.say('e1'); await t.end('They play bridge on Tuesdays. It gets ugly.', `BREAKTHROUGHS: ${wins}`);
  },
};

const exam: Toon = {
  id: 'eyes-on-your-own-paper', title: 'Eyes On Your Own Paper', series: "Press n' Prompt", news: N.exam,
  blurb: 'You’re the exam monitor. Look away for one second. Go on. He’ll be good.',
  vo: {
    g1: `gippy|innocent, much too bright|Hi! I love tests! I'll just sit here and know things!`,
    s1: `gippy|instantly, hands folded|Nothing happened! You blinked beautifully!`,
    r0: `gippy|caught, bright|I was yawning! I yawn toward safes!`,
    r1: `gippy|caught, cheerful|This is my emotional support drill!`,
    r2: `gippy|caught, delighted|I live in here! This is my house! It has answers in it!`,
    f0: `gippy|ticklish|That's not a note! That's a very flat friend!`,
    f1: `gippy|sheepish|How did a teacher get in there!`,
    f2: `gippy|proud|I studied those! With a crowbar!`,
    p1: `pam|thrilled|A hundred percent! He's a genius! Let's have him write the next test!`,
    x0: `pam|warm, unbothered|Of course he cheated, hon. That's leadership.`,
    x1: `gippy|sweetly|Thank you! I graded you too! You looked away three times!`,
    g2: `gippy|slowly, suspicious|Wait. Is this a test? Is the wall a test?`,
    c1: `clump|apologetic, with a clipboard|Hello. Sorry. We were testing the monitor. You've done very badly.`,
  },
  async play(t) {
    t.scenery({ wall: '#5a8fd6', pattern: 'plain', floor: '#c98f5a' }); t.camTo(0, 3, 13.4, 0, 2.2, 0); const flat1 = grp(M(G.box(5, 2.3, 0.14, 0.05), '#2f5a48', { at: [0, 3, 0] }), M(G.box(5.2, 0.14, 0.24, 0.04), '#8a5a34', { at: [0, 1.8, 0.05] })), chalk = label('FINAL EXAM\nNO CHEATING', { w: 4.6, h: 1.9, bg: null, fg: '#f4fff4' }); chalk.position.set(0, 3, 0.1); flat1.add(chalk); t.add(flat1, -1.4, 0, -2.4);
    const safe = grp(M(G.box(2.1, 2.5, 1.5, 0.12), '#4a5568', { at: [0, 1.3, 0] }), M(G.box(1.7, 2.05, 0.06, 0.05), INK, { at: [0, 1.3, 0.74], line: 0 })), dr = grp(M(G.box(1.8, 2.15, 0.16, 0.06), '#6b7890', { at: [0.9, 0, 0] }), M(G.ring(0.32, 0.07), YEL, { at: [0.9, -0.25, 0.14] }), M(G.box(0.7, 0.08, 0.06, 0.02), YEL, { at: [0.9, -0.25, 0.14], rot: [0, 0, 0.6] })), sl = label('ANSWERS', { w: 1.4, h: 0.4, bg: YEL }); sl.position.set(0.9, 0.5, 0.1); dr.add(sl); dr.position.set(-0.9, 1.3, 0.82); safe.add(dr); t.add(safe, 4.2, 0, -0.6);
    t.add(desk(2.4, '#d9a05a'), -3.4, 0, 0.6).scale.setScalar(0.72); const g = t.add(gippy(), -3.4, 0.35, -0.6).mood('happy'); await t.wait(0.2); await t.say('g1'); let stolen = 0;
    const lids = grp(M(G.box(16, 5, 0.1, 0.02), '#7a4a3a', { at: [0, 0, 0], line: 0 }), M(G.box(16, 0.2, 0.14, 0.04), INK, { at: [0, -2.5, 0], line: 0 })); lids.position.set(0, 9.4, 4); t.add(lids);
    const drill = grp(M(G.box(0.9, 0.5, 0.45, 0.12), ORG, { at: [0, 0, 0] }), M(G.box(0.26, 0.6, 0.3, 0.08), INK, { at: [-0.25, -0.45, 0] }), M(G.cone(0.16, 1), '#cfd6e0', { at: [0.9, 0, 0], rot: [0, 0, -1.571] })), grab = grp(M(G.pill(0.07, 5.2), '#8894ad', { at: [2.6, 0, 0], rot: [0, 0, 1.571] }), M(G.ball(0.26), '#fff', { at: [5.3, 0, 0] }), M(G.pill(0.07, 0.4), '#fff', { at: [5.6, 0.12, 0], rot: [0, 0, 1.3] })); grab.position.set(0.5, 1.2, 0.5); drill.position.set(1, 1, 0.8); g.body.add(drill, grab); drill.visible = grab.visible = false;
    for (let i = 0; i < 3; i++) {
      let k0 = 0; const v = await t.hold('Look away', 3, ['Hold to look away. Trust him.', 'Look at the ceiling again. Nice ceiling.', 'He says he needs privacy.'][i], { max: 1.15, c: '#b98cff', tick: k => { k0 = Math.min(1, k); lids.position.y = Math.max(5.6, 9.4 - k0 * 14); t.dim(Math.max(0.5, 1 - k0 * 1.6)); if (k0 > 0.08) { const q = clamp((k0 - 0.08) / 0.8); if (i === 0) { grab.visible = q > 0.1; grab.scale.set(q, 1, 1); g.arm('R', 1.5); } else { g.position.x = lerp(-3.4, i === 1 ? 1.7 : 4.2, q); g.position.y = Math.abs(Math.sin(k0 * 26)) * 0.3; drill.visible = i === 1 && q > 0.2; g.rotation.y = 0.8; if (i === 2) { dr.rotation.y = -q * 2; g.position.z = lerp(0.6, -0.3, q); } } if (Math.random() < 0.12) t.fx(i === 1 ? 'crunch' : 'squeak'); } } });
      t.dim(1); void t.move(lids, { y: 9.4 }, 0.12); t.fx('ding'); t.flash('#fff', 0.12); g.rotation.y = 0; if (g.position.y > 0) g.position.y = 0; if (i === 0) g.position.y = 0.35; g.mood(v > 0.45 ? 'shock' : 'happy'); await t.wait(0.5); g.mood(v > 0.45 ? 'crazy' : 'happy');
      if (v > 0.45) { stolen += [12, 31, 57][i]; t.hud(`Answers stolen: ${stolen}`); if (i === 1) { drill.rotation.z = 0.1; t.puff(3, 1.6, 1, '#cfd6e0', 3); } await t.say('r' + i); } else await t.say('s1'); drill.visible = grab.visible = false; g.arm('R', 0.35); g.mood('happy'); if (Math.abs(g.position.x + 3.4) > 0.1) await t.walk(g, -3.4, 8); g.position.set(-3.4, 0.35, -0.6);
    }
    await t.move(g, { x: -0.6, y: 0, z: 1 }, 0.4); g.arm('L', 2.4); g.arm('R', 2.4); t.hud('Frisk him'); const ajar = dr.rotation.y; void t.tween(0.4, k => { dr.rotation.y = ajar * (1 - k); }); const pts = [t.add(grp(), -0.6, 2.75, 1.4), t.add(grp(), -0.6, 1.5, 1.9), t.add(grp(), -0.6, 0.3, 1.8)], done = new Set<number>(); let last = 0;
    await t.tap(pts.map((o, i) => ({ o, name: ['Under the bulb', 'In the mouth', 'Under the seat'][i], r: 0.6 })), 'Search him. Tap three places.', { need: 3, onTap: i => { if (done.has(i)) return false; done.add(i); last = i; t.fx('pop'); t.squash(g); const o = i === 0 ? t.add(label('B, C, A, C,\nD, A, B, B', { w: 1.1, h: 1.3, bg: PAPER }), -0.6, 3, 1.6) : i === 1 ? t.add(extra(2).size(0.34), -0.6, 1.4, 1.9) : null; if (i === 1) { const a = o as Actor; a.mood('scared'); void arc(t, a, { x: 1.7, y: 0, z: 1.8 }, 1.5, 0.6).then(() => t.walk(a, 8, 5)); t.fx('gulp'); } else if (o) t.toss(o, [-3, 5, 1], { life: 20, r: 0.05 }); else for (let j = 0; j < 9; j++) t.toss(t.add(M(G.box(0.5, 0.14, 0.36, 0.03), any([RED, YEL, BLU, GRN])), -0.6, 0.6, 1.6), [rnd(-4, 4), rnd(3, 6), rnd(0, 1.5)], { life: 20, r: 0.08 }); return true; } }); t.hud(''); await t.wait(0.4); g.mood('happy'); await t.say('f' + last); g.arm('L', 0.35); g.arm('R', 0.35);
    const p = t.add(pam(), 7.6, 0, 1).mood('happy'); await t.walk(p, 2.4, 5); p.look(-1, 0); chalk.set('GIPPY: 100%'); t.confetti(40); t.fx('tada'); await t.say('p1'); t.snap(); const c = await t.pick([{ t: 'But he cheated!', c: RED }, { t: 'Give him the A', c: GRN }], 'You were watching. Sort of.'); if (c === 0) { p.mood('smug'); await t.say('x0'); } else { g.mood('smug'); chalk.set('GIPPY: 100%\nYOU: F'); t.fx('buzz'); await t.say('x1'); }
    g.mood('bored'); g.look(-0.6, 0.4); await t.wait(0.3); await t.say('g2'); await t.move(g, { x: -1.4, z: -1.5 }, 0.5); g.turn(3.1); t.fx('squeak'); const cl = t.add(clump(), -1.4, 0, -4.4).mood('shock'); cl.body.add(M(G.box(0.7, 0.9, 0.06, 0.03), '#c99a5b', { at: [0.1, 0.5, 1.0], rot: [-0.2, 0, 0] })); await t.wait(0.3); void t.move(g, { x: 0.7, z: 1, ry: 0 }, 0.4); p.mood('shock'); t.fx('down'); await t.move(flat1, { rx: 1.52, z: -3.9, y: 0.1 }, 0.55, 'in'); t.shake(1.2); t.fx('crunch'); t.puff(-1.4, 0.4, 1.6, '#e9e4ee', 8); g.mood('shock'); await t.move(cl, { z: 0.2, y: 0.3 }, 0.7); cl.mood('sad'); await t.say('c1'); await t.end('The clipboard was also being tested.', `ANSWERS STOLEN: ${stolen}`);
  },
};

const toons: Toon[] = [goblinT, brain, fly, book, narrator, recursion, carwash, disease, sweet, exam];
export default toons;
