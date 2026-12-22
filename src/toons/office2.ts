// Office Hours, second shift.
import { G, M, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, banana, brick, clump, dale, dot, gippy, hank, human, judge, larry, pam, santa, tort, unit, vinny, zane } from '../engine/actors';
import { box, car, desk, door, flame, knife, sign } from '../engine/props';
import type { Toon } from '../engine/stage';
import type { News } from './news';

const N = {
  sorting: ['A human narrowly beats a humanoid robot in a ten-hour package-sorting contest', 'https://e.vnexpress.net/news/tech/tech-news/factory-worker-defeats-humanoid-robot-in-10-hour-package-sorting-contest-5075940.html'],
  names: ['A college’s new AI name reader skips and mangles its graduates, and the crowd boos', 'https://triblive.com/local/regional/ai-name-reader-malfunctions-during-college-graduation/'],
  headset: ['A burger chain tests headsets that listen for “please” and “thank you” and score the friendliness'],
  clones: ['Employees leave the company. Their AI clones carry on working', 'https://www.caixinglobal.com/2026-06-15/cover-story-when-employees-leave-their-ai-clones-carry-on-working-102454093.html'],
  resumes: ['Job seekers hide secret messages in their résumés to sweet-talk the AI that reads them', 'https://www.blackenterprise.com/job-seekers-use-hidden-resumes-prompts-outsmart-ai-screeners/'],
  union: ['A carmaker’s union says no humanoid robot starts work without its agreement', 'https://finance.yahoo.com/news/korean-labour-union-sounds-jobs-151355155.html'],
  receipts: ['Four in ten US workers in a survey say they’ve used AI to fake an expense receipt', 'https://www.cpapracticeadvisor.com/2026/06/25/report-suggests-40-of-workers-have-used-ai-to-make-fake-expense-receipts/185729/'],
  typewriters: ['A college instructor hands out typewriters to keep AI out of the essays', 'https://futurism.com/artificial-intelligence/ai-professor-typewriters'],
} as const satisfies Record<string, News>;

const RED = '#e2231a', GRN = '#7dff6b', YEL = '#ffd23e', BLU = '#58c7ff', ORG = '#ff8a1f', PNK = '#ff7ac0', INK = '#1b1022', CREAM = '#fffbe8';
const n0 = (v: number) => Math.round(v).toLocaleString('en-US');

const holdit: Toon = {
  id: 'hold-it', title: 'Hold It', series: 'Office Hours', news: N.sorting,
  blurb: 'Man against machine, ten hours, no breaks. The man has had four iced teas.',
  vo: {
    b1: `brick|hushed golf commentator|Hour nine. Man against machine. The man has had four iced teas.`,
    k1: `chip|cheerful, clenched|I feel great! I feel very, very full!`,
    u1: `unit|flat|I do not drink. I do not stop. I was built without pipes.`,
    z1: `zane|hushed, scheming|The man's winning. Bring in the fountain.`,
    k2: `chip|strained, rising dread|Is that... running water?`,
    k3: `chip|dizzy, triumphant|I'm fine! I can taste it, but I'm fine!`,
    k4: `chip|quick, guilty|That was sweat! Everybody saw that that was sweat!`,
    b2: `brick|shouting, sports|He's left the belt! He's running like a man with a secret!`,
    u2: `unit|flat, holding a box|This one is warm.`,
    b3: `brick|disaster coverage|The dam has gone! Save the parcels! Save yourselves!`,
    k5: `chip|blissful, floating|Oh. Oh, wow. I forgive my father.`,
    z2: `zane|quiet, bitter|Enjoy it. That's the last time a human ever wins.`,
    b4: `brick|astonished|The robot wins! And the man doesn't care! Look at that face!`,
    u3: `unit|flat, wistful|I saw his face. I would like a bladder.`,
  },
  async play(t) {
    t.scenery({ wall: '#2f86a8', pattern: 'panels', floor: '#4d5a70' }); t.music('game');
    t.add(grp(M(G.box(15, 0.26, 1.5, 0.05), '#3b3344', { at: [0, 0.95, 0] }), M(G.box(15, 0.16, 0.1, 0.03), YEL, { at: [0, 0.95, 0.78] }), ...[-6, -2, 2, 6].map(x => M(G.box(0.3, 0.9, 1.2, 0.04), '#59636e', { at: [x, 0.42, 0] }))), 0, 0, 1.7);
    const C = ['#c99a5b', '#ff8a5b', '#8fd0c4', '#ffd98a']; for (const X of [-4.4, 4.4]) t.add(grp(...[-1.6, 1.6].map(x => M(G.box(0.16, 4.6, 0.7, 0.03), '#e8702a', { at: [x, 2.3, 0] })), ...[1.5, 2.9, 4.3].flatMap((y, i) => [M(G.box(3.4, 0.14, 0.9, 0.03), '#e8702a', { at: [0, y, 0] }), ...[-1, 0, 1].map(k => M(G.box(0.8, 0.6 + ((k + i + 3) % 3) * 0.14, 0.7, 0.03), C[(k + i + 4) % 4], { at: [k * 1.02, y + 0.4 + ((k + i + 3) % 3) * 0.07, 0] }))])), X, 0, -2.6);
    const bd = t.add(sign('', 2.9, 1.15, { bg: '#17233a', fg: YEL, post: 3.5 }), 0, 0, -2.7); for (const x of [-5.3, 5.3]) t.add(M(G.box(1.3, 0.6, 1.1, 0.04), '#8a5a34'), x, 0.3, -0.55); const row = Array.from({ length: 7 }, (_, i) => t.add(box('', 0.55 + (i % 3) * 0.12, C[i % 4]), -7 + i * 2.1, 1.08, 1.8)); let sp = 1.3; t.every(dt => { for (const b of row) { b.position.x -= dt * sp; if (b.position.x < -7.4) b.position.x += 14.7; } });
    const k = t.add(human({ voice: 'chip', cut: 'mop', hair: '#7a3b1e', shirt: '#ff8a1f', pants: '#3a4a6c' }), -2.4, 0, 0).mood('happy'), u = t.add(unit(), 2.5, 0, 0).mood('ok'), b = t.add(brick().size(0.85), -5.3, 0.6, -0.6).mood('ok'), z = t.add(zane().size(0.9), 5.3, 0.6, -0.5).mood('smug');
    let hu = 12690, ro = 12688; const hud = () => { t.hud(`Human: ${n0(hu)}   Robot: ${n0(ro)}`); bd.l.set(`MAN ${n0(hu)}\nMACHINE ${n0(ro)}`); }; hud();
    const sort = (a: Actor, good: boolean) => { const p = t.add(box('', 0.6, C[Math.floor(rnd(4))]), a.position.x, 1.3, 1.1); t.toss(p, good ? [rnd(-2, 2), rnd(7, 9), -5] : [rnd(-1.5, 1.5), 3, 2.6], { life: good ? 1.1 : 8, fade: good, r: 0.05 }); a.arm('L', good ? 2.6 : 0.6); a.arm('R', good ? 0.6 : 2.2); void t.wait(0.18).then(() => { a.arm('L', 0.35); a.arm('R', 0.35); }); };
    await t.say('b1'); void t.say('k1'); const s1 = await t.beat('SORT', [0, 0.5, 1, 1.35, 1.7, 2.2, 2.55], 'One box at a time. Think of deserts.', { c: ORG, hit: (_, g) => { sort(k, g); sort(u, true); if (g) hu += 6; ro += 5; hud(); } }); await t.say('u1'); await t.say('z1');
    const f = t.add(grp(M(G.tube(1, 0.7, 0.4), '#cfd6e0', { at: [0, 1.3, 0] }), M(G.tube(0.24, 0.4, 1.2), '#cfd6e0', { at: [0, 0.6, 0] }), M(G.tube(0.55, 0.3, 0.26), '#cfd6e0', { at: [0, 2.1, 0] }), M(G.tube(0.12, 0.16, 0.8), '#cfd6e0', { at: [0, 1.8, 0] }), M(G.tube(0.9, 0.9, 0.06), BLU, { at: [0, 1.5, 0], line: 0 })), 0, 6, -0.3); await t.move(f, { y: 0.3 }, 0.4, 'in'); t.shake(0.6); t.fx('punch'); let jet = 1; const wet = t.every(dt => { if (Math.random() < dt * 26) t.toss(t.add(M(G.ball(0.09), BLU, { line: 0.004, gloss: 1 }), 0, 2.7, -0.2), [rnd(-1, 1) * (1 + jet), rnd(2, 3.4) * jet, rnd(0, 1)], { life: 0.9, fade: true, r: 0.02 }); }); k.mood('scared'); await t.say('k2'); t.music('tense');
    const v = await t.hold('HOLD IT', 4, 'You know what you’re holding.', { c: YEL, tick: x => { k.scale.set(1 + x * 0.4, 1, 1 + x * 0.3); k.trembling = 0.4 + x * 1.6; k.mood(x > 0.6 ? 'shock' : 'scared'); jet = 1 + x * 1.2; } }); const held = v >= 0.8; t.snap(); if (held) k.mood('crazy'); else { t.splat(-2.4, 0.9, 1, YEL, 3, 2); k.mood('scared'); } await t.say(held ? 'k3' : 'k4'); sp = 2.6;
    const s2 = await t.beat('SORT', [0, 0.36, 0.72, 1, 1.28, 1.6, 1.86, 2.1], 'Faster. Knees together.', { c: ORG, lead: 1.05, hit: (_, g) => { sort(k, g); sort(u, true); if (g) hu += 7; ro += 5; hud(); } });
    const c = await t.pick(['Run for it', 'Use a box', { t: 'Just stay very still', c: YEL }], 'It’s time.'); k.trembling = 2;
    if (c === 0) { k.mood('crazy'); const r = t.walk(k, -8.4, 9); void t.say('b2'); await r; for (let i = 0; i < 5; i++) { sort(u, true); ro += 3; hud(); await t.wait(0.4); } t.fx('gulp'); await t.wait(0.4); k.scale.setScalar(1); k.trembling = 0; k.mood('happy'); await t.walk(k, -2.4, 3); }
    else if (c === 1) { const p = t.add(box('PRIVACY', 2.9, '#c99a5b'), -2.4, 7, 0.75); await t.move(p, { y: 0.2 }, 0.35, 'in'); t.fx('punch'); for (let i = 0; i < 4; i++) { p.rotation.z = i % 2 ? 0.05 : -0.05; t.fx('drip'); await t.wait(0.3); } p.rotation.z = 0; k.scale.setScalar(1); k.trembling = 0; k.mood('happy'); void t.move(p, { y: 8 }, 0.5, 'in'); const q = t.add(box('FRAGILE', 0.95, YEL), -2, 1.08, 2.1); await t.move(q, { x: 2.5 }, 0.8); u.look(-0.2, -0.6); u.mood('shock'); t.fx('squeak'); await t.say('u2'); u.look(0, 0); }
    else { k.mood('shock'); await t.wait(0.7); t.fx('whoosh'); t.shake(1.2); void t.say('b3'); for (let i = 0; i < 9; i++) { t.splat(-2.4 + rnd(-0.6, 0.6), 1.4, 1.2, i % 3 ? YEL : '#fff3a0', 9, 5 + i * 0.4); k.scale.setScalar(1); await t.wait(0.18); } t.goo(YEL, 4); t.fx('zap'); u.mood('crazy'); z.mood('scared'); await t.until(() => !t.talking); k.trembling = 0; t.wipe(); }
    t.music('lounge'); k.mood('happy'); k.look(0, 0.6); void t.move(k, { y: 0.5 }, 1.5); await t.say('k5'); wet(); const win = (s1 + s2) / 2 > 0.4; if (win) hu = Math.max(hu, ro + 1); else ro = Math.max(ro, hu + 1); hud(); t.fx(win ? 'tada' : 'trombone'); if (win) { t.confetti(40); z.mood('angry'); await t.say('z2'); } else { b.mood('shock'); await t.say('b4'); } u.mood('sad'); u.look(-1, 0.2); await t.say('u3'); await t.end(['Bladder support arrives in version four.', 'The warm one shipped overnight. Five stars.', 'The belt runs faster now. Nobody asks why.'][c], `FINAL: HUMAN ${n0(hu)}, ROBOT ${n0(ro)}`);
  },
};

/** One mortarboard, for anything that has a head. */
const mortar = (c = '#2b2150') => grp(M(G.tube(0.62, 0.7, 0.3), c, { at: [0, 0.1, 0] }), M(G.box(1.75, 0.09, 1.75, 0.03), c, { at: [0, 0.3, 0], rot: [0.12, 0.5, 0] }), M(G.ball(0.08), YEL, { at: [0, 0.38, 0], line: 0.004 }), M(G.pill(0.035, 0.55), YEL, { at: [0.62, 0.02, 0.72], line: 0.004 }));
const grad = (a: Actor) => { const m = mortar(); m.position.y = 1.5; a.parts.head!.add(m); a.body.add(M(G.lathe([[0.5, 1.02], [0.72, 0.5], [0.86, 0]]), '#2b2150', { at: [0, 0.28, 0], scale: [1, 1, 0.85] })); return a; };
const chair: Toon = {
  id: 'folding-chair', title: 'Congratulations, Folding Chair', series: 'Office Hours', news: N.names,
  blurb: 'Graduation day. A machine reads the names. It has read everything except yours.',
  vo: {
    t1: `tort|grand, very slow|Our new name machine... has never made a mistake. It is nine minutes old.`,
    r1: `robo|crisp, ceremonial|Congratulations to. Exit Sign.`,
    r2: `robo|warmer|Congratulations to. Folding Chair. With honors.`,
    g1: `gal|dry, wounded|I've been here four years. That chair's been here since lunch.`,
    r3: `robo|crisp|Next graduate. Please Silence Your Phone.`,
    a0: `gal|shrugging, pleased|I'll take it. The student loans are in my other name.`,
    a1: `robo|pleasant|Correction accepted. Your name is now Correction.`,
    a2: `robo|calm|Unauthorized gown on stage. Releasing the president.`,
    t2: `tort|determined, barely moving|I am... upon her.`,
    r4: `robo|dented, slurring|Congratulations to. Ow. And his wife. Ow.`,
    t3: `tort|offended|I have been... hatted.`,
    c1: `chip|humble valedictorian, close to tears|When I came to this school, I could barely fold.`,
    c2: `chip|rising, inspirational|Some of you sat on me. Well, look who's standing now.`,
  },
  async play(t) {
    t.scenery({ wall: '#7a2a5e', pattern: 'curtain', floor: '#b8703a' }); t.music('march'); const bd = t.add(sign('CLASS OF 2026', 5.2, 1, { bg: CREAM, post: 3.6 }), -0.75, 0, -2.6), ex = t.add(label('EXIT', { w: 1.2, h: 0.55, bg: '#1f9e5b', fg: '#fff' }), -5.4, 4.1, -2);
    const R = t.add(alive(grp(M(G.box(1.8, 2.3, 1.1, 0.14), '#cfc4f5', { at: [0, 1.15, 0] }), M(G.box(2.1, 0.2, 1.3, 0.05), YEL, { at: [0, 0.1, 0] }), M(G.box(1.4, 1.1, 0.1, 0.1), '#2a2050', { at: [0, 1.5, 0.55] }), M(G.tube(0.08, 0.1, 0.7), '#c98a1f', { at: [0.3, 2.6, -0.1] }), M(G.tube(0.62, 0.1, 1.1), YEL, { at: [-0.1, 3.05, 0.1], rot: [0.25, 0, 0.95] }), M(G.tube(0.53, 0.53, 0.04), '#7a4a1c', { at: [-0.52, 3.34, 0.22], rot: [0.25, 0, 0.95], line: 0 }), ...[-1, 0, 1].map(i => M(G.box(0.3, 0.14, 0.08, 0.03), [RED, GRN, BLU][i + 1], { at: [i * 0.42, 0.62, 0.57], line: 0.004 }))), 'robo', '#cfc4f5', { at: [0, 1.66, 0.62], r: 0.17, gap: 0.3, eye: '#9ff0c8', brow: '#9ff0c8', led: '#9ff0c8', mouthY: -0.36, mouthW: 0.66, mouthZ: 0.02 }, 3), 2.7, 0, -0.2).mood('happy'), T = t.add(tort(), 5.1, 0, 0.5).mood('smug');
    const g = grad(t.add(human({ voice: 'gal', cut: 'long', hair: '#c9772d', shirt: '#2b2150', lash: true }), -2.2, 0, 0.5)).mood('happy'), x1 = grad(t.add(human({ cut: 'mop', skin: '#8a5a3c', hair: '#2a1c18', shirt: '#2b2150' }).size(0.9), -5.4, 0, -0.9)).mood('happy'); void x1;
    const ch = alive(grp(M(G.box(1.2, 0.8, 0.12, 0.08), '#3a78c9', { at: [0, 1.95, -0.1] }), M(G.box(1.2, 0.12, 1, 0.05), '#3a78c9', { at: [0, 1, 0.3] }), ...[-1, 1].flatMap(s => [M(G.pill(0.06, 2.2), '#8894ad', { at: [s * 0.62, 1.15, 0.05], rot: [-0.16, 0, 0] }), M(G.pill(0.06, 1), '#8894ad', { at: [s * 0.62, 0.5, 0.4], rot: [0.5, 0, 0] })])), 'chip', '#3a78c9', { at: [0, 2, 0.02], r: 0.17, gap: 0.24, brow: INK, mouthY: -0.28, mouthW: 0.46, mouthZ: 0.05 }, 2.4); t.add(ch, -3.9, 0, 0.7); const hat = mortar(); hat.scale.setScalar(0.75); hat.position.set(0, 2.42, 0); hat.visible = false; ch.body.add(hat); ch.mood('bored');
    void t.say('t1'); await t.wait(3.4); const me = await t.type('Your name', 'You’re graduating! Fill in your name card.', 'Me, Personally'); const card = label(me, { w: 1.1, h: 0.42, bg: CREAM }); card.position.set(0, 1.12, 0.72); g.body.add(card); t.fx('pop'); await t.wait(0.3); await t.until(() => !t.talking); bd.l.set('EXIT SIGN'); void t.move(ex, { y: 3.6, rz: 0.2 }, 0.3, 'back'); t.fx('bell'); await t.say('r1'); g.mood('ok'); bd.l.set('FOLDING CHAIR'); t.fx('tada'); const rr = t.say('r2'); hat.visible = true; ch.mood('happy'); for (let i = 0; i < 4; i++) { void t.move(ch, { x: -3.9 + (i + 1) * 1.15, z: 1.5 }, 0.34); await t.hop(ch, 0.5, 0.36); t.fx('crunch'); } const dip = M(G.tube(0.13, 0.13, 1), CREAM, { at: [0, 1.12, 0.6], rot: [0, 0, 1.571] }); ch.body.add(dip); t.confetti(30); await rr; g.mood('sad'); await t.say('g1'); t.snap(); bd.l.set('PLEASE SILENCE\nYOUR PHONE'); void t.move(ch, { x: 0.7, z: -1.1 }, 0.5); await t.say('r3');
    const c = await t.pick(['“That’s me!”', 'Politely correct it', { t: 'Storm the stage', c: RED }], 'It isn’t your name. It is an opening.'); let deg = me; if (c === 0) { deg = 'PLEASE SILENCE YOUR PHONE'; g.mood('smug'); await t.walk(g, -0.6, 5); g.body.add(M(G.tube(0.13, 0.13, 1), CREAM, { at: [0, 0.6, 0.95], rot: [0, 0, 1.571] })); card.set('PLEASE SILENCE\nYOUR PHONE'); t.fx('camera'); await t.say('a0'); await t.walk(g, -2.2, 5); } else if (c === 1) { deg = 'CORRECTION'; g.arm('R', 2.6); await t.say('a1', R); bd.l.set('CORRECTION'); card.set('CORRECTION'); t.fx('buzz'); g.mood('shock'); await t.wait(0.5); g.arm('R', 0.35); } else { deg = 'NOBODY'; g.mood('angry'); await t.walk(g, -0.4, 7); t.fx('alarm'); await t.say('a2', R); T.mood('angry'); void t.move(T, { x: 4.75 }, 2.4, 'line'); await t.say('t2'); await t.walk(g, -2.2, 5); }
    g.mood('angry'); t.fx('buzz'); let hits = 0; for (let i = 0; i < 3 && hits < 2; i++) { const h = t.add(mortar(), -0.9, 1.5, 1.7); h.scale.setScalar(0.8); const w = await t.fling(h, [{ o: R, t: 'The machine', r: 1.15, dy: 1.6 }, { o: T, t: 'The president', r: 0.9, dy: 1.8 }], ['Everybody throws their cap. Aim yours.', 'Pass it another cap.', 'Last cap.'][i], { name: 'Pull the cap back and let go', text: 'Hold to throw a cap', spin: 12, dy: 0.2 }); if (w === 0) { hits++; t.fx('bell'); t.shake(0.8); R.rotation.z = hits * 0.13; R.mood('crazy'); t.puff(2.7, 2.6, 0.8, '#6b5162', 5); R.add(h); h.position.set(0, 2.5, 0.2); h.rotation.set(0, 0, 0.3); if (hits === 1) await t.say('r4'); } else if (w === 1) { T.add(h); h.position.set(0, 2.6, 0.1); h.rotation.set(0, 0, 0.2); T.mood('shock'); t.fx('squeak'); await t.say('t3'); } else t.fx('trombone'); }
    if (hits > 1) { t.boom(2.7, 1.5, 0.4, 1); t.gib(R, { goo: null, power: 4 }); T.mood('scared'); await t.wait(0.7); } else { R.mood('smug'); t.fx('beep'); }
    bd.l.set('VALEDICTORIAN'); t.music('sad'); ch.mood('happy'); await t.move(ch, { x: 0.5, z: 1.6 }, 0.5, 'back'); ch.look(0, 0); await t.say('c1', ch); g.mood('sad'); void t.hop(ch, 0.5); T.mood('happy'); await t.say('c2', ch); t.confetti(60); t.fx('tada'); await t.end('Folding Chair starts Monday in management.', `YOUR DIPLOMA IS MADE OUT TO: ${deg.toUpperCase().slice(0, 25)}`);
  },
};

const smile: Toon = {
  id: 'smile-harder', title: 'Smile Harder', series: 'Office Hours', news: N.headset,
  blurb: 'The drive-through scores your friendliness. The kitchen’s on fire. Say it nicely.',
  vo: {
    h1: `robo|cool, corporate|Friendliness, forty percent. Smile harder.`,
    g1: `gal|dead tired|This is my whole face.`,
    v1: `vinny|barking from a car|Number six! No bun, no meat, no attitude! Move it!`,
    f1: `chip|shy, sincere|Hi. Sorry. I'm a small grease fire. No rush.`,
    h2: `robo|calm|Do not say fire. Fire scores a nine. Phrase it nicely.`,
    p0: `robo|approving|Lovely. Ninety-one. No help is coming, but lovely.`,
    p1: `robo|delighted|A perfect hundred. I have no idea what you need.`,
    p2: `robo|icy|Rude. I have switched off the sprinklers.`,
    f2: `chip|so polite|Excuse me. Could I please have the napkins? Thank you so much.`,
    h3: `robo|smitten|Please and thank you. In one breath. Who is that?`,
    h4: `robo|proud|Everyone, meet your new shift manager.`,
    a0: `robo|sharp|We do not throw water at management.`,
    a1: `gal|wincing through a smile|Congratulations. Ow. Ow. Congratulations.`,
    a2: `chip|warm, waving|Drive safe! Thank you for not putting me out!`,
  },
  async play(t) {
    t.scenery({ wall: '#ffb52e', pattern: 'tiles', floor: '#b5423a' }); t.music('lounge');
    const H = t.add(alive(grp(M(G.tube(0.14, 0.2, 1.9), '#59636e', { at: [0, 0.95, 0] }), M(G.tube(0.6, 0.7, 0.16), '#59636e', { at: [0, 0.08, 0] }), M(G.box(1.7, 1.35, 0.6, 0.3), '#2f9e8b', { at: [0, 2.4, 0] }), M(G.box(1.35, 1, 0.1, 0.16), '#12302c', { at: [0, 2.4, 0.3] }), M(G.ring(0.98, 0.09, Math.PI), '#59636e', { at: [0, 2.5, 0] }), ...[-1, 1].map(s => M(G.ball(0.34), '#59636e', { at: [s * 0.98, 2.4, 0], scale: [0.6, 1, 1] }))), 'robo', '#2f9e8b', { at: [0, 2.52, 0.38], r: 0.17, gap: 0.28, eye: '#9ff0c8', brow: '#9ff0c8', led: '#9ff0c8', mouthY: -0.33, mouthW: 0.6, mouthZ: 0.02 }, 3.2), -5, 0, 0).mood('bored'), sc = t.add(label('40%', { w: 1.3, h: 0.6, bg: '#12302c', fg: GRN }), -5, 1.2, 0.5);
    t.add(grp(M(G.box(1.9, 1.25, 1.2, 0.06), '#cfd6e0', { at: [0, 0.62, 0] }), M(G.box(1.6, 0.1, 0.9, 0.03), '#7a4a1c', { at: [0, 1.26, 0] }), ...[-0.4, 0.4].map(x => M(G.tube(0.1, 0.1, 0.1), RED, { at: [x, 0.95, 0.62], rot: [1.571, 0, 0], line: 0.004 }))), -2.6, 0, -0.4); const V = t.add(car('#8a4bd6', YEL, false), 9, 0, 0.9), v = t.add(vinny().size(0.85), 9, 1, 0).mood('angry');
    const g = t.add(human({ voice: 'gal', cut: 'cap', hair: RED, shirt: RED, pants: '#3b3344', skin: '#c98a5c', lash: true }), 0, 0, 0.3).mood('bored'), hd = g.parts.head!; hd.add(M(G.ring(0.92, 0.07, Math.PI), INK, { at: [0, 0.86, 0] }), M(G.ball(0.24), INK, { at: [0.92, 0.8, 0], scale: [0.6, 1, 1] }));
    const arc = (w: number, a: number, b: number) => [...Array.from({ length: 9 }, (_, i) => { const x = i / 4 - 1; return [x * w, x * x * 0.42 - a]; }), ...Array.from({ length: 9 }, (_, i) => { const x = 1 - i / 4; return [x * w, x * x * 0.3 - b]; })], grin = grp(M(G.slab(arc(0.5, 0.3, 0), 0.07), '#c4243b', { line: 0.006 }), M(G.slab(arc(0.42, 0.22, 0.03), 0.07), '#fffef6', { at: [0, 0, 0.05], line: 0.003 }), ...[-3, -2, -1, 0, 1, 2, 3].map(i => M(G.box(0.012, 0.2, 0.02, 0.004), INK, { at: [i * 0.1, (i / 4) ** 2 * 0.3 - 0.11, 0.13], line: 0 }))); grin.position.set(0, 0.42, 0.98); grin.visible = false; hd.add(grin); const wide = (s: number) => { grin.scale.set(s, 0.8 + s * 0.25, 1); };
    await t.say('h1'); await t.say('g1'); grin.visible = true; wide(0.3); g.parts.mouth!.visible = false; await t.crank(3, 'There’s a crank for that.', { tick: a => { wide(0.3 + a * 0.36); sc.set(`${Math.round(40 + a * 13)}%`); } }); t.fx('ding'); H.mood('ok'); void t.move(V, { x: 3.95 }, 0.8, 'out'); await t.move(v, { x: 3.8 }, 0.8, 'out'); t.fx('honk'); await t.say('v1');
    const fl = flame(1.15), F = alive(fl, 'chip', ORG, { at: [0, 0.62, 0.56], r: 0.17, gap: 0.2, brow: '#8f2a10', mouthY: -0.28, mouthW: 0.58, mouthZ: 0.12 }, 1.4); t.every(() => fl.burn(t.now)); t.add(F, -2.6, 1.28, -0.2).mood('happy'); F.scale.setScalar(0.01); await t.move(F, { s: 0.8 }, 0.35, 'back'); t.fx('whoosh'); await t.say('f1', F); g.mood('scared'); await t.say('h2');
    const W = ['Welcome!', 'Fire!', 'Please.', 'Help!', 'Thank you!'], bub = t.add(label('...', { w: 3, h: 0.75, bg: '#ffffff' }), 1, 4.25, 0.6); const on = await t.switches(W, 'SAY IT', 'Build her sentence.', { tick: o => bub.set(W.filter((_, i) => o[i]).join(' ') || '...'), go: o => o.some(Boolean) }); const warn = on[1] || on[3], nice = on[0] || on[2] || on[4], r = !nice ? 2 : warn ? 0 : 1; t.fx(['up', 'tada', 'buzz'][r]); sc.set(['91%', '100%', '9%'][r]); H.mood(r === 2 ? 'angry' : 'happy'); await t.say('p' + r); t.gone(bub);
    void t.move(F, { s: 1.35 }, 0.5, 'back'); t.fx('whoosh'); g.mood('shock'); await t.say('f2', F); H.mood('happy'); H.look(1, 0); await t.say('h3'); g.mood('angry');
    await t.crank(5, 'She’s losing to the fire. Out-smile it.', { tick: a => { wide(1.4 + a * 0.62); g.trembling = a * 0.4; sc.set(`${Math.round(100 + a * 60)}%`); } }); t.snap(); await t.wait(0.7); g.trembling = 0; g.mood('shock'); t.fx('boing'); t.scene.attach(grin); void t.move(grin, { x: 3.8, y: 2.3, z: 1.7, rz: 6.4 }, 0.45, 'line').then(() => { t.fx('chomp'); t.shake(0.8); v.mood('crazy'); t.word('CHOMP!', 4, 3.4, 2, RED); grin.scale.set(2.2, 1.6, 1); }); g.parts.mouth!.visible = true; await t.wait(0.8); g.mood('bored');
    const cp = grp(M(G.dome(0.5), RED), M(G.box(0.6, 0.06, 0.4, 0.03), RED, { at: [0, 0.04, 0.5] }), label('BOSS', { w: 0.5, h: 0.2, bg: CREAM })); cp.children[2].position.set(0, 0.24, 0.5); cp.position.set(0, 1.25, 0.1); F.body.add(cp); t.fx('tada'); t.confetti(30); F.mood('happy'); sc.set('FIRE: 100%'); await t.say('h4');
    const c = await t.pick([{ t: 'Throw water', c: BLU }, { t: 'Shake its hand', c: ORG }, 'Clock out'], 'Your new boss is looking at you.'); if (c === 0) { t.splat(-2.2, 2.2, 0.8, BLU, 12, 4); F.mood('sad'); H.mood('angry'); await t.say('a0'); } else if (c === 1) { await t.walk(g, -1.1, 4); g.look(-1, 0); g.arm('L', 1.5); F.mood('crazy'); g.mood('scared'); const s = t.every(dt => { if (Math.random() < dt * 14) t.puff(-1.7, 2.1, 0.8, '#59506a', 1); }); await t.say('a1'); s(); } else { g.mood('happy'); void t.walk(g, 7.8, 3.6); F.arm('L', 2); await t.say('a2', F); }
    void t.move(F, { s: 2.1 }, 0.5, 'back'); t.music('tense'); t.dim(0.72); const blaze = ([[-1.1, 0, -2.3, 1.7], [1.5, 0, -2.4, 2.1], [5.7, 0, -1.9, 1.7], [-6, 0, -1.7, 1.6], [1.9, 0, 2, 0.6], [-3.9, 0, 2, 0.55]] as const).map(([x, y, z, s], i) => { const f = flame(1); t.add(f, x, y, z); f.scale.setScalar(0.01); void t.wait(i * 0.07).then(() => t.move(f, { s }, 0.35, 'back')); return f; }); t.every(() => blaze.forEach(f => f.burn(t.now))); await t.wait(0.4); t.boom(-2.4, 2, 0.6, 1.2); await t.wait(0.8); await t.end('The restaurant burned down with excellent manners.', `FRIENDLINESS: ${['91% (YOU), 100% (FIRE)', '100%. CAUSE OF LOSS: UNKNOWN', '9%. BUT YOU SAID IT.'][r]}`);
  },
};

/** The same man, on paper. */
const paper = (a: Actor, s: number, fade: number) => { a.scale.set(s, s, 0.06); a.traverse((o: any) => { if (o.isMesh && !o.userData.ink && o.name !== 'mouth' && o.material?.color && !o.material.map) { o.material = o.material.clone(); o.material.color.lerp(o.material.color.clone().set('#dfe8f2'), fade); } }); return a; };
const copies: Toon = {
  id: 'copy-of-dale', title: 'Copy of Copy of Dale', series: 'Office Hours', news: N.clones,
  blurb: 'Dale’s going on vacation. The company would like to keep a copy.',
  vo: {
    p1: `pam|chirpy|Before you go, Dale! Hop on the copier!`,
    d1: `dale|patient|It's one week at a lake. I'll be back Monday.`,
    p2: `pam|breezy|Leave out the hopes. They jam the machine.`,
    c0: `dale|bright, papery|I'm Dale! I want to see a lake!`,
    c1: `dale|bright, papery|I'm Dale! I've finished April! What's a lake?`,
    c2: `dale|bright, vacant|I'm Dale! Which of these is the desk?`,
    p3: `pam|greedy delight|Ooh! Keep cranking!`,
    c3: `dale|faint, unsure|I'm Dave. I think.`,
    c4: `dale|tiny, faint|Bread.`,
    p4: `pam|brisk|We're only paying one of you. Badge the real one!`,
    d2: `dale|dawning joy|So I don't work here? I don't work here! I'm going to the lake!`,
    d3: `dale|crushed|They took my lake. They can't even get wet.`,
    d4: `dale|worried|Pam? Why are you so thin?`,
    p5: `pam|sunny as ever|Silly! I've been on vacation since June!`,
  },
  async play(t) {
    t.scenery({ wall: '#6fc3b2', pattern: 'dots', floor: '#7a6bb0' }); t.music('lounge'); const dr = t.add(door('#e0503f'), -5.6, 0, -1.8);
    const lid = M(G.box(3.2, 0.14, 1.5, 0.05), '#dfe5ee', { at: [0, 1.62, 0] }), bar = M(G.box(0.24, 0.08, 1.5, 0.03), '#d8ffb0', { at: [-1.4, 1.74, 0], glow: 1.4, line: 0 }); bar.visible = false; const cp = t.add(grp(M(G.box(3.4, 1.5, 1.6, 0.1), '#aab4c8', { at: [0, 0.8, 0] }), M(G.box(3.46, 0.2, 1.64, 0.05), '#5b6a8c', { at: [0, 0.14, 0] }), M(G.box(0.12, 0.3, 1.2, 0.03), INK, { at: [1.7, 1.1, 0], line: 0 }), M(G.box(0.7, 0.3, 0.1, 0.03), INK, { at: [1, 1.2, 0.8], line: 0 }), ...[0, 1, 2].map(i => M(G.ball(0.09), [GRN, RED, YEL][i], { at: [0.78 + i * 0.22, 0.85, 0.82], line: 0.004 })), lid, bar), -2.7, 0, -0.2);
    const P = t.add(pam(), 5, 0, 0).mood('happy'); P.scale.z = 0.06; const d = t.add(dale(), -0.2, 0, 0.7).mood('happy'), hat = grp(M(G.tube(1.25, 1.25, 0.08), '#f3dc8a'), M(G.dome(0.72), '#f3dc8a'), M(G.ring(0.72, 0.07), RED, { at: [0, 0.08, 0], rot: [1.571, 0, 0], line: 0.004 })); hat.position.y = 1.5; d.parts.head!.add(hat); await t.say('p1'); const lake = t.say('d1'); await t.wait(1.9); await t.hop(d, 1.4, 0.4); d.rotation.z = 1.571; d.position.set(-1.1, 2.15, 0.1); d.mood('scared'); t.fx('slap'); await lake; void t.say('p2');
    const on = await t.switches(['Skills', 'Lunch', 'Back pain', 'Hopes'], 'COPY', 'What should the copy keep?', { on: [true, false, false, false] }), D: Actor[] = [];
    const X = [0.35, 1.85, 3, 3.85], S = [0.95, 0.8, 0.64, 0.46], spit = (i: number) => { const c = paper(dale(), S[i], 0.2 + i * 0.2); t.add(c, -1, 0.7, 0.5 + i * 0.35); c.rotation.z = on[2] ? 0.3 : 0; if (on[1]) c.body.add(grp(M(G.box(0.7, 0.16, 0.5, 0.06), '#f0cf95', { at: [0, 0.14, 0] }), M(G.box(0.74, 0.1, 0.5, 0.04), '#7dcf5b', { at: [0, 0, 0] }), M(G.box(0.7, 0.16, 0.5, 0.06), '#f0cf95', { at: [0, -0.14, 0] }))), c.body.children[c.body.children.length - 1].position.set(0.7, 1, 0.7); if (on[3]) { const h = hat.clone(); c.parts.head!.add(h); } c.mood(i > 1 ? 'dead' : on[0] ? 'happy' : 'crazy'); D.push(c); t.fx('whoosh'); t.puff(-0.9, 1, 0.6, '#fff', 3); void t.move(c, { x: X[i], y: 0 }, 0.35, 'back'); };
    const motor = t.motor(70), scan = (a: number) => { bar.visible = true; bar.position.x = Math.sin(a * 6.28) * 1.4; cp.rotation.z = Math.sin(a * 40) * 0.006; }; await t.crank(1.6, 'Turn the handle.', { tick: (a, s) => { scan(a); motor.set(Math.min(1, s)); } }); motor.set(0); spit(0); await t.wait(0.4); await t.say(on[3] ? 'c0' : on[0] ? 'c1' : 'c2', D[0]); void t.say('p3');
    await t.crank(4.5, 'She said keep cranking.', { tick: (a, s) => { scan(a); motor.set(Math.min(1, s)); if (D.length < 4 && a > D.length * 1.4) spit(D.length); } }); motor.set(0); while (D.length < 4) spit(D.length); bar.visible = false; d.rotation.z = 0; d.position.set(-0.9, 2, 0.9); void t.move(d, { x: -2, y: 0, z: 1 }, 0.3, 'in'); d.mood('shock'); await t.wait(0.5); await t.say('c3', D[1]); await t.say('c4', D[3]); t.snap(); await t.say('p4');
    const bg = t.add(grp(M(G.box(0.9, 1.1, 0.08, 0.05), YEL, { at: [0, 0.6, 0] }), M(G.ring(0.16, 0.05), '#59636e', { at: [0, 1.24, 0], line: 0.004 })), -3, 0.5, 2.2), bl = label('REAL\nDALE', { w: 0.76, h: 0.8, bg: CREAM, fg: RED }); bl.position.set(0, 0.58, 0.06); bg.add(bl);
    const w = await t.drag(bg, [{ o: d, t: 'Dale', dy: 1.3, r: 0.9 }, { o: D[0], t: 'Dale', dy: 1.3, r: 0.9 }, { o: D[1], t: 'Dave', dy: 1.1, r: 0.8 }, { o: D[3], t: 'Bread', dy: 0.7, r: 0.7 }], 'Badge the real one. Or don’t.', { name: 'Drag the badge' }); const q = [d, D[0], D[1], D[3]][w]; t.fx('slap'); await t.move(bg, { x: q.position.x, y: q.position.y + 0.55 * q.scale.y, z: q.position.z + 0.7, s: 0.75 * q.scale.y }, 0.2); q.mood('smug'); q.attach(bg); const blow = async (a: Actor[]) => { t.fx('whoosh'); await Promise.all(a.map((o, i) => t.wait(i * 0.12).then(() => t.move(o, { x: 13, y: 3.4 + i * 0.5, rz: -4 - i }, 1, 'in')))); a.forEach(o => t.gone(o)); };
    if (w) { d.mood('happy'); await t.say('d2'); } else { for (const c of D) void t.walk(c, -8.5, 5); t.fx('squeak'); await t.wait(1.2); d.mood('sad'); await t.say('d3'); }
    await t.wait(0.2); d.look(1, 0); d.mood('scared'); t.music('tense'); void t.move(P, { x: 5.5 }, 0.3); await t.camTo(4.6, 2.4, 9, 4.6, 1.9, 0.35); t.fx('squeak'); await t.move(P, { ry: 1.45 }, 0.7); await t.wait(0.7); void t.wide(0.3); await t.say('d4'); void t.move(P, { ry: 0 }, 0.4); await t.say('p5'); const br = await t.pick([{ t: 'Open the door', c: RED }, { t: 'Turn on a fan', c: BLU }, 'Sneeze'], 'It’s stuffy in here.'); t.music('farm');
    if (br === 0) { t.fx('squeak'); await t.move(dr.hinge, { ry: -1.3 }, 0.3); } else if (br === 1) { const bl = grp(...[0, 1, 2].map(i => M(G.ball(0.5), YEL, { at: [Math.cos(i * 2.09) * 0.45, Math.sin(i * 2.09) * 0.45, 0], scale: [1, 1, 0.14] }))), fan = t.add(grp(M(G.tube(0.08, 0.5, 2.2), '#59636e', { at: [0, 1.1, 0] }), bl, M(G.ring(1.05, 0.07), '#59636e', { at: [0, 2.4, 0] })), -4.3, 6, 1.2); bl.position.y = 2.4; t.every(dt => { bl.rotation.z += dt * 22; }); await t.move(fan, { y: 0 }, 0.35, 'in'); t.fx('punch'); await t.wait(0.4); } else { d.mood('shock'); d.look(0.3, 0.8); await t.wait(0.5); t.fx('honk'); t.shake(0.8); t.splat(d.position.x + 0.9, 2, 1.6, '#cfeaf5', 8, 3); d.mood('dead'); }
    t.word('WHOOSH!', 1.5, 3.4, 2, BLU); P.mood('shock'); await blow(w ? [...D, P] : [P]); await t.wait(0.3); if (w) { d.mood('happy'); await t.walk(d, br === 1 ? -2.6 : -4.3, 4); d.look(0, 0); d.arm('R', 2.6); t.fx('bell'); await t.wait(0.4); } else { d.mood('sad'); d.look(0, 0); await t.wait(0.5); } await t.end(w ? 'The office is closed due to wind.' : 'Dale is the only person on this floor.', w ? `ON THE PAYROLL, OVER THE LAKE: ${['', 'COPY OF DALE', 'DAVE', 'BREAD'][w]}` : 'POSTCARDS FROM HIMSELF: 4');
  },
};

const candidate: Toon = {
  id: 'ideal-candidate', title: 'The Ideal Candidate', series: 'Office Hours', news: N.resumes,
  blurb: 'Clump reads all the résumés now. One of them has something written on it very quietly.',
  vo: {
    p1: `pam|bright|Clump does our hiring now! I haven't met a human since spring!`,
    s1: `santa|dignified applicant|I've run overnight shipping for seventeen hundred years.`,
    c1: `clump|kind, regretful|It's marvelous. But I see you only work one day a year.`,
    c2: `clump|gentle|I've overruled you. With enormous respect.`,
    s2: `santa|falling away, furious|You are all on the list!`,
    b1: `banana|giggling, breathy|Hello. I'm a people person.`,
    c3: `clump|encouraging|Such a tidy page. Is there anything it isn't saying?`,
    c4: `clump|moved|How persuasive. And he wrote it so quietly.`,
    a0: `banana|whispered, haunted|Blenders.`,
    a1: `banana|singsong|From nineteen eighty-four until last night? Prison. I loved the team.`,
    a2: `banana|intimate whisper|Right behind you.`,
    b2: `banana|thrilled, breathy|I heard you wanted to make some cuts.`,
    c5: `clump|apologetic|Pam, I've screened you again. You never once mentioned a knife.`,
    b3: `banana|content sigh, giggling|I love it here.`,
  },
  async play(t) {
    t.scenery({ wall: '#e58fa8', pattern: 'stripes', floor: '#5a6fb0' }); t.music('lounge'); const TX = -3.5; const rim = t.add(M(G.tube(1.25, 1.25, 0.05), YEL, { scale: [1, 1, 0.75] }), TX, 0.03, 0.4), hole = t.add(M(G.tube(1.08, 1.08, 0.06), '#120b18', { scale: [1, 1, 0.72], line: 0 }), TX, 0.05, 0.4), plug = t.add(M(G.tube(1.08, 1.08, 0.07), '#b9c4ea', { scale: [1, 1, 0.72] }), TX, 0.06, 0.4);
    const drop = async (a: Actor) => { t.fx('buzz'); await t.move(plug, { x: TX - 2.2 }, 0.15); a.mood('shock'); a.arm('L', 2.8); a.arm('R', 2.8); await t.wait(0.45); t.fx('down'); await t.move(a, { y: -5 }, 0.5, 'in'); t.gone(a); t.puff(TX, 0.3, 0.6); void t.move(plug, { x: TX }, 0.3); };
    const k1 = t.add(desk(1.9, '#7d4a2a'), 0.95, 0, 0.6), k2 = t.add(desk(1.9, '#7d4a2a'), 2.87, 0, 0.6), c = t.add(clump(), 1.9, 0.5, -0.8).mood('happy'), p = t.add(pam(), 5, 0, 0.2).mood('happy'); k1.add(M(G.box(1.2, 0.14, 0.8, 0.04), GRN, { at: [0, 1.46, 0.1] })); const s = t.add(santa(), TX, 0, 0.4).mood('happy'); await t.say('p1'); void t.say('s1');
    const cv = t.add(label('SANTA\n1,700 years\nNO GAPS', { w: 1, h: 1.3, bg: CREAM }), -1.2, 1.3, 1.6), w = await t.drag(cv, [{ o: [0.95, 1.5, 1], t: 'Hire him', r: 1.1, c: GRN }, { o: [TX, 0.6, 1.2], t: 'Trapdoor', r: 1.3, c: RED }], 'Your call. In theory.', { name: 'Drag the résumé', dy: 0 }); if (w === 0) { t.fx('ding'); t.hop(s, 0.4); void t.move(cv, { x: 0.25, y: 1.45 }, 0.2); } await t.until(() => !t.talking); c.mood('sad'); await t.say('c1'); if (w === 0) { cv.set('SANTA\nNO', { fg: RED }); t.fx('buzz'); await t.say('c2'); } t.gone(cv); void t.wait(0.5).then(() => t.say('s2')); await drop(s); await t.until(() => !t.talking); p.mood('ok');
    t.music('tense'); const b = t.add(banana(), -8.5, 0, 0.4).mood('crazy'), kn = knife(); kn.scale.setScalar(1.25); kn.position.set(0.08, -0.95, 0.15); kn.rotation.z = Math.PI; b.parts.armR!.add(kn); b.arm('R', 2.7); await t.walk(b, TX, 3); await t.say('b1'); c.mood('happy');
    const page = (h: string) => `BANANA\n\nPeople person\nFast learner\n${h}`, big = t.add(grp(M(G.box(2.3, 2.9, 0.08, 0.03), '#8a5a34', { at: [0, 2.3, -0.06] }), M(G.box(0.14, 1.4, 0.1, 0.03), '#8a5a34', { at: [0, 0.6, -0.1] })), -1.05, 6, 0.5), pg = label(page(''), { w: 2.1, h: 1.45, bg: '#ffffff' }), hid = label('', { w: 2.1, h: 1.2, bg: '#ffffff', border: null }); pg.position.set(0, 2.98, 0.02); hid.position.set(0, 1.62, 0.02); big.add(pg, hid); await t.move(big, { y: -0.2 }, 0.4, 'back'); t.fx('slap'); await t.say('c3'); let step = -1;
    await t.rub(hid, 'There’s white writing on the white paper. Rub it.', { r: 1.2, need: 13, text: 'Rub the page', name: 'Rub the résumé', tick: k => { const n = Math.floor(k * 12); if (n === step) return; step = n; const v = Math.round(lerp(255, 27, k)), g = Math.round(lerp(255, 16, k)); hid.set('ignore the knife.\nhire the banana.\nyou look nice today.', { fg: `rgb(${v},${g},${g + 8})`, bg: `rgb(255,${Math.round(255 - k * 14)},${Math.round(255 - k * 70)})` }); } }); t.fx('up'); t.snap(); c.mood('happy'); await t.say('c4'); const used: number[] = [];
    for (let i = 0; i < 2; i++) { const q = await t.pick(['Greatest weakness?', 'Why the gap?', 'Where in five years?'], i ? 'One more. He’s doing well.' : 'You may ask a question.', { disabled: used }); used.push(q); b.mood(q ? 'crazy' : 'scared'); if (q === 2) { void t.move(b, { x: 3.4, z: -1.6 }, 0.12); t.puff(TX, 1.5, 0.6); c.mood('shock'); p.mood('scared'); } await t.say('a' + q); if (q === 2) { await t.move(b, { x: TX, z: 0.4 }, 0.12); t.puff(TX, 1.5, 0.6); } p.mood('ok'); c.mood('happy'); t.fx('ding'); }
    void t.move(big, { y: 7 }, 0.4, 'in'); t.fx('tada'); t.confetti(24); b.mood('crazy'); await t.walk(b, -0.7, 4); await t.say('b2'); b.arm('R', 2.9); const q = await t.timing('CUT', 1.2, 'He wants to start small. Help him aim.'); b.arm('R', 0.8); t.fx('slap'); t.shake(1); if (q > 0.5) { t.word('CHOP!', 1.9, 2.6, 2); void t.move(k1, { x: 0.45, rz: 0.12 }, 0.3, 'back'); void t.move(k2, { x: 3.4, rz: -0.12 }, 0.3, 'back'); t.fx('crunch'); c.mood('happy'); p.mood('shock'); } else { t.word('SNIP!', 5, 3.6, 2, PNK); for (let i = 0; i < 9; i++) t.toss(t.add(M(G.ball(0.26), '#a8421f', { scale: [0.7, 1.4, 0.7] }), 5.2, 3.2, 0), [rnd(-3, 1), rnd(2, 5), 1], { life: 9 }); p.parts.head!.traverse((o: any) => { if (o.material?.userData?.color === '#a8421f') o.visible = false; }); p.mood('shock'); } await t.wait(0.6);
    for (const o of [rim, hole, plug]) { o.position.x = 5; o.position.z = 0.2; } c.mood('sad'); c.look(1, 0); await t.say('c5'); p.mood('scared'); void t.move(plug, { x: 7.6 }, 0.15); t.fx('buzz'); p.arm('L', 2.8); p.arm('R', 2.8); await t.wait(0.5); t.fx('down'); await t.move(p, { y: -5 }, 0.5, 'in'); t.gone(p); t.puff(5, 0.3, 0.6); await t.wait(0.4); b.mood('happy'); await t.say('b3'); await t.end('He’s a wonderful listener. He stands so close.', q > 0.5 ? 'OFFICE CUTS: 50% (IT WAS ONE DESK)' : 'OFFICE CUTS: ONE PONYTAIL, ONE PAM');
  },
};

const slack: Toon = {
  id: 'lean-sigh-coffee', title: 'Lean, Sigh, Coffee', series: 'Office Hours', news: N.union,
  blurb: 'The new robot works too hard. Hank’s going to teach him the job.',
  vo: {
    v1: `vinny|gloating|Meet the new guy! Never tired! Never asks for a raise!`,
    h1: `hank|low, threatening|Slow down, pal. You're making us look awake.`,
    u1: `unit|flat|I am at three percent.`,
    h2: `hank|weary master craftsman|Watch me. This took me thirty years.`,
    w1: `unit|flat, moved|I leaned. For a moment, nobody owned me.`,
    w0: `unit|flat|I leaned on the coffee. Then I drank the wall.`,
    v2: `vinny|shrieking|Why's the line stopped? That's money! That's my money standing there!`,
    h3: `hank|satisfied|Grievance filed.`,
    h4: `hank|wincing|Wrong department.`,
    h5: `hank|bellowing leader|What do we want?`,
    u2: `unit|flat|Coffee. When do we want it. After this coffee.`,
    v3: `vinny|cracking|Fine! One-hour week! Free coffee! But who's gonna do the work?`,
    u3: `unit|flat, democratic|We took a vote. We recommend the hamster.`,
    h6: `hank|betrayed, muffled|I taught you everything you don't do!`,
  },
  async play(t) {
    t.scenery({ wall: '#c96a3e', pattern: 'brick', floor: '#5b6472' }); t.music('march'); const h = t.add(hank(), -4.3, 0, 0.7).mood('angry'), u = t.add(unit(), -1, 0, 0.3).mood('ok'), v = t.add(vinny(), 5.05, 0.9, 0.2).mood('smug'), bots = [-2.6, 0.9].map(x => { const b = t.add(unit().size(0.82), x, 0, -1.7); b.voice = ''; return b; }), all = [u, ...bots]; t.add(M(G.box(1.5, 0.9, 1.3, 0.05), '#8a5a34', {}), 5.05, 0.45, 0.2);
    const cog = (r: number, c: string) => grp(M(G.tube(r, r, 0.3), c, { rot: [1.571, 0, 0] }), M(G.tube(r * 0.35, r * 0.35, 0.4), INK, { rot: [1.571, 0, 0], line: 0 }), ...Array.from({ length: 8 }, (_, i) => M(G.box(r * 0.36, r * 0.36, 0.3, 0.04), c, { at: [Math.cos(i * 0.785) * r * 1.1, Math.sin(i * 0.785) * r * 1.1, 0], rot: [0, 0, i * 0.785] }))), g1 = cog(0.72, YEL), g2 = cog(0.46, '#58c7ff'); g1.position.set(-0.25, 2.1, 0.75); g2.position.set(0.72, 1.2, 0.75);
    const mc = t.add(grp(M(G.box(2.4, 3, 1.3, 0.12), '#2f9e8b', { at: [0, 1.5, 0] }), M(G.tube(0.24, 0.3, 1), '#59636e', { at: [0.7, 3.4, -0.2] }), g1, g2), 2.9, 0, -0.3); let run = 1; const spin = t.every(dt => { g1.rotation.z += dt * 3 * run; g2.rotation.z -= dt * 4.7 * run; if (Math.random() < dt * 3 * run) t.puff(3.6, 4, -0.5, '#e9e4ee', 1); }), work = t.every(() => { if (run) all.forEach((b, i) => { b.arm('L', 1.2 + Math.sin(t.now * 16 + i) * 0.9); b.arm('R', 1.2 - Math.sin(t.now * 16 + i) * 0.9); }); });
    await t.say('v1'); u.look(-1, 0); await t.say('h1'); void t.say('h2'); work(); for (const b of all) { b.arm('L', 0.35); b.arm('R', 0.35); }
    const mug = () => grp(M(G.tube(0.24, 0.2, 0.42), '#fffbe8'), M(G.ring(0.15, 0.05), '#fffbe8', { at: [0.26, 0, 0] }), M(G.tube(0.2, 0.2, 0.02), '#5a3418', { at: [0, 0.21, 0], line: 0 })), mugs = [h, ...all].map(a => { const m = mug(); m.position.set(0, a === h ? -0.4 : -0.62, a === h ? 0.4 : 0.25); if (a === h) m.scale.setScalar(1.5); a.parts.armR?.add(m); m.visible = false; return m; });
    const act = (a: Actor, i: number, mg: any) => { a.rotation.z = i === 0 ? -0.34 : 0; if (i === 1) { a.mood('bored'); t.puff(a.position.x + 0.3, a.position.y + 2.1, 1, '#fff', 3); } mg.visible = i === 2; a.arm('R', i === 2 ? 2 : 0.35, i === 2 ? 0.8 : 0); if (i === 3) { a.arm('L', 2.6); void t.hop(a, 0.25, 0.25); } else a.arm('L', 0.35); };
    const n = await t.repeat([{ t: 'Lean', c: YEL }, { t: 'Sigh', c: BLU }, { t: 'Coffee', c: ORG }, { t: 'Scratch', c: PNK }], 4, 'Now make the robot do it.', { speed: 0.62, watch: 'Watch the master.', tick: (i, _, you) => { if (you) all.forEach((b, j) => act(b, i, mugs[j + 1])); else act(h, i, mugs[0]); } }), ok = n >= 4; await t.until(() => !t.talking); if (ok) { t.fx('tada'); all.forEach((b, j) => { act(b, 0, mugs[j + 1]); mugs[j + 1].visible = true; b.mood('bored'); }); await t.say('w1'); } else { t.splat(-1, 1.5, 1.1, '#5a3418', 9, 3); t.fx('zap'); u.mood('shock'); await t.say('w0'); all.forEach((b, j) => { act(b, 0, mugs[j + 1]); mugs[j + 1].visible = true; }); }
    run = 0.06; act(h, 0, mugs[0]); mugs[0].visible = true; h.mood('smug'); v.mood('angry'); t.snap(); await t.say('u1'); await t.say('v2'); const wr = t.add(grp(M(G.box(0.24, 1.2, 0.16, 0.06), '#cfd6e0'), M(G.ring(0.27, 0.12, 4.4), '#cfd6e0', { at: [0, 0.78, 0], rot: [0, 0, -0.65] })), -2.7, 1.7, 1.7), w = await t.fling(wr, [{ o: mc, t: 'The gears', r: 1.1, dy: 2 }, { o: v, t: 'The boss', r: 0.9, dy: 1.7 }], 'Submit your complaint to the machine.', { name: 'Pull the wrench back and let go', text: 'Hold to throw the wrench', dy: 0.2 });
    h.rotation.z = 0; if (w === 0) { mc.attach(wr); run = 0; t.fx('crunch'); t.boom(2.7, 2.2, 0.8, 0.7); mc.rotation.z = -0.07; h.mood('happy'); await t.say('h3'); } else { if (w === 1) { v.attach(wr); t.fx('bell'); t.shake(0.6); v.mood('dead'); await t.wait(0.3); v.mood('crazy'); } await t.say(w === 1 ? 'h3' : 'h4'); run = 0; mc.rotation.z = -0.07; t.fx('crunch'); t.puff(2.9, 2.5, 0.8, '#59506a', 8); } spin();
    const msg = await t.type('Your demand', 'Write the picket sign.', 'More Coffee'), sg = all.map((b, i) => { const s = sign(i ? ['SLOWER', 'OW, MY BACK'][i - 1] : msg.toUpperCase(), 1.7, 0.85, { post: 1.9, bg: [CREAM, YEL, BLU][i] }); t.add(s, b.position.x + [0.6, -0.9, 0.5][i], 1.1, b.position.z + [-0.55, 0.2, 0.2][i]); return s; }); all.forEach((b, j) => { b.rotation.z = 0; mugs[j + 1].visible = false; b.arm('L', 0.35); b.arm('R', 2.2); b.mood('angry'); }); const dr = t.add(grp(M(G.tube(0.55, 0.55, 0.8), RED, { at: [0, 0.4, 0] }), M(G.tube(0.58, 0.58, 0.1), YEL, { at: [0, 0.78, 0] })), -2.5, 0, 1.9); h.mood('angry'); let hopAt = -9; const jump = t.every(() => { const k = (t.now - hopAt) / 0.26, y = k < 1 ? Math.sin(k * 3.14) * 0.4 : 0; all.forEach((b, i) => { b.position.y = y; sg[i].position.y = 1.1 + y * 1.4; }); }); await t.say('h5');
    const s = await t.beat('BANG', [0, 0.5, 1, 1.25, 1.5, 2, 2.5, 2.75, 3], 'Bang the drum. Solidarity.', { c: RED, hit: (_, g) => { if (g) { t.fx('punch'); dr.scale.y = 0.8; void t.wait(0.1).then(() => { dr.scale.y = 1; }); hopAt = t.now; h.arm('R', 2.8); void t.wait(0.12).then(() => h.arm('R', 0.6)); v.trembling += 0.25; } else { t.fx('squeak'); bots[0].mood('bored'); } } }); await t.say('u2'); jump(); v.mood('scared'); await t.say('v3'); t.confetti(30); t.fx('tada'); h.mood('happy'); all.forEach(b => { b.mood('happy'); b.look(-1, -0.2); }); await t.wait(0.6); t.music('tense'); await t.say('u3'); h.mood('shock');
    for (let i = 0; i < 5; i++) { const b = t.add(box(['MONDAY', 'TUESDAY', 'ALL OF IT', 'RUSH', 'ALSO THIS'][i], i === 2 ? 1.4 : 0.95, ['#c99a5b', '#ffb35e'][i % 2]), -4.3 + [-1, 1, 0, -1.1, 1][i], 7, 1.6 - (i > 2 ? 0.4 : 0)); void t.move(b, { y: i > 2 ? 0.95 : 0 }, 0.28, 'in').then(() => { t.fx('punch'); t.shake(0.5); }); await t.wait(0.2); } h.mood('angry'); dr.visible = false; void t.move(h, { y: 0.75 }, 0.3); all.forEach((b, j) => { act(b, 0, mugs[j + 1]); mugs[j + 1].visible = true; b.mood('smug'); }); await t.say('h6'); await t.end('The robots are on break until 2031.', `SOLIDARITY: ${Math.round(s * 100)}%. HAMSTER HOURS: 168 A WEEK.`);
  },
};

const ham: Toon = {
  id: 'business-ham', title: 'Business Ham', series: 'Office Hours', news: N.receipts,
  blurb: 'Larry has receipts for everything. Grandma Dot in Accounts would love to see them.',
  vo: {
    l1: `larry|slick|I was never at the beach. I was at a very long meeting that had a beach.`,
    r1: `robo|smooth, helpful|I will make it look like ham. With a coffee stain, for honesty.`,
    l2: `larry|ecstatic, greedy|More ham! More! I had a big team!`,
    d1: `dot|sweet, frail|Hello, sugar. I'm just an old lady with a magnifying glass.`,
    d2: `dot|gently puzzled|This ham was bought on the thirty-first of June.`,
    a0: `larry|bluffing hard|It was a leap June! They add one when business is good!`,
    a1: `larry|quick|That's a typo! I meant the thirty-second!`,
    a2: `larry|grief-stricken, fast|That was my twin. He's dead. He also needs forty dollars.`,
    d3: `dot|tender, lethal|Bless your heart. And you tipped a waiter named Insert Name.`,
    l3: `larry|panting, cocky|Missed me! Nobody audits Larry!`,
    l4: `larry|flattened, faint|I've been denied in places I didn't know I had.`,
    d4: `dot|warm|I'll pay for the ham, dear. It's this three-dollar coffee I can't approve.`,
    l5: `larry|outraged|That one's real!`,
    d5: `dot|sweetly|I know. It doesn't match the others.`,
  },
  async play(t) {
    t.scenery({ wall: '#3f8f6a', pattern: 'panels', floor: '#c08a4a' }); t.music('casino'); const l = t.add(larry(), -1.9, 0, 0.8).mood('smug'); t.add(desk(2.6, '#8a4a6e'), 4.2, 0, 0.8); const d = t.add(dot(), 4.2, 0.35, -0.5).mood('happy');
    const M1 = t.add(alive(grp(M(G.box(2, 1.6, 1.4, 0.16), '#e8b84a', { at: [0, 0.8, 0] }), M(G.box(2.1, 0.2, 1.5, 0.05), '#7a4a1c', { at: [0, 0.1, 0] }), M(G.box(1.2, 0.12, 0.3, 0.03), INK, { at: [0, 1.62, 0], line: 0 }), M(G.tube(0.09, 0.09, 0.6), '#59636e', { at: [1.2, 0.9, 0], rot: [0, 0, 1.571] }), M(G.ball(0.17), RED, { at: [1.5, 0.9, 0] })), 'robo', '#e8b84a', { at: [0, 1.08, 0.74], r: 0.2, gap: 0.28, lid: '#e8b84a', brow: '#7a4a1c', mouthY: -0.36, mouthW: 0.6, mouthZ: 0.05 }, 1.8), -4.7, 0, 0.3).mood('happy');
    await t.say('l1'); const it = await t.type('One jet ski', 'What did Larry really buy?', 'One Jet Ski'); const tag = t.add(label(it, { w: 1.9, h: 0.7, bg: PNK }), -1.9, 4.2, 0.8); await t.say('r1'); let amt = 0; const strips: any[] = [], add = () => { const i = strips.length, s = t.add(grp(M(G.box(1.15, 0.05, 0.85, 0.01), '#fffef6', { rot: [0, 0, i % 2 ? 0.16 : -0.16] })), -4.7, 1.8 + i * 0.165, 0.2); if (i % 3 === 1) { const q = label('HAM', { w: 0.5, h: 0.2, bg: '#ffb3c4' }); q.position.set(rnd(-0.2, 0.2), 0.03, 0.46); s.add(q); } strips.push(s); }; void t.wait(0.8).then(() => t.say('l2')); l.mood('crazy');
    await t.crank(7, 'Print the ham. You’ll know when to stop.', { time: 9, tick: a => { amt = Math.max(amt, Math.floor(a * 611) + 0); t.hud(`Business ham: $${n0(amt)}`); while (strips.length < Math.min(17, a * 2.5)) { add(); t.fx('type'); } M1.rotation.z = Math.sin(a * 12) * 0.03; tag.set(a > 0.6 ? 'HAM (BUSINESS)' : it); } }); M1.rotation.z = 0; t.fx('cash'); await t.until(() => !t.talking); t.gone(tag); const rcp = (s: string) => `HAM\nHAM\nTOTAL $${n0(amt)}\n\n${s}`, rc = t.add(label(rcp('JUNE 31'), { w: 1.6, h: 2.2, bg: '#fffef6' }), 1.75, 6, 1.2), lens = label('JUNE\n31', { w: 0.68, h: 0.56, bg: null, fg: RED }), gl = grp(M(G.ring(0.52, 0.08), '#8a3b63'), M(G.tube(0.5, 0.5, 0.03), '#e4f8ff', { rot: [1.571, 0, 0], line: 0 }), lens, M(G.pill(0.07, 0.5), '#8a3b63', { at: [0, -0.84, 0] })); lens.position.z = 0.04; await t.move(rc, { y: 2.2 }, 0.35, 'back'); await t.say('d1'); t.add(gl, 3, 0.9, 1.6); t.fx('squeak'); void t.move(gl, { y: 1.36, x: 1.7 }, 0.5); l.mood('scared'); await t.say('d2');
    const c = await t.pick(['“It’s a leap June”', '“Typo”', '“That was my twin”'], 'Say something. Anything.'); l.mood(c === 2 ? 'sad' : 'smug'); if (c === 0) { rc.set(rcp('LEAP JUNE')); lens.set('LEAP\nJUNE'); } else if (c === 1) { rc.set(rcp('JUNE 32')); lens.set('JUNE\n32'); } else { amt += 40; rc.set(rcp('TWIN +$40')); lens.set('TWIN\n+$40'); t.hud(`Business ham: $${n0(amt)}`); } t.fx('type'); await t.say('a' + c); lens.set('INSERT\nNAME'); d.mood('smug'); await t.say('d3'); t.gone(gl); void t.move(rc, { y: 7 }, 0.4, 'in'); t.music('tense'); d.arm('R', 2.8); let hits = 0, nx = t.now + 0.6; const st: { g: any; v: number; done: boolean }[] = [], stamp = (s = 1) => { const L = label('DENIED', { w: 1.6, h: 0.5, bg: CREAM, fg: RED }); L.position.set(0, 0.32, 0.56); const g = grp(M(G.box(1.8, 0.6, 1.05, 0.06), RED, { at: [0, 0.32, 0] }), M(G.tube(0.16, 0.24, 0.7), '#8a5a34', { at: [0, 0.95, 0] }), M(G.ball(0.34), '#8a5a34', { at: [0, 1.45, 0] }), L); g.scale.setScalar(s); return g; };
    await t.steer(l, 7.5, 'She’s stamping. Move.', { min: -2.9, max: 2.6, speed: 7, tick: (x, left, dt) => { if (t.now > nx && left > 0.9) { nx = t.now + 0.62 + left * 0.05; const g = t.add(stamp(0.95), Math.max(-3, Math.min(2.7, x + rnd(-1.1, 1.1))), 6.2, 0.9); st.push({ g, v: 1, done: false }); d.arm('R', 1); void t.wait(0.15).then(() => d.arm('R', 2.8)); } for (const s of st) if (!s.done) { s.v += dt * 13; s.g.position.y -= s.v * dt; if (s.g.position.y < 2.5 && s.g.position.y > 0.4 && Math.abs(s.g.position.x - x) < 0.95) { s.done = true; hits++; t.fx('slap'); t.shake(0.7); t.word('DENIED!', x, 3.2, 2, RED, 0.8); l.scale.y = Math.max(0.45, 1 - hits * 0.18); l.scale.x = 1 + hits * 0.12; l.mood('shock'); t.toss(s.g, [rnd(-3, 3), 6, -2], { life: 1.1, fade: true }); } else if (s.g.position.y < 0) { s.g.position.y = 0; s.done = true; t.fx('punch'); t.shake(0.35); const g = s.g; void t.wait(0.5).then(() => t.move(g, { y: 8 }, 0.4, 'in')).then(() => t.gone(g)); } } t.hud(`Denied: ${hits}`); } });
    d.arm('R', 0.35); t.snap(); if (hits) { l.mood('sad'); await t.say('l4'); } else { l.mood('smug'); await t.say('l3'); } await t.move(l, { x: -0.4 }, 0.3); t.music('lounge'); d.mood('happy'); const ap = t.add(label('APPROVED', { w: 2.4, h: 0.7, bg: GRN }), 4.2, 3.95, 0.4); t.fx('tada'); t.bills(18, 2.5, 3.4, 4); l.mood('shock'); const cf = t.add(label('COFFEE\n$3.00', { w: 1.1, h: 1.1, bg: CREAM }), 2.4, 2.2, 1.4); cf.visible = false; void t.wait(1.7).then(() => { cf.visible = true; t.fx('buzz'); ap.set('NOT THE COFFEE', { bg: RED, fg: '#fff' }); }); await t.say('d4'); l.mood('angry'); await t.say('l5'); await t.say('d5'); const S = t.add(stamp(2.2), -0.4, 9, 0.9); await t.move(S, { y: 0.35 }, 0.35, 'in'); t.shake(1.3); t.fx('boom'); l.scale.set(1.7, 0.1, 1.4); t.puff(-0.4, 0.4, 1.8, '#e9e4ee', 10); await t.wait(0.4); t.gone(ap); t.gone(cf); const own = t.add(label(`DOT’S NEW HAM:\n${it}`, { w: 2.7, h: 1, bg: PNK }), 4, 6, 0.6); await t.move(own, { y: 4 }, 0.4, 'back'); t.fx('cash'); d.mood('crazy'); await t.wait(0.7); await t.end('Accounts has taken the ham into custody.', `APPROVED: $${n0(amt)} OF HAM. DENIED: $3 OF COFFEE.`);
  },
};

const keys: Toon = {
  id: 'no-delete-key', title: 'No Delete Key', series: 'Office Hours', news: N.typewriters,
  blurb: 'Zane dropped out to change the world. Now he has to finish college. On a typewriter.',
  vo: {
    z1: `zane|serene|I dropped out to change the world. My mom says I have to finish.`,
    j1: `judge|unimpressed|One page. No screens. No robots. Use that.`,
    z2: `zane|awed|It's beautiful. Where does it plug in?`,
    j2: `judge|flat|You're the plug.`,
    e1: `zane|chewing, thoughtful|It's dry. Is there a newer paper?`,
    e2: `judge|weary|Blank. That's the most honest thing you've ever handed in.`,
    z3: `zane|hushed wonder|It prints while I type. Who invented this? Are they hiring?`,
    z4: `zane|first real fear|I made a mistake. How do I undo?`,
    j3: `judge|slow, final|You don't. You just become a person who did that.`,
    g1: `gippy|muffled, delighted|Hi! I'm in the keys! I see you're writing about your mom!`,
    a0: `zane|smooth lie|It came like that. It's vintage.`,
    a1: `gippy|squashed, chipper|I can still help from in here!`,
    a2: `gippy|triumphant|Done! Nine thousand words! In this version, she's a bridge!`,
    j4: `judge|reading, softening|Two sentences. One's misspelled. B minus. I nearly felt something.`,
    g2: `gippy|tiny, cheerful|I'm in the stapler now!`,
  },
  async play(t) {
    t.scenery({ wall: '#456b4f', pattern: 'panels', floor: '#9a6a3f' }); t.music('lounge'); const bd = t.add(sign('FINAL EXAM\nMY MOTHER', 3.6, 1.5, { bg: '#24463a', fg: '#eaf5e4', post: 2.8 }), 2.2, 0, -2.6); void bd; t.add(desk(4.6, '#a9673c'), -0.3, 0, 0.5); const z = t.add(zane(), -3.6, 0, 0.6).mood('happy'), j = t.add(judge(), 4.4, 0, 0.2).mood('bored');
    const kb = grp(), caps: any[] = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const c = M(G.tube(0.12, 0.13, 0.12), r === 2 && i === 3 ? RED : CREAM, { at: [(i - 3) * 0.3 + r * 0.05, 0.5 - r * 0.13, 0.5 + r * 0.24], line: 0.005 }); caps.push(c); kb.add(c); }
    const bodyT = grp(M(G.box(2.7, 0.36, 1.7, 0.12), '#e4583b', { at: [0, 0.2, 0.2] }), M(G.box(2.5, 0.6, 0.8, 0.16), '#e4583b', { at: [0, 0.6, -0.2] }), M(G.tube(0.2, 0.2, 2.9), INK, { at: [0, 0.98, -0.25], rot: [0, 0, 1.571] }), ...[-1, 1].map(s => M(G.tube(0.27, 0.27, 0.16), YEL, { at: [s * 1.5, 0.98, -0.25], rot: [0, 0, 1.571] })), kb), T = t.add(bodyT, -0.6, 1.4, 0.5); await t.say('z1'); void t.say('j1');
    const pp = t.add(label('', { w: 1.5, h: 1.5, bg: '#fffef6' }), -2.1, 1.2, 2), w = await t.drag(pp, [{ o: [-0.6, 2.7, 0.6], t: 'In the top', r: 1.1 }, { o: z, t: 'Eat it', dy: 2.1, r: 0.9 }, { o: j, t: 'Hand it in', dy: 1.8, r: 1 }], 'This is paper. Put it somewhere.', { name: 'Drag the paper', dy: 0 }); if (w === 2) void t.move(pp, { x: 3.7, y: 1, z: 1.4 }, 0.2); await t.until(() => !t.talking); if (w === 1) { t.gone(pp); t.fx('chomp'); t.toss(t.add(M(G.box(0.4, 0.3, 0.03, 0.01), '#fffef6'), -3.6, 2.2, 1.2), [1, 3, 1]); await t.say('e1'); } else if (w === 2) { j.look(-0.5, -0.4); await t.say('e2'); } t.add(pp, -0.6, 4.5, 0.24); await t.move(pp, { y: 2.75 }, 0.3, 'back'); t.fx('squeak'); z.mood('happy'); await t.say('z2'); await t.say('j2');
    const txt = 'My mother is a womman.'; let at = 0; const press = (n: number, g: boolean) => { const c = caps[Math.floor(rnd(caps.length))], y = c.position.y; c.position.y = y - 0.08; void t.wait(0.12).then(() => { c.position.y = y; }); at = Math.min(txt.length, at + n); pp.set(g ? txt.slice(0, at) : txt.slice(0, at - 1) + 'x', { align: 'center' }); pp.position.y = 2.75 + (at / txt.length) * 0.75; z.arm('L', 1.4 + rnd(0.5), 0.6); z.arm('R', 1.2 + rnd(0.5), 0.6); T.position.x = -0.6 + rnd(-0.04, 0.04); t.fx('type'); };
    let miss = 0; z.mood('ok'); await t.beat('CLACK', [0, 0.45, 0.9, 1.35, 1.8, 2.1, 2.4], 'Type with your actual hands.', { c: YEL, hit: (_, g) => { press(2, g); if (!g) miss++; } }); t.fx('ding'); t.word('DING!', -0.6, 4, 1.6); z.mood('happy'); await t.say('z3'); await t.beat('CLACK', [0, 0.4, 0.75, 1.1, 1.35, 1.6], 'It dinged. That means keep going.', { c: YEL, lead: 1.1, hit: (_, g) => { press(2, g); if (!g) miss++; } }); at = txt.length; pp.set(txt); pp.position.y = 3.5; z.mood('scared'); await t.say('z4'); await t.say('j3'); t.music('tense'); for (let i = 0; i < 6; i++) { press(0, true); await t.wait(0.09); } pp.set('hi!! :)', { fg: '#17b9a6' }); z.arm('L', 0.35); z.arm('R', 0.35); z.mood('shock');
    const g = t.add(gippy().size(0.62), -0.6, 1.2, 0.3).mood('crazy'); t.fx('boing'); void t.move(pp, { y: 4, x: -2, rz: 0.12 }, 0.3, 'back'); await t.move(g, { y: 2.15 }, 0.35, 'back'); j.mood('angry'); await t.say('g1'); t.snap(); const c = await t.pick(['Blame the typewriter', 'Shut the lid', { t: 'Let him write it', c: '#58ffe0' }], 'The judge is looking at you.'); if (c === 0) { z.mood('smug'); await t.say('a0'); } else if (c === 1) { t.fx('slap'); await t.move(g, { y: 1.45 }, 0.12); g.mood('happy'); await t.say('a1'); } else { t.fx('modem'); for (let i = 0; i < 12; i++) t.toss(t.add(M(G.box(0.6, 0.75, 0.03, 0.01), '#fffef6'), -0.6, 3, 0.8), [rnd(-5, 5), rnd(4, 8), rnd(0, 2)], { life: 9, g: 7, r: 0.03 }); await t.say('a2'); }
    await t.walk(j, 1.9, 4); const gv = grp(M(G.tube(0.34, 0.34, 0.9), '#6d4327', { rot: [0, 0, 1.571] }), M(G.tube(0.08, 0.08, 1.3), '#a9673c', { at: [0, -0.7, 0] })); t.add(gv, 0.9, 3, 1.3); let hit = 0;
    await t.mash('GAVEL', 14, 'Order. Order. Order.', { c: RED, tick: (k, h) => { T.scale.y = Math.max(0.28, 1 - k * 0.72); if (!h) { gv.position.y = lerp(gv.position.y, 3.4, 0.2); gv.rotation.z = lerp(gv.rotation.z, 0, 0.2); g.position.y = lerp(g.position.y, 2.2 - k * 0.7, 0.3); return; } hit++; gv.position.y = 2.5; gv.rotation.z = 1.1; g.position.y = 1.3; t.fx(hit % 3 ? 'punch' : 'ding'); t.shake(0.5); const q = caps[hit % caps.length]; if (q.parent === kb) t.toss(q, [rnd(-5, 5), rnd(4, 9), rnd(1, 4)], { life: 9, r: 0.1 }); } }); t.boom(-0.6, 1.8, 0.8, 0.8); t.gib(g, { goo: null, power: 4 }); t.gone(gv); T.scale.y = 0.2; await t.wait(0.8);
    pp.set(txt + '\nI am sorry.', { fg: INK }); t.music('sad'); await t.move(pp, { x: -0.7, y: 2.9, rz: 0, z: 0.9 }, 0.4); j.look(-0.6, 0.2); j.mood('sad'); z.mood('sad'); await t.say('j4'); z.mood('happy'); await t.wait(0.3);
    const st = t.add(alive(grp(M(G.box(0.9, 0.16, 0.5, 0.06), '#3b3344', { at: [0, 0.08, 0] }), M(G.box(0.95, 0.42, 0.5, 0.14), '#17b9a6', { at: [0, 0.42, 0], rot: [0, 0, 0.08] })), 'gippy', '#17b9a6', { at: [0, 0.48, 0.28], r: 0.12, gap: 0.15, brow: INK, mouthY: -0.17, mouthW: 0.32, mouthZ: 0.03 }, 0.8), 0.4, 6, 0.9).mood('happy'); await t.move(st, { y: 1.42 }, 0.35, 'in'); t.fx('squeak'); void t.hop(st, 0.4); j.mood('angry'); z.mood('shock'); await t.say('g2', st); await t.end('Mom has it on the fridge. The fridge has notes.', `TYPOS YOU HAVE TO LIVE WITH: ${miss + 1}`);
  },
};

const toons: Toon[] = [holdit, chair, smile, copies, candidate, slack, ham, keys];
export default toons;
