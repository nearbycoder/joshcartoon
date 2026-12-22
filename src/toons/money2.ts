// The paper money: people buying, selling, insuring and tipping things that may not be there.
import * as THREE from 'three';
import { G, M, any, clamp, flat, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, bear, brick, clump, dale, dot, hank, human, judge, larry, pam, santa, timmy, tort, unit, vinny, zane } from '../engine/actors';
import { bag, box, desk, door, phone, sign, toaster } from '../engine/props';
import type { Stage, Toon } from '../engine/stage';
import type { News } from './news';

const S = 'Big Money' as const, INK = '#1b1022', RED = '#e2231a', GRN = '#7dff6b', YEL = '#ffd23e', ORG = '#ff8a1f', CREAM = '#fffaf0';
const N = {
  shoes: ['A struggling sneaker company announces it is an AI company now. Its stock jumps over 400% in a day'],
  nothing: ['A lab with about two dozen people and no product is valued at $6 billion', 'https://gcn.com/san-francisco-lab-couple-dozen-staff/22780/'],
  hunch: ['An AI lab fires an employee for using its secrets to place bets on prediction markets'],
  moose: ['Insurers are getting ready to write AI out of some of the policies they sell', 'https://www.claimsjournal.com/news/national/2026/07/20/338950.htm'],
  tips: ['Robots and self-checkouts at bars and airports are asking for tips', 'https://en.sedaily.com/international/2026/08/21/robots-are-now-asking-for-tips-at-us-bars-and-airports'],
  limits: ['Paying AI subscribers say their weekly allowance shrank by about 40% overnight. The price didn’t'],
  story: ['A “thought exercise” about the year 2028 goes viral, and real stocks reportedly fall', 'https://en.wikipedia.org/wiki/The_2028_Artificial_Intelligence_Crisis'],
} as const satisfies Record<string, News>;

/** A sneaker. Toe points right. */
const shoe = (c = '#ff5a4e') => grp(M(G.box(1.1, 0.17, 0.5, 0.07), CREAM, { at: [0, 0.09, 0] }), M(G.ball(0.27), c, { at: [0.27, 0.27, 0], scale: [1.15, 0.8, 0.88] }), M(G.box(0.62, 0.5, 0.46, 0.16), c, { at: [-0.23, 0.4, 0] }), M(G.ring(0.19, 0.06), CREAM, { at: [-0.25, 0.65, 0], rot: [1.571, 0, 0], scale: [1.15, 0.9, 1], line: 0.005 }), ...[0, 1, 2].map(i => M(G.pill(0.03, 0.26), CREAM, { at: [0.05 + i * 0.11, 0.56 - i * 0.06, 0], rot: [1.571, 0, 0], line: 0.004 })));
/** Take somebody's shoes off. Big pink toes. */
const bare = (a: Actor, skin: string) => { const f: THREE.Mesh[] = []; a.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && !m.userData.ink && (m.geometry === G.ball(0.23) && (m.material as THREE.Material).userData.color === '#2a2230' || m.geometry === G.box(0.4, 0.06, 0.64, 0.03))) f.push(m); }); for (const m of f) { if (m.geometry === G.ball(0.23)) { const g = grp(M(G.ball(0.25), skin, { scale: [0.95, 0.5, 1.5] }), ...[-1, 0, 1].map(i => M(G.ball(0.1), skin, { at: [i * 0.14, 0, 0.36 - Math.abs(i) * 0.04], line: 0.005 }))); g.position.copy(m.position); m.parent!.add(g); } m.visible = false; } };

const shoes: Toon = {
  id: 'fresh-out-of-shoes', title: 'Fresh Out of Shoes', series: S, news: N.shoes,
  blurb: 'Larry’s shoe store is worth four dollars. The shoes are the problem.',
  vo: {
    l1: `larry|gloomy, then struck by an idea|Twenty years of shoes, and we're worth four dollars. We need something nobody can try on.`,
    keep: `larry|panicking|It still says shoes! It's dragging us down! Hide the shoes!`,
    drop: `larry|awed, wiping a tear|Not one word about feet. It's beautiful. Now hide the shoes.`,
    bin: `larry|overjoyed, rising|It's going up! The less we make, the more we're worth!`,
    hit: `guy|mild, a bit dazed|Ow. Oh, hey. That's my size.`,
    miss: `larry|hissing|Kick dirt on it! Say it's a cable!`,
    g1: `guy|hopeful, sincere|Hi. I walked here to buy shoes. Over gravel.`,
    l3: `larry|smooth, from up high|Sorry, pal. We're a compute company now.`,
    g2: `guy|sincerely curious|Oh, wow. What do you compute?`,
    l4: `larry|long hesitation, then small|Sizes.`,
    sold: `larry|screaming in terror|Don't ring it up! If there's a sale, they'll see how much we make!`,
    pit: `larry|muffled, from the bottom of a deep hole|Ask him if he wants laces.`,
    paper: `guy|wincing, walking carefully|They were worth a lot more when I put them on. Now I can feel the floor.`,
  },
  async play(t) {
    t.scenery({ wall: '#ffb25e', wall2: '#f59a3c', pattern: 'stripes', floor: '#4f8f96' }); t.music('lounge'); void t.camTo(0, 3.1, 15.6, 0, 2.65, 0);
    const top = t.add(label('SHOES', { w: 5.4, h: 1, bg: '#2a2436', fg: YEL, font: 'fat' }), -2.4, 5, -2.2); t.add(M(G.box(5.6, 1.2, 0.2, 0.06), '#8a5a34'), -2.4, 5, -2.35);
    for (const y of [1.1, 2.3]) t.add(M(G.box(2.7, 0.14, 0.9, 0.04), '#8a5a34'), -4.6, y, -1.5); const stock = [0, 1, 2, 3].map(i => t.add(shoe(['#ff5a4e', '#58c7ff', '#7dcf5a', '#ff7ac0'][i]), -5.2 + (i % 2) * 1.25, 1.2 + Math.floor(i / 2) * 1.2, -1.4));
    let price = 4, h = 0.3, want = 0.3; const bar = t.add(M(G.box(2, 1, 1.4, 0.05), '#46c257'), 2, 0.15, -0.3), tag = t.add(label('$4', { w: 1.5, h: 0.56, bg: INK, fg: GRN }), 2, 0.3, 0.46), l = t.add(larry(), 2, 0.3, -0.2).mood('sad');
    const set = (p: number) => { price = Math.round(p); want = clamp(0.3 + Math.log10(Math.max(1, p) / 4) * 0.86, 0.3, 2.6); tag.set('$' + price.toLocaleString('en-US')); }; let rides = true;
    const run = t.every(dt => { h = lerp(h, want, 1 - Math.exp(-dt * 5)); bar.scale.y = h; bar.position.y = h / 2; tag.position.y = Math.max(0.32, h - 0.4); if (rides) l.position.y = h; });
    void t.say('l1'); await t.wait(4.5); l.mood('smug');
    const on = await t.switches(['Shoes', 'A.I.', 'Cloud', 'Quantum'], 'Hang the sign', 'Rename the company. Watch the price.', { on: [true, false, false, false], tick: o => { top.set([o[3] && 'QUANTUM', o[2] && 'CLOUD', o[1] && 'A.I.', o[0] && 'SHOES'].filter(Boolean).join(' ') || '???'); set((4 + (o[1] ? 170 : 0) + (o[2] ? 50 : 0) + (o[3] ? 230 : 0)) / (o[0] ? 5 : 1)); t.fx(o[0] ? 'down' : 'up'); l.mood(o[0] ? 'sad' : 'crazy'); }, go: o => { if (o[1] || o[2] || o[3]) return true; t.word(o[0] ? 'STILL SHOES!' : 'CALLED WHAT?', -1, 3.2, 2.6, RED, 0.9); t.shake(0.25); return false; } });
    t.fx('tada'); t.shake(0.4); l.mood(on[0] ? 'scared' : 'happy'); await t.say(on[0] ? 'keep' : 'drop');
    t.add(M(G.box(2, 1.3, 1.2, 0.08), '#2f8f6a'), -3.9, 0.65, 1.1); t.add(M(G.box(2.1, 0.14, 1.3, 0.05), '#24704f'), -3.9, 1.32, 1.1); t.add(label('TRASH', { w: 1.2, h: 0.4, bg: CREAM }), -3.9, 0.7, 1.74); t.add(box('', 0.9), -0.7, 0, 2); const g = human({ voice: 'guy', cut: 'mop', hair: '#c9772d', shirt: '#6f5ad6', pants: '#5b7fb0', skin: '#f6cdb0' }); bare(g, '#f6cdb0'); const heard = new Set<string>();
    for (let i = 0; i < 3; i++) {
      if (i === 1) { t.add(g, 7.6, 0, 0.6).mood('happy'); await t.walk(g, 4.9, 4); } if (i === 2) { l.mood('scared'); bare(l, '#e8ae80'); t.fx('pop'); } else stock[i * 2].visible = stock[i * 2 + 1].visible = false;
      const s = t.add(shoe(i === 2 ? '#2a2230' : ['#ff5a4e', '#7dcf5a'][i]), -0.7, 0.95, 2.2); s.scale.setScalar(1.15); const r = await t.fling(s, [{ o: [-3.9, 1.5, 1.1], t: 'The trash', r: 1.1 }, ...(i ? [{ o: [4.9, 2.4, 0.8] as [number, number, number], t: 'The customer', r: 1 }] : [])], ['Throw out the inventory.', 'A customer! Hide the rest!', 'Last pair. They were Larry’s.'][i], { name: 'Fling the shoe' }), k = r === 0 ? 'bin' : r === 1 ? 'hit' : 'miss';
      if (r === 0) { t.fx('cash'); t.toss(s, [0, 3, 0], { life: 0.5, fade: true }); t.puff(-3.9, 1.6, 1.4); } else if (r === 1) { t.fx('punch'); t.word('BONK!', 4.6, 3.6, 2); g.mood('shock'); t.squash(g); t.toss(s, [-1.5, 5, 1], { r: 0.1 }); } else t.puff(s.position.x, 0.3, 2);
      set(price * (r < 0 ? 1.3 : 2.1)); l.mood(r < 0 ? 'scared' : 'crazy'); if (!heard.has(k)) { heard.add(k); await t.say(k); } else await t.wait(0.5); g.mood('happy');
    }
    await t.say('g1'); l.mood('smug'); await t.say('l3'); await t.say('g2'); l.mood('scared'); t.music(null); t.snap(); await t.wait(1.1); await t.say('l4'); const peak = price;
    const c = await t.pick([{ t: 'Sell him shoes', c: YEL }, { t: 'Sell him shares', c: GRN }], 'He has forty dollars.'); const low = (y: number, z: number) => [-1, 1].map(s => { const f = shoe('#ff5a4e'); f.rotation.y = -1.571; f.position.set(s * 0.3, y, z); f.scale.setScalar(0.8); g.body.add(f); return f; });
    if (c === 0) { low(-0.02, 0.18); t.fx('cash'); g.mood('crazy'); void t.hop(g, 0.6); l.mood('shock'); await t.say('sold'); t.fx('down'); top.set('SHOES :('); set(1); tag.set('$1'); await t.wait(0.7); t.add(new THREE.Mesh(G.tube(1.25, 1.25, 0.03), flat('#120a18')), 2, 0.02, -0.1); bar.visible = tag.visible = false; rides = false; t.fx('whoosh'); await t.move(l, { y: -4.4 }, 0.5, 'in'); t.fx('boom'); t.shake(0.9); t.puff(2, 0.4, 0.3); g.look(-1, -1); await t.wait(0.5); await t.say('pit', null); l.mood('sad'); t.fx('squeak'); await t.move(l, { y: -2.15 }, 0.6, 'back'); await t.wait(0.5); run(); await t.end('One sale. The market never forgave him.', `PEAK: $${peak.toLocaleString('en-US')}   SHOES SOLD: 1`); }
    t.fx('cash'); for (const s of [-1, 1]) { const p = label('1 SHARE', { w: 0.62, h: 0.8, bg: '#dff5d0', fg: '#2f6b34' }); p.rotation.x = -1.1; p.position.set(s * 0.3, 0.2, 0.5); g.body.add(p); } g.mood('happy'); await t.walk(g, 3.9, 2); set(price * 0.35); t.fx('down'); t.shake(0.4); l.mood('shock'); await t.wait(0.4); g.mood('sad'); await t.say('paper'); run(); await t.end('He owns nine percent of no shoes.', `PEAK: $${peak.toLocaleString('en-US')}   SHOES SOLD: 0`);
  },
};

const spoon = () => grp(M(G.pill(0.07, 0.85), '#dfe6f0', { at: [0, 0, 0], tex: 'metal' }), M(G.ball(0.26), '#dfe6f0', { at: [0, 0.68, 0], scale: [0.85, 1.2, 0.35], tex: 'metal' }), M(G.ball(0.17), '#b9c4d4', { at: [0, 0.68, 0.06], scale: [0.85, 1.2, 0.3], line: 0 }));
const nothing: Toon = {
  id: 'careful-its-nothing', title: 'Careful, It’s Nothing', series: S, news: N.nothing,
  blurb: 'The most valuable thing in tech is under this glass. Don’t let anything touch it. There isn’t an it.',
  vo: {
    z1: `zane|reverent whisper|This is it. Two years of work. Please don't breathe near it.`,
    m1: `gal|flat, unimpressed mover|There's nothing in there.`,
    z2: `zane|deeply moved|Thank you. That means a lot.`,
    v1: `vinny|gasping, ravenous|It's so clean! Nobody's ever used it! Buff it up! I wanna see my face in it!`,
    v2: `vinny|drooling|Ooh, that's good nothing. You can't get that in Ohio.`,
    v3: `vinny|sudden suspicion|Hold on. There's something in it.`,
    m2: `gal|dry|It's a spoon.`,
    v4: `vinny|heartbroken|A spoon? I know what a spoon costs!`,
    z3: `zane|trembling whisper|Somebody made a product. Get it out. Get it out of my company.`,
    eat: `vinny|choking, thrilled|I ate it! There's nothing again! I'm in for ten billion!`,
    use: `gal|mouth full, pleasantly surprised|Huh. First thing from this place that works.`,
    z4: `zane|devastated whisper|Oh, no. She's a customer.`,
    back: `zane|recovering, serene|It isn't a spoon. It's early soup.`,
  },
  async play(t) {
    t.scenery({ wall: '#7c4bc0', wall2: '#5d34a0', pattern: 'curtain', floor: '#e9b44c' }); t.music('lounge');
    const glass = grp(M(G.ball(0.86), '#dff6ff', { opacity: 0.2, at: [0, 0, 0] }), M(G.ball(0.1), YEL, { at: [0, 0.92, 0] })), cart = grp(M(G.box(2, 0.9, 1.3, 0.1), '#c8243b', { at: [0, 0.85, 0] }), M(G.box(2.15, 0.14, 1.45, 0.05), YEL, { at: [0, 1.32, 0], line: 0.006 }), M(G.box(1.5, 0.2, 1.1, 0.1), '#5a2ea0', { at: [0, 1.47, 0] }), glass, ...[-0.7, 0.7].map(x => M(G.tube(0.27, 0.27, 0.2), '#3b3344', { at: [x, 0.27, 0.62], rot: [1.571, 0, 0] }))); glass.position.y = 2.28; const plate = label('THE PRODUCT', { w: 1.6, h: 0.42, bg: '#ffe9a8' }); plate.position.set(0, 0.88, 0.67); cart.add(plate); t.add(cart, 0, 0, 0.8);
    const z = t.add(zane(), -2.7, 0, 0.2).mood('happy'), m = t.add(human({ voice: 'gal', cut: 'cap', hair: '#2d7dd2', shirt: '#3a78c9', pants: '#2a3350', skin: '#c98a5c', lash: true }), 2.6, 0, 0.2).mood('bored'); await t.say('z1'); await t.tap([{ o: glass, name: 'The glass', r: 0.95 }], 'Knock on it. Go on.', { need: 2, onTap: () => { t.fx('ding'); z.mood('shock'); z.trembling = 0.7; void t.tween(0.35, k => { const q = Math.sin(k * 14) * (1 - k); glass.rotation.z = q * 0.2; glass.scale.set(1 + q * 0.1, 1 - q * 0.1, 1); }); } }); z.trembling = 0; await t.say('m1'); z.mood('sad'); await t.say('z2');
    const v = t.add(vinny(), 8, 1.4, 0.6).mood('crazy'); t.fx('zap'); await t.move(v, { x: 4.6, y: 0.7 }, 0.6, 'out'); await t.say('v1'); let val = 1.5; const show = () => t.hud(`Valuation: $${val.toFixed(1)} billion`); show();
    let next = 0.25; await t.rub(cart, 'Polish the nothing.', { dy: 2.25, r: 1.05, need: 18, name: 'Polish the glass', text: 'Polish', tick: k => { val = 1.5 + k * 1.5; show(); if (k > next) { next += 0.25; t.fx('squeak'); const s = M(G.slab(Array.from({ length: 8 }, (_, i) => { const a = i * 0.785, r = i % 2 ? 0.25 : 1; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.04), '#ffffff', { glow: 1, line: 0.005 }), x = rnd(-0.6, 0.6), y = 2.3 + rnd(-0.4, 0.5); t.sprite(s, 0.7, q => { s.position.set(x, y, 1.8); s.scale.setScalar(0.01 + Math.sin(q * 3.14) * 0.5); s.rotation.z = q * 2; }); } } }); await t.say('v2');
    void t.walk(z, -5.2); await t.walk(m, 5.3, 4); void t.move(v, { x: 3.6, y: 2.6, z: -1.6 }, 0.4); t.music('game'); type Drop = { o: THREE.Object3D; vy: number; cash: boolean }; const drops: Drop[] = []; let in_ = 0.3, n = 0, junk = 0;
    await t.steer(cart, 9.5, 'Catch the money. Don’t let a product land in it.', { min: -3.5, max: 3.5, tick: (x, _l, dt) => {
      if ((in_ -= dt) < 0) { in_ = 0.72; const cash = n % 3 === 0, o = cash ? bag() : n % 3 === 1 ? toaster(any(['#58c7ff', '#ff7ac0'])) : phone('APP', 0.55, YEL); n++; if (n % 3 === 2) o.scale.setScalar(0.7); t.add(o, clamp(x + rnd(-2.6, 2.6), -4, 4), 6.6, 0.8); drops.push({ o, vy: -1.6, cash }); }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.vy -= dt * 3; d.o.position.y += d.vy * dt; d.o.rotation.z += dt * 1.6; if (d.o.position.y < 2.9 && d.o.position.y > 1 && Math.abs(d.o.position.x - x) < 1.15) { drops.splice(i, 1); if (d.cash) { val += 0.8; t.fx('cash'); t.bills(6, x, 3, 3); t.gone(d.o); } else { val = Math.max(0.5, val - 0.5); junk++; t.fx('crunch'); t.word('EW!', x, 4, 2.4, RED, 0.8); t.shake(0.5); z.mood('shock'); t.toss(d.o, [rnd(-4, 4), 6, 2], { r: 0.3, life: 2.6, fade: true }); } show(); } else if (d.o.position.y < 0.2) { drops.splice(i, 1); t.toss(d.o, [rnd(-2, 2), 2, -1], { r: 0.2, life: 1.5, fade: true }); } }
    } }); for (const d of drops) t.toss(d.o, [rnd(-2, 2), 1, -1], { life: 1.5, fade: true });
    t.music(null); void t.walk(z, -2.9, 5); void t.walk(m, 2.1, 5); await t.move(cart, { x: 0 }, 0.6); await t.move(v, { x: 4.05, y: 1.4, z: -0.1 }, 0.4); const s = t.add(spoon(), 0, 1.9, 0.85); s.rotation.z = -0.3; t.fx('ding'); v.mood('shock'); await t.say('v3'); m.look(-1, 0); await t.say('m2'); v.mood('sad'); t.fx('trombone'); plate.set('SPOON'); t.hud('Valuation: $1.19'); await t.say('v4'); z.mood('scared'); z.trembling = 1; t.snap(); await t.say('z3'); t.toss(glass, [-1, 6, -3], { life: 3 });
    const c = await t.drag(s, [{ o: [4.05, 3.4, 0.5], t: 'Feed Vinny', r: 1 }, { o: [2.1, 2.1, 0.9], t: 'Lend it out', r: 1 }, { o: [0, 1.9, 0.85], t: 'Put it back', r: 0.6 }], 'There is a product. Deal with it.', { name: 'The spoon', dy: 0.3, r: 0.7 }); z.trembling = 0;
    if (c === 0) { t.gone(s); t.fx('gulp'); v.mood('crazy'); t.squash(v); plate.set('THE PRODUCT'); t.hud('Valuation: $16 billion'); t.bills(40, 4.5, 3, 6); z.mood('happy'); await t.say('eat'); await t.end('Pre-spoon again.', `PRODUCTS NARROWLY AVOIDED: ${junk + 1}`); }
    if (c === 1) { const yog = grp(M(G.tube(0.3, 0.22, 0.45), '#ff7ac0', { at: [0, 0, 0] }), M(G.ball(0.26), CREAM, { at: [0, 0.22, 0], scale: [1, 0.4, 1] })); t.add(yog, 1.65, 1.3, 1.1); s.rotation.z = 0.5; m.mood('happy'); for (let i = 0; i < 2; i++) { await t.move(s, { x: 1.75, y: 1.3, z: 1.2 }, 0.22); t.fx('chomp'); await t.move(s, { x: 2.05, y: 1.75 }, 0.22); } await t.say('use'); z.mood('sad'); t.music('sad'); await t.say('z4'); await t.end('Shut down over the weekend. Too useful.', 'USERS: 1'); }
    s.position.set(0, 1.95, 0.85); z.mood('happy'); await t.say('back'); plate.set('EARLY SOUP'); t.hud('Valuation: $40 billion'); v.mood('crazy'); t.fx('cash'); t.bills(50, 0, 3.4, 7); t.confetti(40); await t.wait(0.8); await t.end('Soup is expected next year. It was also expected last year.', 'VALUATION: $40 BILLION');
  },
};

const hunch: Toon = {
  id: 'call-it-a-hunch', title: 'Call It a Hunch', series: S, news: N.hunch,
  blurb: 'You can bet on anything now. Will the anchorman get hit with a pie? You have a feeling. And a pie.',
  vo: {
    k1: `brick|booming, confident|Good evening. Tonight, nothing whatsoever will happen to me.`,
    b1: `bear|sinister, delighted whisper|You can bet on anything now. Pie in his face? Two percent. Ooh, look. You're holding a pie.`,
    self: `bear|muffled, delighted|Somebody had that at one percent! It was me!`,
    k2: `brick|dignified, through custard|This just in. Lemon.`,
    b2: `bear|gleeful, conspiratorial|You felt it coming! What a gift! What else do you feel?`,
    hair: `brick|booming, wounded|That was not my hair. That was a hat. A hat made of my hair.`,
    piano: `brick|dazed, squashed|In music news.`,
    b3: `bear|innocent, singsong|Ooh, a new one just opened. It's about you.`,
    j1: `judge|weary, dry|Two for two. You're either psychic, or you're the one with the pie.`,
    psy: `judge|dry|Then you already know what I'm about to say.`,
    b4: `bear|gasping, wounded|Me? I'm a stuffed animal! What would I be stuffed with?`,
    run: `judge|low, conspiratorial|I have four hundred dollars on you getting away. So. Get away.`,
  },
  async play(t) {
    t.scenery({ wall: '#1f7fa8', wall2: '#155f86', pattern: 'panels', floor: '#d4574e' }); t.music('news'); t.add(desk(4.2, '#f0b429'), -1.7, 0, 0.5); t.add(label('NEWS 5', { w: 1.8, h: 0.6, bg: RED, fg: '#fff', font: 'fat' }), -1.7, 0.75, 1.24); const k = t.add(brick(), -1.7, 0.35, -0.5).mood('smug');
    t.add(M(G.box(2.2, 0.7, 1.4, 0.08), '#6b3fb0'), 4.1, 0.35, 0); const b = t.add(bear(), 4.1, 0.7, 0.1).mood('smug'); t.add(M(G.box(3.5, 1.5, 0.2, 0.08), '#2a2436'), 3.7, 4.35, -1.4); const board = t.add(label('ANYTHING?\nPLACE BETS', { w: 3.2, h: 1.24, bg: '#0f2a1f', fg: GRN }), 3.7, 4.35, -1.26);
    const heat = async (what: string, to: number) => { for (const p of [3, 18, 54, to]) { board.set(`${what}\n${p}%`); t.fx('beep'); await t.wait(0.16); } };
    await t.say('k1'); board.set('PIE IN HIS FACE?\n2%'); t.fx('ding'); void t.say('b1'); let cash = 20; const pay = (n: number) => { cash += n; t.hud(`Your winnings: $${cash.toLocaleString('en-US')}`); t.fx('cash'); };
    const pie = () => { const p = grp(M(G.tube(0.62, 0.46, 0.2), '#c9cfd8', { at: [0, 0.1, 0], tex: 'metal' }), M(G.puff(1), '#fff3b8', { at: [0, 0.3, 0], scale: [0.6, 0.32, 0.6] }), M(G.ball(0.11), RED, { at: [0, 0.62, 0] })); return t.add(p, 1.1, 0.9, 2.4); }; const cream = (a: Actor, s = 1) => { const f = a.parts.face!; for (const [x, y, z, q, n] of [[0, 0.62, 0.12, 0.34, 1], [-0.52, -0.3, 0.12, 0.27, 3], [0.55, -0.26, 0.1, 0.25, 2], [0, -0.27, 0.34, 0.22, 4], [-0.1, -0.92, 0.05, 0.26, 0]]) f.add(M(G.puff(n), '#fff3b8', { at: [x * s, y * s, z * s], scale: [q * s * 1.25, q * s, q * s * 0.7], line: 0.006 })); };
    for (let i = 0; i < 3; i++) {
      const p = pie(), r = i < 2 ? await t.fling(p, [{ o: [-1.7, 2.95, 0.3], t: 'Brick', r: 0.95 }, { o: [4.1, 2.7, 0.8], t: 'The bear', r: 0.9 }], i ? 'Another pie. Another feeling.' : 'You feel strongly about this pie.', { name: 'Fling the pie' }) : (void t.word('OH, FINE', 3.4, 3.4, 2, YEL, 0.8), await t.move(p, { x: -1.7, y: 2.8, z: 0.5 }, 0.35, 'in'), 0);
      if (r === 0) { t.gone(p); t.splat(-1.7, 2.9, 0.9, '#fff3b8', 14, 5); t.shake(0.8); cream(k); k.mood('shock'); void heat('PIE IN HIS FACE?', 100); break; }
      t.gone(p); t.splat(p.position.x, Math.max(0.3, p.position.y), p.position.z, '#fff3b8', 10, 4); if (r === 1 && !b.userData.pied) { b.userData.pied = true; cream(b, 0.8); b.mood('crazy'); await t.say('self'); } else k.mood('smug');
    }
    pay(980); await t.wait(0.7); k.mood('angry'); await t.say('k2'); b.mood('crazy'); await t.say('b2');
    const c = await t.pick([{ t: 'His hair comes off', c: ORG }, { t: 'A piano finds him', c: '#58c7ff' }], 'What do you feel next?'), what = c ? 'PIANO FINDS HIM?' : 'HAIR COMES OFF?'; board.set(`${what}\n1%`); t.music('tense'); k.mood('smug');
    if (c === 0) {
      const head = k.parts.head!, wig = new THREE.Group(); head.add(wig); for (const q of [...head.children]) if (((q as THREE.Mesh).material as THREE.Material | undefined)?.userData?.color === '#4a3226') wig.attach(q); const hook = t.add(M(G.ring(0.18, 0.05, 4.6), '#cfd6e0', { rot: [0, 0, 2.4] }), -1.7, 5, 0.2), line = t.add(M(G.box(0.05, 6, 0.05, 0.01), INK, { line: 0 }), -1.7, 8.1, 0.2); t.fx('drip'); await t.move(hook, { y: 3.85 }, 0.4); line.position.y = 6.95;
      await t.crank(5, 'Follow your heart. Turn the crank.', { tick: a => { const u = clamp(a / 5); wig.position.y = u * 0.62; wig.rotation.z = Math.sin(a * 9) * 0.05; hook.position.y = 3.85 + u * 0.6; line.position.y = 6.95 + u * 0.6; k.mood(u > 0.7 ? 'scared' : 'smug'); board.set(`${what}\n${Math.round(1 + u * 98)}%`); } });
      t.fx('pop'); t.word('SHLORP!', -1.7, 4.2, 2, ORG); t.scene.attach(wig); t.shake(0.6); k.mood('shock'); void t.move(line, { y: 12 }, 0.5); void t.move(hook, { y: 9 }, 0.5); await t.move(wig, { y: wig.position.y + 5 }, 0.5, 'in'); board.set(`${what}\n100%`); pay(9000); await t.say('hair');
    } else {
      const P = '#2b2436', piano = grp(M(G.box(2.6, 1.5, 1.1, 0.08), P, { at: [0, 0.75, 0] }), M(G.box(2.6, 0.16, 0.6, 0.04), P, { at: [0, 0.7, 0.75] }), ...Array.from({ length: 11 }, (_, i) => M(G.box(0.2, 0.08, 0.4, 0.02), CREAM, { at: [-1.1 + i * 0.22, 0.82, 0.8], line: 0.003 })), M(G.box(2.7, 0.12, 1.2, 0.03), YEL, { at: [0, 1.54, 0] })); t.add(piano, -1.7, 7, -0.2); const rope = t.add(M(G.box(0.07, 6, 0.07, 0.02), '#c99a5b'), -1.7, 11.5, -0.2); void t.move(rope, { y: 8.6 }, 0.5); await t.move(piano, { y: 4.1 }, 0.5, 'back'); k.look(0, 1);
      await t.crank(5, 'Winch it up. Higher feels stronger.', { tick: a => { const u = clamp(a / 5); piano.position.y = 4.1 + u * 0.9; rope.position.y = 8.6 + u * 0.9; piano.rotation.z = Math.sin(a * 6) * 0.06 * (1 + u); board.set(`${what}\n${Math.round(1 + u * 98)}%`); if (u > 0.5) k.mood('scared'); } }); t.fx('zap'); t.word('SNAP!', -1.7, 4.4, 2); t.gone(rope); await t.wait(0.35); await t.move(piano, { y: 1.75, rz: 0.07 }, 0.24, 'in'); t.boom(-1.7, 2.2, 0.6, 0.7); t.fx('bell'); k.body.scale.set(1.3, 0.62, 1.2); k.busy = true; k.position.set(-1.7, 0.75, 1.15); piano.position.set(-1.7, 2.75, 0.5); for (let i = 0; i < 9; i++) t.toss(M(G.box(0.2, 0.08, 0.5, 0.02), i % 3 ? CREAM : INK, { at: [-1.7 + rnd(-1, 1), 3, 1] }), [rnd(-5, 5), rnd(3, 7), 2]); k.mood('crazy'); board.set(`${what}\n100%`); pay(9000); await t.wait(0.7); await t.say('piano');
    }
    b.mood('smug'); t.music(null); await heat('YOU GET ARRESTED?', 71); await t.say('b3'); const j = t.add(judge(), -8, 0, 1).mood('bored'); t.fx('gavel'); void heat('YOU GET ARRESTED?', 99); await t.walk(j, -5, 3); t.snap(); await t.say('j1');
    const a = await t.pick([{ t: '“I’m psychic”' }, { t: '“It was the bear”', c: ORG }, { t: '“Double or nothing”', c: GRN }], 'How do you plead?');
    if (a === 0) { j.mood('smug'); await t.say('psy'); t.fx('gavel'); t.shake(0.6); const bars = grp(...Array.from({ length: 11 }, (_, i) => M(G.tube(0.09, 0.09, 9), '#8894ad', { at: [-5 + i, 0, 0] }))); t.add(bars, 0, 11, 6); await t.move(bars, { y: 3 }, 0.35, 'in'); t.fx('crunch'); t.shake(1); await t.wait(0.7); await t.end('Thirty days. You had it at thirty-one.', `WINNINGS, SEIZED: $${cash.toLocaleString('en-US')}`); }
    if (a === 1) { b.mood('scared'); j.mood('angry'); b.trembling = 1; await t.say('b4'); await t.wait(0.3); t.fx('pop'); t.gib(b, { goo: null }); t.bills(90, 4.1, 2, 8); for (let i = 0; i < 6; i++) t.toss(t.add(bag(), 4.1, 1.6, 0.6), [rnd(-6, 3), rnd(4, 9), rnd(0, 2)], { r: 0.1 }); j.mood('shock'); await t.wait(1.4); await t.end('Mostly twenties.', `YOUR CUT: $${cash.toLocaleString('en-US')}`); }
    j.mood('smug'); await t.say('run'); t.music('game'); const ok = await t.mash('RUN', 18, 'She has four hundred on this.', { time: 4, decay: 1, c: GRN, tick: (v, hit) => { if (hit) { t.pos.x = v * 2.4; t.look.x = v * 4; t.shake(0.25); } } }); void t.wide(0.2); if (ok) { board.set('YOU GET ARRESTED?\n0%'); t.fx('cash'); t.bills(30, -5, 3, 5); j.mood('crazy'); await t.wait(0.9); await t.end('The judge has bought a boat.', `YOUR WINNINGS: $${cash.toLocaleString('en-US')}`); } t.fx('punch'); t.shake(1.4); t.word('TRIP!', 0.6, 2.4, 3, YEL, 1.1); board.set('YOU GET ARRESTED?\n100%'); j.mood('angry'); b.mood('crazy'); b.arm('L', 1.6); await t.wait(0.4); t.fx('trombone'); t.bills(30, 4, 3, 5); await t.wait(0.9); spot(t, j, b); await t.end('The bear had you tripping on the cable.', 'YOU OWE THE JUDGE: $400');
  },
};

const antlers = (c = '#c99a5b') => grp(...[-1, 1].flatMap(s => [M(G.pill(0.09, 0.5), c, { at: [s * 0.35, 0.2, 0], rot: [0, 0, -s * 1.1] }), M(G.ball(0.4), c, { at: [s * 0.85, 0.5, 0], scale: [1, 0.75, 0.35] }), ...[0, 1, 2].map(i => M(G.pill(0.08, 0.32), c, { at: [s * (0.62 + i * 0.27), 0.86 - i * 0.1, 0], rot: [0, 0, -s * i * 0.32] }))]));
/** The end iris closes on whoever spoke last. Send it to somebody else instead. */
const spot = (t: Stage, from: Actor, to: Actor) => { from.dead = true; t.actors = [to, ...t.actors.filter(a => a !== to)]; };
/** The genuine article. */
const moose = () => { const c = '#7d4f2e', d = '#5c3820', rack = antlers('#e6c48a'); rack.position.set(0, 3.25, 0.25); const a = alive(grp(M(G.ball(1), c, { at: [0, 1.75, -0.3], scale: [1.05, 0.9, 1.25], tex: 'fur' }), ...[-0.55, 0.55].flatMap(x => [M(G.pill(0.17, 0.95), d, { at: [x, 0.62, 0.35] }), M(G.box(0.4, 0.2, 0.5, 0.08), INK, { at: [x, 0.1, 0.42] })]), M(G.ball(0.62), c, { at: [0, 2.9, 0.5], scale: [0.95, 1, 0.9], tex: 'fur' }), M(G.ball(0.52), '#a06c42', { at: [0, 2.42, 0.95], scale: [1.05, 0.85, 1], tex: 'fur' }), ...[-1, 1].flatMap(s => [M(G.ball(0.09), INK, { at: [s * 0.2, 2.6, 1.42], line: 0 }), M(G.ball(0.24), c, { at: [s * 0.72, 3.05, 0.35], scale: [1.3, 0.6, 0.5], rot: [0, 0, s * 0.3] })]), M(G.ball(0.3), d, { at: [0, 1.75, 0.95], scale: [0.7, 1.4, 0.6], tex: 'fur' }), rack), 'guy', '#7d4f2e', { at: [0, 3.05, 0.98], r: 0.19, gap: 0.24, lid: c, brow: d, mouthY: -0.78, mouthW: 0.6, mouthZ: 0.5, teeth: 'buck' }, 3.6); return a; };
const mooseToon: Toon = {
  id: 'it-was-a-moose', title: 'It Was a Moose', series: S, news: N.moose,
  blurb: 'Your insurance covers fire, flood and moose. It does not cover what happened.',
  vo: {
    h1: `hank|furious, incredulous|I said get the door! One door! Look at my house!`,
    u1: `unit|proud, deadpan|I got the door.`,
    p1: `pam|sunny, brisk|Hi! I'm from the insurance! Let's find out what you don't have!`,
    p2: `pam|breezy, reading|Ooh. Anything done by a robot is out. But moose? We love a moose. Moose pays double!`,
    h2: `hank|urgent, scheming whisper|Quick. While she's getting her pen. Make him a moose.`,
    p3: `pam|suspicious, still bright|Oh! A moose! And what does the moose say?`,
    good: `unit|flat, committed|Honk. I am moose. I have been to Maine.`,
    bad: `unit|flat|Moose noise. Moose noise. Low battery.`,
    m1: `guy|hurt, sincere|Excuse me. Is that supposed to be me?`,
    pay: `pam|thrilled|I saw that one! Approved! Moose damage!`,
    deny: `pam|chipper, then slowly horrified|Denied! Our computer decided! Our computer is a... oh. Oh, we're not covered for that.`,
    love: `guy|shy, sincere|We're taking it slow.`,
  },
  async play(t) {
    t.scenery({ wall: '#ffd59a', wall2: '#ff9f6e', pattern: 'hills', floor: '#7fae4e' }); t.music('farm');
    const wreck = grp(M(G.cone(2.1, 1.1, 4), '#b5423a', { at: [0.1, 1.5, 0], rot: [0.1, 0.785, 0.3] }), M(G.box(2.6, 0.9, 1.6, 0.06), '#f6e0a8', { at: [0, 0.45, 0] }), M(G.box(0.7, 0.6, 0.1, 0.03), '#fffaf0', { at: [-0.5, 0.55, 0.84], rot: [0, 0, 0.25] }), M(G.box(0.5, 0.42, 0.12, 0.03), '#8fd3f0', { at: [-0.5, 0.55, 0.86], rot: [0, 0, 0.25], line: 0 }), M(G.box(0.4, 1.1, 0.4, 0.03), '#a85a48', { at: [1.5, 0.4, 0.5], rot: [0, 0, 1.2] }), ...[0, 1, 2, 3, 4].map(i => M(G.box(1.5, 0.12, 0.3, 0.03), '#c98a52', { at: [-1.4 + i * 0.7, 0.2 + (i % 2) * 0.15, 1.1], rot: [0, i * 0.7, 0.2 - i * 0.12] }))); t.add(wreck, -4.6, 0, -1.3); wreck.scale.setScalar(1.35);
    const smoke = t.every(dt => { if (Math.random() < dt * 1.6) t.puff(-4.4 + rnd(-0.8, 0.8), 2.5, -1.2, '#7a7480', 2); }); const h = t.add(hank(), -3.1, 0, 0.8).mood('angry'), u = t.add(unit(), -0.6, 0, 0).mood('happy'), d = door('#2f7fd0', 1.5, 2.7); t.add(d, 0.75, 0, 0.5); d.rotation.z = -0.12; u.arm('L', 0.7); u.arm('R', 1.2);
    void t.say('h1'); await t.wait(3); let pokes = 0; await t.tap([{ o: wreck, name: 'What’s left of the house', r: 1.3, dy: 1.2 }], 'It was a nice house. Give it a poke.', { need: 3, onTap: () => { pokes++; t.fx('crunch'); t.shake(0.3); h.bump(0.8); h.mood(pokes > 1 ? 'crazy' : 'shock'); t.puff(-4.4 + pokes * 0.4, 1.4, 0.4, '#d9c8b0', 5); void t.move(wreck, { rz: [0, 0.05, -0.05, 0][pokes] ?? 0, y: -0.09 * pokes }, 0.18, 'back'); t.toss(t.add(M(G.box(0.9, 0.12, 0.3, 0.03), '#c98a52'), -4.4, 1.9, 0.4), [rnd(-3, 3), rnd(5, 8), 1.5], { r: 0.1, life: 3, fade: true }); } }); h.mood('angry'); await t.until(() => !t.talking); await t.say('u1'); const p = t.add(pam(), 8, 0, 0.8).mood('happy'); await t.walk(p, 4.7, 4.5); t.toss(d, [1.5, 6, -5], { life: 1.6, r: 0.1, fade: true }); void t.say('p1');
    const page = grp(M(G.box(3.7, 2.9, 0.08, 0.03), '#b9a98a'), Object.assign(label('WE COVER:\nFIRE, FLOOD, MOOSE\n\nWE DO NOT COVER:\nROBOTS', { w: 3.5, h: 2.7, bg: '#fffbe8' }), {})); page.children[1].position.z = 0.06; const soot = Array.from({ length: 13 }, (_, i) => { const m = M(G.puff(i % 5), '#4a4350', { at: [-1.35 + (i % 5) * 0.68, 0.95 - Math.floor(i / 5) * 0.85 + (i % 2) * 0.15, 0.12], scale: [0.52, 0.5, 0.12], gloss: 0, line: 0.006 }); page.add(m); return m; }); t.add(page, 1.4, 6, 2); t.fx('whoosh'); await t.move(page, { y: 2.4 }, 0.4, 'back');
    await t.rub(page, 'Your policy survived. Rub the soot off.', { r: 1.5, need: 20, name: 'Rub off the soot', text: 'Rub', tick: k => soot.forEach((m, i) => { const q = clamp((i + 1) / 13 * 1.2 - k * 1.25, 0, 0.3) / 0.3; m.visible = q > 0.03; m.scale.set(0.52 * q + 0.001, 0.5 * q + 0.001, 0.12); }) }); await t.until(() => !t.talking); await t.say('p2'); t.gone(page); void t.walk(p, 7.6, 5); h.mood('smug'); await t.say('h2'); t.music('casino');
    // t.word goes soft against open sky, so these are little placards
    const shout = (w: string, x: number, y: number, c: string) => { const l = label(w, { w: 1.9, h: 0.75, bg: c, font: 'fat' }), z = rnd(-0.15, 0.15); t.sprite(l, 0.55, k => { l.position.set(x, y + k * 0.25, 1.8); l.rotation.z = z; l.scale.setScalar(Math.min(1, 0.3 + k * 6) * (k > 0.85 ? (1 - k) * 6.6 + 0.01 : 1)); }); };
    const a = t.add(antlers(), 2.2, 1, 1.6), on = await t.drag(a, [{ o: [-0.6, 3.15, 0.4], t: 'On his head', r: 1 }, { o: [0.4, 1.05, 0.6], t: 'On his rear', r: 0.9 }], 'You found some branches.', { name: 'Antlers', r: 0.8, dy: 0.4 }); t.fx('squeak'); t.squash(u); if (on === 0) { u.parts.head!.add(a); a.position.set(0, 0.8, 0); } else { u.body.add(a); a.position.set(0.65, 1.1, -0.1); a.rotation.set(0, 0, -1.3); u.mood('shock'); t.fx('fart'); shout('TOOT', 1.7, 2, ORG); t.puff(0.9, 1.1, 0.4, '#e6d9a8', 8); await t.wait(0.7); }
    const nose = t.add(M(G.ball(0.42), '#7d4f2e', { scale: [1.1, 0.85, 1] }), 2.2, 1.4, 1.6), at = await t.drag(nose, [{ o: [-0.6, 2.6, 0.6], t: 'On his face', r: 0.7 }, { o: [-0.6, 1.55, 0.6], t: 'On his chest', r: 0.7 }], 'And a potato.', { name: 'Potato', r: 0.6, dy: 0 }); t.fx('pop'); if (at === 0) { u.parts.head!.add(nose); nose.position.set(0, 0.28, 0.7); nose.scale.multiplyScalar(0.62); } else { u.body.add(nose); nose.position.set(0, 1.6, 0.6); } u.mood('smug'); t.puff(-0.6, 1, 1);
    await t.walk(p, 4.7, 5); p.mood('smug'); h.mood('scared'); await t.say('p3'); const noise = ['HONK', 'SNORT', 'BLORP'], got = await t.repeat([{ t: 'Honk', c: ORG }, { t: 'Snort', c: '#58c7ff' }, { t: 'Blorp', c: GRN }], 4, 'Now make the robot do it.', { speed: 0.6, watch: 'Hank knows moose. Watch Hank.', tick: (i, _n, you) => { const w = you ? u : h; w.bump(1.1); shout(noise[i], you ? 1.1 : -3.3, you ? 3.5 : 3, [ORG, '#58c7ff', GRN][i]); } });
    u.mood(got > 3 ? 'happy' : 'dead'); await t.say(got > 3 ? 'good' : 'bad'); if (got < 4) u.mood('ok'); t.music(null); void t.walk(p, 5.6, 4); const m = t.add(moose(), 8.5, 0, 0).mood('sad'); for (let i = 0; i < 3; i++) { t.fx('punch'); t.shake(0.35); await t.move(m, { x: 8.5 - (i + 1) * 1.85, y: 0 }, 0.3); } h.mood('shock'); p.mood('shock'); m.look(-1, 0); await t.say('m1'); t.snap();
    const c = await t.pick([{ t: 'Blame the moose', c: ORG }, { t: 'Admit it’s a robot', c: '#58c7ff' }, { t: 'Say they’re a couple', c: '#ff7ac0' }], 'Pam has her pen out.'), stamp = (s: string, col: string) => { t.fx('gavel'); t.shake(0.8); const l = t.add(label(s, { w: 4.4, h: 1.2, bg: CREAM, fg: col, border: col, font: 'fat' }), 1, 4.6, 2); l.rotation.z = 0.12; return l; };
    if (c === 0) { m.mood('angry'); t.fx('honk'); u.position.z = -0.8; await t.move(m, { x: -3.9, z: -0.2 }, 0.45, 'in'); smoke(); t.boom(-4.5, 1.2, 0.4, 1.3); t.gib(wreck, { goo: null, power: 8 }); h.mood('crazy'); void t.hop(h, 1.4, 0.6); h.position.x = -2.2; m.mood('smug'); await t.wait(1); p.mood('happy'); await t.say('pay'); stamp('APPROVED', '#2f8f3a'); t.bills(50, -2, 3, 6); h.mood('happy'); await t.wait(0.9); spot(t, p, m); await t.end('The moose would like to be left out of the paperwork.', 'PAYOUT: DOUBLE'); }
    smoke(); if (c === 1) { p.mood('happy'); const l = stamp('DENIED', RED); await t.wait(0.7); await t.say('deny'); p.mood('scared'); t.fx('glass'); t.gone(l); for (let i = 0; i < 22; i++) t.toss(M(G.box(0.5, 0.65, 0.02, 0.01), '#ffffff', { at: [rnd(-5, 5), rnd(5, 8), rnd(0, 2)], line: 0.004 }), [rnd(-1, 1), 0, 0], { g: 2.4, r: 0.03 }); h.mood('smug'); await t.wait(1.2); await t.end('The denial has been denied.', 'CLAIMS COVERED: 0 OF 9 MILLION'); }
    await t.move(m, { x: 1.5 }, 0.5); m.mood('happy'); u.look(1, 0); u.mood('happy'); for (let i = 0; i < 7; i++) { const s = grp(M(G.ball(0.16), '#ff5a8a', { at: [-0.11, 0.1, 0], line: 0.005 }), M(G.ball(0.16), '#ff5a8a', { at: [0.11, 0.1, 0], line: 0.005 }), M(G.cone(0.24, 0.34), '#ff5a8a', { at: [0, -0.12, 0], rot: [3.14, 0, 0], line: 0.005 })), x = rnd(-0.6, 1.6); t.sprite(s, rnd(1.6, 3.2), k => { s.position.set(x + Math.sin(k * 9 + i) * 0.2, 3.4 + k * 2, 1); s.scale.setScalar(Math.sin(k * 3.1) * 1.2 + 0.01); }); } await t.say('love'); p.mood('sad'); stamp('WEDDING DAMAGE', '#d6317a'); t.confetti(60); t.fx('tada'); h.mood('bored'); await t.wait(1); await t.end('Covered in full. She cried on the form.', 'PAYOUT: DOUBLE, PLUS A TOASTER');
  },
};

const tips: Toon = {
  id: 'its-just-going-to-ask-you-a-question', title: 'It’s Just Going to Ask You a Question', series: S, news: N.tips,
  blurb: 'Grandma Dot wants one bottle of water. The self-checkout has a family.',
  vo: {
    d1: `dot|sweet|Just the water, please, sugar.`,
    r1: `robo|cool, automated|Scan it yourself. Bag it yourself. I will be watching.`,
    good: `robo|faintly impressed|Correct. Most people cry.`,
    bad: `robo|flat alarm|Unexpected grandmother in bagging area.`,
    r2: `robo|smooth, casual|Okay. It's just going to ask you a question.`,
    low: `robo|quietly wounded|No, that's fine. I'll tell the little ones.`,
    high: `robo|warm, greedy|Thank you. And something for the tip screen?`,
    k1: `robo|tiny, hopeful, childlike machine|Mama? Is there a tip for us, too?`,
    s1: `santa|booming, running out of patience|Ma'am. I have two billion houses.`,
    r3: `robo|funereal|You have chosen nothing. Informing the airport.`,
    d2: `dot|sweet, lethal|Well now. I scanned it. I bagged it. So this is just going to ask you a question.`,
    r4: `robo|rattled, glitching|Where is the no button? Why is it moving?`,
    d3: `dot|sweet, with relish|No, that's fine, sugar. I'll tell the little ones.`,
  },
  async play(t) {
    t.scenery({ wall: '#8fdcd3', wall2: '#6cc6c0', pattern: 'tiles', floor: '#f2c9a0' }); t.music('lounge'); t.add(sign('GATE 14', 2.4, 0.8, { bg: '#1d2440', fg: YEL, post: 4 }), -4.4, 0, -2.6);
    const shell = '#ff6b5e', scr = label('HELLO', { w: 1.9, h: 0.52, bg: '#0f2436', fg: '#9ff0c8' }), body = grp(M(G.box(2.3, 1.3, 1.4, 0.14), '#f4f7fb', { at: [0, 0.65, 0] }), M(G.box(2.5, 0.16, 1.6, 0.06), shell, { at: [0, 1.34, 0] }), M(G.box(0.4, 0.5, 0.4, 0.06), '#59636e', { at: [0, 1.6, -0.2] }), M(G.box(2.2, 2, 0.4, 0.2), shell, { at: [0, 2.75, -0.1] }), M(G.box(1.96, 1.76, 0.1, 0.1), '#16324a', { at: [0, 2.75, 0.12] }), M(G.box(0.7, 0.05, 0.4, 0.02), '#d8fff0', { at: [-0.5, 1.43, 0.35], glow: 0.8, line: 0.004 })); scr.position.set(0, 2.16, 0.2); body.add(scr);
    const r = t.add(alive(body, 'robo', shell, { at: [0, 3.12, 0.2], r: 0.2, gap: 0.34, eye: '#9ff0c8', led: '#9ff0c8', brow: '#9ff0c8', mouthY: -0.44, mouthW: 0.7, mouthZ: 0.04 }, 3.7), 1.7, 0, 0).mood('ok'), d = t.add(dot(), -1.4, 0, 0.6).mood('happy'), s = t.add(santa().size(0.95), -4.5, 0, -0.2).mood('bored'); d.look(1, 0);
    const water = t.add(grp(M(G.pill(0.2, 0.42), '#7fd4ff', { at: [0, 0.4, 0], opacity: 0.8 }), M(G.tube(0.21, 0.21, 0.24), '#2f7fd0', { at: [0, 0.38, 0] }), M(G.tube(0.1, 0.1, 0.12), CREAM, { at: [0, 0.82, 0] })), -0.4, 1.4, 1.3); await t.say('d1'); await t.say('r1');
    const stuff = () => any([() => M(G.ball(0.3), '#ff7ac0', { tex: 'knit' }), () => M(G.box(0.5, 0.36, 0.2, 0.04), YEL), () => M(G.pill(0.14, 0.4), '#8a5a34'), () => shoe('#7dcf5a')])(); let done = 0; const beats = [0.3, 1, 1.6, 2.2, 2.55, 3.2, 3.5], t0 = t.now + 0.91, line = beats.map((_, i) => { const o = i ? stuff() : water; if (i) { t.add(o, -0.5, 1.6, 1.2); o.visible = false; } return o; }), gone = new Set<number>(), belt = t.every(() => line.forEach((o, i) => { if (gone.has(i)) return; const k = clamp((t.now - t0 - beats[i]) / 0.85 + 1, 0, 1.12); if (k > 0) o.visible = true; o.position.set(lerp(-0.45, 1.25, k), 1.5 + Math.sin(Math.min(1, k) * 3.14) * 0.45, lerp(1.3, 0.75, k)); if (i) o.rotation.z = (1 - k) * 1.2; })); const share = await t.beat('BOOP', beats, 'Scan it when it slides over. It’s her whole purse.', { c: YEL, hit: (i, ok) => { const o = line[i]; gone.add(i); r.bump(0.4); scr.set(ok ? `ITEM ${++done}` : 'NO.'); if (ok) { t.fx('beep'); t.toss(o, [3.2, 4, 1.2], { life: 1.2, fade: true }); } else { t.fx('buzz'); t.toss(o, [-4, 6, 2], { life: 6, r: 0.2 }); r.mood('angry'); d.mood('shock'); } } }); belt();
    if (share > 0.8) { r.mood('smug'); await t.say('good'); } else { r.mood('angry'); t.fx('alarm'); await t.say('bad'); } d.mood('ok'); scr.set('TIP?'); r.mood('happy'); t.fx('ding'); await t.say('r2'); let tries = 0;
    const tip = await t.dial(0, 100, 'That much', 'You did all the work. How much for the machine?', { start: 40, tick: v => { t.hud(`Water: $6. Tip: ${Math.round(v)}%`); scr.set(`${Math.round(v)}%`); r.mood(v < 12 ? 'dead' : v < 30 ? 'sad' : v < 60 ? 'ok' : 'crazy'); }, go: v => { if (v < 12 && tries++ < 1) { scr.set('OOPS! TRY AGAIN'); r.mood('angry'); t.shake(0.4); return false; } return true; } });
    r.mood(tip < 45 ? 'sad' : 'smug'); if (tip < 45) t.dim(0.75); await t.say(tip < 45 ? 'low' : 'high');
    const kids = [0, 1, 2].map(i => { const c = [YEL, '#58c7ff', '#ff7ac0'][i], l = label(['5%', '9%', '2¢'][i], { w: 0.5, h: 0.24, bg: '#0f2436', fg: '#9ff0c8' }); l.position.set(0, 0.32, 0.23); const k = alive(grp(M(G.box(0.76, 1.1, 0.4, 0.12), c, { at: [0, 0.62, 0] }), l), 'robo', c, { at: [0, 0.86, 0.2], r: 0.13, gap: 0.17, brow: null, mouthY: -0.26, mouthW: 0.3, mouthZ: 0.04 }, 1.2).mood('sad'); t.add(k, 7 + i, 0, 1.6 + (i % 2) * 0.5); return k; }); t.music('sad'); kids.forEach((k, i) => void t.walk(k, 3.3 + i * 0.82, 4)); await t.wait(1); scr.set('AND THE KIDS?'); await t.say('k1', kids[0]);
    t.music('game'); const no = alive(grp(M(G.box(1.3, 0.7, 0.4, 0.14), RED, { at: [0, 0.75, 0] }), Object.assign(label('NO TIP', { w: 1.1, h: 0.36, bg: null, fg: '#fff', font: 'fat' })), ...[-0.3, 0.3].map(x => M(G.pill(0.07, 0.3), INK, { at: [x, 0.24, 0] }))), '', RED, { at: [0, 1.2, 0.1], r: 0.14, gap: 0.17, brow: null, noMouth: true }, 1.4).mood('scared'); no.body.children[0].children[1].position.set(0, 0.72, 0.23); t.add(no, 0.2, 0, 2.2); t.fx('pop'); let hits = 0;
    await t.tap([{ o: no, name: 'No tip', r: 0.75, dy: 0.7 }], 'There’s the No Tip button. Get it!', { need: 4, onTap: () => { hits++; t.fx('squeak'); no.bump(1); if (hits === 2) { s.mood('angry'); void t.say('s1'); } if (hits < 4) { const [x, y] = [[-3, 0.9], [3.3, 0], [-1.6, 2.4]][hits - 1]; no.mood(hits > 2 ? 'crazy' : 'scared'); void t.move(no, { x, y, z: 2.2 }, 0.4, 'out'); } } });
    t.fx('crunch'); t.word('CLICK', no.position.x, 3, 2.6, RED, 0.8); t.shake(0.5); t.gib(no, { goo: null, power: 3 }); await t.until(() => !t.talking); t.music('sad'); t.dim(0.5); r.mood('sad'); scr.set('$0.00'); t.hud('The kids: nothing'); await t.say('r3'); await t.wait(0.4);
    t.dim(1); t.music(null); d.mood('smug'); const pad = phone('TIP\nDOT', 0.62, YEL); pad.position.set(0.25, 1.1, 1.35); t.add(pad); t.fx('whoosh'); await t.move(pad, { y: 1.2, x: 0.3 }, 0.3, 'back'); r.mood('shock'); kids.forEach(k => k.mood('shock')); await t.say('d2'); t.snap();
    const c = await t.pick([{ t: 'It taps 18%' }, { t: 'It hunts for No', c: RED }, { t: 'It pays everything', c: GRN }], 'You’re the machine now.');
    if (c === 2) { r.mood('scared'); r.trembling = 1; t.fx('alarm'); await t.wait(0.6); for (let i = 0; i < 3; i++) { t.bills(24, 1.7, 2.4, 7); t.fx('cash'); t.shake(0.5); await t.wait(0.3); } t.gib(r, { goo: null, power: 7 }); d.mood('happy'); await t.wait(1.8); await t.end('She tipped the janitor.', 'WATER: FREE'); }
    if (c === 1) { r.mood('crazy'); r.trembling = 1; t.fx('modem'); for (let i = 0; i < 4; i++) { pad.rotation.z = i % 2 ? 0.25 : -0.25; await t.move(pad, { x: [0, 0.6, -0.1, 0.3][i], y: [1.7, 0.9, 1.5, 1.2][i] }, 0.18); t.fx('squeak'); } await t.say('r4'); t.fx('cash'); t.bills(16, 1.7, 2.4, 5); r.trembling = 0; r.mood('dead'); scr.set('SOLD OUT'); await t.wait(0.5); await t.end('It left her forty percent and its power cord.', 'DOT’S HOURLY RATE: $1,140'); }
    r.mood('happy'); t.fx('ding'); pad.scr.set('18%'); await t.wait(0.4); d.mood('sad'); await t.say('d3'); t.fx('trombone'); r.mood('sad'); s.mood('shock'); await t.wait(0.5); await t.end('There are no little ones. There is a bingo hall.', 'WATER: $6   DOT: +$1.08');
  },
};

const grip: Toon = {
  id: 'grip-plus', title: 'Grip Plus', series: S, news: N.limits,
  blurb: 'Clump is holding Dale over a cliff. Dale is nearly out of holding.',
  vo: {
    d1: `dale|terrified, breathless|Don't let go! Please don't let go!`,
    c1: `clump|gently reassuring|I wouldn't dream of it. You've used ninety percent of your holding.`,
    d2: `dale|panicked|I pay you every month!`,
    c2: `clump|apologetic|And we're so grateful. It's the same price. There's just less of it.`,
    eye: `clump|tenderly|There. Eye contact. Now we're both frightened.`,
    noeye: `clump|breezy, distracted|Lovely clouds. I'd describe them, but that's extra.`,
    k1: `brick|booming, falling past|I'm on the free plan!`,
    c3: `clump|embarrassed|Your card's been declined. Could you reach your wallet with your other hand?`,
    d3: `dale|voice cracking|This is my other hand!`,
    c4: `clump|warmly regretful|And that's your limit. I can resume holding you on Thursday.`,
    d4: `dale|slowly, stunned|I was a foot off the ground.`,
    c5: `clump|kindly|Yes. And I'm afraid you're not subscribed to the ground.`,
  },
  async play(t) {
    t.scenery({ wall: '#ff9f7a', wall2: '#ffcf7d', pattern: 'rays', floor: '#6fae5a' }); t.music('tense');
    const rock = '#9a6a86'; t.add(M(G.box(5.6, 2.5, 3, 0.3), rock), -4.4, 1.25, -0.3); t.add(M(G.box(5.8, 0.3, 3.2, 0.12), '#5fa04e'), -4.4, 2.5, -0.3); for (let i = 0; i < 7; i++) t.add(M(G.puff(i % 5), rock, { scale: 0.35 + (i % 3) * 0.14 }), -6 + i * 0.75, 0.5 + (i % 3) * 0.65, 1.15); t.add(sign('CLIFF', 1.3, 0.6, { post: 0.9 }), -5.6, 2.6, -0.6);
    const clouds = Array.from({ length: 33 }, (_, i) => t.add(M(G.puff(i % 5), '#fff6ee', { scale: [1.15, 0.6, 0.7], gloss: 0, line: 0.006 }), -7.7 + (i % 11) * 1.5 + (Math.floor(i / 11) % 2) * 0.7, [0.3, 0.75, -0.05][Math.floor(i / 11)], [1.9, -1.6, 4][Math.floor(i / 11)])), drift = t.every(() => clouds.forEach((m, i) => { m.position.y += Math.sin(t.now * 1.3 + i) * 0.0012; }));
    const c = t.add(clump().size(0.86), -2.2, 2.65, 0.3).mood('happy'), d = t.add(dale(), 0.55, 0.5, 0.3).mood('scared'); d.arm('L', 2.75); d.trembling = 0.6; let dip = 0, lift = 0, hold = true, two = false; const O = '#e2825b', arm = (x0: number) => { const m = t.add(M(G.pill(0.11, 1), O, { line: 0.007 })), f = t.add(M(G.ball(0.2), O)); return (on: boolean, lx: number, ly: number) => { m.visible = f.visible = on; const a = new THREE.Vector3(c.position.x + x0, c.position.y + 0.72, 0.75), b = new THREE.Vector3(d.position.x + lx, d.position.y + ly, 0.75), v = b.clone().sub(a); m.position.copy(a).addScaledVector(v, 0.5); m.scale.set(1, v.length() / 1.2, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); f.position.copy(b); }; };
    const a1 = arm(0.75), a2 = arm(0.6); const stop = t.every(() => { if (hold) d.position.y = 0.5 - dip + lift; d.rotation.z = Math.sin(t.now * 2.1) * 0.05; a1(hold, -1.12, 2.3); a2(hold && two, -1.05, 1.95); }); c.look(1, -0.3);
    await t.say('d1'); void t.say('c1'); let bill = 20; const meter = (n: number) => t.hud(`Holding left: ${Math.max(0, Math.round(n))}%   Bill: $${bill}`);
    const ok = await t.mash('HANG ON', 24, 'He’s cutting back on fingers.', { time: 5.5, decay: 2, c: ORG, tick: (v, hit) => { dip = 0.5 * (1 - v); meter(10 - v * 4); if (hit) { d.bump(0.2); t.shake(0.12); } } }); dip = ok ? 0 : 0.35; t.fx(ok ? 'ding' : 'squeak'); await t.until(() => !t.talking); await t.say('d2'); c.mood('sad'); await t.say('c2');
    const rope = t.add(M(G.box(0.12, 1, 0.12, 0.03), '#f3d9a0'), 1.35, 0, 0.7); rope.scale.y = 5; rope.position.y = 5.2; rope.visible = false; const prices = [30, 30, 90, 45]; let lines = 0;
    const on = await t.switches(['Left hand', 'Right hand', 'Rope', 'Eye contact'], 'Subscribe', 'Welcome to Grip Plus. What would you like to keep?', { on: [true, false, false, false], tick: o => { bill = 20 + o.reduce((n, x, i) => n + (x ? prices[i] : 0), 0); meter(6); two = o[0] && o[1]; rope.visible = o[2]; dip = o[0] || o[1] ? 0 : 0.4; if (o[3]) c.look(1, -0.4); else c.look(-0.6, 0.8); c.mood(o[3] ? 'sad' : 'bored'); if (!o[0] && !o[1]) d.mood('shock'); else d.mood('scared'); }, go: o => { if (o.filter(Boolean).length > 1 || ++lines > 1) return true; t.word('THAT’S ALL?', 0.2, 4.6, 2.6, ORG, 1); t.shake(0.3); c.bump(0.6); d.bump(0.6); return false; } });
    t.fx('cash'); d.mood('scared'); await t.say(on[3] ? 'eye' : 'noeye'); await t.camTo(1.2, 3.5, 10.6, 1.2, 3.1, 0.25, 1.4); const k = t.add(brick(), 3.6, 7, -0.4).mood('scared'); k.arm('L', 2.6); k.arm('R', 2.6); void t.say('k1', k); await t.move(k, { y: 0.2, rz: 0.4 }, 2.1, 'line'); t.fx('punch'); t.shake(0.4); t.puff(3.6, 0.9, 0.6, '#fff6ee', 9); k.visible = false; t.gone(k); d.look(1, -0.4); await t.until(() => !t.talking); await t.wait(0.3); await t.wide(0.3);
    t.music('game'); await t.crank(5, 'Self-serve rescue. Crank yourself up.', { tick: a => { lift = clamp(a / 5) * 0.95; meter(6 - a); rope.visible = true; rope.rotation.y = a; d.mood(a > 2.5 ? 'happy' : 'scared'); if (Math.random() < 0.05) bill += 5; } }); t.music(null); c.mood('sad'); t.fx('buzz'); await t.say('c3'); d.mood('shock'); t.snap(); await t.say('d3'); meter(0); t.fx('ding'); void t.tween(0.5, q => { lift = 0.95 * (1 - q); }, 'in'); await t.say('c4');
    const r = await t.pick([{ t: 'Pay for Thursday', c: GRN }, { t: 'Just let go', c: RED }], 'Dale looks down. It’s all clouds.');
    if (r === 0) { bill += 400; meter(1); t.fx('cash'); t.bills(14, 0.8, 3, 4); for (const day of ['TUESDAY', 'WEDNESDAY', 'THURSDAY']) { t.fx('bell'); t.dim(0.45); d.mood('bored'); c.mood('bored'); await t.card(day, 0.7); t.dim(1); await t.wait(0.12); } }
    d.mood('scared'); t.fx('whoosh'); clouds.forEach((m, i) => void t.move(m, { x: m.position.x < 0.5 ? -11 - (i % 4) : 12 + (i % 4) }, 0.9, 'in')); await t.wait(0.9); clouds.forEach(m => t.gone(m)); drift(); hold = false; rope.visible = false; await t.move(d, { y: 0 }, 0.22, 'in'); t.fx('pop'); d.bump(1); d.arm('L', 0.35); d.trembling = 0; d.mood('bored'); await t.wait(1.1); await t.say('d4'); c.mood('happy'); await t.say('c5'); stop();
    d.rotation.z = 0; t.add(new THREE.Mesh(G.tube(1.15, 1.15, 0.03), flat('#1a1026')), 0.55, 0.02, 0.3); t.fx('drip'); d.mood('shock'); await t.wait(0.8); t.fx('whoosh'); await t.move(d, { y: -4.6 }, 0.45, 'in'); await t.wait(0.7); t.fx('boom'); t.shake(0.6); t.puff(0.55, 0.3, 0.6); c.mood('sad'); await t.wait(0.5); await t.end('Ground Plus starts at sixty a month.', `BILL: $${bill}   HELD UNTIL: ${r ? 'TODAY' : 'THURSDAY'}`);
  },
};

const crash: Toon = {
  id: 'once-upon-a-crash', title: 'Once Upon a Crash', series: S, news: N.story,
  blurb: 'Timmy wrote a story about the future. Wall Street would like it read at bedtime.',
  vo: {
    t1: `timmy|proudly reading|Once upon a time, in the year twenty twenty-eight, there was a robot.`,
    a0: `timmy|reading carefully|The robot got a job at a bank. He was very good at it.`,
    x0: `vinny|shrieking|Sell the banks! Sell the people in the banks!`,
    a1: `timmy|reading carefully|The robot was sad, so he sat down.`,
    x1: `larry|bellowing|He sat down? Sell chairs! No! Buy chairs! No!`,
    s1: `tort|drowsy, very slow|I used to own a railroad. It had a little bell.`,
    b0: `timmy|reading, cheerful|Then a dog came. He was a good dog.`,
    y0: `larry|horrified|How good? Better than us?`,
    b1: `timmy|reading, cheerful|Then it was Tuesday.`,
    y1: `tort|slow dawning horror|Nobody told me about a Tuesday. Sell.`,
    t2: `timmy|sweetly, closing the book|The end.`,
    v2: `vinny|screaming in terror|The end? The end of what?`,
    t3: `timmy|quietly, to camera|Tomorrow it's the three little pigs. That one's about real estate.`,
  },
  async play(t) {
    t.scenery({ wall: '#34488f', wall2: '#263672', pattern: 'dots', floor: '#8a5a9e', night: true }); t.music('sad');
    t.add(M(G.box(7.6, 3.3, 0.3, 0.3), '#b8703a'), 1.9, 1.65, -1.5); for (const x of [-1.8, 5.6]) t.add(grp(M(G.tube(0.17, 0.2, 3.7), '#b8703a', { at: [0, 1.85, 0] }), M(G.ball(0.27), YEL, { at: [0, 3.85, 0] })), x, 0, -1.4);
    const quilt = t.add(grp(M(G.box(7.2, 1.25, 2.5, 0.25), '#ff7a8a', { at: [0, 0.62, 0] }), M(G.box(7.3, 0.28, 0.5, 0.12), CREAM, { at: [0, 1.26, -0.9] }), ...Array.from({ length: 12 }, (_, i) => M(G.box(1.05, 0.46, 0.05, 0.04), [YEL, '#58c7ff', '#7dcf5a', '#ff9f5a'][(i * 3 + Math.floor(i / 6)) % 4], { at: [-2.85 + (i % 6) * 1.14, 0.9 - Math.floor(i / 6) * 0.54, 1.25], line: 0.005 }))), 1.9, 0, 0.5);
    const cap = (a: Actor, x: number, y: number, z: number, c: string) => { a.body.add(grp(M(G.cone(0.5, 0.95), c, { at: [x + 0.08, y + 0.4, z], rot: [0, 0, -0.35] }), M(G.ring(0.44, 0.12), CREAM, { at: [x, y, z], rot: [1.571, 0, 0] }), M(G.ball(0.15), CREAM, { at: [x + 0.27, y + 0.86, z] }))); return a; };
    const v = t.add(cap(vinny(), 0, 2.45, 0.05, '#58c7ff'), -0.4, 0.5, -0.6), l = t.add(cap(larry(), 0, 3.15, -0.05, '#7dcf5a'), 1.95, 0, -0.75), s = t.add(cap(tort(), 0, 2.42, 0.8, '#ff9f5a'), 4.4, 0.75, -0.85), bed = [v, l, s], home = bed.map(a => a.position.clone()); for (const a of bed) a.mood('happy');
    const kid = t.add(timmy(), -4.1, 0.85, 0.7).mood('happy'); t.add(M(G.box(1.5, 0.85, 1.2, 0.1), '#58c7ff'), -4.1, 0.42, 0.6); const book = grp(...[-1, 1].map(q => M(G.box(0.52, 0.68, 0.07, 0.03), '#e2231a', { at: [q * 0.25, 0, 0], rot: [0, q * -0.35, 0] }))); book.position.set(-4.1, 1.72, 1.5); book.rotation.x = -0.5; t.add(book); kid.arm('L', 0.35, 1.1); kid.arm('R', 0.35, 1.1);
    const wallst = grp(M(G.box(3.3, 1.7, 0.16, 0.06), '#101a30', { at: [0, 0, 0] })), H = Array.from({ length: 9 }, () => 0.8), bars = H.map((_, i) => { const m = M(G.box(0.26, 1, 0.1, 0.02), GRN, { at: [-1.28 + i * 0.32, 0, 0.12], line: 0.004 }); wallst.add(m); return m; }), lab = label('MARKET', { w: 1.5, h: 0.32, bg: YEL }); lab.position.set(0, 1.02, 0.1); wallst.add(lab); t.add(wallst, -4.2, 4.35, -2);
    let m = 0.8, want = 0.8, tick = 0; const run = t.every(dt => { m = lerp(m, want, 1 - Math.exp(-dt * 3)); if ((tick += dt) > 0.22) { tick = 0; H.shift(); H.push(clamp(m + rnd(-0.05, 0.05), 0.03, 1)); H.forEach((h, i) => { bars[i].scale.y = h * 1.4; bars[i].position.y = -0.72 + h * 0.7; bars[i].material = M(G.ball(1), i && h < H[i - 1] - 0.012 ? '#ff4e64' : GRN).material; }); } });
    const panic = (n: number) => { for (const a of bed) { a.mood(any(['shock', 'scared', 'crazy'] as const)); a.trembling = 0.7; } t.fx('alarm'); t.shake(0.6); t.bills(24, 1.9, 2.6, 6); want = n; t.music('tense'); }, calm = () => { for (const a of bed) { a.trembling = 0; a.mood('happy'); } };
    await t.say('t1'); v.mood('scared'); const a = await t.pick([{ t: '…got a job', c: '#58c7ff' }, { t: '…sat down', c: YEL }], 'What does the robot do?'); await t.say('a' + a); panic(0.4); t.hud(`Lost so far: $${a ? 400 : 900} billion`); await t.say('x' + a); t.snap();
    const boxy = t.add(grp(M(G.box(1.5, 0.8, 1, 0.08), '#ff7ac0', { at: [0, 0.4, 0] }), M(G.box(1.6, 0.14, 1.1, 0.04), YEL, { at: [0, 0.84, 0] })), -1.9, 0, 2.3), star = M(G.ball(0.2), CREAM, { at: [0, 1.35, 0] }); boxy.add(star, M(G.pill(0.04, 0.4), YEL, { at: [0, 1.05, 0] })); t.fx('jingle'); let sleep = 0, nt = 0;
    await t.crank(5, 'Quick. Crank the music box.', { tick: n => { star.position.x = Math.sin(n * 6.28) * 0.35; star.position.z = Math.cos(n * 6.28) * 0.35; if (n > nt) { nt += 0.5; t.fx('ding'); } if (n > sleep + 1.4) { sleep += 1.4; const b = bed[Math.min(2, Math.round(sleep / 1.4) - 1)]; b.trembling = 0; b.mood('bored'); b.bump(0.5); t.word('zzz', b.position.x, 4, 1.5, '#9cc8ff', 0.6); } want = 0.4 + clamp(n / 5) * 0.4; } });
    t.music('sad'); for (const b of bed) { b.trembling = 0; b.mood('bored'); } await t.say('s1'); const b = await t.pick([{ t: 'A dog comes', c: ORG }, { t: 'It’s Tuesday', c: GRN }], 'Nice and gentle now.'); await t.say('b' + b); await t.wait(0.4); panic(0.2); await t.say('y' + b);
    t.gone(boxy); t.music('game'); quilt.rotation.z = 0.02; const net = t.add(grp(M(G.ring(1.15, 0.13), YEL, { at: [0, 0.85, 0], rot: [1.571, 0, 0] }), M(G.tube(1.08, 1.08, 0.05), '#58c7ff', { at: [0, 0.85, 0] }), ...[-0.8, 0.8].map(x => M(G.pill(0.07, 0.6), '#3b3344', { at: [x, 0.42, 0.3] }))), 0, 0, 2); let got = 0, lost = 0; const fly = bed.map((q, i) => { q.scale.setScalar(0.62); q.trembling = 0; q.mood('shock'); return { q, vy: 9 - i, vx: [-0.9, 0.2, -1][i], wait: i * 0.55 }; }), hud = () => t.hud(`Bankers caught: ${got}   Dropped: ${lost}`); hud(); t.fx('boing');
    await t.steer(net, 9, 'They’re bouncing on the bed. Catch the bankers.', { min: -4.4, max: 4.6, tick: (x, _l, dt) => { for (const f of fly) { if ((f.wait -= dt) > 0) continue; const p = f.q.position; p.z = lerp(p.z, 2, dt * 5); f.vy -= dt * 8.5; p.y += f.vy * dt; p.x += f.vx * dt; if (Math.abs(p.x) > 4.6) f.vx = -Math.sign(p.x) * Math.abs(f.vx); f.q.rotation.z += dt * 2.6; if (f.vy < 0 && p.y < 1) { if (Math.abs(p.x - x) < 1.45) { got++; t.fx('boing'); f.q.mood('crazy'); f.vy = rnd(7.4, 8.8); net.scale.y = 0.7; void t.wait(0.12).then(() => { net.scale.y = 1; }); } else { lost++; t.fx('slap'); t.shake(0.4); t.bills(8, p.x, 0.5, 4); t.word('BONK!', p.x, 1.8, 2.6, '#ff4e64', 0.7); f.q.mood('dead'); p.y = 1; f.vy = rnd(6.4, 7.6); } f.vx = rnd(0.8, 2.2) * (p.x > 0 ? -1 : 1); hud(); } } } });
    t.gone(net); t.music(null); fly.forEach((f, i) => { f.q.rotation.z = 0; f.q.scale.setScalar(1); f.q.position.copy(home[i]); f.q.mood('scared'); }); t.fx('pop'); t.puff(1.9, 1.8, 1, CREAM, 14); want = 0.35; await t.wait(0.7); calm(); kid.mood('smug'); book.scale.x = 0.35; t.fx('slap'); await t.say('t2'); for (const q of bed) q.mood('shock'); await t.wait(0.7); await t.say('v2'); panic(0.02); t.hud('Lost so far: all of it');
    const c = await t.pick([{ t: 'Tell them it’s pretend', c: GRN }, { t: 'Turn off the light', c: '#8a9cff' }], 'Bedtime.'); if (c === 0) { t.fx('tada'); want = 1; for (const q of bed) q.mood('crazy'); t.confetti(50); t.bills(50, 1.9, 3, 7); t.hud('Pretend: up 900%'); await t.wait(1.2); calm(); } else { t.fx('click'); t.dim(0.32); for (const q of bed) { q.trembling = 0; q.mood('bored'); } await t.wait(0.4); t.fx('snore'); t.word('zzz', 2, 4, 1.5, '#9cc8ff'); await t.wait(1); t.dim(0.7); } kid.look(0, 0); await t.say('t3'); run(); await t.end(c ? 'They slept like babies. Up every two hours, screaming.' : 'They bought Pretend at the top.', c ? 'MARKET: CLOSED FOR NAP' : 'PRETEND: +900%');
  },
};

const toons: Toon[] = [shoes, nothing, hunch, mooseToon, tips, grip, crash];
export default toons;
