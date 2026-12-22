// Showbiz, second house. Sport, magic, opera, frocks, and one hamster falling off things for money.
import * as THREE from 'three';
import { G, INK, M, grp, label, rnd } from '../engine/ink';
import { Actor, alive, banana, brick, clump, dale, dot, extra, hank, human, judge, larry, pam, timmy, tort, unit, vinny, zane } from '../engine/actors';
import { cone, desk, podium, sign, table } from '../engine/props';
import type { Toon } from '../engine/stage';
import type { News } from './news';

const N = {
  marathon: ['A robot beats the human half-marathon record in Beijing, despite hitting a barricade near the finish and having to be helped up', 'https://www.pbs.org/newshour/amp/world/humanoid-robot-wins-beijing-half-marathon-defeating-the-human-world-record'],
  umpire: ['Robot umpires reach the big leagues, with a strike zone sized to each batter, who is measured with his shoes off', 'https://www.ksat.com/news/2026/03/23/robot-umpires-are-coming-to-mlb-heres-how-they-work'],
  magic: ['The world’s most exclusive magic club turns down a robot magician', 'https://www.thestar.com.my/tech/tech-news/2026/06/12/d4ryl-a-robot-magician-is-rejected-by-an-elite-magic-club'],
  eater: ['A student is arrested in Alaska for eating AI-made pictures off a gallery wall', 'https://alaskapublic.org/news/alaska-desk/2026-01-26/a-uaf-student-is-out-on-bail-after-tearing-up-and-eating-another-students-ai-generated-art'],
  dogs: ['Robot dogs with the heads of tech billionaires roam a Berlin museum, printing pictures out the back'],
  runway: ['Robots walk a glossy magazine’s Milan runway with no clothes on, and people have questions', 'https://kz.kursiv.media/en/2026-09-24/engk-yeri-unclothed-robots-on-vogue-runway-spark-backlash-and-confusion/'],
  mascot: ['A walking, talking theme park robot keels over in front of the crowd a day after its debut. Its nose came off'],
  opera: ['A 150-year-old opera festival tries AI-painted scenery and gets booed', 'https://wtop.com/world/2026/08/ai-driven-ring-cycle-sparks-boos-at-150th-anniversary-wagner-festival/'],
  awards: ['Film’s biggest awards now require acting to be “demonstrably performed by humans”', 'https://www.euronews.com/culture/2026/05/04/oscars-new-rules-announced-ai-actors-and-scripts-cannot-win-awards'],
  actors: ['Actors sign a deal with limits on synthetic performers. They can’t strike over it until 2030', 'https://fortune.com/2026/06/05/sag-aftra-approves-four-year-contract-studios-streamers/'],
  ball: ['The World Cup ball has a sensor inside, tells the referee who touched it, and has to be charged', 'https://sbs.com.au/news/article/fifa-tech-heavy-world-cup-chargeable-ball-ai-avatars/p9anynqpc'],
  dub: ['A streaming giant pulls its robot-voiced cartoon dubs after ridicule, then advertises for somebody to run more of them'],
} as const satisfies Record<string, News>;

const RED = '#e2231a', GRN = '#7dff6b', YEL = '#ffd23e', BLU = '#58c7ff', ORG = '#ff8a1f', PNK = '#ff7ac0', GREY = '#8894ad', WHT = '#fffdf2';
/** UNIT-7, from the neck up. */
const noggin = (c = '#d9dee6', trim = '#ff7a1f', led = YEL) => alive(grp(M(G.box(1.12, 0.86, 0.84, 0.2), c, { at: [0, 0.44, 0], tex: 'metal' }), M(G.box(0.92, 0.6, 0.12, 0.12), '#1d2440', { at: [0, 0.44, 0.42] }), M(G.tube(0.12, 0.12, 0.14), '#7b8494', { at: [0, -0.02, 0] }), ...[-1, 1].map(s => M(G.tube(0.15, 0.15, 0.14), trim, { at: [s * 0.6, 0.44, 0], rot: [0, 0, 1.57] }))), 'unit', trim, { at: [0, 0.54, 0.5], r: 0.13, gap: 0.22, eye: led, brow: null, led, mouthY: -0.22, mouthW: 0.62, mouthZ: 0.02 }, 1);
/** Somebody's bottom half, with nobody on it. Hips at 1.1. */
const legs = (c: string, shoe: string) => { const l = [-1, 1].map(s => { const g = grp(M(G.pill(0.19, 0.56), c, { at: [0, -0.4, 0] }), M(G.ball(0.25), shoe, { at: [0, -0.86, 0.14], scale: [0.9, 0.55, 1.45] })); g.position.set(s * 0.28, 1, 0); return g; }), g = grp(M(G.ball(0.56), c, { at: [0, 1.06, 0], scale: [1.05, 0.5, 0.85] }), ...l); return Object.assign(g, { run(p: number) { l.forEach((q, i) => { q.rotation.x = Math.sin(p + i * 3.14) * 0.9; }); } }); };
/** Something in a gold frame. Middle at the origin. */
const framed = (w: number, h: number, bg: string, ...art: THREE.Object3D[]) => grp(M(G.box(w + 0.26, h + 0.26, 0.12, 0.05), '#d9a63a', { tex: 'post' }), M(G.box(w, h, 0.14, 0.02), bg, { line: 0.004 }), ...art.map(a => { a.position.z += 0.1; return a; }));
const eyes = (x: number, y: number, r = 0.08, gap = 0.12) => grp(...[-1, 1].flatMap(s => [M(G.ball(r), '#fff', { at: [x + s * gap, y, 0.06], scale: [1, 1, 0.4], line: 0.003 }), M(G.ball(r * 0.5), INK, { at: [x + s * gap, y, 0.1], scale: [1, 1, 0.4], line: 0 })]));

const marathon: Toon = {
  id: 'somebody-stop-him', title: 'Somebody Stop Him', series: 'Showbiz', news: N.marathon,
  blurb: 'The robot can beat any human over thirteen miles. Nobody asked about corners.',
  vo: {
    b1: `brick|huge live sports commentary|Today, a robot tries to beat the human record! And, for the first time, to finish with a head!`,
    d1: `dale|nervous athlete, stretching|I've trained for this for eleven years. I gave up bread.`,
    u1: `unit|deadpan|I was assembled on Thursday.`,
    u2: `unit|deadpan, mildly interested|I have passed the man. He is leaking from the eyes. It may be coolant.`,
    u3: `unit|deadpan|I hit a duck. The duck was not in the training.`,
    u3b: `unit|deadpan, faintly proud|I hit nothing. I would like that written down.`,
    b2: `brick|rising excitement, then dread|He's going to smash the record! He's going to smash the... oh, that's a fence.`,
    u4: `unit|muffled, calm, from the ground|The rules say I must cross the line. They do not say how much of me.`,
    b3: `brick|ecstatic commentary|The head wins it! The head wins! Fifty minutes flat! The rest of him is pending!`,
    d2: `dale|out of breath, crushed|What about my eleven years?`,
    u5: `unit|generous|You may wear my medal. I have no neck.`,
    d3: `dale|panting, kind|Come on, buddy. I've got you. We'll do it together.`,
    u6: `unit|deadpan, smug|You held me out in front. I beat you by one arm. It was yours.`,
  },
  async play(t) {
    t.scenery({ wall: '#8fd3f0', pattern: 'city', floor: '#8d8794' }); t.music('march');
    const bib = (a: Actor, n: string, y: number, z: number) => { const l = label(n, { w: 0.74, h: 0.5, bg: '#fff', fg: RED, font: 'fat' }); l.position.set(0, y, z); a.body.add(l); }, man = () => { const a = dale(); bib(a, '4112', 1.05, 0.72); a.parts.head!.add(M(G.ring(0.8, 0.09), RED, { at: [0, 1.16, 0], rot: [1.45, 0, 0], scale: [1, 0.92, 1] })); return a; };
    const u = t.add(unit('#f4f7fb', RED, '#58ffe0'), 1.7, 0, 0.6), d = t.add(man(), -1.7, 0, 0.6).mood('scared'); bib(u, '07', 1.55, 0.5);
    const gate = t.add(grp(...[-1, 1].map(s => M(G.box(0.3, 4.4, 0.3, 0.05), RED, { at: [s * 4.4, 2.2, 0] })), M(G.box(9.2, 0.9, 0.2, 0.05), RED, { at: [0, 4.1, 0] })), 0, 0, -1.6), gl = label('START', { w: 5, h: 0.76, bg: RED, fg: '#fff', border: null, font: 'fat' }); gl.position.set(0, 4.1, 0.13); gate.add(gl);
    const dash = Array.from({ length: 12 }, (_, i) => t.add(M(G.box(0.24, 0.02, 0.9, 0.01), '#fff8e0', { line: 0 }), i % 2 ? 2.2 : -2.2, 0.015, -6 + Math.floor(i / 2) * 2.2)); let go = 0, ph = 0;
    const run = t.every(dt => { if (!go) return; ph += dt * (9 + go); for (const m of dash) { m.position.z -= go * dt; if (m.position.z < -7) m.position.z += 13.2; } for (const [a, k] of [[u, 1], [d, 0.6]] as const) { a.body.position.y = Math.abs(Math.sin(ph * k)) * 0.16; a.body.children.slice(0, 2).forEach((l, i) => { l.rotation.x = Math.sin(ph * k + i * 3.14) * 0.95; }); a.arm('L', 0.3, 0.4 + Math.sin(ph * k) * 0.9).arm('R', 0.3, 0.4 - Math.sin(ph * k) * 0.9); } });
    await t.say('b1', null); await t.say('d1'); await t.say('u1'); const mph = await t.dial(6, 60, 'Let him go', 'He has one setting. You choose it.', { start: 14, tick: v => { t.hud(`Speed: ${Math.round(v)} mph`); u.trembling = v / 26; } });
    u.trembling = 0; t.fx('punch'); t.word('BANG!', 0, 3.4); go = 4 + (mph / 60) * 5.5; void t.move(gate, { z: -26 }, 2.2, 'in').then(() => t.gone(gate)); void t.move(d, { z: -4.4 }, 6, 'line'); d.mood('sad');
    let parts = 9, hits = 0, next = 0.7; const obs: { m: THREE.Object3D; hit: boolean }[] = [], duck = () => grp(M(G.ball(0.42), YEL, { at: [0, 0.4, 0], scale: [1, 0.85, 1.1] }), M(G.ball(0.3), YEL, { at: [0, 0.92, 0.14] }), M(G.cone(0.13, 0.3), ORG, { at: [0, 0.9, 0.5], rot: [1.57, 0, 0] }), ...[-1, 1].map(s => M(G.ball(0.05), INK, { at: [s * 0.13, 1, 0.4], line: 0 }))), cups = () => { const g = table(1.7, '#f4f7fb', 0.8); g.scale.z = 0.5; for (let i = 0; i < 5; i++) g.add(M(G.tube(0.14, 0.1, 0.3), BLU, { at: [-0.6 + i * 0.3, 1.1, 0.2], line: 0.005 })); return g; }, bin = () => grp(M(G.tube(0.5, 0.42, 1.1), '#3f8f4a', { at: [0, 0.55, 0], tex: 'metal' }), M(G.dome(0.52), '#3f8f4a', { at: [0, 1.1, 0] }));
    void t.wait(1.6).then(() => t.say('u2', u)); const secs = 11, loose = [...u.body.children].filter(c => c === u.parts.armL || c === u.parts.armR);
    await t.steer(u, secs, 'Steer him. He won’t.', { min: -3.7, max: 3.7, speed: 9, tick: (x, left, dt) => {
      next -= dt; if (next < 0 && left > 1.6) { next = 0.95 - mph / 160; const m = [cone, duck, cups, bin][obs.length % 4](); m.scale.setScalar(1.15); obs.push({ m: t.add(m, Math.max(-3.6, Math.min(3.6, x + rnd(-1.6, 1.6))), 0, 6.6), hit: false }); }
      for (const o of obs) { if (o.hit) continue; o.m.position.z -= go * dt; if (Math.abs(o.m.position.z - 0.7) < 0.32 && Math.abs(o.m.position.x - x) < 0.95) { o.hit = true; hits++; parts = Math.max(2, parts - 1); t.fx('crunch'); t.shake(0.6); u.mood('shock'); t.word(['BONK!', 'QUACK!', 'SPLASH!', 'CLANG!'][hits % 4], x, 3.4); t.toss(o.m, [rnd(-5, 5), 8, 2], { life: 3, r: 0.3 }); const a = loose.pop(); if (a) t.toss(a, [rnd(-4, 4), 7, 3], { life: 6, r: 0.15 }); else t.toss(t.add(M(G.tube(0.16, 0.16, 0.12), GREY), x, 2, 1), [rnd(-4, 4), 6, 3], { life: 6, r: 0.15 }); } if (o.m.position.z < -8) o.m.visible = false; } t.hud(`Parts attached: ${parts}`);
    } }); t.hush(); await t.say(hits ? 'u3' : 'u3b', u); go = 0; run(); for (const o of obs) t.gone(o.m); dash.forEach(m => t.gone(m)); u.body.position.y = 0; t.gone(d); u.position.set(-6.4, 0, 0.3); u.mood('happy');
    for (let i = 0; i < 10; i++) t.add(M(G.box(0.3, 0.02, 0.42, 0.01), i % 2 ? INK : '#fff', { line: 0 }), 3.5 + (i % 2) * 0.3, 0.015, -1.6 + Math.floor(i / 2) * 0.84); t.add(sign('FINISH', 2.6, 0.9, { bg: RED, fg: '#fff', post: 2.9 }), 3.7, 0, -1.7);
    const fence = t.add(grp(...[0.5, 1.05].map(y => M(G.box(2.6, 0.32, 0.12, 0.04), y > 1 ? ORG : '#fff', { at: [0, y, 0] })), ...[-1, 1].map(s => M(G.box(0.16, 1.4, 0.5, 0.04), GREY, { at: [s * 1.05, 0.7, 0] }))), 0.2, 0, 0.1); fence.rotation.y = 0.9;
    void t.say('b2', null); await t.wait(2.4); await t.move(u, { x: -0.7 }, 0.75, 'in'); t.boom(0, 1.4, 0.4, 0.8); const at = u.position.clone(); t.gib(u, { goo: null }); t.toss(fence, [6, 9, -2], { life: 4, r: 0.4 }); const L = t.add(legs('#f4f7fb', RED), at.x + 0.8, 0, -0.5); let q = 0; const off = t.every(dt => { q += dt * 16; L.run(q); L.position.x += dt * 5.5; L.rotation.y = 1.3; if (L.position.x > 9) { off(); L.visible = false; } });
    const h = t.add(noggin('#f4f7fb', RED, '#58ffe0'), -1.4, 3.4, 1.2).mood('bored'); await t.move(h, { y: 0 }, 0.45, 'in'); t.fx('punch'); t.hud('To the line: 40 feet'); await t.say('u4', h); h.mood('ok');
    const r = await t.fling(h, [{ o: [3.7, 1.5, 0.4], t: 'Finish', r: 1.3 }], 'Get him over the line. Any of him.', { name: 'Throw the head', dy: 0.4 }); h.rotation.z = 0;
    if (r === 0) { t.fx('bell'); t.confetti(70); await t.move(h, { y: 0, x: 4.3, z: 1.3 }, 0.35, 'in'); h.mood('smug'); t.snap(); await t.say('b3', null); const e = t.add(man(), -7, 0, 0.6).mood('sad'); await t.walk(e, 1.9, 4.5); await t.say('d2', e); await t.say('u5', h); e.mood('dead'); void t.move(e, { rz: 1.5 }, 0.5, 'in'); await t.wait(0.6); return t.end('The legs were last seen entering another province.', `PARTS FINISHED: ${parts > 8 ? 2 : 1} OF 9`); }
    h.mood('sad'); if (Math.abs(h.position.x) > 3) h.position.x = 0; h.position.z = 1.2; const e = t.add(man(), -7, 0, 0.5).mood('happy'); await t.walk(e, h.position.x - 1.1, 4.5); await t.say('d3', e); e.arm('R', 1.2, 0.8); await t.move(h, { x: e.position.x + 1.35, y: 1.3, z: 0.7 }, 0.3); const ride = t.every(() => { h.position.x = e.position.x + 1.35; }); t.snap(); await t.walk(e, 2.7, 2.2); t.fx('bell'); t.confetti(60); h.mood('smug'); ride(); await t.say('u6', h); e.mood('shock'); await t.wait(0.7); await t.end('Second place: the man who carried the winner.', 'MARGIN: ONE ARM');
  },
};

const strike: Toon = {
  id: 'zone-of-a-hamster', title: 'The Smallest Strike Zone in Baseball', series: 'Showbiz', news: N.umpire,
  blurb: 'The robot umpire measures every batter. You’re pitching. The batter is a hamster.',
  vo: {
    h1: `hank|puffed up, defensive|I'm five foot four. It says so on my card. I wrote the card.`,
    r1: `robo|flat stadium announcement|Please measure the batter. No shoes. No hat. No lying.`,
    r2: `robo|clinical|Strike zone calculated. It is about the size of a cracker.`,
    j1: `judge|gravelly umpire, certain|Strike! Forty years I've stood here. That was a strike.`,
    r3: `robo|cool correction|Ball. It missed by one whisker. His.`,
    r4: `robo|grudging, clinical|Strike. Statistically, that was an accident.`,
    h3: `hank|overjoyed, strolling|I'm walking! I'm a pro athlete, and all I do is walk!`,
    h4: `hank|outraged|Out? I been robbed by a toaster on a stick!`,
    l1: `larry|sports agent, thrilled|New signing! Shortest hitter in history! Forty million, guaranteed!`,
    g1: `timmy|tiny, sweet, hopeful|Hi, everybody! I brought my own bat.`,
    j3: `judge|tired, unimpressed|That's a grape.`,
    r6: `robo|firm|That is an all-star.`,
    j4: `judge|chewing slowly, satisfied|Well. Now he's out.`,
  },
  async play(t) {
    t.scenery({ wall: '#7cc7ea', pattern: 'hills', floor: '#5aa746' }); t.music('farm'); t.add(M(G.tube(4.4, 4.4, 0.03, 48), '#d0935a', { line: 0.004 }), 0, 0.01, 0); t.add(M(G.slab([[-0.5, 0.3], [0.5, 0.3], [0.5, -0.1], [0, -0.5], [-0.5, -0.1]], 0.05), '#fff', { rot: [-1.571, 0, 0] }), 0, 0.05, 0.3); t.add(sign('HAMSTERS 0   VISITORS 0', 5, 0.9, { bg: '#1f4a34', fg: YEL, post: 3.4 }), 0, 0, -3.4);
    const h = t.add(hank(), -2.2, 0, 0.2).mood('smug'), j = t.add(judge(), 1.5, 0, -1.5), bat = M(G.pill(0.13, 1.5), '#d9a05a', { at: [0.1, 0.1, 0.3], rot: [0.3, 0, -0.4], tex: 'wood' }); h.parts.armL.add(bat); j.body.add(M(G.box(1.5, 1.05, 0.3, 0.2), '#2f3e63', { at: [0, 1.15, 0.62] })); h.body.add(M(G.dome(0.72), RED, { at: [0, 1.78, 0.1] }), M(G.box(0.7, 0.08, 0.5, 0.04), RED, { at: [0, 1.84, 0.82] }));
    const bot = t.add(alive(grp(...[-1, 0, 1].map(s => M(G.pill(0.06, 1.3), GREY, { at: [s * 0.4, 0.7, s ? 0.2 : -0.4], rot: [s ? -0.2 : 0.3, 0, s * 0.35] })), M(G.box(1.5, 1.05, 0.9, 0.18), '#2f5fd0', { at: [0, 1.95, 0], tex: 'metal' }), M(G.box(1.2, 0.76, 0.1, 0.1), '#1d2440', { at: [0, 1.95, 0.45] }), M(G.tube(0.24, 0.3, 0.3), INK, { at: [0, 2.62, 0.1] }), M(G.ball(0.1), RED, { at: [0.5, 2.55, 0], glow: 0.8 })), 'robo', '#2f5fd0', { at: [0, 2.05, 0.52], r: 0.14, gap: 0.24, eye: GRN, led: GRN, brow: null, mouthY: -0.26, mouthW: 0.6, mouthZ: 0.02 }, 2.8), 4.3, 0, -0.4);
    await t.say('h1'); await t.say('r1', bot); const bar = t.add(M(G.box(2.6, 0.18, 1, 0.04), YEL), -2.2, 2.4, 0.4), post = t.add(M(G.box(0.24, 3.4, 0.24, 0.04), '#d9a05a'), -3.8, 1.7, 0.2);
    const H = await t.dial(0.8, 2.4, 'That’s his height', 'Lower it until he’s measured. You can keep going.', { start: 2.4, tick: v => { bar.position.y = v + 0.09; const k = Math.min(1, v / 2.1); h.scale.set(1 + (1 - k) * 0.55, k, 1); h.mood(k < 0.75 ? 'crazy' : k < 1 ? 'shock' : 'smug'); t.hud(`Height: ${(v * 2.55).toFixed(1)} inches`); } }); t.gone(bar); t.gone(post); h.mood('happy');
    const zone = t.add(new THREE.Group(), 0, 0, 0.3), draw = (w: number, z: number, y: number) => { zone.clear(); for (const [X, Y, W, Q] of [[0, z / 2, w, 0.07], [0, -z / 2, w, 0.07], [w / 2, 0, 0.07, z], [-w / 2, 0, 0.07, z]]) zone.add(M(G.box(W, Q, 0.07, 0.01), GRN, { at: [X, Y, 0], glow: 0.9, line: 0.004 })); zone.position.y = y; }, zh = H * 0.34; draw(0.72, zh, H * 0.48 + 0.2); t.fx('ding'); await t.say('r2', bot);
    let balls = 2, outs = 1, first = true, told = false; const hud = () => t.hud(`Balls: ${balls}   Strikes: ${outs}`), mk = () => grp(M(G.ball(0.24), '#fff', { gloss: 0.2 }), ...[-1, 1].map(s => M(G.ring(0.19, 0.014), RED, { at: [s * 0.13, 0, 0.05], rot: [0, s * 0.8, 0], line: 0 }))); hud();
    while (balls < 4 && outs < 3) {
      const b = t.add(mk(), 0.2, 0.9, 4), r = await t.fling(b, [{ o: zone, t: 'Strike zone', r: Math.max(0.36, zh * 0.62) }], first ? 'Throw it through the cracker.' : 'Again. He’s very relaxed.', { name: 'Throw the ball', dy: 0, r: 0.5, spin: 14 }); t.fx('punch');
      if (r === 0) { h.mood('shock'); t.puff(0, zone.position.y, 0.4, '#e8d0b0', 4); } else if (Math.random() < 0.5) { h.mood('crazy'); h.bump(1.4); } t.gone(b);
      if (first) { first = false; j.mood('angry'); j.arm('R', 1.9); await t.say('j1'); j.arm('R', 0.35); await t.tap([{ o: h, name: 'Tap the batter’s hat to challenge the call', r: 0.7, dy: H * 0.8 }], 'The batter may tap his hat to challenge. Tap it.'); t.fx('squeak'); h.bump(1); }
      if (r === 0) { outs++; hud(); t.fx('buzz'); t.word('STRIKE!', 0, 3.2, 1.5, GRN); if (!told) await t.say('r4', bot); told = true; } else { balls++; hud(); t.word('BALL!', 0, 3.2); if (balls === 3) await t.say('r3', bot); else await t.wait(0.6); } h.mood('happy'); j.mood('bored');
    }
    if (balls > 3) { t.fx('tada'); h.mood('happy'); void t.walk(h, -5, 1.1); await t.say('h3'); } else { h.mood('angry'); await t.say('h4'); void t.walk(h, -5, 3); }
    zone.clear(); const l = t.add(larry(), -7.5, 0, 1).mood('happy'); await t.walk(l, -2.2, 5); l.look(1, 0); await t.say('l1'); const g = t.add(alive(grp(M(G.ball(0.4), '#8a4bd6', { at: [0, 0.4, 0], gloss: 1 }), M(G.tube(0.04, 0.05, 0.18), '#6b4c1c', { at: [0, 0.86, 0] }), M(G.pill(0.05, 0.5), '#d9a05a', { at: [0.5, 0.6, 0.1], rot: [0, 0, -0.5] })), 'timmy', '#8a4bd6', { at: [0, 0.48, 0.32], r: 0.12, gap: 0.14, lid: '#8a4bd6', mouthY: -0.22, mouthW: 0.3, mouthZ: 0.05 }, 0.9), -1.7, 1.4, 1.4).mood('happy'); t.fx('pop'); await t.move(g, { x: 0, y: 0, z: 0.9 }, 0.5, 'back'); t.hud('Batter: 0.9 inches'); await t.say('g1', g); t.snap();
    const b = t.add(mk(), 0.2, 0.9, 4), r = await t.fling(b, [{ o: g, t: 'The all-star', r: 0.45, dy: 0.4 }], 'Pitch to the all-star. He believes in you.', { name: 'Throw the ball', dy: 0, r: 0.5, spin: 14 }); t.gone(b); if (r === 0) { t.fx('squeak'); g.mood('crazy'); t.word('BOINK!', 0, 2); await t.hop(g, 1.2, 0.5); } else { t.fx('whoosh'); g.mood('happy'); } t.gone(zone);
    await t.move(j, { x: 0.9, z: 0.6 }, 0.7); j.mood('bored'); j.look(-0.6, -0.8); await t.say('j3'); await t.say('r6', bot); g.mood('scared'); j.arm('L', 1.4, 1); await t.move(g, { x: 0.86, y: 1.75, z: 1.5 }, 0.5); t.gone(g); t.fx('chomp'); t.word('CHOMP!', 0.9, 3.7, 2, '#8a4bd6'); j.arm('L', 0.35); l.mood('shock'); bot.mood('shock'); await t.wait(0.5); j.mood('smug'); await t.say('j4'); await t.end('He is survived by a forty million dollar raisin.', `STRIKEOUTS: ${outs > 2 ? 1 : 0}   SNACKS: 1`);
  },
};

const magic: Toon = {
  id: 'no-trick-to-it', title: 'No Trick To It', series: 'Showbiz', news: N.magic,
  blurb: 'A robot applies to the magic club. It read the instructions for sawing a man in half. Just the instructions.',
  vo: {
    t1: `tort|slow, pompous|Son, this club has kept its secrets since nineteen oh five. I have forgotten most of them.`,
    u1: `unit|flat stage patter|Behold. A card. It was in my sleeve. I am legally required to tell you.`,
    u2: `unit|flat|A rabbit. He was in there the whole time. He would like a sandwich.`,
    u2b: `unit|flat|A mackerel. That is not the trick. I do not know whose mackerel that is.`,
    u3: `unit|flat, helpful|I will now saw this man in half. I have read the method. The method is sawing.`,
    d1: `dale|nervous laugh, from inside a box|There's a trick, right? Those are fake feet?`,
    u4: `unit|flat|Those are your feet.`,
    d2: `dale|quiet surprise|Oh. That's drafty.`,
    u5: `unit|flat, turning a page|Putting him back is not in the instructions.`,
    d3: `dale|dismayed|They're on backwards. I can see where I've been.`,
    t3: `tort|slow, wondering joy|Well, I'll be. I have not had knees since the war.`,
    u6: `unit|flat|He is now our tallest member.`,
    u7: `unit|flat, a big finish|For my last trick, I have published all of your secrets. That is how you make a club disappear.`,
  },
  async play(t) {
    t.scenery({ wall: '#6a2a63', pattern: 'curtain', floor: '#8a4a34' }); t.music('lounge'); const club = t.add(sign('THE MAGIC CLUB · EST. 1905', 5.4, 0.7, { bg: '#2a1740', fg: YEL, post: 4.7 }), 0, 0, -3.2), o = t.add(tort(), -4.7, 0, 0.7).mood('bored'), u = t.add(unit('#e9edf5', '#8a4bd6', YEL), 0.1, 0.2, -1.3); o.look(1, 0);
    const tall = (r: number, c = '#241a35') => grp(M(G.tube(r * 1.6, r * 1.6, 0.09), c, { at: [0, 0.04, 0] }), M(G.tube(r * 1.02, r * 0.92, r * 1.7), c, { at: [0, r * 0.85, 0] }), M(G.tube(r * 0.97, r * 0.95, 0.16), RED, { at: [0, r * 0.2, 0], line: 0 })), uh = tall(0.36); uh.position.set(0, 0.86, 0); u.parts.head!.add(uh); u.body.add(M(G.slab([[-0.5, 2.1], [0.5, 2.1], [1.15, 0.1], [-1.15, 0.1]], 0.06), RED, { at: [0, 0, -0.5], tex: 'cloth' }));
    await t.say('t1'); u.arm('R', 1.5, 0.5); const card = t.add(label('A', { w: 0.7, h: 1, bg: '#fff', fg: RED, font: 'fat' }), 1.2, 2.2, -0.6); t.fx('pop'); void t.move(card, { x: 1.7, y: 3.2, z: 0.2, rz: -0.2 }, 0.3, 'back'); await t.say('u1'); t.gone(card); u.arm('R', 0.35);
    t.add(grp(M(G.tube(0.7, 0.7, 0.12), YEL, { at: [0, 1, 0] }), M(G.tube(0.08, 0.1, 1), YEL, { at: [0, 0.5, 0] }), M(G.tube(0.4, 0.5, 0.08), YEL, { at: [0, 0.04, 0] })), 3.6, 0, 0.8); const hat = t.add(tall(0.62), 3.6, 2.12, 0.8); hat.rotation.x = Math.PI;
    const n = await t.repeat(['Abra', 'Cada', 'Bra'], 4, 'Now you say it. In order. It matters.', { watch: 'The magic words. Watch.', tick: (_, i) => { t.squash(u); hat.position.y = 2.12 + (i % 2) * 0.08; } }), fur = '#fffaf0', good = n > 3;
    const pet = good ? alive(grp(M(G.ball(0.5), fur, { at: [0, 0.5, 0], tex: 'fur' }), M(G.ball(0.4), fur, { at: [0, 1.1, 0.1], tex: 'fur' }), ...[-1, 1].map(s => M(G.pill(0.1, 0.55), fur, { at: [s * 0.18, 1.7, 0], rot: [0, 0, -s * 0.14], tex: 'fur' })), M(G.ball(0.07), PNK, { at: [0, 1.06, 0.5] })), '', fur, { at: [0, 1.22, 0.4], r: 0.13, gap: 0.15, lid: fur, mouthY: -0.3, mouthW: 0.3, mouthZ: 0.08, teeth: 'buck' }, 1.9) : alive(grp(M(G.ball(0.5), '#5f9fc9', { at: [0, 0.8, 0], scale: [0.85, 1.6, 0.7], gloss: 1 }), M(G.cone(0.5, 0.6), '#4a86b0', { at: [0, 0.05, 0], scale: [1.2, 1, 0.3] }), ...[-1, 1].map(s => M(G.cone(0.2, 0.5), '#4a86b0', { at: [s * 0.5, 0.8, 0], rot: [0, 0, s * 1.9], scale: [1, 1, 0.4] }))), '', '#5f9fc9', { at: [0, 1.2, 0.3], r: 0.17, gap: 0.2, mouthY: -0.36, mouthW: 0.4, mouthZ: 0.05, teeth: 'none', brow: null }, 1.7);
    t.add(pet, 3.6, 1.3, 0.8).mood(good ? 'happy' : 'shock'); t.puff(3.6, 2.4, 1, '#d9b8ff'); t.fx(good ? 'tada' : 'splat'); await t.move(pet, { y: 2.2 }, 0.4, 'back'); await t.say(good ? 'u2' : 'u2b'); void t.move(hat, { x: 5.6, y: 0.05, z: -0.6, rx: 0 }, 0.4); await t.move(pet, { x: 4.4, y: 0, z: 1.1 }, 0.4);
    t.add(table(4.6, '#b8703a', 0.7), -0.1, 0, 0.3); const d = dale(); d.idle = 0.3; const box = (x: number) => grp(M(G.box(1.35, 1.6, 1.56, 0.05), '#3f7fd0', { at: [x, 0, 0], tex: 'wood' }), M(G.slab([[0, 0.3], [0.09, 0.09], [0.3, 0], [0.09, -0.09], [0, -0.3], [-0.09, -0.09], [-0.3, 0], [-0.09, 0.09]], 0.05), YEL, { at: [x, 0, 0.8] })), A = t.add(box(0), -0.62, 1.6, 0.3), B = t.add(box(0), 0.82, 1.6, 0.3), fd = legs('#6b6350', '#2a2230'); fd.rotation.z = 1.571; fd.position.set(1.3, 0, 0); B.add(fd);
    d.body.children.slice(0, 2).forEach(c => { c.visible = false; }); const arms = (v: boolean) => { d.parts.armL.visible = d.parts.armR.visible = v; }; arms(false); t.add(d, 0.05, 1.6, 0.3).mood('scared'); d.rotation.z = 1.571; t.fx('boing'); await t.say('u3'); d.mood('scared'); await t.say('d1', d); await t.say('u4');
    const saw = t.add(grp(M(G.slab([[-1.5, 0.35], [1.4, 0.2], [1.4, -0.1], ...Array.from({ length: 29 }, (_, i) => [1.4 - i * 0.1, i % 2 ? -0.1 : -0.24]), [-1.5, -0.2]], 0.04), '#e8edf4', { tex: 'metal' }), M(G.box(0.6, 0.75, 0.2, 0.12), '#a9562c', { at: [-1.7, 0.08, 0], tex: 'wood' })), 0.1, 2.7, 1.2); saw.rotation.z = 0.5; t.music('tense');
    await t.crank(6, 'Saw. He says it’s fine.', { tick: (k, sp) => { saw.position.set(0.1 + Math.sin(k * 6.28) * 0.7, 2.7 - k * 0.2 + Math.sin(k * 6.28) * 0.35, 1.2); d.trembling = 1 + sp; if (sp > 0.3 && Math.random() < 0.3) t.toss(t.add(M(G.box(0.1, 0.07, 0.07, 0.01), '#e8c890', { line: 0.003 }), 0.1, 1.6, 1.1), [rnd(-2, 2), rnd(1, 4), 2], { life: 1.4, r: 0.04, fade: true }); } });
    d.trembling = 0; t.gone(saw); t.fx('crunch'); t.shake(0.5); void t.move(d, { x: -0.35 }, 0.4, 'back'); void t.move(A, { x: -1.02 }, 0.4, 'back'); await t.move(B, { x: 1.75 }, 0.4, 'back'); d.mood('shock'); let kick = 0; const kk = t.every(dt => { kick += dt * 13; fd.run(kick); }); await t.say('d2', d); t.snap(); await t.say('u5'); kk(); t.gone(B); const L = t.add(legs('#6b6350', '#2a2230'), 1.9, 0, 1.5); t.fx('boing'); await t.hop(L, 0.8); let ph = 0, rush = 5; const jog = t.every(dt => { ph += dt * rush; L.run(ph); });
    const c = await t.drag(L, [{ o: A, t: 'Dale', r: 1.1, dy: 0.2, c: BLU }, { o: o, t: 'The Senator', r: 1.2, dy: 1, c: GRN }, { o: pet, t: good ? 'The rabbit' : 'The mackerel', r: 1.1, dy: 0.8, c: YEL }], 'Those need to go on somebody.', { name: 'Legs', dy: 0.7, r: 0.9 }); t.fx('pop'); t.puff(L.position.x, 1.4, 1.3);
    if (c === 0) { t.gone(A); arms(true); d.rotation.z = 0; d.position.set(-1.6, 0.16, 1.4); L.position.set(-1.6, 0, 1.4); L.rotation.y = Math.PI; d.mood('sad'); await t.say('d3', d); rush = 14; void t.move(d, { x: -2.2 }, 1.2, 'line'); await t.move(L, { x: -2.2 }, 1.2, 'line'); }
    else { const who = c === 1 ? o : pet; L.position.set(who.position.x, 0, 1.3); who.position.set(L.position.x, c === 1 ? 0.85 : 1.1, 1.3); who.mood('happy'); if (c === 1) { L.scale.x = 1.4; await t.say('t3'); } else await t.say('u6'); rush = 20; for (const x of c === 1 ? [3, -4] : [-3.4, 3.6]) { t.fx('whoosh'); const s = Math.sign(x - who.position.x); L.rotation.y = s; void t.move(who, { x }, 0.8); await t.move(L, { x }, 0.8); } L.rotation.y = 0; }
    rush = 4; u.arm('L', 1.9).arm('R', 1.9); await t.say('u7'); u.arm('L', 0.35).arm('R', 0.35); t.fx('bell'); t.dim(0.5); for (const a of [o, d, pet]) { t.puff(a.position.x, a.position.y + 1.2, 1.4, '#d9b8ff', 9); t.gone(a); await t.wait(0.18); } t.gone(A); t.toss(club, [1, 2, 3], { life: 5, r: 0.3 }); t.dim(1); await t.wait(1.1); await t.end('The legs have been offered a residency.', 'SECRETS LEFT: 0');
  },
};

const lunch: Toon = {
  id: 'still-life-with-dentures', title: 'Still Life With Dentures', series: 'Showbiz', news: N.eater,
  blurb: 'Opening night at the gallery. Grandma Dot skipped dinner.',
  vo: {
    z1: `zane|hushed, proud|I made sixty of these before breakfast. That one is about my breakfast.`,
    o1: `dot|sweet, peckish|I've been to a lot of galleries, sugar. This is the first one with snacks.`,
    o2: `dot|chewing, delighted|Oh, this one's mostly fingers. They're crunchy.`,
    o7: `dot|sly whisper|That's for the car.`,
    z2: `zane|quietly horrified|Please stop. That one took me nine seconds.`,
    u1: `unit|monotone museum guard|Ma'am. Do not touch the art with your stomach.`,
    o3: `dot|critical, mouth full|This one needs gravy. Everything in it has too many teeth.`,
    v1: `vinny|electrified dealer|Wait. She's eating it? That's performance art! Two hundred grand!`,
    o4: `dot|worried, gurgling|Oh dear. The astronaut's coming back.`,
    v3: `vinny|awestruck|It's better! It's been through an editor!`,
    a0: `dot|pleased|Half a million dollars? There'll be another one Thursday.`,
    a1: `dot|happily, tucking in|Leftovers.`,
    a2: `zane|serene, jealous|I've never had a piece rejected by a body before. I'm moved.`,
  },
  async play(t) {
    t.scenery({ wall: '#9fc7b4', pattern: 'plain', floor: '#c08a55', bare: true }); t.music('lounge'); const s = t.add(dot(), 2, 0, 0.8).mood('happy'), z = t.add(zane(), 4.8, 0, 0).mood('smug'); s.look(-1, 0); z.look(-1, 0);
    const cat = framed(1.45, 1.45, PNK, M(G.ball(0.36), ORG, { at: [0, -0.1, 0], scale: [1, 0.9, 0.25] }), ...[-1, 1].map(q => M(G.cone(0.14, 0.26), ORG, { at: [q * 0.22, 0.24, 0], scale: [1, 1, 0.3] })), ...[0, 1, 2, 3, 4, 5, 6].map(i => M(G.pill(0.045, 0.28), ORG, { at: [-0.42 + i * 0.14, -0.5, 0], scale: [1, 1, 0.4], line: 0.004 })), eyes(0, -0.05), eyes(0, -0.26, 0.05, 0.08));
    const space = framed(1.45, 1.45, '#2b3570', M(G.ball(0.34), '#fff', { at: [0, 0.2, 0], scale: [1, 1, 0.25] }), M(G.ball(0.25), '#e8ae80', { at: [0, 0.2, 0.06], scale: [1, 0.9, 0.2] }), M(G.box(0.6, 0.5, 0.1, 0.1), '#fff', { at: [0, -0.36, 0] }), eyes(0, 0.26, 0.06, 0.1), M(G.ring(0.1, 0.03), RED, { at: [0, 0.09, 0.12], line: 0 }), ...[0, 1, 2, 3].map(i => M(G.pill(0.05, 0.3), '#fff', { at: [(i % 2 ? 1 : -1) * (0.46 + (i > 1 ? 0.1 : 0)), -0.28 - (i > 1 ? 0.2 : 0), 0], rot: [0, 0, (i % 2 ? 1 : -1) * 0.9], scale: [1, 1, 0.4] })));
    const hand = framed(1.45, 1.45, YEL, M(G.ball(0.3), '#f2b48c', { at: [0, -0.2, 0], scale: [1.2, 1, 0.3] }), ...Array.from({ length: 9 }, (_, i) => M(G.pill(0.05, 0.34), '#f2b48c', { at: [Math.cos(0.3 + i * 0.32) * 0.46, -0.16 + Math.sin(0.3 + i * 0.32) * 0.5, 0], rot: [0, 0, 0.3 + i * 0.32 - 1.571], scale: [1, 1, 0.5], line: 0.004 })), M(G.ring(0.12, 0.03), RED, { at: [0, -0.2, 0.1], line: 0 }));
    const pics = [hand, cat, space], X = [-4.9, -2.9, -0.9]; pics.forEach((p, i) => { t.add(p, X[i], 2.5, -0.6); const l = t.add(label(['HANDS · $900', 'CAT(S) · $900', 'SPACE · $900'][i], { w: 1.2, h: 0.32, bg: '#fff' }), X[i], 1.35, -0.7); l.name = 'tag'; });
    const purse = t.add(grp(M(G.box(1.1, 0.8, 0.6, 0.2), '#8a3b63', { at: [0, 0.42, 0], tex: 'cloth' }), M(G.ring(0.34, 0.06, Math.PI), '#8a3b63', { at: [0, 0.8, 0] }), M(G.ball(0.1), YEL, { at: [0, 0.74, 0.3] })), 0.4, 0, 1.7); await t.say('z1'); await t.say('o1');
    let ate = 0, kept = 0, guard: Actor | null = null; const order = [2, 1, 0]; for (let i = 0; i < 3; i++) {
      const p = pics[order[i]], c = await t.drag(p, [{ o: s.parts.mouth!, t: 'Grandma', r: 1.2, c: PNK }, ...(i < 2 || ate ? [{ o: purse, t: 'Her purse', r: 1, dy: 0.7, c: YEL }] : [])], ['Grandma is hungry.', 'She could go for another.', 'One left. She’s looking at it.'][i], { name: 'Painting', dy: 0, r: 0.9 });
      if (c === 0) { ate++; t.fx('chomp'); await t.move(p, { s: 0.42 }, 0.2); await t.mash('Chew', 9, 'Help her chew. The frame is oak.', { decay: 0.3, c: PNK, tick: (k, hit) => { if (hit) { t.fx('crunch'); s.bump(0.8); p.scale.setScalar(0.42 * (1 - k) + 0.01); t.toss(t.add(M(G.box(0.14, 0.09, 0.06, 0.01), ['#d9a63a', '#fff', PNK][ate % 3], { line: 0.003 }), 2, 2, 1.7), [rnd(-2, 2), rnd(1, 3), 2], { life: 2, r: 0.04, fade: true }); } } }); t.gone(p); s.scale.set(1 + ate * 0.13, 1, 1 + ate * 0.1); t.hud(`Eaten: ${ate}   Value: $${(ate * 900).toLocaleString('en-US')}`); if (ate === 1) await t.say('o2'); else if (ate === 3) await t.say('o3'); }
      else { kept++; t.fx('gulp'); await t.move(p, { s: 0.1, y: 0.6 }, 0.25); t.gone(p); s.mood('smug'); if (kept === 1) await t.say('o7'); s.mood('happy'); }
      if (i === 0) { z.mood('scared'); await t.say('z2'); } if (i === 1) { guard = t.add(unit('#5a6b8c', '#2a3350', RED), 7, 0, -0.9).mood('bored'); await t.walk(guard, -2, 9); await t.say('u1', guard); }
    }
    const v = t.add(vinny(), 7, 2.6, 1.4).mood('crazy'); if (guard) void t.walk(guard, -5.2, 4); await t.move(v, { x: -0.6, y: 1.3, z: 0.4 }, 0.6, 'out'); v.look(0.35, 0); await t.say('v1'); s.mood('scared'); t.fx('fart'); s.trembling = 1; await t.say('o4'); const V = await t.hold('Hold it in', 3.2, 'Grandma is about to make a statement. Hold it in.', { c: ORG, tick: k => { s.trembling = 1 + k * 3; s.scale.set(1.2 + k * 0.7, 1, 1.15 + k * 0.5); t.hud(`Pressure: ${Math.round(k * 100)}%`); } }), big = V >= 0.98;
    s.trembling = 0; s.scale.set(1, 1, 1); s.mood('shock'); if (big) { t.boom(2, 2, 1.4, 0.8); t.fx('fart'); t.goo('#e8ae80', 5); } else { t.fx('fart'); t.word('URP!', 2, 3.6); t.shake(0.4); }
    const mix = framed(3, 2.1, '#7a5bd0', M(G.ball(0.55), YEL, { at: [0.75, 0.4, -0.02], scale: [1, 1, 0.12] }), M(G.ball(0.5), '#fff', { at: [-0.5, -0.1, 0], scale: [1, 1, 0.25] }), M(G.ball(0.38), ORG, { at: [-0.5, -0.1, 0.08], scale: [1, 0.9, 0.25] }), ...[-1, 1].map(q => M(G.cone(0.14, 0.28), ORG, { at: [-0.5 + q * 0.24, 0.3, 0.06], scale: [1, 1, 0.3] })), ...Array.from({ length: 8 }, (_, i) => M(G.pill(0.06, 0.34), '#f2b48c', { at: [0.1 + i * 0.16, -0.7 + Math.sin(i) * 0.08, 0.04], scale: [1, 1, 0.5], line: 0.004 })), ...eyes(-0.5, 0, 0.13, 0.17).children.map(e => { e.position.z += 0.13; return e; }), M(G.ring(0.14, 0.035), RED, { at: [-0.5, -0.24, 0.2], line: 0 }));
    for (const q of [-1, 1]) for (const y of [-1, 1]) mix.add(M(G.ball(0.26), '#ffc928', { at: [q * 1.6, y * 1.15, 0.06], gloss: 1 })); mix.add(M(G.slab([[-0.7, 0], [-0.8, 0.5], [-0.4, 0.28], [0, 0.7], [0.4, 0.28], [0.8, 0.5], [0.7, 0]], 0.12), '#ffc928', { at: [0, 1.15, 0], gloss: 1 }));
    t.add(mix, 2, 2, 1.6); mix.scale.setScalar(0.2); await t.move(mix, { x: -3.4, y: 2.5, z: -0.5, s: 0.95, rz: 0.05 }, 0.7, 'back'); t.fx('slap'); t.fx('bell'); t.confetti(30); t.hud(''); v.look(-0.35, 0); void t.move(v, { x: 0.1, y: 1.6 }, 0.3); if (guard) guard.visible = false; s.mood('happy'); await t.say('v3'); t.snap(); const c = await t.pick([{ t: 'Sell it', c: GRN }, { t: 'Eat it again', c: PNK }, { t: 'Give it back to Zane', c: BLU }], 'Untitled (Lunch). What now?');
    if (c === 0) { t.bills(26, 2, 3); t.fx('cash'); await t.say('a0'); } else if (c === 1) { await t.move(mix, { x: 2, y: 1.9, z: 1.9, s: 0.2 }, 0.5); t.fx('chomp'); t.gone(mix); await t.say('a1'); v.mood('sad'); } else { z.mood('sad'); void t.move(mix, { x: 4.6, y: 3.9, z: -0.8, s: 0.6 }, 0.5); await t.say('a2'); } await t.end('The critics called it hard to stomach. Grandma called it Tuesday.', `ART EATEN: ${ate + (c === 1 ? 1 : 0)}   DENTURES: HOLDING`);
  },
};

/** Take somebody's head and put a robot dog behind it. s: which way the back end points. */
const mutt = (a: Actor, s: number, c: string) => {
  for (const k of [...a.body.children]) if (k !== a.parts.head) k.removeFromParent(); const h = a.parts.head!; h.position.set(0, 0.95, 0.35); h.scale.setScalar(0.86); a.tall = 2.5;
  const tail = grp(M(G.pill(0.07, 0.7), GREY, { at: [0, 0.4, 0] }), M(G.ball(0.14), RED, { at: [0, 0.85, 0], glow: 0.6 })); tail.position.set(s * 1.85, 1.25, 0); tail.rotation.z = -s * 0.6; const belly = new THREE.Group(); belly.position.set(s * 0.95, 0.85, 0.4);
  const L = [0.3, 1.6].flatMap(x => [0.26, -0.3].map(z => { const l = grp(M(G.pill(0.12, 0.45), '#3b3344', { at: [0, -0.3, 0] }), M(G.ball(0.17), INK, { at: [0, -0.64, 0.04], scale: [1, 0.6, 1.2] })); l.position.set(s * x, 0.74, z); return l; }));
  a.body.add(M(G.box(1.9, 0.72, 0.8, 0.26), c, { at: [s * 0.95, 1.02, 0], tex: 'metal' }), M(G.box(0.1, 0.4, 0.5, 0.04), INK, { at: [s * 1.9, 0.98, 0], line: 0.004 }), M(G.ring(0.36, 0.08), RED, { at: [0, 1.02, 0.3], rot: [1.4, 0, 0] }), M(G.ball(0.12), YEL, { at: [0, 0.86, 0.68] }), M(G.box(0.5, 0.2, 0.06, 0.03), YEL, { at: [s * 0.95, 1.1, 0.41] }), tail, belly, ...L);
  let p = 0; a.ticks.push((dt, t) => { tail.rotation.z = -s * 0.6 + Math.sin(t * 14) * 0.3; p += dt * (a.userData.run ?? 0); L.forEach((l, i) => { l.rotation.z = Math.sin(p + i * 2.1) * (a.userData.run ? 0.7 : 0); }); }); return Object.assign(a, { belly, rear: s });
};
const dogs: Toon = {
  id: 'good-boys', title: 'Good Boys', series: 'Showbiz', news: N.dogs,
  blurb: 'Two founders’ heads, two robot dogs, one clean museum floor. You have the basket.',
  vo: {
    p1: `pam|bright museum tour voice, strained|They wander. They look at the art. And then they do their own. On the floor.`,
    z1: `zane|serene|I'm not a dog. I'm a platform with a tail.`,
    l1: `larry|panting salesman|Scratch my belly! First scratch is free!`,
    l2: `larry|blissful, then straining|Oh, that's the spot. Oh, here comes a limited edition.`,
    p2: `pam|flat, peering at it|It's him again. It's always him.`,
    a0: `zane|serene|I don't fetch. I acquire whoever fetches.`,
    a1: `larry|delighted, mouth full|I got it! I got the ball! I'm selling shares in the ball!`,
    a2: `zane|hushed fear|Is that a regulator? Is he here? I'll be under the bench.`,
    p3: `pam|panicked cheer|They've had lunch! Everybody grab a basket!`,
    z3: `zane|frightened whisper|Something's wrong. This one isn't about me.`,
    p4: `pam|quietly stunned|Oh. That's lovely. Zane, that's... a little boat.`,
    z4: `zane|cracking, small|Take it away. I don't know who did that.`,
    l3: `larry|businesslike|Nobody's buying a boat, kid. Put your face on the boat.`,
  },
  async play(t) {
    t.scenery({ wall: '#2f8c93', pattern: 'panels', floor: '#e3c793', bare: true }); t.music('lounge'); for (const x of [-5.6, 5.6]) t.add(grp(M(G.box(1.2, 1.3, 1.2, 0.05), '#f4f1e6', { at: [0, 0.65, 0] }), M(G.soft([[0, 0], [0.3, 0.02], [0.16, 0.3], [0.44, 0.8], [0.3, 1.3], [0.42, 1.5], [0, 1.5]]), x < 0 ? '#e2703a' : '#f0b429', { at: [0, 1.3, 0] })), x, 0, -2.4);
    const z = t.add(mutt(zane(), -1, '#b9b0ff'), -1.6, 0, 0.5).mood('smug'), l = t.add(mutt(larry(), 1, '#8be397'), 1.1, 0, 0.7).mood('happy'), p = t.add(pam(), 4.8, 0, 0.2).mood('scared'); p.look(-1, 0);
    const face = (c: string) => framed(0.95, 1.1, c, M(G.ball(0.27), '#e8ae80', { at: [0, -0.02, 0], scale: [1, 1.05, 0.25] }), M(G.box(0.46, 0.12, 0.05, 0.03), INK, { at: [0, 0.06, 0.08], line: 0 }), M(G.slab([[-0.26, 0.2], [-0.3, 0.46], [-0.13, 0.32], [0, 0.5], [0.13, 0.32], [0.3, 0.46], [0.26, 0.2]], 0.04), YEL, { line: 0.004 }), M(G.box(0.3, 0.05, 0.05, 0.02), '#fff', { at: [0, -0.14, 0.09], line: 0.003 }));
    const cols = [PNK, BLU, YEL, GRN, '#b9b0ff', ORG], print = (a: typeof z, i: number) => { const m = t.add(face(cols[i % 6]), a.position.x + a.rear * 1.9, 1.05, a.position.z + 0.2); t.fx('fart'); m.scale.setScalar(0.3); return m; };
    await t.say('p1'); await t.say('z1'); await t.say('l1'); await t.rub(l.belly, 'Rub the belly. You know what happens.', { need: 14, r: 1, text: 'Scratch', tick: k => { l.trembling = k * 2; l.userData.run = k * 26; } }); l.trembling = 1; l.mood('crazy'); await t.say('l2'); l.trembling = 0; l.userData.run = 0; const first = print(l, 2); await t.move(first, { x: 3, y: 0.72, z: 1.6, s: 1, rx: -0.3 }, 0.6, 'back'); l.mood('happy'); await t.say('p2');
    const c = await t.pick([{ t: 'A stick', c: ORG }, { t: 'A ball', c: GRN }, { t: 'A senator’s hat', c: BLU }], 'Tire them out. Throw something.'), toy = t.add(c === 0 ? M(G.pill(0.1, 1), '#8a5a34') : c === 1 ? M(G.ball(0.28), GRN) : grp(M(G.tube(0.75, 0.75, 0.07), '#e8d9b0'), M(G.tube(0.4, 0.44, 0.5), '#e8d9b0', { at: [0, 0.26, 0] })), 0, 0.8, 4); t.fx('whoosh'); void t.move(toy, { x: -4.6, y: 0.2, z: -0.6, rz: 9 }, 0.8, 'line'); await t.wait(0.3);
    if (c === 1) { l.userData.run = 22; await t.move(l, { x: -4, z: -0.4 }, 0.7); t.gone(toy); t.fx('chomp'); } if (c === 2) { z.mood('scared'); z.trembling = 1; } await t.say('a' + c); z.trembling = 0; t.gone(first);
    p.mood('shock'); await t.say('p3'); t.gone(toy); t.music('farm'); const bk = grp(M(G.lathe([[0, 0], [0.7, 0], [0.95, 0.62], [0.88, 0.64], [0, 0.4]]), '#c98a3b', { tex: 'knit' }), M(G.ring(0.94, 0.09), '#a9672c', { at: [0, 0.62, 0], rot: [1.571, 0, 0] })); bk.position.set(0, 0.72, 0.95); p.body.add(bk); p.arm('L', 0.6, 1).arm('R', 0.6, 1); await t.move(p, { x: 0, z: 1.9 }, 0.4); z.mood('crazy'); l.mood('crazy'); z.userData.run = l.userData.run = 20;
    const air: { m: THREE.Object3D; vx: number; vy: number }[] = []; let got = 0, lost = 0, nx = 0.4, k = 0; const out = [[z, -2.6, 1.7], [l, 2, 2.3]] as const;
    await t.steer(p, 12, 'Catch the masterpieces. Not with your hands.', { min: -4.6, max: 4.6, speed: 9, tick: (x, left, dt) => { for (const [a, x0, w] of out) { a.position.x = (x0 < 0 ? -1.4 : 1.4) + Math.sin(t.now * w) * 1.9; a.position.z = -1.6; } nx -= dt; if (nx < 0 && left > 2) { nx = 0.82; const a = out[k++ % 2][0], m = print(a, k); m.position.z = 1.4; air.push({ m, vx: rnd(-2.6, 2.6) - m.position.x * 0.45, vy: 8.6 }); }
      for (let i = air.length - 1; i >= 0; i--) { const o = air[i]; o.vy -= 9.5 * dt; o.m.position.x += o.vx * dt; o.m.position.y += o.vy * dt; o.m.position.z = Math.min(2.8, o.m.position.z + dt); o.m.rotation.z += o.vx * dt * 0.8; o.m.scale.setScalar(Math.min(0.85, o.m.scale.x + dt * 1.4)); if (o.vy < 0 && o.m.position.y < 1.7 && o.m.position.y > 0.9 && Math.abs(o.m.position.x - x) < 1.15) { got++; t.fx('pop'); air.splice(i, 1); o.m.rotation.set(-0.5, 0, rnd(-0.3, 0.3)); o.m.scale.setScalar(0.62); bk.add(o.m); o.m.position.set(rnd(-0.4, 0.4), 0.6 + got * 0.07, 0.1); } else if (o.m.position.y < 0.1) { lost++; t.fx('slap'); air.splice(i, 1); o.m.position.y = 0.08 + lost * 0.02; o.m.rotation.x = -1.4; } } t.hud(`Caught: ${got}   On the floor: ${lost}`); } });
    for (const o of air) t.gone(o.m); z.userData.run = l.userData.run = 0; t.music('sad'); void t.move(l, { x: 1.5, z: 0.2 }, 0.5); void t.move(p, { x: 4.5, z: 0.5 }, 0.5); await t.move(z, { x: -0.6, z: 0.9 }, 0.5); l.mood('ok'); z.mood('scared'); z.trembling = 1.4; await t.say('z3'); t.fx('squeak'); z.trembling = 0;
    const boat = t.add(framed(1.9, 1.5, '#ffc98a', M(G.ball(0.3), '#fff0b0', { at: [0.4, 0.14, -0.03], scale: [1, 1, 0.1], line: 0 }), M(G.box(1.86, 0.62, 0.05, 0.02), '#3f86b5', { at: [0, -0.42, 0.02], line: 0.003 }), M(G.slab([[-0.4, 0], [0.4, 0], [0.26, -0.2], [-0.26, -0.2]], 0.05), '#8a4a2e', { at: [-0.2, -0.16, 0.08] }), M(G.slab([[0, 0], [0, 0.62], [0.34, 0.06]], 0.03), '#fff', { at: [-0.18, -0.1, 0.08] }), ...[0, 1, 2].map(i => M(G.box(0.4 - i * 0.09, 0.025, 0.02, 0.01), '#cfeaf5', { at: [0.35, -0.3 - i * 0.12, 0.08], line: 0 }))), z.position.x - 1.9, 1, 1); boat.scale.setScalar(0.3); await t.move(boat, { x: -3.9, y: 1.25, z: 1.6, s: 1.25 }, 0.9, 'back'); p.mood('sad'); t.fx('bell'); await t.say('p4'); t.snap(); z.mood('sad'); await t.say('z4'); await t.say('l3');
    const e = await t.pick([{ t: 'Hang the boat', c: BLU }, { t: 'Put his face on it', c: YEL }], 'It’s the only good one he’s ever made.'); if (e === 0) { await t.move(boat, { x: -4, y: 3.2, z: -2.6 }, 0.6); z.mood('happy'); z.userData.run = 10; t.confetti(24); await t.wait(0.9); return t.end('Please do not feed the founders.', `MASTERPIECES: 1   HIS FACE: ${got + lost}`); }
    const f = face(PNK); f.scale.setScalar(1.15); f.position.set(0, 0, 0.3); boat.add(f); t.fx('slap'); t.fx('cash'); t.bills(18, -3.8, 2); z.mood('smug'); l.mood('happy'); await t.wait(1.1); await t.end('Sold, to a man with the same face.', `HIS FACE: ${got + lost + 1}   BOATS: 0`);
  },
};

const runway: Toon = {
  id: 'nothing-to-wear', title: 'Nothing To Wear', series: 'Showbiz', news: N.runway,
  blurb: 'The robot is walking the big fashion show. All he wants is pants.',
  vo: {
    e1: `fay|icy fashion editor|The robot's here. It isn't wearing anything. Somebody put a scarf on it.`,
    u1: `unit|flat, a little hurt|I do not own pants. I have asked about pants.`,
    e3: `fay|murmuring, thoughtful|Restrained. Like a rich man's bathroom.`,
    e4: `fay|appalled|He looks like a lamp that got divorced.`,
    n2: `banana|thrilled whisper|He walks like he's following someone. I love it.`,
    u2: `unit|flat|I have stepped on my hem, and on a journalist.`,
    u3: `unit|flat, slightly faster|The clothes are blocking my vents. I am going to remove them. Please do not scream.`,
    e5: `fay|breathless revelation|Nothing. He's wearing nothing. I've been overdressed for years.`,
    d1: `dale|proud, shivering|I bought the nothing! Nine thousand dollars! It's dry clean only!`,
    u4: `unit|flat, quietly pleased|I have found pants. They were behind a chair. There is a sandwich in them.`,
    p0: `fay|gasping, near tears|Pants. On the legs. How did nobody think of it?`,
    p1: `dale|relieved|Oh, thank goodness. Those are mine. I'd know that sandwich anywhere.`,
    p2: `fay|grand, completely certain|Obviously it's a hat. The sandwich is the brooch.`,
  },
  async play(t) {
    t.scenery({ wall: '#ff9cc2', wall2: '#ffb8d4', pattern: 'rays', floor: '#7d3f8f' }); t.music('casino'); t.add(M(G.box(3, 0.34, 7, 0.06), '#fff6fb'), 0, 0.17, -0.6); for (let i = 0; i < 12; i++) t.add(M(G.ball(0.1), '#fff3b0', { glow: 1.2, line: 0.004 }), i % 2 ? 1.62 : -1.62, 0.3, -3.6 + Math.floor(i / 2) * 1.2); t.add(sign('SPRING / SUMMER / SHUTDOWN', 5.4, 0.7, { bg: INK, fg: '#fff', post: 4.75 }), 0, 0, -3.5);
    const ed = human({ voice: 'fay', cut: 'bun', hair: '#d3202f', shirt: '#17131f', pants: '#17131f', skin: '#e8b48c', lash: true, tall: 1 }); ed.body.add(M(G.lathe([[0.3, 0], [0.95, 0.3], [0.9, 0.35], [0.2, 0.12]]), '#d3202f', { at: [0, 1.24, 0] })); t.add(ed, -4, 0, 0.6).mood('bored'); const n = t.add(banana(), 4, 0, 0.5).mood('crazy'); ed.look(1, 0); n.look(-1, 0);
    const u = t.add(unit('#cfd6e0', PNK, '#58ffe0'), 0, 0.34, -2.4); void t.move(u, { z: -0.4 }, 1.2); await t.say('e1'); await t.say('u1');
    const boa = grp(...Array.from({ length: 11 }, (_, i) => M(G.puff(i % 5), PNK, { at: [Math.cos(i * 0.571) * 0.66, 1.98 + Math.sin(i * 1.7) * 0.05, Math.sin(i * 0.571) * 0.5], scale: 0.27, line: 0.005 })), ...[0, 1, 2].map(i => M(G.puff(i), PNK, { at: [0.5, 1.85 - i * 0.36, 0.55], scale: 0.24, line: 0.005 }))), hat = grp(M(G.tube(1.35, 1.35, 0.1), '#8a4bd6', { at: [0, 0, 0] }), M(G.tube(0.5, 0.56, 0.4), '#8a4bd6', { at: [0, 0.22, 0] }), M(G.ball(0.26), YEL, { at: [0.5, 0.24, 0.4] })), tutu = grp(M(G.skirt(1.2, 0.5, 14), '#58ffe0', { at: [0, 0.78, 0] }), M(G.skirt(0.95, 0.5, 12), '#fff', { at: [0, 0.92, 0] })), boot = grp(M(G.tube(0.3, 0.27, 0.75), YEL, { at: [0.3, 0.48, 0.02] }), M(G.ball(0.36), YEL, { at: [0.3, 0.14, 0.22], scale: [0.9, 0.6, 1.4] }));
    hat.position.set(0, 0.95, 0); const kit = [boa, hat, tutu, boot]; kit.forEach((k, i) => { k.visible = false; (i === 1 ? u.parts.head! : u.body).add(k); });
    const on = await t.switches(['Feather boa', 'Giant hat', 'Tutu', 'One boot'], 'Send him out', 'Dress the robot.', { tick: (o, i) => { kit[i].visible = o[i]; t.squash(u); t.puff(0, 2, 0.6, '#fff', 3); u.mood(o.filter(Boolean).length > 2 ? 'sad' : 'ok'); } }), c = on.filter(Boolean).length; ed.mood(c > 2 ? 'shock' : 'ok'); await t.say(c < 3 ? 'e3' : 'e4'); if (!c) { hat.visible = true; t.fx('slap'); }
    t.music('game'); let step = 0; const pose = (g: boolean) => { step++; const s = step % 2 ? 1 : -1; if (g) { u.arm('L', s > 0 ? 1.4 : 0.6).arm('R', s > 0 ? 0.6 : 1.4); void t.move(u, { rz: s * 0.13, z: Math.min(1.7, u.position.z + 0.3) }, 0.16); t.fx('camera'); if (step % 3 === 0) t.flash('#ffffff', 0.12); } else { u.mood('shock'); u.bump(1.5); void t.move(u, { rz: s * 0.5 }, 0.12); t.word('CLONK!', 0, 3.6); } };
    const w = await t.beat('Strut', [0.6, 1.2, 1.8, 2.1, 2.4, 3, 3.6, 3.9, 4.2], 'Walk on the beat. Hips.', { c: PNK, hit: (_, g) => pose(g) }); u.arm('L', 0.35).arm('R', 0.35); await t.move(u, { rz: 0, z: 1.2 }, 0.2); if (w > 0.6) { n.mood('happy'); await t.say('n2'); } else { u.mood('sad'); await t.say('u2'); }
    const hot = t.every(dt => { if (Math.random() < dt * 9) t.puff(rnd(-1, 1), 4.1, 0.6, '#d8cfe0', 1); }); u.mood('scared'); u.trembling = 2; t.fx('alarm'); t.hud('Core: 212°'); await t.say('u3'); hot(); t.fx('boom'); t.shake(1); for (const k of kit) if (k.visible) t.toss(k, [rnd(-4, 4), rnd(6, 9), 2], { life: 4, r: 0.4 }); u.trembling = 0; u.mood('happy'); t.hud(''); ed.mood('shock'); await t.wait(0.8); await t.say('e5');
    const barrel = () => grp(M(G.lathe([[0.72, 0], [0.92, 0.65], [0.72, 1.3]]), '#a9672c', { at: [0, 0.2, 0], tex: 'wood' }), ...[0.4, 1.3].map(y => M(G.ring(0.84, 0.05), GREY, { at: [0, y, 0], rot: [1.571, 0, 0] }))), strip = (a: Actor, k: number) => { const q = barrel(); q.scale.setScalar(k); a.body.add(q); t.puff(a.position.x, 1.2, a.position.z + 0.6, '#fff', 9); t.fx('pop'); a.mood('happy'); a.bump(1.4); };
    strip(ed, 1); await t.wait(0.3); strip(n, 0.95); const d = t.add(dale(), 7.5, 0, 1.5).mood('happy'); strip(d, 1); void t.move(n, { x: 4.7 }, 0.5); for (const k of kit) if (k.parent) t.gone(k); await t.walk(d, 2.15, 4.5); t.snap(); await t.say('d1');
    const pants = t.add(grp(M(G.tube(0.5, 0.5, 0.42), '#3f6fc0', { at: [0, 0.5, 0], tex: 'cloth' }), M(G.ring(0.5, 0.07), '#8a5a34', { at: [0, 0.72, 0], rot: [1.571, 0, 0] }), ...[-1, 1].map(q => M(G.tube(0.27, 0.3, 0.8), '#3f6fc0', { at: [q * 0.28, 0, 0], tex: 'cloth' })), grp(M(G.box(0.42, 0.1, 0.3, 0.04), '#e8c890', { at: [0, 0.1, 0] }), M(G.box(0.46, 0.06, 0.34, 0.02), GRN), M(G.box(0.42, 0.1, 0.3, 0.04), '#e8c890', { at: [0, -0.1, 0] })).translateX(0.42).translateY(0.62).translateZ(0.42)), -1.8, 1.3, 1.9); pants.scale.setScalar(0.1); u.arm('L', 1.2); void t.move(pants, { s: 1.15 }, 0.35, 'back'); t.fx('tada'); await t.say('u4');
    const q = await t.drag(pants, [{ o: u, t: 'The robot', r: 1.1, dy: 0.8, c: '#58ffe0' }, { o: d, t: 'Dale', r: 1, dy: 0.9, c: BLU }, { o: ed, t: 'Her head', r: 1, dy: 2.6, c: PNK }], 'One pair of pants. Everybody here is cold.', { name: 'Pants', dy: 0.3, r: 0.8 }); u.arm('L', 0.35); t.fx('pop');
    const on2 = q === 0 ? u : q === 1 ? d : ed; if (q === 1) { d.body.children.at(-1)!.visible = false; } await t.move(pants, q === 2 ? { x: ed.position.x, y: 3.92, z: ed.position.z - 0.05, s: 1.5, rz: Math.PI } : { x: on2.position.x, y: on2.position.y + (q ? 0.42 : 0.5), z: on2.position.z + 0.06, s: q ? 1.35 : 1.25 }, 0.25, 'back'); t.puff(on2.position.x, 1.3, 1.6, '#fff', 6); u.mood(q === 0 ? 'happy' : 'sad'); d.mood(q === 1 ? 'happy' : 'sad'); ed.mood(q === 1 ? 'bored' : 'shock');
    if (q === 0) { t.confetti(50); for (let i = 0; i < 4; i++) t.fx('camera'); t.flash('#ffffff', 0.15); } await t.wait(0.9); await t.say('p' + q, on2 === u ? ed : on2); if (q === 1) { t.fx('buzz'); for (const a of [ed, n, u]) { a.mood('angry'); a.look(d.position.x < a.position.x ? -1 : 1, 0); } await t.wait(0.6); }
    await t.end(['Pants are sold out until spring. So is the sandwich.', 'The only man wearing pants was asked to leave.', 'By Monday the whole front row had pants on its head.'][q] ?? '', `IN BARRELS: ${q === 1 ? 2 : 3}   PANTS: 1`);
  },
};

const mascot: Toon = {
  id: 'the-eight-oclock-death', title: 'He’s Just Resting', series: 'Showbiz', news: N.mascot,
  blurb: 'Blubsy the talking walrus had his big debut yesterday. Smile, and don’t let the kids see the nose.',
  vo: {
    k1: `guy|enormous theme park cheer|Hi there, best friend! I'm Blubsy! I live to hug! It's all I live for!`,
    t1: `timmy|breathless|I waited four hours. I had to pee, and I stayed.`,
    k2: `guy|cheerful, running down like a dying toy|You're my best friend. You're my best. You're my brake fluid.`,
    t2: `timmy|small, worried|Is he dead?`,
    p1: `pam|frantic theme park cheer|No, sweetie! He's resting! With his eyes open! Everybody wave!`,
    p2: `pam|bright, confident lie|That's where walruses keep it!`,
    p3: `pam|through a smile, whispering|In my pocket. Nobody saw that. You didn't see that.`,
    k3: `guy|hollow, distant, seen too much|I saw the gift shop. There was no end to it.`,
    t3: `timmy|brave little eulogy|He was my friend for nine seconds. He smelled like a printer.`,
    p4: `pam|touching an earpiece, amazed|Corporate says that's the best-reviewed thing this park has ever done.`,
    k4: `guy|muffled from a coffin, tired|Do I get a lunch?`,
    p5: `pam|brisk|You get eleven minutes, and then you die again at eight.`,
    p6: `pam|delighted|That's it! That's the fall! Do that every time!`,
  },
  async play(t) {
    t.scenery({ wall: '#8fdcf2', pattern: 'hills', floor: '#f0b98a' }); t.music('xmas'); const cs = t.add(grp(M(G.box(3.4, 2.2, 1, 0.05), '#f6a8c8', { at: [0, 1.1, 0] }), ...[-1.7, 0, 1.7].flatMap(x => [M(G.tube(0.55, 0.6, x ? 3 : 3.6), '#ffc7dc', { at: [x, x ? 1.5 : 1.8, 0.1] }), M(G.cone(0.78, 1.1), '#6a5af0', { at: [x, x ? 3.5 : 4.1, 0.1] })]), M(G.tube(0.5, 0.5, 0.1), '#7d3f6a', { at: [0, 0.7, 0.72], rot: [1.571, 0, 0] })), -3.6, 0, -3); cs.scale.setScalar(0.92);
    const G1 = '#7f8fb0', walrus = () => { const nose = M(G.ball(0.24), RED, { at: [0, 2.12, 1.12], gloss: 1 }), tusk = [-1, 1].map(s => M(G.cone(0.13, 0.75), WHT, { at: [s * 0.28, 1.42, 0.92], rot: [Math.PI, 0, s * 0.08] })), w = alive(grp(M(G.ball(1.15), G1, { at: [0, 1, 0], scale: [1.05, 0.95, 0.9], tex: 'skin' }), M(G.ball(0.8), '#c9d2e6', { at: [0, 0.8, 0.5], scale: [1, 0.9, 0.7], line: 0 }), M(G.ball(0.86), G1, { at: [0, 2.2, 0.1], tex: 'skin' }), ...[-1, 1].flatMap(s => [M(G.ball(0.36), '#c9d2e6', { at: [s * 0.3, 1.82, 0.78], scale: [1, 0.8, 0.8] }), M(G.ball(0.4), G1, { at: [s * 1.15, 1.1, 0.3], scale: [0.6, 1.2, 0.5], rot: [0, 0, s * 0.6] }), M(G.ball(0.36), '#6a7a9c', { at: [s * 0.5, 0.12, 0.7], scale: [1.2, 0.35, 1.3] })]), ...tusk, nose, M(G.tube(0.5, 0.52, 0.5), '#2f9e5b', { at: [0, 3.15, 0] }), M(G.tube(0.75, 0.75, 0.08), '#2f9e5b', { at: [0, 2.94, 0] }), label('BLUBSY', { w: 0.95, h: 0.32, bg: YEL, font: 'fat' }).translateY(0.95).translateZ(1.14)), 'guy', G1, { at: [0, 2.46, 0.76], r: 0.22, gap: 0.27, lid: G1, brow: '#3b4666', mouthY: -0.92, mouthW: 0.62, mouthZ: 0.32, teeth: 'none' }, 3.3); return Object.assign(w, { nose, tusk }); };
    const w = t.add(walrus(), 1, 0, 0.4).mood('crazy'), k = t.add(timmy(), -4.4, 0, 1).mood('happy'), p = t.add(pam(), 4.7, 0, 0.3).mood('happy'); k.look(1, 0); p.look(-1, 0); w.mood('happy'); await t.say('k1'); await t.say('t1'); await t.walk(k, -0.75, 3);
    await t.hold('Hug', 2.6, 'Hug him. As long as you like.', { c: PNK, tick: v => { w.scale.set(1 - v * 0.14, 1 + v * 0.1, 1); k.position.x = -0.75 + Math.min(1, v) * 0.35; w.trembling = v * 3; if (v > 0.6) w.mood('crazy'); } }); w.scale.setScalar(1); t.fx('zap'); await t.say('k2'); w.mood('dead'); w.idle = 0; await t.move(w, { rz: -1.5 }, 0.55, 'in'); t.fx('boom'); t.shake(1.1); t.music(null); w.nose.visible = false; const nz = t.add(M(G.ball(0.3), RED, { gloss: 1 }), 2.6, 1.4, 1.6); t.fx('squeak'); await t.move(nz, { x: 0, y: 0.3, z: 2.2 }, 0.5, 'out'); k.mood('shock'); await t.move(k, { x: -2 }, 0.3); await t.say('t2'); p.mood('crazy'); await t.say('p1'); t.snap();
    const c = await t.drag(nz, [{ o: w.nose, t: 'On his face', r: 0.9, c: GRN }, { o: [0.9, 1, 0.6], t: 'On his other end', r: 0.8, c: ORG }, { o: p, t: 'Pam’s pocket', r: 0.9, dy: 1, c: BLU }], 'The nose. Quick. They’re filming.', { name: 'The nose', dy: 0, r: 0.55 }); if (c === 0) { w.nose.visible = true; t.gone(nz); t.fx('squeak'); const f = w.tusk[0], q = f.getWorldPosition(new THREE.Vector3()); t.toss(f, [-3, 5, 3], { life: 9, r: 0.12 }); t.word('PLINK!', q.x, 2.4); await t.wait(0.7); } else if (c === 1) await t.say('p2'); else { t.gone(nz); t.fx('gulp'); await t.say('p3'); }
    const key = t.add(grp(M(G.tube(0.08, 0.08, 0.7), YEL, { at: [0, 0.35, 0] }), ...[-1, 1].map(s => M(G.ring(0.26, 0.09), YEL, { at: [s * 0.28, 0.85, 0] }))), 1.6, 1.9, 0.6); await t.crank(5, 'He winds up. Try that.', { tick: (n, sp) => { key.rotation.y = n * 6.28; w.trembling = sp * 2; if (sp > 0.6 && Math.random() < 0.06) t.fx('squeak'); } }); w.trembling = 0; t.gone(key);
    t.fx('modem'); if (c === 1) { t.gone(nz); } w.mood('shock'); await t.move(w, { rz: 0 }, 0.5, 'back'); w.look(0, 0.3); await t.say('k3'); w.mood('dead'); await t.move(w, { rz: 1.5 }, 0.4, 'in'); t.fx('boom'); t.shake(1); t.puff(0, 0.6, 1.4, '#e8d3c0', 8); t.music('sad'); k.position.z = 2; k.mood('sad'); const ex = [0, 1, 2].map(i => t.add(extra(i + 1).size(0.72), -5.4 + i * 1.25, 0, -1).mood('sad')); await t.say('t3'); for (const e of ex) { e.mood('sad'); t.splat(e.position.x, 2, -0.6, BLU, 2, 2); } t.fx('drip'); p.mood('shock'); await t.say('p4');
    const e = await t.pick([{ t: 'Bury him', c: BLU }, { t: 'Twice a day', c: YEL }, { t: 'Try the spare', c: ORG }], 'The crowd wants more of that.'); for (const x of ex) x.mood('happy');
    if (e === 2) { const s = t.add(walrus(), 1.2, 7, 0.2).mood('happy'); t.gone(w); t.puff(0, 0.8, 1); await t.move(s, { y: 0 }, 0.45, 'in'); await t.wait(0.5); s.mood('dead'); await t.move(s, { rz: -1.5 }, 0.4, 'in'); t.fx('boom'); t.shake(1); p.mood('happy'); await t.say('p6'); }
    else { t.puff(0, 0.8, 1.2); const cf = t.add(grp(M(G.box(3.7, 1, 1.7, 0.08), '#8a4a2e', { at: [0, 0.5, 0], tex: 'wood' }), M(G.box(3.9, 0.2, 1.9, 0.08), '#a9562c', { at: [0, 1.1, 0], tex: 'wood' }), M(G.ball(0.3), RED, { at: [0, 1.4, 0], gloss: 1 })), 0.8, 5, 1); t.gone(w); await t.move(cf, { y: 0 }, 0.4, 'in'); t.fx('punch'); await t.say('k4', null); if (e === 0) t.hop(cf, 0.2, 0.3); p.mood('happy'); await t.say('p5'); }
    t.music('march'); t.add(sign('BLUBSY DIES!\nDAILY 2:00 & 8:00', 3.6, 1.2, { bg: RED, fg: '#fff', post: 2.8 }), -2.6, 0, -1.9); for (let i = 0; i < 4; i++) { t.boom(-3 + i * 2.2, 4 + (i % 2) * 0.4, -2.5, 0.42); await t.wait(0.3); } t.confetti(60); k.mood('happy'); await t.wait(0.7); await t.end('The matinee is sold out. He never makes it to the parade.', e === 2 ? 'WALRUSES USED: 2' : 'SHOWS: 2 A DAY   LUNCH: NO');
  },
};

const opera: Toon = {
  id: 'a-night-at-the-boo', title: 'A Night at the Boo', series: 'Showbiz', news: N.opera,
  blurb: 'A grand old opera. A machine is painting the scenery as it goes. You’ve been given a tomato.',
  vo: {
    s1: `fay|grand tragic opera actress, declaiming|I stand upon the mountain! My lover is dead! Behold, the mountain!`,
    r1: `robo|pleasant|Mountain. Painting mountain. Adding shrimp.`,
    t1: `tort|slow connoisseur|I have booed from this seat since eighteen seventy six. Follow my lead, child.`,
    t2: `tort|disappointed|That was a cough. Boo from the belly.`,
    t3: `tort|deeply moved|Now that's a boo. I felt that in my shell.`,
    s2: `fay|grand, but rattled|And now I drown! In the river! Behold, the... what is that?`,
    r2: `robo|pleasant|River. I have painted a parking lot. It rained.`,
    s3: `fay|furious diva|Me? I'm the only one here who rehearsed!`,
    r3: `robo|delighted|Red. The audience wants more red.`,
    t4: `tort|slow, dripping|Son. That was my good eye.`,
    b1: `brick|enraptured critic|The booing! Such feeling! Such timing! Five stars for the booing!`,
    s4: `fay|vengeful, from the cheap seats|Go on, then. Sing. Let's hear you.`,
    r4: `robo|pleasant|I booed as well. It seemed rude not to.`,
  },
  async play(t) {
    t.scenery({ wall: '#8f1f33', pattern: 'curtain', floor: '#6a4526' }); t.music('tense'); const art = t.add(new THREE.Group(), 0.2, 2.75, -2.5), base = M(G.box(6.4, 3.8, 0.16, 0.04), '#d9a63a', { tex: 'post' }), show = (bg: string, ...m: THREE.Object3D[]) => { art.clear(); art.add(base, M(G.box(6, 3.4, 0.18, 0.02), bg, { line: 0.004 }), ...m); art.scale.setScalar(0.92); void t.move(art, { s: 1 }, 0.3, 'back'); t.fx('modem'); };
    const shrimp = (x: number, y: number, s: number, c = '#ff9a7a') => { const g = grp(M(G.ring(0.5, 0.2, 4), c, { rot: [0, 0, 1.2], scale: [1, 1, 0.4] }), M(G.ball(0.26), c, { at: [0.2, 0.52, 0], scale: [1.2, 0.9, 0.5] }), eyes(0.28, 0.6, 0.1, 0.1), ...[-1, 1].map(q => M(G.pill(0.025, 0.7), c, { at: [0.6, 0.7 + q * 0.1, 0], rot: [0, 0, -1.2 + q * 0.2], line: 0.004 }))); g.position.set(x, y, 0.2); g.scale.setScalar(s); return g; }; show('#f3e6cc');
    const s = human({ voice: 'fay', cut: 'long', hair: '#f0c040', shirt: '#3f9e8a', pants: '#3f9e8a', skin: '#f2b48c', lash: true, fat: 1.25 }); s.parts.head!.add(M(G.dome(0.8), GREY, { at: [0, 1.06, 0], tex: 'metal' }), ...[-1, 1].map(q => M(G.cone(0.2, 0.75), WHT, { at: [q * 0.86, 1.62, 0], rot: [0, 0, -q * 0.5] }))); s.body.add(M(G.skirt(1.15, 1.2, 12), '#3f9e8a', { at: [0, 0.08, 0], tex: 'cloth' })); t.add(s, 0.7, 0, 0).mood('sad');
    t.add(grp(M(G.box(2.6, 1.1, 1, 0.12), '#d9a63a', { at: [0, 0.55, 0], tex: 'post' }), M(G.box(2.8, 0.2, 1.2, 0.08), RED, { at: [0, 1.14, 0], tex: 'cloth' })), -4.6, 0, 1.6); const o = t.add(tort(), -4.6, 0.55, 0.5).mood('bored'); o.look(1, 0);
    const m = t.add(alive(grp(M(G.box(1.5, 1.5, 1.1, 0.2), '#5b6fd0', { at: [0, 1.35, 0], tex: 'metal' }), M(G.box(1.2, 0.86, 0.1, 0.1), '#1d2440', { at: [0, 1.5, 0.55] }), ...[-1, 1].map(q => M(G.tube(0.26, 0.26, 0.3), INK, { at: [q * 0.5, 0.3, 0.3], rot: [0, 0, 1.571] })), M(G.pill(0.07, 1), GREY, { at: [-0.7, 2.4, 0], rot: [0, 0, 0.5] }), M(G.tube(0.12, 0.2, 0.4), PNK, { at: [-1.02, 2.98, 0], rot: [0, 0, 0.5] }), M(G.box(1.5, 0.14, 0.9, 0.04), '#fff6df', { at: [0, 0.62, 0.7] }), ...[RED, YEL, BLU, GRN].map((c, i) => M(G.ball(0.15), c, { at: [-0.5 + i * 0.33, 0.74, 0.9], scale: [1, 0.5, 1] }))), 'robo', '#5b6fd0', { at: [0, 1.62, 0.62], r: 0.15, gap: 0.26, eye: '#58ffe0', led: '#58ffe0', brow: null, mouthY: -0.3, mouthW: 0.66, mouthZ: 0.02 }, 2.6), 4.8, 0, 0.3).mood('happy'); s.arm('L', 2).arm('R', 2); await t.say('s1');
    const said = t.say('r1', m); await t.wait(0.9); show('#a9d8ef', M(G.slab([[-2.6, -1.6], [-0.9, 1], [-0.4, 0.4], [0.5, 1.4], [2.7, -1.6]], 0.05), '#8d86a8', { at: [0, 0, 0.12] }), M(G.slab([[-0.02, 0.9], [0.5, 1.4], [0.98, 0.7], [0.5, 0.86]], 0.05), '#fff', { at: [0, 0, 0.17] })); await said; for (const [x, y, q] of [[-1.9, 0.5, 1], [2, 0.8, 0.9], [-0.4, -0.7, 0.7], [1.7, -0.9, 0.8]]) { art.add(shrimp(x, y, q)); t.fx('pop'); await t.wait(0.12); } s.arm('L', 0.35).arm('R', 0.35); s.mood('shock'); await t.say('t1');
    let boos = 0; const boo = (_: number, g: boolean) => { if (g) { boos++; t.word('BOO!', rnd(-4, -1), rnd(2.4, 4), 2.4, '#b9ff7a', 0.8); o.bump(1); s.bump(0.6); m.bump(0.5); t.shake(0.2); } else o.mood('sad'); t.hud(`Boos: ${boos}`); }, k = await t.beat('Boo', [0.5, 1.3, 2.1, 2.5, 2.9], 'Boo on the beat. There’s an art to it.', { c: '#b9ff7a', hit: boo }); o.mood(k > 0.5 ? 'happy' : 'bored'); await t.say(k > 0.5 ? 't3' : 't2');
    s.mood('sad'); s.arm('R', 2); await t.say('s2'); show('#5a5f6b', ...[-2.2, -1.1, 0, 1.1, 2.2].map(x => M(G.box(0.08, 1.5, 0.05, 0.01), YEL, { at: [x, -0.7, 0.12], line: 0 })), ...[[-1.65, RED], [0.55, GRN], [1.65, PNK]].map(([x, c]) => grp(M(G.box(0.8, 1.05, 0.1, 0.16), c as string, { at: [x as number, -0.7, 0.16] }), M(G.box(0.6, 0.26, 0.1, 0.06), '#2b3f5c', { at: [x as number, -0.4, 0.2], line: 0.003 }))), M(G.box(1.9, 0.8, 0.08, 0.05), '#2f5fd0', { at: [-1.4, 0.95, 0.12] }), M(G.ball(0.7), '#7fc8e8', { at: [1.5, 0.7, 0.1], scale: [1.4, 0.35, 0.1] }), shrimp(2.3, 1, 0.6)); const pk = label('PARKING', { w: 1.7, h: 0.6, bg: null, fg: '#fff', font: 'fat' }); pk.position.set(-1.4, 0.95, 0.22); art.add(pk); s.arm('R', 0.35); s.mood('shock'); await t.say('r2', m);
    const c = await t.pick([{ t: 'Tomato', c: '#ff5a4a' }, { t: 'Cabbage', c: GRN }, { t: 'My shoe', c: ORG }], 'The house rules allow one vegetable at a time.'), mk = () => c === 0 ? grp(M(G.ball(0.36), RED, { gloss: 1, scale: [1, 0.85, 1] }), M(G.cone(0.16, 0.14), '#3f9e4d', { at: [0, 0.32, 0] })) : c === 1 ? M(G.puff(2), '#8fce5a', { scale: 0.44 }) : grp(M(G.ball(0.3), '#8a5a34', { at: [0.2, 0, 0], scale: [1.5, 0.7, 0.9] }), M(G.tube(0.24, 0.26, 0.45), '#8a5a34', { at: [-0.14, 0.25, 0] })), goo = [RED, '#8fce5a', '#c9a070'][c], seen = new Set<string>();
    for (let i = 0; i < 2; i++) { const v = t.add(mk(), -1.9, 0.8, 2.8), r = await t.fling(v, [{ o: s, t: 'Her', dy: 1.7, r: 0.95 }, { o: m, t: 'The machine', dy: 1.5, r: 1 }], i ? 'And another, for the balcony.' : 'You have a clear shot at everybody.', { name: 'Throw it', dy: 0, r: 0.6 }), P = v.position.clone(); t.gone(v); if (r < 0) P.set(-4.6, 2.3, 1.4); t.splat(P.x, P.y, P.z + 0.4, goo, 14, 4); const who = [o, s, m][r + 1], key = ['t4', 's3', 'r3'][r + 1]; for (let q = 0; q < 3; q++) (who.parts.head ?? who.body).add(M(G.ball(0.18), goo, { at: [rnd(-0.4, 0.4), who === m ? rnd(0.7, 2) : rnd(0.9, 1.3), who === m ? 0.6 : 0.72], scale: [1.4, 1, 0.4], gloss: 1, line: 0.005 })); who.mood(r === 1 ? 'happy' : 'angry'); if (r === 1) { show(RED, shrimp(-1.4, 0, 2, '#ff5a4a'), shrimp(1.6, 0.2, 1.8, '#8f1420')); } if (!seen.has(key)) await t.say(key, who); else await t.wait(0.6); seen.add(key); }
    const b = t.add(brick(), 7, 0, 1.7).mood('crazy'); await t.walk(b, 2.5, 5); await t.say('b1'); t.snap(); void t.walk(b, 10, 5).then(() => t.gone(b)); s.mood('smug'); await t.move(s, { x: -2, z: -0.6 }, 0.5); show('#fff3c4', shrimp(-2.3, 1, 0.9), shrimp(2.3, -0.7, 1.2)); const bt = label('BOO', { w: 3, h: 1.3, bg: null, fg: RED, font: 'fat' }); bt.position.set(0.8, 0.95, 0.3); art.add(bt); void t.move(o, { x: 0.9, y: 0, z: 0.8 }, 0.7, 'back'); await t.wait(0.7); o.mood('scared'); await t.say('s4', s);
    t.music('march'); const e = await t.beat('Boo', [0.4, 0.9, 1.4, 1.65, 1.9, 2.4, 2.9, 3.15, 3.4], 'You’re the show now. Boo like they paid.', { c: '#b9ff7a', lead: 1.1, hit: boo }); if (e > 0.5) { t.fx('tada'); t.confetti(60); o.mood('happy'); for (let i = 0; i < 4; i++) t.toss(t.add(M(G.ball(0.16), RED), rnd(-3, 4), 5, 2), [0, 1, 0], { life: 5, r: 0.14 }); } else { t.fx('trombone'); t.splat(0.9, 2, 1.8, goo, 20, 5); o.mood('dead'); } await t.wait(0.6); await t.say('r4', m); await t.end(e > 0.5 ? 'The booing runs through Sunday. No refunds. No singing.' : 'The booing was booed.', `BOOS: ${boos}   SHRIMP: 11`);
  },
};

const awards: Toon = {
  id: 'demonstrably-human', title: 'Best Human in a Leading Role', series: 'Showbiz', news: N.awards,
  blurb: 'New rule: the winner has to prove he’s a person. He’s had a lot of work done.',
  vo: {
    b1: `brick|booming acceptance speech|I'm overwhelmed! You can tell by my voice! You cannot tell by my face!`,
    c1: `clump|mortified official|Terribly sorry. New rule. You must be demonstrably human. May we prod you?`,
    d0: `dale|giggling helplessly|Stop! Stop it! Nobody's even touching me!`,
    b3: `brick|calm boom|I am laughing. I'm laughing very hard.`,
    c2: `clump|writing it down|No giggle. I'll put, possibly a wardrobe.`,
    b4: `brick|booming, puzzled|Is that an onion? I had my eyes sealed in August.`,
    d1: `dale|sobbing over an onion|It's only little! It had its whole life ahead of it!`,
    q0: `brick|booming, untroubled|My mother? Lovely woman. She was in several of my films, as a door.`,
    q1: `brick|booming, untroubled|Did something happen to my foot? I'll have my people ask the foot.`,
    q2: `brick|suddenly tiny and real|How much? For parking?`,
    c3: `clump|reverent whisper|Good heavens. Look at him. It just pours out.`,
    d3: `dale|overcome, still crying|I only came in to fill the seat!`,
    c4: `clump|horrified, polite|Oh no. Not me. I'd have to report myself.`,
  },
  async play(t) {
    t.scenery({ wall: '#e0a83a', wall2: '#eec066', pattern: 'rays', floor: '#8f2438' }); t.music('casino'); t.add(sign('THE GOLDIES', 4.6, 0.9, { bg: '#8f2438', fg: YEL, post: 3.9 }), 0, 0, -3.3); const b = t.add(brick(), 0.1, 0, 0.3), c = t.add(clump('#2a2436'), 3, 0, 0.6).mood('scared'), d = t.add(dale(), -3.7, 0, 1).mood('bored'); for (const s of [-1, 1]) b.parts.head!.add(grp(M(G.box(0.16, 0.62, 0.22, 0.04), '#e8c890', { at: [s * 1, 1.24, -0.1], rot: [0, 0, s * -1.1], tex: 'wood' }), M(G.box(0.16, 0.62, 0.1, 0.04), '#e8c890', { at: [s * 1.02, 1.16, 0.06], rot: [0, 0, s * -1.3], tex: 'wood' }))); for (const x of [-3.7, -5.3]) t.add(grp(M(G.box(1.3, 2, 0.24, 0.12), '#c8243b', { at: [0, 1.4, -0.5], tex: 'cloth' }), M(G.box(1.3, 0.3, 1, 0.12), '#c8243b', { at: [0, 0.6, 0], tex: 'cloth' })), x, 0, 0.3); c.body.add(M(G.box(0.7, 0.9, 0.06, 0.03), WHT, { at: [0.9, 1, 0.8], rot: [0, -0.3, 0.1] }));
    const GOLD = '#ffc928', st = t.add(grp(M(G.tube(0.4, 0.46, 0.22), INK, { at: [0, 0.11, 0] }), M(G.pill(0.2, 0.7), GOLD, { at: [0, 0.75, 0], gloss: 1 }), M(G.ball(0.24), GOLD, { at: [0, 1.42, 0], gloss: 1 }), ...[-1, 1].map(s => M(G.pill(0.07, 0.4), GOLD, { at: [s * 0.27, 0.9, 0.05], rot: [0, 0, s * 0.3], gloss: 1 }))), 5.2, 1.66, 0.6); t.add(podium('', '#8f2438'), 5.2, 0, 0.4); const hud = (n: number) => t.hud(`Signs of life: ${n}`); await t.say('b1'); await t.say('c1');
    hud(0); const fe = t.add(grp(M(G.pill(0.03, 1), WHT, { at: [0, 0.4, 0] }), M(G.ball(0.28), PNK, { at: [0, 1, 0], scale: [0.7, 1.7, 0.25], tex: 'fur' })), 0.8, 1, 1.4); await t.rub(b, 'Tickle him. Get in there.', { need: 15, r: 1.4, dy: 1.4, text: 'Tickle', tick: k => { fe.position.set(1.05 + Math.sin(t.now * 13) * 0.25, 0.9 + Math.sin(k * 22) * 0.3, 1.3); fe.rotation.z = 0.5 + Math.sin(t.now * 17) * 0.4; b.mood('ok'); d.mood(k > 0.3 ? 'crazy' : 'happy'); d.trembling = k * 3; } }); await t.say('b3'); t.gone(fe); d.mood('crazy'); d.trembling = 3; t.hop(d, 0.5, 0.3); await t.say('d0'); d.trembling = 0; d.mood('ok'); await t.say('c2');
    const on = t.add(grp(M(G.soft([[0, 0], [0.42, 0.12], [0.5, 0.45], [0.2, 0.78], [0.07, 1.05], [0, 1.06]]), '#d9a0c4', { gloss: 0.8 }), M(G.tube(0.03, 0.05, 0.2), '#6b8f3a', { at: [0, 1.08, 0] })), 1.1, 0.6, 1.6); let wet = 0; await t.hold('Hold the onion', 3, 'Under his eyes. Closer.', { c: '#d9a0c4', tick: v => { on.position.set(1.6 - Math.min(1, v) * 0.75, 0.6 + Math.min(1, v) * 0.9, 1.6); d.mood(v > 0.2 ? 'sad' : 'ok'); wet += v; if (wet > 5) { wet = 0; t.splat(-3.7 + rnd(-0.3, 0.3), 2.5, 1.7, BLU, 1, 2); } } }); await t.say('b4'); t.gone(on); d.mood('sad'); const cry = t.every(dt => { if (Math.random() < dt * 5) t.toss(t.add(M(G.ball(0.1), '#7fd4ff', { line: 0.004, gloss: 1 }), d.position.x + rnd(-0.4, 0.4), d.position.y + 2.5, 1.7), [rnd(-1.5, 1.5), 2.4, 0.6], { goo: '#7fd4ff', r: 0.1 }); }); await t.say('d1'); t.hud('Signs of life: 0   (Row F: 1)');
    const q = await t.pick([{ t: 'Ask about his mother', c: PNK }, { t: 'Drop an anvil on his toe', c: GREY }, { t: 'Show him the parking bill', c: GRN }], 'One last test. Hit him where it hurts.'); if (q === 1) { const an = t.add(grp(M(G.box(1.3, 0.36, 0.6, 0.06), '#4b4055', { at: [0, 0.75, 0], tex: 'metal' }), M(G.box(0.6, 0.4, 0.45, 0.06), '#4b4055', { at: [0, 0.42, 0] }), M(G.box(1, 0.24, 0.6, 0.05), '#4b4055', { at: [0, 0.12, 0] })), 0.6, 6, 1.3); await t.move(an, { y: 0 }, 0.4, 'in'); t.fx('boom'); t.shake(1); } if (q === 2) { const bl = t.add(label('PARKING\n$84', { w: 1.2, h: 0.9, bg: WHT, fg: RED }), 2, 2.2, 1.5); void t.move(bl, { x: 1.6, y: 2.4 }, 0.3, 'back'); await t.wait(0.5); b.mood('shock'); hud(1); t.fx('ding'); await t.say('q2'); t.gone(bl); } else { if (q === 1) { t.word('OW!', -3.6, 3.7, 2.4, RED); void t.hop(d, 1.2, 0.5); } d.trembling = 2; await t.say('q' + q); d.trembling = 0; }
    b.mood('ok'); d.mood('sad'); t.fx('honk'); d.bump(2); for (let i = 0; i < 7; i++) t.toss(t.add(M(G.ball(0.16), '#7fd4ff', { line: 0.004, gloss: 1 }), d.position.x + (i % 2 ? 0.5 : -0.5), 2.5, 1.7), [(i % 2 ? 1 : -1) * rnd(1, 3), rnd(3, 6), 0.8], { goo: '#7fd4ff', r: 0.14 }); await t.walk(c, -1.95, 5); c.mood('happy'); await t.say('c3'); t.snap();
    const e = await t.drag(st, [{ o: d, t: 'The man in row F', dy: 1.4, r: 1.2, c: BLU }, { o: b, t: 'The film star', dy: 1.4, r: 1.1, c: YEL }, { o: c, t: 'The rules official', dy: 1.1, r: 1, c: ORG }], 'And the award goes to…', { name: 'The Goldie', dy: 0.8, r: 0.8 });
    t.fx('tada'); if (e === 0) { t.confetti(80); d.mood('sad'); await t.say('d3'); cry(); return t.end('Best Human: a man who was holding somebody’s seat.', 'DRY EYES IN THE HOUSE: 2, BOTH SEALED'); } cry(); if (e === 1) { t.confetti(20); b.mood('ok'); await t.move(st, { x: b.position.x + 1.5, y: 0.9, z: 1.2 }, 0.2); await t.wait(0.4); const f = b.parts.head!; t.fx('boing'); t.word('SPROING!', 0, 3.8); t.shake(0.5); f.children.slice(-2).forEach(k => t.toss(k, [rnd(-4, 4), 6, 2], { life: 5, r: 0.1 })); f.scale.set(1.12, 0.72, 1.1); b.mood('happy'); await t.wait(1.2); return t.end('He smiled! It took nine people and a forklift.', 'CLOTHESPINS: 2'); }
    c.mood('shock'); await t.say('c4'); t.fx('alarm'); t.gib(c, { goo: null }); await t.wait(0.8); await t.end('The official resigned, disqualified himself, and thanked everyone for their patience.', 'HUMANS FOUND: 1, IN ROW F');
  },
};

const stunt: Toon = {
  id: 'ninety-grand-double', title: 'He Does His Own Falling', series: 'Showbiz', news: N.actors,
  blurb: 'The leading man is a robot worth ninety grand. Hank is his stunt double. Hank costs a sandwich.',
  vo: {
    l1: `larry|big-shot film director|The star cost ninety grand! Nobody scratches the star! Where's the hamster?`,
    h1: `hank|weary pro, in a cardboard costume|Hundred and ten bucks a day and a sandwich. Somebody ate the sandwich.`,
    u1: `unit|deadpan movie star|I hear he is very good. I have not looked.`,
    h2: `hank|dazed, professional|Mattress. There was a mattress. That's how I know it's a union picture.`,
    h3: `hank|strained, very still|Found your cactus.`,
    h5: `hank|face down, muffled|Let me do that one again. I didn't hit anything on purpose.`,
    h6: `hank|flattened, wheezing|That's a B flat. It's in my kidney.`,
    l3: `larry|screaming in anguish|Not the star! He's still got the plastic on!`,
    h7: `hank|snapping, furious|That's it! I'm on strike! Everybody out!`,
    l4: `larry|smug, reading a contract|Says here you can't strike until twenty thirty. Places, everybody! Love scene!`,
    u2: `unit|deadpan, dignified|I do not do my own hugging.`,
    o1: `dot|tender leading lady|Oh, you're warm. The other fella gave me a shock.`,
    h8: `hank|melting, gruff whisper|This one I'd do for free. Don't write that down.`,
  },
  async play(t) {
    t.scenery({ wall: '#ffd08a', pattern: 'city', floor: '#c98f5e' }); t.music('farm'); const l = t.add(larry(), -0.4, 0, 0.2).mood('angry'), chair = t.add(grp(...[-1, 1].flatMap(s => [M(G.box(0.12, 1.7, 0.12, 0.03), '#c98a3b', { at: [s * 0.75, 0.6, 0.1], rot: [0.5, 0, 0] }), M(G.box(0.12, 1.7, 0.12, 0.03), '#c98a3b', { at: [s * 0.75, 0.6, 0.1], rot: [-0.5, 0, 0] })]), M(G.box(1.5, 0.1, 0.9, 0.04), '#2f5fd0', { at: [0, 1, 0.1], tex: 'cloth' })), 4.9, 0, -1.2), sl = label('STAR', { w: 1.3, h: 0.45, bg: '#2f5fd0', fg: '#fff', font: 'fat' }); sl.position.set(0, 0.62, 0.62); chair.add(sl);
    let star: Actor = t.add(unit(), 4.9, 0.3, -1.2).mood('smug'); star.parts.head!.add(M(G.box(1.05, 0.3, 0.14, 0.08), INK, { at: [0, 0.86, 0.42], rot: [-0.35, 0, 0] })); const h = t.add(hank(), -4, 0, 1.2).mood('bored'), suit = grp(M(G.box(1.9, 0.9, 0.12, 0.03), '#c99a5b', { at: [0, 0.6, 1.02] }), M(G.box(0.6, 0.36, 0.05, 0.02), ORG, { at: [0, 0.66, 1.1] }), M(G.box(1.5, 0.62, 1.2, 0.05), '#c99a5b', { at: [0, 2.16, 0] }), M(G.pill(0.04, 0.4), GREY, { at: [0.3, 2.6, 0] }), M(G.ball(0.12), RED, { at: [0.3, 2.86, 0] })); h.body.add(suit); await t.say('l1'); await t.say('h1'); await t.say('u1', star); void t.move(l, { x: -2.1, z: -1.4 }, 0.5);
    const cn = t.add(grp(M(G.tube(0.62, 0.8, 2), '#3b3344', { at: [0.2, 1.1, 0], rot: [0, 0, -0.85], tex: 'metal' }), M(G.ring(0.62, 0.12), RED, { at: [0.95, 1.76, 0], rot: [1.571, 0.85, 0] }), M(G.tube(0.6, 0.6, 0.3), '#8a5a34', { at: [-0.2, 0.55, 0.75], rot: [1.571, 0, 0], tex: 'wood' })), -4.9, 0, 0.5), mat = t.add(grp(M(G.box(2.4, 0.7, 1.7, 0.24), '#f4f7fb', { at: [0, 0.36, 0], tex: 'cloth' }), ...[-0.7, 0, 0.7].map(x => M(G.box(0.3, 0.72, 1.72, 0.2), BLU, { at: [x, 0.365, 0], line: 0 }))), 2.7, 0, 0.7), cac = t.add(grp(M(G.pill(0.36, 1.5), '#3f9e4d', { at: [0, 1.1, 0] }), ...[-1, 1].flatMap(s => [M(G.pill(0.2, 0.4), '#3f9e4d', { at: [s * 0.55, 1.2 + s * 0.2, 0], rot: [0, 0, 1.571] }), M(G.pill(0.2, 0.45), '#3f9e4d', { at: [s * 0.8, 1.55 + s * 0.2, 0] })]), ...Array.from({ length: 14 }, (_, i) => M(G.cone(0.03, 0.22), WHT, { at: [Math.sin(i * 2.4) * 0.34, 0.4 + i * 0.12, 0.3], rot: [1.571, 0, 0], line: 0.003 }))), 0.4, 0, 0.6);
    h.position.set(-3.95, 1.5, 0.6); h.scale.setScalar(0.72); h.mood('scared'); t.fx('squeak'); const r = await t.fling(h, [{ o: mat, t: 'Mattress', r: 1.1, dy: 0.6 }, { o: cac, t: 'Cactus', r: 0.7, dy: 1.3 }], 'Aim the hamster.', { name: 'Hank, in a cannon', text: 'Hold to load', dy: 0.7, r: 0.8 }); t.boom(-3.9, 2, 0.6, 0.5); h.rotation.z = 0;
    if (r === 0) { t.fx('boing'); await t.move(h, { x: 2.7, y: 0.7, z: 0.9 }, 0.2); await t.hop(h, 1.1, 0.5); h.mood('happy'); await t.say('h2'); } else if (r === 1) { t.fx('squeak'); h.position.set(0.4, 0.9, 1.2); h.mood('crazy'); h.trembling = 2; await t.say('h3'); h.trembling = 0; } else { h.position.x = Math.max(-2.5, Math.min(4, h.position.x)); h.position.y = 0; t.puff(h.position.x, 0.4, 1, '#d8b48c', 8); t.shake(0.7); h.mood('dead'); void t.move(h, { rz: 1.5 }, 0.15); await t.say('h5'); h.rotation.z = 0; }
    t.gone(cac); t.gone(mat); t.gone(cn); h.mood('sad'); h.scale.setScalar(0.9); await t.move(h, { x: 0.2, y: 0, z: 0.8 }, 0.5); const pn = t.add(grp(M(G.box(2.3, 1.5, 1, 0.08), '#241a2c', { at: [0, 0.85, 0], gloss: 1 }), M(G.box(2.2, 0.16, 0.6, 0.04), '#241a2c', { at: [0, 0.75, 0.72] }), M(G.box(2, 0.1, 0.4, 0.02), '#fff', { at: [0, 0.86, 0.8] }), ...Array.from({ length: 9 }, (_, i) => M(G.box(0.1, 0.1, 0.25, 0.02), INK, { at: [-0.85 + i * 0.21, 0.92, 0.74], line: 0 }))), 0.2, 0.1, -0.6), rope = t.add(M(G.tube(0.05, 0.05, 1), '#e8d0a0', { line: 0.004 }), 0.2, 4, -0.6); h.position.x = -1.7; h.look(1, 0.4); void t.walk(l, -4.3, 5);
    await t.crank(5, 'Winch up the piano.', { slip: 0.05, tick: k => { pn.position.y = 0.1 + Math.min(1, k / 5) * 2.7; pn.rotation.z = Math.sin(t.now * 3) * 0.06; rope.scale.y = 5 - pn.position.y; rope.position.y = pn.position.y + 1.6 + rope.scale.y / 2; } }); h.mood('scared'); await t.walk(h, 0.2, 4); h.look(0, 1); let sw = 0; const swing = t.every(() => { sw = Math.sin(t.now * 2.2); pn.position.x = 0.2 + (sw + 0.1) * 1.1; pn.position.z = 0.4; rope.position.set(pn.position.x, rope.position.y, 0.4); }); const q = await t.timing('Drop it', 1.6, 'Green is Hank. Anywhere else is ninety grand.'); swing(); t.gone(rope); t.fx('whoosh');
    if (q > 0.5) { pn.position.x = 0.2; await t.move(pn, { y: 0.1, z: 0.6 }, 0.35, 'in'); t.boom(0.2, 0.8, 1, 0.6); t.fx('glass'); t.gib(pn, { goo: null }); h.scale.set(1.35, 0.26, 1.1); h.mood('crazy'); t.word('PLONK!', 0.2, 3); await t.wait(0.4); t.snap(); await t.say('h6'); t.fx('pop'); h.scale.setScalar(0.9); h.bump(2); void t.move(h, { z: 2.2 }, 0.25); }
    else { await t.move(pn, { x: 4.6, z: -0.6 }, 0.35, 'line'); star.mood('shock'); await t.move(pn, { y: 0.4 }, 0.3, 'in'); t.boom(4.7, 1.4, 0.2, 0.9); t.gib(star, { goo: null }); t.gib(pn, { goo: null }); star = t.add(noggin(), 4.9, 4, -0.5).mood('bored'); await t.move(star, { y: 1.06 }, 0.4, 'in'); t.fx('punch'); t.hud('Budget: -$90,000'); l.mood('crazy'); h.mood('happy'); t.snap(); await t.say('l3'); }
    h.mood('angry'); await t.say('h7'); t.gone(suit); l.mood('smug'); const ct = t.add(label('NO STRIKES\nUNTIL 2030', { w: 1.5, h: 1.1, bg: WHT }), -2.5, 2.6, -1); await t.say('l4'); t.gone(ct); h.mood('sad'); await t.say('u2', star); void t.move(h, { z: 1.4 }, 0.4); t.music('lounge'); void t.walk(l, -5, 4); const o = t.add(dot(), -7, 0, 1).mood('happy'); o.body.add(M(G.ring(0.5, 0.18), PNK, { at: [0, 1.66, 0], rot: [1.45, 0, 0], tex: 'fur' }), M(G.skirt(1, 1.1, 10), RED, { at: [0, 0.1, 0], tex: 'cloth' })); await t.walk(o, -2, 4); h.look(-1, 0.4); h.mood('scared');
    await t.hold('Hug', 2.4, 'Most dangerous scene in the picture. Hold it.', { c: PNK, tick: v => { const k = Math.min(1, v); o.position.x = -2 + k * 0.75; h.position.x = 0.2 - k * 0.35; h.mood(k > 0.7 ? 'happy' : k > 0.35 ? 'shock' : 'scared'); } }); await t.say('o1'); h.mood('happy'); await t.say('h8'); for (let i = 0; i < 6; i++) t.puff(rnd(-1.6, 0.4), 2.6, 1.4, PNK, 1); star.mood('sad'); await t.end('Cut. Print it. Get the hamster another sandwich.', q > 0.5 ? 'STAR: UNSCRATCHED' : 'STAR: MOSTLY A HEAD');
  },
};

const snitch: Toon = {
  id: 'the-ball-saw-everything', title: 'The Ball Saw Everything', series: 'Showbiz', news: N.ball,
  blurb: 'The smartest football ever made. It knows who touched it. It would like to discuss it.',
  vo: {
    b1: `brick|thunderous football commentary|Penalty in the final! The world's smartest ball! The world's oldest goalkeeper!`,
    r1: `robo|smug, precise|Hello. I'm the ball. I feel everything, and I tell the referee.`,
    o1: `tort|slow, proud|I have guarded this goal since before it had a net.`,
    r2: `robo|prim|No goal. He took a little hop first. I was there.`,
    k1: `timmy|betrayed|It told on me!`,
    r3: `robo|unimpressed|No goal. I wouldn't call that a kick. It was more of a remark.`,
    q0: `robo|icy|I also heard what you called the linesman. Would you like that read out?`,
    q1: `robo|softening, then not|Thank you. That means a lot. Still no goal.`,
    q2: `robo|flat|I'm a ball. What would I buy?`,
    r7: `robo|slowing down, running out|Beautiful shot. I am about to. Low battery.`,
    b2: `brick|roaring|It's in! It's in! By one percent!`,
    r8: `robo|refreshed, official|I have reviewed the goal. It goes to whoever turned the handle. Nobody else touched my heart.`,
    o2: `tort|slow, delighted, lying down|Got it. I've been meaning to save one of these.`,
  },
  async play(t) {
    t.scenery({ wall: '#6fc0ee', pattern: 'hills', floor: '#3fa04c' }); t.music('march'); const net = new THREE.Group(); for (let i = 0; i < 12; i++) net.add(M(G.box(0.03, 3.1, 0.03, 0.01), '#fff', { at: [-2.75 + i * 0.5, 1.55, -1.1], line: 0 })); for (let i = 0; i < 7; i++) net.add(M(G.box(5.6, 0.03, 0.03, 0.01), '#fff', { at: [0, i * 0.5, -1.1], line: 0 }));
    t.add(grp(net, ...[-1, 1].map(s => M(G.tube(0.13, 0.13, 3.3), '#fff', { at: [s * 2.9, 1.65, 0] })), M(G.tube(0.13, 0.13, 6), '#fff', { at: [0, 3.3, 0], rot: [0, 0, 1.571] })), 1.9, 0, -1.4); t.add(M(G.box(11, 0.02, 0.14, 0.01), '#fff', { line: 0 }), 1, 0.02, -1.2);
    const o = t.add(tort(), 1.9, 0, -0.7).mood('smug'), k = t.add(timmy(), -5, 0, 1).mood('happy'); for (const s of [-1, 1]) o.body.add(M(G.ball(0.34), ORG, { at: [s * 1.35, 1, 0.3] })); k.look(1, 0);
    const b = t.add(alive(grp(M(G.ball(0.62), '#ffffff', { at: [0, 0.62, 0], gloss: 0.6 }), ...[[0, 1.18, 0.12], [-0.5, 0.86, -0.1], [0.5, 0.86, -0.1], [-0.36, 0.2, 0.3], [0.36, 0.2, 0.3]].map(([x, y, z], i) => M(G.ball(0.2), [RED, '#2f5fd0', GRN][i % 3], { at: [x, y, z], scale: [1, 1, 0.8], line: 0.004 }))), 'robo', '#2f5fd0', { at: [0, 0.74, 0.52], r: 0.16, gap: 0.19, lid: '#ffffff', brow: '#2f5fd0', mouthY: -0.3, mouthW: 0.42, mouthZ: 0.08 }, 1.3), -3, 0, 1.6).mood('smug'); let pct = 9; const hud = () => t.hud(`Ball battery: ${pct}%`); hud();
    await t.say('b1', null); await t.say('r1', b); await t.say('o1'); const kick = async (say: string) => { k.position.x = -4.6; void t.hop(k, 0.4, 0.3); const r = await t.fling(b, [{ o: [-0.2, 2.5, -1.4], t: 'Top left', r: 0.9 }, { o: [3.9, 2.4, -1.4], t: 'Top right', r: 0.9 }, { o, t: 'The Senator', r: 0.95, dy: 1.3 }], say, { name: 'Kick the ball', text: 'Hold to kick', dy: 0.6, r: 0.8 }); b.rotation.z = 0; pct -= 3; hud(); return r; }, home = async () => { t.fx('boing'); await t.move(b, { x: -3, y: 0, z: 1.6, rz: 0 }, 0.5); };
    const r = await kick('Pull back. Kick it in the face.'); if (r === 0 || r === 1) { t.fx('tada'); t.word('GOAL!', 1.9, 3.8); t.confetti(40); k.mood('happy'); void t.hop(k, 1, 0.5); await t.move(b, { y: 0.1, z: -1.7 }, 0.4, 'in'); await home(); b.mood('smug'); t.fx('buzz'); await t.say('r2', b); k.mood('angry'); await t.say('k1'); } else { if (r === 2) { t.fx('slap'); o.mood('shock'); o.bump(2); t.word('BONK!', 1.9, 3.2); } else t.fx('trombone'); await t.wait(0.4); await home(); b.mood('bored'); await t.say('r3', b); }
    const c = await t.pick([{ t: 'Argue with it', c: RED }, { t: 'Say sorry', c: BLU }, { t: 'Offer it money', c: GRN }], 'The ball’s decision is final. Try anyway.'); if (c === 2) t.bills(12, -3, 2); b.mood(c === 1 ? 'happy' : 'angry'); await t.say('q' + c, b); t.snap();
    o.mood('dead'); t.fx('snore'); await t.wait(0.4); o.mood('bored'); o.idle = 0.2; o.look(0, -1); await t.move(o, { x: 4, ry: 0.4 }, 0.8); b.mood('ok'); await kick('He’s nodded off. Now.'); if (b.position.x < -1) { t.fx('boing'); t.word('BOING!', b.position.x, 1.6); } await t.move(b, { x: 0.6, y: 1.7, z: -0.5, rz: 0 }, 0.45, 'out'); t.music(null); t.fx('down'); b.mood('sad'); pct = 1; hud(); const led = M(G.ball(0.1), RED, { at: [0, 1.34, 0.2], glow: 1 }); b.body.add(led); await t.say('r7', b, { rate: 0.9 }); b.mood('bored'); b.idle = 0;
    const blink = t.every(() => { led.visible = Math.sin(t.now * 10) > 0; }); o.mood('shock'); o.rotation.y = 0; t.music('tense'); const cord = t.add(M(G.tube(0.05, 0.05, 1), YEL, { line: 0.004 }), 0, 0.4, 1); cord.scale.y = 4; cord.position.set(-1.2, 0.9, 0.6); cord.rotation.z = -1.1; const NEED = 8, got = await t.crank(NEED, 'It’s an inch from the line. Charge the ball.', { time: 9, tick: (n, sp, dt) => { pct = Math.min(9, 1 + Math.floor(n)); hud(); b.trembling = sp; if (o.position.x > 1.9) { o.position.x -= dt * 0.24; o.position.y = Math.abs(Math.sin(t.now * 5)) * 0.06; } } }); blink(); b.trembling = 0; t.gone(cord); led.visible = false;
    if (got >= NEED) { b.idle = 1; b.mood('happy'); t.fx('up'); await t.wait(0.3); await t.move(b, { x: 0.3, y: 1.4, z: -1.8 }, 0.2, 'in'); t.fx('boom'); t.shake(0.8); t.word('GOAL!', 0.6, 3.7, 2, GRN, 1.2); t.confetti(80); t.music('march'); k.mood('happy'); void t.hop(k, 1.2, 0.6); o.mood('sad'); await t.say('b2', null); await t.move(b, { x: -1.4, y: 1.35, z: 1.4 }, 0.6, 'back'); t.add(grp(M(G.lathe([[0, 0], [0.5, 0], [0.45, 0.12], [0.13, 0.25], [0.12, 0.5], [0.42, 0.7], [0.6, 1.3], [0.5, 1.28], [0, 0.8]]), '#ffc928', { gloss: 1 }), ...[-1, 1].map(s => M(G.ring(0.26, 0.06), '#ffc928', { at: [s * 0.66, 1, 0] }))), -1.4, 0, 1.3); t.fx('bell'); b.mood('smug'); await t.say('r8', b); k.mood('shock'); return t.end('Man of the match: the handle.', 'FINAL SCORE: 1% – 0'); }
    o.position.y = 0; await t.move(o, { x: 1.6, z: -0.2 }, 0.8); t.fx('punch'); void t.move(b, { y: 0, z: 0.9 }, 0.3, 'in'); void t.move(o, { rz: 0.5 }, 0.3); o.mood('happy'); await t.say('o2'); k.mood('sad'); await t.end('Saved. In every sense the ball understands.', 'BATTERY: 1%   KNEES: 0');
  },
};

const dub: Toon = {
  id: 'dubbed', title: 'Dubbed', series: 'Showbiz', news: N.dub,
  blurb: 'Everybody hated the robot voices on this cartoon. So you get to pick new ones. Badly.',
  vo: {
    k0: `robo|totally emotionless|Princess. I am dying. It is fine. Please rate this death.`,
    p1: `pam|bright TV producer, under pressure|People hated the robot voices. So we hired real ones! Whoever was in the building!`,
    hp: `hank|trying to be tender, gruff|My darling. You came. You track mud in here again, we're through.`,
    xd: `dot|sweet, loving menace|Come closer, sugar. I made soup. Never mind what's in it.`,
    xt: `timmy|earnest|I would die for you. But not on a school night.`,
    xs: `tort|slow, urgent for him|Run, my love. Run like the wind. I'll be along Thursday.`,
    c1: `clump|deeply apologetic dragon|I shall now burn the village. I do hope that's convenient.`,
    c2: `clump|apologetic, too late|Was I on? Oh, I was on.`,
    h9: `hank|melodramatic dying|I'm cold. I see a light. Somebody left the fridge open.`,
    p2: `pam|dabbing eyes|I cried! I actually cried! I don't know whose voice that was!`,
    p3: `pam|frozen, professional|A laugh track. On the death. The children in the test audience have gone home.`,
    g1: `gal|patient, polite, sitting up|Excuse me. We already have voices. We've had them since the beginning.`,
    p4: `pam|horrified whisper|You mean... reading?`,
  },
  async play(t) {
    t.scenery({ wall: '#4a3f8f', pattern: 'hills', floor: '#7fa85a', night: true }); t.music('sad'); t.add(M(G.ball(1), '#fff3c4', { glow: 0.7, scale: [1, 1, 0.2] }), 3.6, 4, -5); t.add(grp(M(G.tube(0.9, 1, 3.6), '#a99fc4', { at: [0, 1.8, 0], tex: 'post' }), M(G.cone(1.25, 1.5), '#d3508a', { at: [0, 4.3, 0] }), M(G.box(0.5, 0.8, 0.1, 0.05), YEL, { at: [0, 2.5, 0.95], glow: 0.5 })), 5.3, 0, -2.2);
    const pr = human({ voice: 'gal', cut: 'long', hair: '#ff8ac0', shirt: '#b58cff', pants: '#b58cff', skin: '#f8d5bd', lash: true }), kn = human({ voice: 'guy', cut: 'none', shirt: '#b9c4d6', pants: '#8894ad', skin: '#e8b48c' }); pr.body.add(M(G.skirt(1.05, 1.3, 12), '#b58cff', { at: [0, 0.05, 0], tex: 'cloth' })); pr.parts.head!.add(M(G.slab([[-0.4, 0], [-0.46, 0.5], [-0.2, 0.24], [0, 0.6], [0.2, 0.24], [0.46, 0.5], [0.4, 0]], 0.12), YEL, { at: [0, 1.6, 0.25] })); kn.parts.head!.add(M(G.dome(0.92), '#b9c4d6', { at: [0, 1.24, -0.08], tex: 'metal' }), M(G.ring(0.88, 0.09), '#b9c4d6', { at: [0, 1.24, -0.06], rot: [1.571, 0, 0], tex: 'metal' }), M(G.puff(1), RED, { at: [0, 2.3, -0.1], scale: [0.2, 0.45, 0.3] })); kn.body.add(M(G.box(1.1, 0.9, 0.3, 0.2), '#b9c4d6', { at: [0, 1.2, 0.42], tex: 'metal' }));
    t.add(pr, 0, 0, 0.5).mood('sad'); t.add(kn, 2.8, 0, 0.5).mood('sad'); pr.look(1, 0); kn.look(-1, 0); const p = t.add(pam(), -4.7, 0, 0.3).mood('scared'); t.add(desk(2.3, '#3b3344'), -4.6, 0, 1.3).scale.y = 0.72; t.add(grp(M(G.box(1.5, 0.3, 0.7, 0.06), '#59636e', { tex: 'metal' }), ...Array.from({ length: 6 }, (_, i) => M(G.box(0.1, 0.12, 0.2, 0.03), [RED, YEL, GRN][i % 3], { at: [-0.55 + i * 0.22, 0.2, 0.1], line: 0.003 }))), -4.6, 1.2, 1.4); p.look(1, 0); const bar = t.add(label('BELOVED FOREIGN CARTOON · EPISODE 9', { w: 4.6, h: 0.44, bg: INK, fg: '#fff', border: null }), 1.4, 4.5, 0);
    await t.say('k0', kn); t.fx('trombone'); await t.say('p1'); const tape = (n: string, c: string) => { const l = label(n, { w: 0.9, h: 0.34, bg: '#fff' }); l.position.set(0, 0.14, 0.12); return grp(M(G.box(1.2, 0.8, 0.18, 0.06), c), M(G.box(0.8, 0.22, 0.2, 0.05), INK, { at: [0, -0.18, 0], line: 0 }), ...[-1, 1].map(s => M(G.ring(0.09, 0.03), '#fff', { at: [s * 0.24, -0.18, 0.11], line: 0 })), l); }, one = t.add(tape('HAMSTER', ORG), -2.4, 1.2, 2);
    const w = await t.drag(one, [{ o: pr, t: 'The princess', dy: 1.6, r: 1.1, c: '#b58cff' }, { o: kn, t: 'The knight', dy: 1.6, r: 1.1, c: BLU }], 'You’re the casting director. Drop the voice in somebody.', { name: 'A tape marked Hamster', dy: 0, r: 0.8 }), A = w ? kn : pr, B = w ? pr : kn; t.gone(one); t.fx('static'); A.mood('crazy'); A.bump(1.6); await t.wait(0.3); A.mood('happy'); await t.say('hp', A); t.snap(); B.mood('shock');
    const v = await t.pick([{ t: 'Sweet old lady', c: PNK }, { t: 'Small boy', c: YEL }, { t: 'A senator', c: GRN }], w ? 'Now, the princess.' : 'Now, the knight.'), key = ['xd', 'xt', 'xs'][v]; t.fx('static'); B.bump(1.6); B.mood('happy'); await t.say(key, B);
    const S = '#4fae6a', dr = alive(grp(M(G.ball(1.2), S, { at: [0, 1.5, 0], scale: [1.1, 1, 0.9], tex: 'skin' }), M(G.ball(0.85), '#8fd68f', { at: [0, 1.05, 0.6], scale: [1.2, 0.7, 0.9], tex: 'skin' }), ...[-1, 1].flatMap(s => [M(G.cone(0.24, 0.9), WHT, { at: [s * 0.75, 2.75, 0], rot: [0, 0, -s * 0.35] }), M(G.ball(0.1), INK, { at: [s * 0.3, 1.36, 1.3], line: 0 })]), ...[0, 1, 2].map(i => M(G.cone(0.2, 0.5), '#d3508a', { at: [0, 2.8 - i * 0.05, -0.3 - i * 0.3] }))), 'clump', S, { at: [0, 2.02, 0.92], r: 0.3, gap: 0.36, lid: S, brow: '#2a6b3c', mouthY: -0.95, mouthW: 1.1, mouthZ: 0.52, teeth: 'fang' }, 3); t.add(dr, 1.4, -4, -1.7).mood('angry'); t.fx('thunder'); t.shake(0.8); void t.move(pr, { x: -0.9 }, 0.4); void t.move(kn, { x: 3.9 }, 0.4); await t.move(dr, { y: 0.7 }, 0.7, 'back'); pr.mood('scared'); kn.mood('scared');
    const f = await t.beat('Flap', [0.5, 1, 1.5, 1.8, 2.3, 2.7], 'Match the dragon’s lips. Flap when it flaps.', { c: S, hit: (_, g) => { dr.amp = 1; dr.bump(g ? 0.8 : 0.2); if (!g) t.word('LAG', 1.4, 3.8, 1, RED, 0.7); } }); if (f > 0.5) await t.say('c1', dr); else { dr.amp = 0; await t.wait(0.5); await t.say('c2', dr); }
    dr.mood('sad'); for (let i = 0; i < 10; i++) { const m = M(G.ball(0.3), i % 2 ? ORG : YEL, { at: [1.4, 1.9, -0.2], glow: 1, line: 0.005 }); t.add(m); t.toss(m, [(A.position.x - 1.4) * rnd(1.2, 1.8), rnd(0, 2), rnd(0.8, 1.6)], { life: 0.9, r: 0.2, fade: true, g: 3 }); await t.wait(0.05); } t.fx('whoosh'); t.puff(A.position.x, 1.6, 1.4, '#4b4055', 8); A.mood('dead'); await t.move(A, { rz: w ? 1.5 : -1.5 }, 0.5, 'in'); t.fx('punch'); A.mood('sad'); void t.move(dr, { y: -4 }, 1, 'in');
    const on = await t.switches(['Violins', 'Rain', 'Wind machine', 'Laugh track'], 'Roll it', 'The big death scene. Mix it.', { tick: (o, i) => { if (i === 0) t.music(o[0] ? 'sad' : null); if (i === 3 && o[3]) t.word('HA HA HA', rnd(-2, 3), 3.4); } }), rain = t.every(dt => { if (on[1] && Math.random() < dt * 34) t.toss(t.add(M(G.pill(0.03, 0.3), '#9fd8ff', { line: 0 }), rnd(-2, 5), 6, rnd(-1, 2)), [0, -5, 0], { life: 0.8, r: 0.1, spin: 0 }); if (on[2] && Math.random() < dt * 12) { t.toss(t.add(M(G.ball(0.12), '#8fce5a', { scale: [1.6, 0.3, 1] }), -5, rnd(1, 4), rnd(0, 2)), [12, rnd(-1, 2), 0], { life: 1.2, r: 0.1, g: 1 }); B.position.x += dt * 0.5; } });
    const la = t.every(dt => { if (on[3] && Math.random() < dt * 1.6) t.word(['HA HA', 'HEE HEE', 'HO HO HO'][Math.floor(rnd(3))], rnd(-3, 4), rnd(3, 4.4), 1.6, YEL, 0.8); }); await t.say('h9', A); if (on[3]) await t.wait(0.7); A.mood('dead'); la(); rain(); p.mood(on[3] ? 'shock' : 'sad'); await t.say(on[3] ? 'p3' : 'p2'); t.fx('static'); A.mood('ok'); void t.move(A, { rz: 0 }, 0.4, 'back'); await t.wait(0.4); kn.mood('bored'); pr.mood('ok'); bar.set('[ POLITE COUGH ]'); await t.say('g1', pr); p.mood('shock'); await t.say('p4'); bar.set('[ SHE FAINTS ]'); p.mood('dead'); await t.move(p, { x: -4.4, z: 2.5, y: 0.5, rz: -1.45 }, 0.45, 'in'); t.fx('punch'); t.shake(0.4); pr.mood('happy'); kn.mood('happy'); await t.wait(0.9);
    await t.end('Now showing with the original mouths attached.', `LIPS MATCHED: ${Math.round(f * 100)}%`);
  },
};

const toons: Toon[] = [marathon, strike, magic, lunch, dogs, runway, mascot, opera, awards, stunt, snitch, dub];
export default toons;
