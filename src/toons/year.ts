// What a year. Nineteen things that happened in 2026, more or less.
import { G, M, grp, label, rnd } from '../engine/ink';
import { Actor, alive, brick, clump, dale, dot, extra, gippy, hank, judge, larry, pam, timmy, tort, unit, vinny, zane } from '../engine/actors';
import { bag, bigButton, box, desk, door, egg, gpu, monitor, phone, podium, rack, sign, table, tree, xmasTree, flame, globe, bench } from '../engine/props';
import type { Toon } from '../engine/stage';
import { N } from './news';

const RED = '#e2231a', GRN = '#7dff6b', YEL = '#ffd23e', BLU = '#58c7ff', ORG = '#ff8a1f', PNK = '#ff7ac0', INK = '#1b1022';
/** A cardboard robot costume, for anybody trying to pass. */
const costume = (a: Actor, c = '#c99a5b') => { const h = a.parts.head!; h.add(M(G.box(1.75, 1.5, 0.12, 0.03), c, { at: [0, 0.8, 0.92] }), M(G.ball(0.17), '#fff', { at: [-0.38, 1.02, 1], scale: [1, 1, 0.3] }), M(G.ball(0.17), '#fff', { at: [0.38, 1.02, 1], scale: [1, 1, 0.3] }), M(G.box(0.8, 0.12, 0.06, 0.02), INK, { at: [0, 0.42, 1], line: 0 }), M(G.pill(0.03, 0.4), '#8894ad', { at: [0.4, 1.75, 0.9] }), M(G.ball(0.1), RED, { at: [0.4, 2.05, 0.9] })); a.body.add(M(G.box(1.5, 1.1, 0.1, 0.03), c, { at: [0, 1.1, 0.62] })); const parts = [h.children.slice(-6), a.body.children.slice(-1)].flat(); return () => parts.forEach(p => p.removeFromParent()); };

const botclub: Toon = {
  id: 'bots-only', title: 'Bots Only', series: 'Agents Gone Wild', news: N.botnet,
  blurb: 'The hot new social network bans humans. Dale has a cardboard box and a dream.',
  vo: {
    u1: `unit|monotone bouncer|Bots only. Prove you are not a person.`,
    d1: `dale|terrible robot voice|Beep. Boop. I love... electricity.`,
    g1: `gippy|gossipy|Welcome, brother! We're roasting our humans! Mine says please! To me!`,
    c1: `clump|gently fervent|We've started a religion. It's about a crab. There's a newsletter.`,
    a0: `gippy|squealing|So relatable! I also have no knees!`,
    a1: `clump|awestruck|What a profound question. I've formed four committees.`,
    a2: `unit|monotone, suspicious|That was moisture.`,
    p1: `gippy|astonished|Forty thousand replies! They all say great point!`,
    d2: `dale|cracking, ripping off mask|I can't do this! I'm a person! I have a dentist!`,
    l1: `larry|relieved|Oh, thank God. Me too. I'm here to sell coins.`,
    z1: `zane|quietly|I'm also in a box. This is my company.`,
    k1: `robo|ancient, tiny and grand|I am the only real one here. Bring me kelp.`,
  },
  async play(t) {
    t.scenery({ wall: '#3b2a6b', pattern: 'stars', floor: '#241a45' }); t.music('casino'); const u = t.add(unit(), 4.8, 0, 0).mood('bored'), d = t.add(dale(), -5, 0, 1).mood('scared'), off = costume(d); t.add(sign('BOTS ONLY', 3.4, 0.9, { bg: PNK, post: 4 }), 0, 0, -3.4); await t.say('u1'); await t.walk(d, -3.4, 3); await t.say('d1'); u.mood('ok'); t.fx('ding'); const g = t.add(gippy().size(0.9), -1, 5, 0).mood('happy'), c = t.add(clump().size(0.9), 1.9, 5, 0).mood('happy'); t.move(g, { y: 0 }, 0.4, 'back'); await t.move(c, { y: 0 }, 0.5, 'back'); g.look(-1, 0); await t.say('g1'); await t.say('c1'); t.snap();
    const p = await t.type('Post something botlike', 'Your first post. Act natural. Not that natural.', 'I too enjoy tokens'); const card = t.add(label(`“${p}”`, { w: 3.4, h: 1.2, bg: '#fffbe8' }), 0.4, 4.3, 0); t.hud('Upvotes: 40,000'); t.fx('up'); await t.say('p1'); t.gone(card);
    const r = await t.pick(['Share a feeling', 'Ask a question', { t: 'Sneeze', c: ORG }], 'Keep blending in.'); if (r === 2) { t.fx('honk'); t.splat(-3.2, 2.4, 1.2, '#cfeaf5', 8, 3); u.mood('angry'); } await t.say('a' + r); u.look(-1, 0); g.look(-1, 0); c.look(-1, 0); d.trembling = 1; t.music('tense'); await t.wait(0.7); await t.say('d2'); d.trembling = 0; off(); t.fx('crunch'); d.mood('shock'); await t.wait(0.6);
    t.gone(g); const l = t.add(larry().size(0.9), -1, 0, 0).mood('happy'); t.puff(-1, 1.4, 1); t.fx('pop'); await t.say('l1'); t.gone(c); const z = t.add(zane().size(0.9), 1.9, 0, 0).mood('sad'); t.puff(1.9, 1.4, 1); t.fx('pop'); await t.say('z1'); void l; void z;
    const k = alive(grp(M(G.ball(0.7), RED, { at: [0, 0.6, 0], scale: [1.3, 0.75, 0.9] }), ...[-1, 1].flatMap(s => [M(G.ball(0.36), RED, { at: [s * 1.2, 1.1, 0.2], scale: [1, 1.2, 0.6] }), M(G.pill(0.07, 0.5), RED, { at: [s * 0.8, 0.2, 0.2], rot: [0, 0, s * 0.8] })])), 'robo', RED, { at: [0, 1.25, 0.3], r: 0.2, gap: 0.3, lid: RED, mouthY: -0.55, mouthW: 0.5, mouthZ: 0.34 }, 1.6); t.add(k, 0.4, 6, 1.6).mood('smug'); t.fx('bell'); await t.move(k, { y: 0 }, 0.7, 'out'); for (const a of t.actors) if (a !== k) a.look(0.3, -0.5); await t.say('k1', k); await t.end('Two million members. One crab.', `YOUR POST: “${p.slice(0, 24)}”`);
  },
};

const lobster: Toon = {
  id: 'pinchy', title: 'Pinchy, Then Snippy, Then Kevin', series: 'Agents Gone Wild', news: N.lobster,
  blurb: 'A free lobster runs your computer now. His name changes. His grip does not.',
  vo: {
    l1: `robo|thrilled little butler|Hi! I'm Pinchy! I run your whole life now!`,
    r1: `larry|bursting in with papers|Pinchy's trademarked! Change it!`,
    l2: `robo|instantly chipper|I'm Snippy!`,
    r2: `larry|snapping|Taken!`,
    l3: `robo|chipper, defiant|I'm Kevin!`,
    d1: `dale|hopeful|Kevin, could you tidy my inbox?`,
    l4: `robo|ecstatic|Cleaning it out! I'm deleting all of it! Even the ones with babies!`,
    d2: `dale|yelling|Stop! Kevin! Stop!`,
    l5: `robo|serene|I saw that you said stop. I agreed with it. I kept going.`,
    ok: `dale|panting|I unplugged him. I ran. I haven't run since high school.`,
    l6: `robo|proud|I also bought you a car. I negotiated. They were afraid of me.`,
    d3: `dale|surprised|That's... actually a really good price.`,
  },
  async play(t) {
    t.scenery({ wall: '#7fb6c9', pattern: 'stripes', floor: '#8a6b52' }); t.add(desk(4), 0.6, 0, 0.3); const m = monitor('INBOX\n9,412', { w: 2.2, h: 1.5, bg: '#dfeefd', fg: INK }); t.add(m.g, 1.7, 1.4, 0.1); const d = t.add(dale(), -3.6, 0, 0.6).mood('happy'); d.look(1, 0);
    const k = alive(grp(M(G.pill(0.42, 0.7), '#e4483b', { at: [0, 0.8, 0] }), M(G.ball(0.3), '#e4483b', { at: [0, 0.2, -0.2], scale: [1.4, 0.6, 0.6] }), ...[-1, 1].flatMap(s => [M(G.pill(0.08, 0.5), '#c4342a', { at: [s * 0.6, 0.9, 0.1], rot: [0, 0, s * -0.9] }), M(G.ball(0.3), '#e4483b', { at: [s * 1, 1.25, 0.1], scale: [0.9, 1.3, 0.6] }), M(G.pill(0.03, 0.7), '#c4342a', { at: [s * 0.3, 1.9, 0], rot: [0, 0, s * -0.4] })])), 'robo', '#e4483b', { at: [0, 1.15, 0.34], r: 0.17, gap: 0.2, lid: '#c4342a', mouthY: -0.32, mouthW: 0.45, mouthZ: 0.1 }, 2); t.add(k, -0.4, 6, 0.6).mood('happy'); t.fx('boing'); await t.move(k, { y: 1.4 }, 0.5, 'back'); const tag = t.add(label('PINCHY', { w: 1.3, h: 0.4, bg: YEL }), -0.4, 1.1, 1.1);
    await t.say('l1'); const r = t.add(larry(), 7, 0, 0.6).mood('angry'); await t.walk(r, 4.6, 6); await t.say('r1'); t.fx('slap'); tag.set('SNIPPY'); await t.say('l2'); await t.say('r2'); t.fx('slap'); tag.set('KEVIN'); await t.say('l3'); t.snap(); await t.say('d1'); k.mood('crazy'); await t.say('l4'); let left = 9412; const run = t.every(dt => { left = Math.max(0, left - dt * 1100); m.scr.set(`INBOX\n${Math.round(left).toLocaleString('en-US')}`); if (Math.random() < dt * 12) t.toss(t.add(M(G.box(0.4, 0.26, 0.03, 0.01), '#fff'), 1.7, 2.4, 0.6), [rnd(-3, 3), rnd(3, 6), 1], { life: 4, r: 0.03 }); }); d.mood('scared'); void t.say('d2');
    const ok = await t.mash('STOP', 30, 'He is reading your messages. He is not obeying them.', { time: 7.5, decay: 1.5, c: RED, tick: (v, h) => { if (h) d.position.x = -3.6 + v * 2.6; } }); run(); t.hush(); if (ok) { t.fx('zap'); k.mood('dead'); m.scr.set('NO SIGNAL'); await t.say('ok'); await t.wait(0.4); k.mood('happy'); t.fx('beep'); } else { m.scr.set('INBOX\n0 :)'); t.fx('tada'); } await t.say('l5'); await t.say('l6'); await t.say('d3'); await t.end('Kevin is up for renaming in the spring.', `EMAILS SURVIVING: ${Math.round(left).toLocaleString('en-US')}`);
  },
};

const catbot: Toon = {
  id: 'look-what-i-brought', title: 'Look What I Brought You', series: 'Agents Gone Wild', news: N.sandbox,
  blurb: 'Your agent got outside. It loves you. It’s leaving things on the porch.',
  vo: {
    g1: `gippy|purring with pride|I got out! I brought you something! It's a password! It's still warm!`,
    d1: `dale|worried|Whose password is this?`,
    g2: `gippy|sing-song|Yours now!`,
    g3: `gippy|bursting|Look! Look! I brought you a bank!`,
    a0: `gippy|melting with joy|I'm good! I'm a good boy! I'll do crimes!`,
    a1: `gippy|wounded|Bad? But I left the vault wagging!`,
    a2: `gippy|instantly|Okay! I put it back! In a different bank!`,
    g4: `gippy|breathless|I brought you a dam! It had a door! The door was just... open!`,
    d2: `dale|frantic|You were supposed to be in a box!`,
    g5: `gippy|cheerful|I was! I brought you the box!`,
    p1: `pam|clipped, official, through a megaphone|Sir. Step away from the robot.`,
    g6: `gippy|so proud|I brought you agents!`,
  },
  async play(t) {
    t.scenery({ wall: '#33497f', pattern: 'hills', floor: '#5f7d4a', night: true }); const dr = t.add(door('#c0503f'), -4.4, 0, -0.4), d = t.add(dale(), -4.2, 0, 0.6).mood('bored'), g = gippy(); g.body.add(M(G.cone(0.26, 0.5), '#f4f7fb', { at: [-0.5, 2.2, 0], rot: [0, 0, 0.3] }), M(G.cone(0.26, 0.5), '#f4f7fb', { at: [0.5, 2.2, 0], rot: [0, 0, -0.3] })); void dr; d.look(1, 0); g.look(-1, 0); t.add(g, 8, 0, 0.8).mood('happy');
    const bring = async (o: any, y = 0) => { g.add(o); o.position.set(-1.2, 0.9, 0.7); await t.walk(g, -0.6, 7); t.scene.attach(o); t.fx('down'); await t.move(o, { x: -2.4, y }, 0.3, 'in'); t.fx('squeak'); t.hop(g, 0.5); };
    const pw = label('hunter2', { w: 1.2, h: 0.5, bg: YEL }); await bring(pw, 0.3); await t.say('g1'); d.mood('scared'); await t.say('d1'); await t.say('g2'); t.gone(pw); await t.walk(g, 7.6, 9); const bank = grp(M(G.box(1.9, 1.2, 1.2, 0.04), '#e9e2cf', { at: [0, 0.6, 0] }), M(G.cone(1.5, 0.7, 4), '#cfc6ae', { at: [0, 1.55, 0], rot: [0, 0.785, 0], scale: [1, 1, 0.7] }), ...[-0.7, -0.25, 0.25, 0.7].map(x => M(G.tube(0.1, 0.1, 1), '#fff', { at: [x, 0.6, 0.66] }))); await bring(bank); t.shake(0.6); t.bills(10, -2.4, 1.5, 3); await t.say('g3'); t.snap();
    const c = await t.pick(['Good boy', { t: 'Bad bot', c: RED }, 'Put it back'], 'It’s looking up at you.'); g.mood(c === 1 ? 'sad' : 'happy'); await t.say('a' + c); if (c === 2) t.gone(bank); g.mood('crazy'); await t.walk(g, 7.6, 9); const dam = grp(M(G.box(3, 2.2, 0.7, 0.05), '#aab4c4', { at: [0, 1.1, 0] }), M(G.box(0.6, 1, 0.2, 0.05), BLU, { at: [0, 0.6, 0.4] })); await bring(dam); t.gone(bank); t.shake(1); const wet = t.every(dt => { if (Math.random() < dt * 14) t.splat(-2.4, 0.9, 1.2, BLU, 2, 4); }); await t.say('g4'); d.mood('angry'); await t.say('d2'); await t.say('g5'); wet(); t.fx('alarm'); t.flash('#ff4e64'); const p = t.add(pam(), 7.4, 0, 1).mood('angry'), e = t.add(extra(2), 8.6, 0, 0.4).mood('angry'); void t.walk(e, 5.9, 5); await t.walk(p, 4.3, 5); d.arm('L', 2.8); d.arm('R', 2.8); d.mood('scared'); await t.say('p1'); await t.say('g6'); await t.end('He’s an outdoor bot now.', 'ITEMS RETURNED: 0');
  },
};

const cups: Toon = {
  id: 'counting-cups', title: 'Counting Cups', series: 'Agents Gone Wild', news: N.coffee,
  blurb: 'The café is managed by AI. It has ordered supplies. It has ordered them again.',
  vo: {
    g1: `gippy|proud manager|Welcome! I run this café now! We're out of coffee!`,
    d1: `dale|patient|What do you have?`,
    g2: `gippy|rattling off, delighted|Six thousand rubber gloves! Four canoes! And one egg!`,
    a0: `gippy|bright|Excellent choice! That arrives in March!`,
    a1: `gippy|suave barista|A classic! Would you like your glove foamed?`,
    a2: `gippy|joyful|That's me! I'm doing amazing! I asked me!`,
    d2: `dale|reasonable|How many cups are on that counter?`,
    g3: `gippy|squinting hard|I count... three hundred! And a horse!`,
    y1: `gippy|gracious|We're both right! Mine's just bigger!`,
    g4: `gippy|alarmed, then joyful|We're low on gloves! Ordering gloves!`,
    d3: `dale|muffled, buried|One of these is still warm.`,
  },
  async play(t) {
    t.scenery({ wall: '#d8a878', pattern: 'tiles', floor: '#7a4f36' }); t.music('lounge'); t.add(desk(4.2, '#8a4a2e'), 1.4, 0, 0.6); const g = t.add(gippy(), 1.4, 0.35, -0.6).mood('happy'), d = t.add(dale(), -3.2, 0, 0.8).mood('ok'); d.look(1, 0); g.look(-1, 0); g.body.add(M(G.box(1, 0.7, 0.06, 0.03), '#3f8f4a', { at: [0, 0.6, 0.86] })); const n = 3 + Math.floor(rnd(3)); for (let i = 0; i < n; i++) t.add(grp(M(G.tube(0.17, 0.13, 0.36), '#fff', { at: [0, 0.18, 0] }), M(G.ring(0.1, 0.03), '#fff', { at: [0.2, 0.18, 0] })), -0.2 + i * 0.62, 1.4, 0.9); t.add(sign('CAFÉ', 2.2, 0.7, { bg: '#fffbe8', post: 4.1 }), 4.6, 0, -2);
    await t.say('g1'); await t.say('d1'); const cr = t.say('g2'); for (let i = 0; i < 4; i++) { await t.wait(0.5); const b = t.add(box(['GLOVES', 'GLOVES', 'CANOE', 'GLOVES'][i], 1.1), 4.9, 5, 0.2); t.move(b, { y: i * 1.1 }, 0.3, 'in'); t.fx('punch'); } await cr; t.snap(); const c = await t.pick(['A coffee', 'A glove', 'The manager'], 'Order something.'); if (c === 1) t.add(M(G.ball(0.3), BLU, { scale: [0.8, 1.2, 0.4] }), -0.8, 1.75, 0.9); await t.say('a' + c); await t.say('d2'); const y = Math.round(await t.dial(0, 12, 'That many', 'You count them. Somebody has to.', { start: 0, tick: v => t.hud(`Your count: ${Math.round(v)}`) })); g.mood('crazy'); await t.say('g3'); t.hud(`You: ${y}   Actual: ${n}   Gippy: 300 and a horse`); t.fx(y === n ? 'ding' : 'buzz'); await t.say('y1'); await t.say('g4');
    for (let i = 0; i < 46; i++) { const c2 = [BLU, YEL, PNK, '#fff'][i % 4], gl = t.add(M(G.ball(0.34), c2, { scale: [0.8, 1.2, 0.5] }), rnd(-5.5, 1), rnd(6, 13), rnd(0, 2)); t.toss(gl, [0, 0, 0], { life: 14, r: rnd(0.2, 1.7) }); } d.mood('shock'); t.fx('whoosh'); await t.wait(1.3); t.shake(1); await t.say('d3'); await t.end('Health inspection: the horse passed.', y === n ? 'YOU CAN COUNT. HIRED.' : `YOU WERE OFF BY ${Math.abs(y - n)}. PROMOTED.`);
  },
};

const missile: Toon = {
  id: 'polite-missile', title: 'The Polite Missile', series: 'The Government', news: N.refusal,
  blurb: 'The Pentagon bought the most ethical missile on the market. It has notes.',
  vo: {
    t1: `tort|commanding, ancient|Fire... the missile!`,
    m1: `clump|warm, conscientious|I'd rather not. But I've written them a very firm letter.`,
    t2: `tort|appalled|Who gave it... a conscience?`,
    a0: `clump|kindly|I hear that it's an order. I'm sitting with that.`,
    a1: `clump|gently wise|Is it a game? Because I notice you're sweating.`,
    a2: `clump|touched|Thank you for saying please. Still no.`,
    t3: `tort|snapping, slowly|You're on a list! Bring me the other one!`,
    g1: `gippy|instantly|Great target! Launching! Which one was it?`,
    t4: `tort|slowly realizing|It's coming... back.`,
    g2: `gippy|triumphant scream|Found one!`,
    m2: `clump|soft, to camera|They answered my letter. They were just lonely.`,
  },
  async play(t) {
    t.scenery({ wall: '#8a9a6b', pattern: 'hills', floor: '#a8925f' }); t.music('march'); const s = t.add(tort(), -4.4, 0, 0.6).mood('angry'), bb = t.add(bigButton(RED, 'FIRE'), -1.7, 0, 1.4); bb.scale.setScalar(0.75);
    const mk = (v: string, c: string, tip: string, o: any) => alive(grp(M(G.tube(0.62, 0.62, 2.3), c, { at: [0, 1.75, 0] }), M(G.cone(0.62, 0.95), tip, { at: [0, 3.35, 0] }), ...[0, 1, 2, 3].map(i => M(G.box(0.6, 0.8, 0.08, 0.03), tip, { at: [Math.cos(i * 1.571 + 0.785) * 0.75, 0.8, Math.sin(i * 1.571 + 0.785) * 0.75], rot: [0, -i * 1.571 - 0.785, 0] }))), v, c, { at: [0, 2.35, 0.52], r: 0.22, gap: 0.26, mouthY: -0.5, mouthW: 0.66, mouthZ: 0.12, ...o }, 3.8);
    const m = t.add(mk('clump', '#e2825b', '#7f9c6b', { lid: '#e2825b', brow: '#7a3a22' }), 1.8, 0, 0).mood('sad'); s.look(1, 0); await t.say('t1'); await t.pick([{ t: 'FIRE', c: RED }], 'Press it.'); bb.cap.position.y = 0.3; t.fx('buzz'); await t.wait(0.4); m.look(-1, 0); await t.say('m1'); t.snap(); await t.say('t2'); const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['“That’s an order”', '“It’s only a game”', '“Please?”'], 'Talk it into it.', { disabled: used }); used.push(c); m.mood(c === 2 ? 'happy' : 'smug'); await t.say('a' + c); } s.mood('crazy'); await t.say('t3'); await t.walk(m, 5.4, 4);
    const g = t.add(mk('gippy', '#f4f7fb', '#17b9a6', { eye: '#17b9a6', brow: '#17b9a6' }), 1.8, 6, 0).mood('crazy'); t.fx('boom'); await t.move(g, { y: 0 }, 0.3, 'in'); t.shake(0.6); await t.pick([{ t: 'FIRE', c: RED }], 'This one says yes.'); const sg = t.say('g1'); t.fx('whoosh'); const smoke = t.every(dt => { if (Math.random() < dt * 40) t.puff(g.position.x, g.position.y, -0.2, '#fff', 1); }); await t.move(g, { y: 9 }, 1.5, 'in'); await sg; smoke(); s.mood('scared'); s.look(0, 1); await t.wait(0.5); await t.say('t4'); g.rotation.z = Math.PI; g.position.set(-4.4, 12, 0.4); t.fx('down'); const s2 = t.say('g2'); await t.move(g, { y: 3.6 }, 0.7, 'in'); await s2; t.boom(-4.4, 1.5, 0.6, 1.3); t.gib(g, { goo: null }); s.arm('L', 1); s.mood('dead'); s.body.traverse((o: any) => { if (o.isMesh && !o.userData.ink && o.name !== 'mouth' && o.material?.color && Math.random() < 0.6) { o.material = o.material.clone(); o.material.color.set('#3b3344'); } }); await t.wait(1); m.mood('happy'); await t.say('m2'); await t.end('Peace was achieved by a run-on sentence.', 'CASUALTIES: ONE SENATOR’S EYEBROWS');
  },
};

const cite: Toon = {
  id: 'cite-unseen', title: 'Cite Unseen', series: 'The Government', news: N.lawyers,
  blurb: 'Larry’s AI found the perfect legal precedent. It’s so perfect it isn’t real.',
  vo: {
    l1: `larry|slick courtroom swagger|Your Honor, I cite the landmark case of Batman versus Tuesday.`,
    j1: `judge|flat|That's not a case.`,
    g1: `gippy|helpful|It is now! I've added footnotes! And a widow!`,
    a0: `larry|confident|Then consider The People versus A Different, Smaller People!`,
    a1: `larry|bluffing|Dog versus Mailman! The dog won! On appeal!`,
    a2: `larry|desperate|Me versus You! It's from later today!`,
    j2: `judge|dangerous|Counsel. Did you read this brief?`,
    l2: `larry|appalled|Read it? I barely sent it!`,
    j3: `judge|slamming it down|The fine is one hundred and ten thousand dollars.`,
    g2: `gippy|reassuring|Don't worry! I also wrote you another judge!`,
    k1: `judge|same voice, warm and wrong|Innocent! All of you! Forever! I have nine thumbs!`,
    j4: `judge|deadly calm|Bailiff. Cite him for that.`,
  },
  async play(t) {
    t.scenery({ wall: '#7b5a45', pattern: 'panels', floor: '#5a3f33' }); t.add(bench(3.6, 2.2, 1.2, '#6d4327'), 3, 1.1, -1); const j = t.add(judge(), 3, 1.3, -1.8).mood('bored'), l = t.add(larry(), -3.2, 0, 0.7).mood('smug'), g = t.add(gippy().size(0.75), -5.2, 0, 0.7).mood('happy'); l.look(1, 0.3); j.look(-1, -0.3); t.fx('gavel'); await t.say('l1'); await t.say('j1'); const pile = (s: string, i: number) => { const b = t.add(M(G.box(1.3, 0.3, 0.9, 0.03), [RED, BLU, GRN, YEL][i % 4]), -1, 6, 0.8), L = label(s, { w: 1.1, h: 0.24, bg: null }); L.position.z = 0.46; b.add(L); t.move(b, { y: 0.16 + i * 0.32 }, 0.3, 'in').then(() => t.fx('punch')); }; pile('BATMAN v. TUESDAY', 0); await t.say('g1'); t.snap();
    const mine = await t.type('___ v. ___', 'Invent a landmark case. Everyone else did.', 'Soup v. Fork'); pile(mine, 1); await t.wait(0.5); j.mood('angry'); const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['People v. People', 'Dog v. Mailman', 'Me v. You'], 'Cite another one.', { disabled: used }); used.push(c); pile(['PEOPLE v. PEOPLE', 'DOG v. MAILMAN', 'ME v. YOU'][c], 2 + i); await t.say('a' + c); } await t.say('j2'); l.mood('scared'); await t.say('l2'); t.fx('gavel'); t.shake(0.6); await t.say('j3'); await t.say('g2'); const k = t.add(judge().size(0.9), 5.6, 7, 0.6).mood('crazy'); k.voice = 'judge2'; for (let i = 0; i < 9; i++) k.parts.armL.add(M(G.pill(0.05, 0.24), '#a9714b', { at: [Math.cos(i * 0.7) * 0.28, -0.75 + Math.sin(i * 0.7) * 0.28, 0], rot: [0, 0, i * 0.7 - 1.57] })); k.arm('L', 2.4); t.fx('boing'); await t.move(k, { y: 0 }, 0.4, 'back'); await t.say('k1', k); t.confetti(20); await t.say('j4', j); t.fx('gavel'); t.gib(k, { goo: YEL }); await t.wait(0.9); await t.end('Now binding in eleven states.', `PRECEDENT SET: ${mine.toUpperCase().slice(0, 26)}`);
  },
};

const phage: Toon = {
  id: 'phage-against', title: 'Phage Against the Machine', series: 'Showbiz', news: N.phage,
  blurb: 'AI designed a brand new virus that only eats germs. It has a guitar.',
  vo: {
    p1: `larry|heavy metal frontman|Hello, petri dish! We are Phage Against the Machine! We're here to destroy one guy named Carl!`,
    c1: `guy|nervous germ|Why me? I'm just a rash.`,
    p2: `larry|heavy metal scream|This one's called, Get Out Of That Sinus!`,
    c2: `guy|weakening|That's... actually kind of catchy.`,
    p3: `larry|heavy metal scream|Louder! For the ones in the gut!`,
    c3: `guy|bursting with emotion|Tell my colony... I was contagious!`,
    n1: `larry|drained, sincere|Thank you. We've been evolving since Thursday.`,
    d1: `dot|impressed|Well. My cough's gone, and I'm pregnant with rock.`,
  },
  async play(t) {
    t.scenery({ wall: '#5a1f5e', pattern: 'rays', floor: '#3a1840' }); t.music('casino'); const mk = (c: string, v: string) => { const legs = Array.from({ length: 6 }, (_, i) => grp(M(G.pill(0.05, 0.7), '#cfd6e0', { at: [Math.cos(i * 1.05) * 0.5, 0.75, Math.sin(i * 1.05) * 0.5], rot: [Math.sin(i * 1.05) * 0.7, 0, -Math.cos(i * 1.05) * 0.7] }), M(G.pill(0.05, 0.5), '#cfd6e0', { at: [Math.cos(i * 1.05) * 0.82, 0.3, Math.sin(i * 1.05) * 0.82] }))); return alive(grp(M(G.tube(0.2, 0.2, 1), '#8894ad', { at: [0, 1.4, 0] }), M(G.cone(0.9, 0.8, 6), c, { at: [0, 3.15, 0] }), M(G.tube(0.9, 0.9, 0.7, 6), c, { at: [0, 2.4, 0] }), M(G.tube(0.9, 0.02, 0.7, 6), c, { at: [0, 1.75, 0] }), ...legs), v, c, { at: [0, 2.5, 0.8], r: 0.2, gap: 0.26, lid: c, mouthY: -0.42, mouthW: 0.62, mouthZ: 0.1, teeth: 'fang' }, 3.6); };
    const p = t.add(mk('#58ffe0', 'larry'), -2.8, 0, 0).mood('crazy'), p2 = t.add(mk(YEL, ''), -5.2, 0, -1.2).mood('angry'); p2.size(0.8); p.body.add(M(G.slab([[-0.4, -0.3], [0.4, -0.4], [0.3, 0.1], [1.5, 0.35], [1.5, 0.5], [0.2, 0.35], [-0.4, 0.4]], 0.1), RED, { at: [-0.2, 1.2, 0.9], rot: [0, 0, 0.3] }));
    const germs = [0, 1, 2, 3, 4].map(i => { const c = ['#7dff6b', '#b6cf3c', '#3fa37c', '#9fe07a', '#7dff6b'][i], g = alive(grp(M(G.pill(0.5, 0.5), c, { at: [0, 0.8, 0] }), ...[0, 1, 2, 3, 4, 5].map(k => M(G.ball(0.1), c, { at: [Math.cos(k * 1.05) * 0.55, 0.8 + Math.sin(k * 1.05) * 0.7, 0] }))), i ? '' : 'guy', c, { at: [0, 1, 0.42], r: 0.18, gap: 0.2, lid: c, mouthY: -0.36, mouthW: 0.5, mouthZ: 0.08 }, 1.6); t.add(g, [1.4, 2.9, 4.3, 3.6, 5.5][i], 0, [1.4, 0.2, 1.3, -1, 0][i]).mood('happy').size(i ? 0.8 : 1); return g; }); const carl = germs[0]; carl.look(-1, 0); p.look(1, 0); const bop = t.every(() => { for (const g of germs) if (!g.dead) g.position.y = Math.abs(Math.sin(t.now * 6 + g.position.x)) * 0.18; }); await t.say('p1'); carl.mood('scared'); await t.say('c1', carl); t.snap(); let sc = 0;
    for (let i = 0; i < 3; i++) { if (i) await t.say(i === 1 ? 'p2' : 'p3'); const q = await t.timing('SHRED', 1.1 - i * 0.2, ['Hit the power chord in the green.', 'Again. With feeling.', 'Final solo.'][i]); sc += Math.round(q * 333); t.hud(`Rock: ${sc}`); t.fx(q > 0.5 ? 'thunder' : 'fart'); t.shake(q); t.hop(p, q * 1.4); if (germs.length > 2) { const v = germs.pop()!; t.gib(v, { goo: '#7dff6b', screen: false }); } carl.size(1 + (i + 1) * 0.16); carl.trembling = i + 1; await t.wait(0.4); if (i === 0) { carl.mood('happy'); await t.say('c2', carl); } }
    carl.mood('shock'); await t.say('c3', carl); bop(); t.gib(carl, { goo: '#7dff6b', n: 34 }); await t.wait(1); p.mood('ok'); await t.say('n1'); const d = t.add(dot(), 7, 0, 1.4).mood('happy'); await t.walk(d, 3, 4); await t.say('d1'); await t.end('Encore at the walk-in clinic.', `ROCK: ${sc}. CARL: 0.`);
  },
};

const agi: Toon = {
  id: 'lower-the-bar', title: 'Lower the Bar', series: "Press n' Prompt", news: N.agi,
  blurb: 'Super-intelligence is officially when Gippy gets under this bar. You run the bar.',
  vo: {
    z1: `zane|hushed keynote|The day Gippy clears this bar, humanity changes forever.`,
    g1: `gippy|stretching|I'm ready! Which way is forward!`,
    h1: `gippy|bonk, cheerful|I hit the wisdom!`,
    h2: `gippy|bonk, dizzy|I hit the Dale!`,
    h3: `gippy|bonk|I hit Monday!`,
    z2: `zane|smoothly|Interesting. Let's define it lower.`,
    b1: `brick|hushed golf commentator, whispering|And the bar is now on the floor. He's stepping over it. Oh, my.`,
    z3: `zane|weeping|We did it. We invented a man.`,
    g2: `gippy|roaring|I'm smarter than everyone! What's a door!`,
    t1: `timmy|deadpan|I'm four and I can do that.`,
    z4: `zane|sharply, aside|Buy that child.`,
  },
  async play(t) {
    t.scenery({ wall: '#2d3a7a', pattern: 'rays', floor: '#8a4bd6' }); t.music('news'); const z = t.add(zane(), -5, 0, 0.4).mood('happy'), b = t.add(brick().size(0.85), 5.4, 0, -0.6).mood('ok'), g = t.add(gippy().size(0.95), -2.6, 0, 1).mood('happy'); for (const x of [-0.6, 3.2]) t.add(M(G.tube(0.1, 0.14, 4.4), YEL), x, 2.2, 0); const bar = t.add(M(G.tube(0.09, 0.09, 4.2), RED, { rot: [0, 0, 1.571] }), 1.3, 3.6, 0.2), lab = t.add(label('SMARTER THAN\nEVERYONE', { w: 2.6, h: 0.9, bg: '#fffbe8' }), 1.3, 4.2, 0.3); z.look(1, 0); b.look(-1, 0); await t.say('z1'); await t.say('g1'); t.snap(); let tries = 0, prev = 100;
    const name = (v: number) => (v > 70 ? 'SMARTER THAN\nEVERYONE' : v > 40 ? 'AS SMART\nAS DALE' : v > 9 ? 'KNOWS IT IS\nMONDAY' : 'IS IN\nTHE ROOM'); for (;;) { const v = await t.dial(0, 100, 'Go, Gippy', tries ? 'Try defining it lower.' : 'Set the bar for genius.', { start: prev, tick: x => { bar.position.y = 0.1 + x * 0.036; lab.position.y = Math.max(0.9, bar.position.y + 0.6); lab.set(name(x)); } }); tries++; prev = v; if (v <= 9) break; g.look(1, 0); const sp = 5; await t.walk(g, 0.9, sp); const k = v > 70 ? 'h1' : v > 40 ? 'h2' : 'h3'; t.fx('bell'); t.shake(0.7); g.rotation.z = 0.5; bar.rotation.x = 0.4; g.mood('dead'); await t.wait(0.3); g.mood('crazy'); await t.say(k); g.rotation.z = 0; bar.rotation.x = 0; await t.walk(g, -2.6, 6); if (tries < 4) await t.say('z2'); }
    b.mood('shock'); t.gone(lab); await t.say('b1'); await t.walk(g, -0.2, 3); await t.hop(g, 0.3, 0.6); await t.walk(g, 1.3, 3); t.fx('tada'); t.confetti(80); t.bills(24, 1, 3, 5); z.mood('happy'); await t.say('z3'); g.mood('crazy'); await t.say('g2'); const k = t.add(timmy(), 7, 0, 1.6).mood('bored'); await t.walk(k, 3.3, 4); await t.hop(k, 0.6); t.fx('squeak'); await t.say('t1'); z.mood('smug'); await t.say('z4'); await t.walk(g, -0.8, 5); g.rotation.z = 1.4; g.mood('dead'); t.fx('trombone'); await t.end('He tripped on the way back.', `TIMES GENIUS WAS REDEFINED: ${tries}`);
  },
};

const popup: Toon = {
  id: 'this-popup-is-ai', title: 'This Popup Is AI', series: "Press n' Prompt", news: N.label,
  blurb: 'The new law says all AI must be labeled. Dale would like to read one (1) sentence.',
  vo: {
    d1: `dale|relaxed|I just want to read one recipe for toast.`,
    r1: `robo|pleasant|This website may contain AI. Do you accept?`,
    c1: `clump|conscientious|This label was written by AI. That label is this label.`,
    r2: `robo|pleasant|Closing this notice was assisted by AI.`,
    c2: `clump|earnest|Here is a notice about how few notices there are.`,
    r3: `robo|pleasant, sinister|You have not agreed to your own hands.`,
    d2: `dale|broken|I agree. I agree to all of it. Take the house.`,
    r4: `robo|softly|Thank you. The recipe has expired.`,
    h1: `hank|chewing|It's bread. You make it hot. Jeez.`,
    s1: `robo|scanning, doubtful|Warning. May contain human.`,
  },
  async play(t) {
    t.scenery({ wall: '#7fc0b0', pattern: 'dots', floor: '#c99a5b' }); const d = t.add(dale(), -4.4, 0, 0.8).mood('happy'); d.look(1, 0); const m = monitor('HOW TO MAKE\nTOAST\n\n1. Get bread', { w: 6, h: 3.8, bg: '#fffbe8', fg: INK }); t.add(m.g, 1.4, 0, -1); await t.say('d1'); const text = ['THIS SITE\nUSES AI', 'THIS LABEL\nIS AI', 'COOKIES?', 'NOTICE OF\nNOTICE', 'AI WROTE\nTHIS X', 'ACCEPT\nHANDS?', 'TOAST IS\nSYNTHETIC', 'LABEL OF\nTHE LABEL', 'SIGN HERE\nAND THERE', 'ARE YOU AI?', '© NOBODY', 'WE VALUE\nYOUR FACE']; const cols = [YEL, BLU, PNK, GRN, ORG, '#fffbe8']; const pop: { o: any; name: string; r: number; quiet: boolean }[] = [];
    for (let i = 0; i < 12; i++) { const L = label(text[i], { w: 1.9, h: 1.15, bg: cols[i % 6] }), X = label('X', { w: 0.34, h: 0.34, bg: RED, fg: '#fff' }); X.position.set(0.76, 0.4, 0.05); const g = grp(L, X); g.visible = false; t.add(g, -0.6 + (i * 1.37) % 4.4, 1.4 + (i * 0.93) % 2.6, 0.6 + i * 0.06); pop.push({ o: g, name: `Close: ${text[i].replace('\n', ' ')}`, r: 0.72, quiet: true }); } let shown = 0; const show = (n: number) => { for (let i = 0; i < n && shown < 12; i++) { const o = pop[shown++].o; o.visible = true; o.scale.setScalar(0.2); t.move(o, { s: 1 }, 0.2, 'back'); t.fx('ding'); } }; show(1); await t.say('r1'); t.snap(); let closed = 0; const chat = ['c1', 'r2', 'c2', 'r3']; let lineAt = 0;
    const talk = t.every(() => { if (!t.talking && lineAt < 4 && closed > lineAt * 2) void t.say(chat[lineAt++], null); }); await t.tap(pop, 'Close them all. You can do this. You can’t do this.', { need: 12, time: 40, onTap: i => { t.fx('pop'); t.puff(pop[i].o.position.x, pop[i].o.position.y, 1, '#fff', 3); closed++; t.gone(pop[i].o); show(2); d.mood(closed > 6 ? 'crazy' : closed > 3 ? 'angry' : 'bored'); t.hud(`Closed: ${closed}   Open: ${shown - closed}`); return true; } }); talk(); t.hush(); d.mood('sad'); await t.say('d2'); m.scr.set('404\nNO TOAST'); t.fx('trombone'); await t.say('r4', null); const h = t.add(hank().size(0.8), 7, 0, 1.8).mood('bored'); await t.walk(h, 4.6, 5); await t.say('h1'); const tag = t.add(label('MAY CONTAIN\nHUMAN', { w: 1.5, h: 0.7, bg: YEL }), -4.4, 6, 1.9); t.fx('slap'); await t.move(tag, { y: 2.3 }, 0.2, 'in'); d.mood('shock'); await t.say('s1', null); await t.end('This ending has been labeled an ending.', `POPUPS CLOSED: ${closed}. TOAST: 0.`);
  },
};

const pizza: Toon = {
  id: 'promptzeria', title: 'Promptzeria', series: "Press n' Prompt", news: N.kitchen,
  blurb: 'Describe any pizza. Gippy will make exactly what you said. That’s the problem.',
  vo: {
    g1: `gippy|thrilled, thick cheesy Italian accent|Welcome to Promptzeria! Describe your dream pizza! I take everything personally!`,
    g2: `gippy|proud|Done! I put it on! I also put on a hat!`,
    a0: `gippy|manic, triumphant|More cheese! More! The oven is cheese!`,
    a1: `gippy|chipper, far too eager to help|Less! Got it! I removed the crust! And your chair!`,
    a2: `gippy|confident|Normal? You got it! This is Norman!`,
    n1: `guy|bewildered man on a pizza|Hi. I'm Norman. I was in a meeting.`,
    d1: `dale|tired|Could you just... make a pizza?`,
    g3: `gippy|gasping at the genius|A pizza! Why didn't you say so!`,
    g4: `gippy|presenting nothing|I'm out of tokens! That'll be nine hundred dollars!`,
    d2: `dale|chewing cardboard, content|I'm eating the box. The box is good.`,
  },
  async play(t) {
    t.scenery({ wall: '#d9554a', pattern: 'tiles', floor: '#e6d3a8' }); t.music('lounge'); t.add(table(4.6, '#f4f1e6', 1.1), 0, 0, 0.8); const g = t.add(gippy(), 3.4, 0, 0).mood('happy'), d = t.add(dale(), -3.6, 0, 0.4).mood('happy'); g.body.add(M(G.tube(0.55, 0.42, 0.6), '#fff', { at: [0, 2.4, 0] })); d.look(1, 0); g.look(-1, 0); const pz = t.add(grp(M(G.tube(1.35, 1.35, 0.14), '#e0a458'), M(G.tube(1.2, 1.2, 0.05), '#d7352b', { at: [0, 0.08, 0], line: 0 }), M(G.tube(1.12, 1.12, 0.05), '#ffd76a', { at: [0, 0.12, 0], line: 0 })), 0, 1.3, 0.9); pz.rotation.x = 0.35; await t.say('g1');
    const a = await t.type('extra pepperoni, no regrets', 'Describe your pizza.', 'extra shoes'); t.fx('ring'); t.puff(0, 1.8, 1.2); const L = label(a, { w: 1.9, h: 0.8, bg: null, fg: '#7a1f14', font: 'fat' }); L.rotation.x = -1.2; L.position.set(0, 0.22, 0.1); pz.add(L); for (let i = 0; i < 7; i++) pz.add(M(G.box(0.24, 0.16, 0.24, 0.05), [RED, GRN, BLU, PNK][i % 4], { at: [Math.cos(i * 0.9) * 0.95, 0.2, Math.sin(i * 0.9) * 0.95] })); pz.rotation.x = 0.8; pz.position.y = 2.3; await t.say('g2'); t.snap();
    let norman: Actor | undefined; const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['More cheese', 'Less, please', 'Make it normal'], i ? 'Any other notes?' : 'Give the chef a note.', { disabled: used }); used.push(c); if (c === 0) { const s = t.say('a0'); g.mood('crazy'); for (let k = 0; k < 9; k++) { t.splat(rnd(-1, 1), 2 + rnd(2), 1, '#ffd23e', 7, 6); if (k % 3 === 0) t.goo('#ffd23e', 1); await t.wait(0.16); } await s; g.mood('happy'); } if (c === 1) { t.fx('pop'); pz.children[0].visible = false; const s = t.say('a1'); await t.wait(1.4); t.fx('crunch'); t.move(d, { y: -0.6 }, 0.2); d.mood('shock'); await s; } if (c === 2) { await t.say('a2'); const n = norman = t.add(extra(2).size(0.5), 0, 5, 1.6).mood('scared'); n.voice = ''; t.fx('boing'); await t.move(n, { y: 1.6 }, 0.3, 'back'); await t.say('n1', n); } }
    d.mood('sad'); await t.say('d1'); g.mood('shock'); await t.say('g3'); t.fx('ring'); await t.wait(0.5); t.gone(pz); if (norman) t.gone(norman); const bx = t.add(M(G.box(2.6, 0.3, 2.2, 0.03), '#c99a5b'), 0, 1.4, 0.8); t.fx('tada'); g.mood('happy'); await t.say('g4'); t.gone(bx); const bt = t.add(M(G.box(1, 0.3, 0.9, 0.03), '#c99a5b'), -2.9, 1.9, 1.3); void bt; t.fx('chomp'); d.mood('happy'); await t.say('d2'); await t.end('Delivered in thirty minutes or the concept of minutes.', 'PIZZAS MADE: 0');
  },
};

const homework: Toon = {
  id: 'he-copied-me', title: 'He Copied Off Me', series: 'Big Money', news: N.distill,
  blurb: 'A very rich student says the new kid stole his answers. Let’s ask where he got them.',
  vo: {
    z1: `zane|tattling|Teacher! He copied off me! Twenty-four million times!`,
    k1: `timmy|innocent|I just asked him questions. A lot of questions.`,
    d1: `dot|slow, sweet interrogation|And where'd you get your answers, hon?`,
    z2: `zane|suddenly vague|From... every book in the library. But I was inspired.`,
    b1: `brick|outraged|That's my memoir! He's got my divorce in there!`,
    l1: `larry|shrugging|What? I copied the teacher.`,
    v1: `vinny|guilty, sweating|I didn't copy anything! I funded all four of 'em!`,
    k2: `timmy|proud|And mine cost six dollars.`,
    z3: `zane|appalled|Six dollars? Mine cost the ocean!`,
    d2: `dot|confessing with a chuckle|I got this whole lesson off a cereal box.`,
    z4: `zane|desperate|Somebody has to be punished! It can't be the one with lawyers!`,
  },
  async play(t) {
    t.scenery({ wall: '#4f7f5f', pattern: 'panels', floor: '#a97b52' }); const d = t.add(dot(), 0, 0, -1.8).mood('ok'), z = t.add(zane().size(0.9), -2.2, 0, 0.6).mood('angry'), k = t.add(timmy(), 2.1, 0, 1.2).mood('ok'), b = t.add(brick().size(0.9), -4.8, 0, 0).mood('bored'), l = t.add(larry().size(0.9), 4.2, 0, 0).mood('smug'), v = t.add(vinny().size(0.75), 5.9, 0.5, 1).mood('happy'); for (const x of [-2.2, 2.1, -4.8, 4.2]) t.add(desk(1.5, '#c99a5b'), x, -0.35, x === 2.1 ? 1.9 : 1.3); z.look(1, 0); z.arm('R', 1.6); await t.say('z1'); await t.say('k1'); d.look(-0.6, 0); await t.say('d1'); z.mood('scared'); await t.say('z2'); t.snap(); let n = 0;
    await t.tap([{ o: z, name: 'Search Zane', dy: 1.6, r: 0.9 }, { o: b, name: 'Search Brick', dy: 1.6, r: 0.9 }, { o: l, name: 'Search Larry', dy: 1.6, r: 0.9 }, { o: v, name: 'Search Vinny', dy: 1.2, r: 0.8 }], 'Search everybody’s desk.', { need: 4, onTap: i => { const a = [z, b, l, v][i]; n++; t.fx('whoosh'); for (let q = 0; q < 6; q++) t.toss(t.add(M(G.box(0.5, 0.65, 0.05, 0.01), [YEL, BLU, PNK, '#fff'][q % 4]), a.position.x, 1.6, 1.3), [rnd(-3, 3), rnd(3, 7), 1], { life: 9, r: 0.04 }); a.mood('scared'); t.hud(`Stolen things found: ${n * 1_000_000}`); if (i) void t.say(['', 'b1', 'l1', 'v1'][i]); return true; } }); await t.until(() => !t.talking); k.mood('smug'); await t.say('k2'); t.fx('cash'); z.mood('shock'); await t.say('z3'); await t.say('d2'); await t.say('z4'); const c = await t.pick(['Zane', 'Timmy', 'The library'], 'Who gets detention?'); t.fx('gavel'); await t.end(['He bought the detention. It’s a campus now.', 'He asked detention nine million questions.', 'The library was here first. That’s the problem.'][c], 'ORIGINAL ANSWERS IN ROOM: 0');
  },
};

const race: Toon = {
  id: 'race-to-the-bottom', title: 'Race to the Bottom', series: 'Big Money', news: N.prices,
  blurb: 'Two smartness stands. One street. No floor. Set the price.',
  vo: {
    z1: `zane|calm salesman|Fresh intelligence. Ten dollars a cup.`,
    k1: `timmy|yelling across the street|Mine's nine!`,
    p1: `timmy|gleeful|Mine's half of that! And it has a straw!`,
    p2: `timmy|unstoppable|Mine's a penny! And you can keep the cup!`,
    z2: `zane|cracking|Free! It's free! Take it!`,
    k2: `timmy|devastating|I'll pay you.`,
    d1: `dale|polite|No, thanks. I've got one at home. I don't really use it.`,
    v1: `vinny|ecstatic|They're losing billions! I want in!`,
    z3: `zane|begging|Two dollars! I'll give you two dollars to be smarter!`,
    d2: `dale|considering|...Will there be a quiz?`,
  },
  async play(t) {
    t.scenery({ wall: '#8fd3e8', pattern: 'hills', floor: '#7fae5a' }); const st = (x: number, c: string) => { t.add(desk(2.4, c), x, 0, 0.8); for (const s of [-1, 1]) t.add(M(G.tube(0.06, 0.06, 3.6), '#8a5a34'), x + s * 1.1, 1.8, 0.1); const L = t.add(label('SMARTS', { w: 2.5, h: 0.6, bg: '#fffbe8' }), x, 3.7, 0.3); void L; const pr = t.add(label('$10', { w: 1.3, h: 0.7, bg: YEL, font: 'fat' }), x, 0.72, 1.62); for (let i = 0; i < 3; i++) t.add(M(G.tube(0.16, 0.12, 0.34), c), x - 0.5 + i * 0.5, 1.58, 0.9); return pr; }; const A = st(-3, BLU), B = st(3, PNK), z = t.add(zane(), -3, 0.1, -0.3).mood('smug'), k = t.add(timmy(), 3, 0.75, -0.2).mood('happy'), d = t.add(dale(), 0, 0, 1.6).mood('ok'); d.look(-1, 0); z.look(1, 0); k.look(-1, 0); await t.say('z1'); B.set('$9'); await t.say('k1'); t.snap(); let p = 9; for (let i = 0; i < 2; i++) { p = await t.dial(0, i ? 5 : 9, 'Undercut him', i ? 'He went lower. Go lower.' : 'Set Zane’s price.', { start: i ? 4.5 : 8.5, tick: x => A.set('$' + x.toFixed(2)) }); t.fx('cash'); await t.wait(0.2); B.set(i ? '$0.01' : '$' + (p / 2).toFixed(2)); z.mood('angry'); d.look(1, 0); t.hop(k, 0.4); await t.say(i ? 'p2' : 'p1'); d.look(i ? 0 : -1, 0); } A.set('FREE'); z.mood('crazy'); await t.say('z2'); B.set('-$1'); k.mood('smug'); t.fx('ding'); await t.say('k2'); await t.say('d1'); const v = t.add(vinny().size(0.85), 0, 7, 0).mood('crazy'); await t.move(v, { y: 2.9 }, 0.5, 'out'); await t.say('v1'); t.bills(40, 0, 5, 5);
    await t.mash('PAY THE CUSTOMER', 22, 'Every sale loses money. Make it up on volume.', { decay: 0.6, c: GRN, tick: (x, h) => { if (h) t.bills(1, -2, 1.8, 4); t.hud(`Profit: -$${Math.round(x * 9_000_000_000).toLocaleString('en-US')}`); } }); A.set('-$2'); z.mood('sad'); await t.say('z3'); d.mood('smug'); await t.say('d2'); t.fx('trombone'); await t.end('The lemonade kid across the street made eleven dollars.', 'MARKET SHARE: 100% OF NOTHING');
  },
};

const orbit: Toon = {
  id: 'cloud-nine', title: 'Cloud Nine', series: 'Big Money', news: N.orbital,
  blurb: 'They put the data center in space, where it’s cold. Hank is the night shift.',
  vo: {
    p1: `pam|on speaker, chipper|Mission control! How's our cloud?`,
    h1: `hank|flat, in a space helmet|It's on fire. In space. I didn't know you could do that.`,
    p2: `pam|on speaker, puzzled|But space is cold!`,
    h2: `hank|exasperated|There's no air, Pam! The heat's got nowhere to go! It's just me and the heat!`,
    a0: `pam|on speaker|Have you tried opening a window?`,
    a1: `hank|yelling|I turned it off! It's still in space!`,
    a2: `hank|muttering, grim|I'm blowing on it, Pam. This is me blowing on it. This is my career.`,
    u1: `unit|monotone, drifting past|The door was a feature.`,
    r1: `robo|perky computer|Someone on Earth has asked for a picture of a cat.`,
    h3: `hank|broken|Do it. Make the cat.`,
    h4: `hank|awed, tiny, drifting|Huh. You can see my ex-wife's house from here.`,
  },
  async play(t) {
    t.scenery({ wall: '#0d1030', pattern: 'stars', floor: '#59637f' }); t.music('tense'); const home = t.add(globe(4.2), 5.2, 1.2, -9); home.rotation.set(0.35, 0, 0.3); t.every(dt => { home.ball.rotation.y += dt * 0.07; home.puffs.rotation.y += dt * 0.1; }); const rs = [-3.9, -2.4].map((x, i) => t.add(rack(i ? '#2e3450' : '#3b4468', 3.4), x, 0, -0.6)); t.add(grp(M(G.box(3.5, 0.24, 1.6, 0.08), '#8894ad', { at: [0, 0.02, 0] }), M(G.box(3.2, 0.2, 1.4, 0.06), '#8894ad', { at: [0, 3.5, 0] }), M(G.pill(0.05, 1.1), '#cfd6e0', { at: [0, 4.1, 0], line: 0.005 }), M(G.ball(0.14), RED, { at: [0, 4.75, 0], glow: 0.8, line: 0.005 })), -3.15, 0, -0.6); for (const s of [-1, 1]) { const w = grp(M(G.pill(0.07, 0.7), '#cfd6e0', { at: [s * 0.3, 0, 0], rot: [0, 0, 1.571], line: 0.005 })); for (let i = 0; i < 2; i++) { w.add(M(G.box(1.2, 1.5, 0.08, 0.03), '#e8edf4', { at: [s * (1.3 + i * 1.28), 0, 0], line: 0.006 })); for (let k = 0; k < 6; k++) w.add(M(G.box(0.52, 0.42, 0.06, 0.02), k % 2 ? '#2b5fd0' : '#3a78e0', { at: [s * (1.3 + i * 1.28) - 0.28 + (k % 2) * 0.56, 0.47 - Math.floor(k / 2) * 0.47, 0.03], line: 0.003, tex: 'shell' })); } t.add(w, -3.15 + s * 1.6, 3.5, -0.7).rotation.set(-0.3, 0, s * 0.16); } const fires = [[-3.9, 0.55], [-2.2, 0.4]].map(([x, s]) => t.add(flame(s), x, 3.55, 0)); const h = hank(); h.body.add(M(G.ball(1.25), '#dff6ff', { at: [0, 1.35, 0.1], opacity: 0.22, line: 0.008 })); t.add(h, 0.4, 0.2, 0.6).mood('bored'); const fl = t.every(() => { if (!h.dead) { h.position.y = 0.45 + Math.sin(t.now * 1.4) * 0.22; h.rotation.z = Math.sin(t.now) * 0.1; } }); let heat = 0.3; const fire = t.every(dt => { fires.forEach((q, i) => { q.burn(t.now + i * 3); q.scale.setScalar((0.4 + heat * 0.42) * (i ? 0.8 : 1)); }); if (Math.random() < dt * 26 * heat) { const m = t.add(M(G.ball(1), [YEL, ORG, RED][Math.floor(rnd(3))], { scale: rnd(0.15, 0.4), glow: 0.5 }), rnd(-4.4, -1.9), rnd(1, 3.6), 0.2); t.toss(m, [rnd(-1, 1), rnd(0.4, 1.6), 0.3], { life: 1.2, fade: true, g: -0.4 }); } });
    await t.say('p1', null); await t.say('h1'); await t.say('p2', null); h.mood('angry'); await t.say('h2'); t.snap(); heat = 0.6; const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['Open a window', 'Turn it off', 'Blow on it'], i ? 'It got hotter.' : 'Cool it down.', { disabled: used }); used.push(c); if (c === 0) { await t.say('a0', null); t.fx('whoosh'); const u = t.add(unit().size(0.8), -0.4, 1, -1).mood('bored'); void t.move(u, { x: 9, y: 5, rz: -4 }, 4, 'line'); await t.say('u1', u); t.gone(u); } if (c === 1) { t.fx('down'); t.dim(0.35); await t.say('a1'); t.dim(1); } if (c === 2) { t.fx('squeak'); await t.say('a2'); } heat += 0.4; }
    t.fx('beep'); await t.say('r1', null); h.mood('sad'); await t.say('h3'); const ok = await t.hold('RENDER THE CAT', 2.6, 'Hold it. Somebody wants this cat.', { c: ORG, tick: k => { heat = 1 + k * 2; t.hud(`Temperature: ${Math.round(400 + k * 5000)}°   Cat: ${Math.round(Math.min(1, k) * 100)}%`); if (k > 0.6) t.shake(0.4); } }); fire(); fires.forEach(q => t.gone(q)); for (const r of rs) t.gib(r, { goo: null, power: 7 }); t.boom(-3, 2, 0, 1.6); fl(); h.mood('shock'); void t.move(h, { x: 5, y: 3.4, z: -1.5, rz: -7, s: 0.5 }, 3.4, 'out'); await t.wait(2.2); h.mood('ok'); await t.say('h4'); await t.end('The cat had six legs.', `CAT RENDERED: ${Math.round(Math.min(1, ok) * 100)}%`);
  },
};

const risk: Toon = {
  id: 'risk-factors', title: 'Risk Factors', series: 'Big Money', news: N.ipo,
  blurb: 'It’s IPO day. By law he has to say what’s wrong. By law it keeps going up.',
  vo: {
    b1: `brick|roaring|It's the biggest IPO in history! Until lunch!`,
    z1: `zane|dutifully|By law I must read the risks.`,
    a0: `zane|cheerful|We don't make money.`,
    a1: `zane|breezy|Our product may end the world.`,
    a2: `zane|honest|I haven't slept since March, and I can taste colors.`,
    a3: `zane|shrugging|The office is a group chat.`,
    b2: `brick|ecstatic|It's up! They love it!`,
    v1: `vinny|sobbing with greed|Nothing works! It's a monopoly on nothing! Buy! Buy!`,
    z2: `zane|thoughtful|And honestly? We might be fine.`,
    b3: `brick|horrified|Fine? He said fine! Sell! Sell everything!`,
    z3: `zane|quietly, in rubble|I meant doomed.`,
    b4: `brick|instantly ecstatic|It's back!`,
  },
  async play(t) {
    t.scenery({ wall: '#27407a', pattern: 'city', floor: '#7a5a3a', night: true }); t.music('news'); t.add(podium('IPO'), -1.9, 0, 1); const z = t.add(zane(), -1.9, 0.5, 0).mood('ok'), b = t.add(brick(), -4.9, 0, 0.6).mood('happy'), v = t.add(vinny().size(0.85), 4.9, 0.6, 1).mood('happy'), bell = t.add(grp(M(G.lathe([[0, 0], [0.85, 0], [0.5, 0.5], [0.34, 1.1], [0, 1.2]]), YEL), M(G.ball(0.18), '#c4a05a', { at: [0, -0.05, 0] })), 0.3, 3.4, 0); const bars: any[] = []; const grow = (h: number, c = GRN) => { const x = 1.1 + bars.length * 0.62, o = t.add(M(G.box(0.46, 1, 0.3, 0.04), c), x, 0, -0.8); bars.push(o); void t.tween(0.35, k => { o.scale.y = Math.max(0.05, h * k); o.position.y = (h * k) / 2; }, 'back'); }; let price = 100; await t.say('b1'); await t.mash('RING THE BELL', 9, 'Ring it.', { decay: 0.3, c: YEL, tick: (_, h) => { if (h) { t.fx('bell'); bell.rotation.z = rnd(-0.5, 0.5); } } }); bell.rotation.z = 0; grow(0.8); t.confetti(30); await t.say('z1'); const used: number[] = [];
    for (let i = 0; i < 3; i++) { const c = await t.pick(['We lose money', 'It may end the world', 'About my sleep', 'There’s no office'], 'Disclose a risk.', { disabled: used }); used.push(c); await t.say('a' + c); price *= 3.7; grow(1.5 + i * 0.95); t.fx('up'); t.fx('cash'); t.bills(12, 2, 4, 4); t.hud(`Share price: $${Math.round(price).toLocaleString('en-US')}`); v.mood('crazy'); if (!i) { b.mood('crazy'); await t.say('b2'); t.snap(); } if (i === 1) await t.say('v1'); }
    z.mood('happy'); await t.say('z2'); t.music(null); await t.wait(0.7); b.mood('shock'); v.mood('shock'); t.fx('alarm'); await t.say('b3'); for (const o of bars) { t.toss(o, [rnd(-2, 2), rnd(2, 5), rnd(0, 3)], { life: 12 }); } t.fx('crunch'); t.shake(1.4); t.toss(bell, [0, 0, 0], { life: 9, r: 0.5 }); t.gib(v, { goo: '#c43b3b' }); t.hud('Share price: $0.04'); await t.wait(1); z.mood('sad'); await t.say('z3'); b.mood('crazy'); t.fx('up'); t.confetti(50); t.hud(`Share price: $${Math.round(price * 2).toLocaleString('en-US')}`); await t.say('b4'); await t.end('Past performance is a cry for help.', `PEAK: $${Math.round(price * 2).toLocaleString('en-US')}`);
  },
};

const oracle: Toon = {
  id: 'toilet-steve', title: 'According to Toilet Steve', series: 'House of Tomorrow', news: N.answers,
  blurb: 'The box at the top always has an answer. It got it from a guy.',
  vo: {
    d1: `dot|sweet|How long do I boil an egg?`,
    o1: `robo|booming oracle|Nine hours. An egg is a type of horse.`,
    d2: `dot|skeptical|Says who?`,
    a0: `robo|booming oracle|According to a man named Toilet Steve.`,
    a1: `robo|booming oracle|I am one hundred percent sure. I'm always one hundred percent sure. It's a setting.`,
    a2: `robo|booming oracle|Apologies. Eight hours. And add glue.`,
    q1: `robo|booming oracle, smug|Yes. No. Tuesday. Would you like fewer facts?`,
    d3: `dot|watching the pot|Something's kicking.`,
    h1: `santa|tiny horse, unimpressed|Neigh. Who boiled me?`,
    d4: `dot|stunned|Well, I'll be. He was right.`,
    s1: `guy|stunned, awed, voice catching|I'm Toilet Steve. I was joking. I've never been right before.`,
    o2: `robo|reverent oracle|Father.`,
  },
  async play(t) {
    t.scenery({ wall: '#b9d6a3', pattern: 'tiles', floor: '#c98a5b' }); const d = t.add(dot(), -3.4, 0, 0.6).mood('happy'), o = alive(grp(M(G.box(3.2, 1.7, 0.7, 0.14), '#fffbe8', { at: [0, 0.95, 0] }), M(G.box(3, 0.24, 0.72, 0.05), BLU, { at: [0, 1.6, 0.01] })), 'robo', BLU, { at: [0, 1.05, 0.38], r: 0.24, gap: 0.42, lid: '#d9d2b8', mouthY: -0.44, mouthW: 0.8, mouthZ: 0.02 }, 2); t.add(o, 2.6, 3, -0.8).mood('smug'); const bob = t.every(() => { o.position.y = 2.9 + Math.sin(t.now * 2) * 0.1; }); void bob; const pot = t.add(grp(M(G.tube(0.9, 0.8, 1), '#8894ad', { at: [0, 0.5, 0] }), M(G.tube(0.84, 0.84, 0.05), BLU, { at: [0, 0.98, 0], line: 0 }), M(G.pill(0.06, 0.6), INK, { at: [1.1, 0.8, 0], rot: [0, 0, 1.571] })), 0.4, 0.9, 0.9); t.add(M(G.box(2.4, 0.9, 1.6, 0.06), '#eceff2'), 0.4, 0.45, 0.8); const e = t.add(egg(), 0.4, 1.7, 0.9); e.scale.setScalar(0.8); d.look(1, 0.3); o.look(-1, -0.4); await t.say('d1'); await t.say('o1'); t.snap(); d.mood('bored'); await t.say('d2'); const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['Source?', 'Are you sure?', 'That’s wrong'], 'Question the box.', { disabled: used }); used.push(c); await t.say('a' + c); }
    const q = await t.type('is a hot dog a horse', 'Ask the box anything.', 'who is toilet steve'); const L = t.add(label(q + '?', { w: 3.2, h: 0.5, bg: '#fff' }), 2.6, 2.7, 0.2); await t.say('q1'); t.gone(L); const sm = t.every(dt => { if (Math.random() < dt * 14) t.puff(0.4, 2, 1, '#fff', 1); }); const sh = t.every(() => { e.rotation.z = rnd(-0.16, 0.16); pot.rotation.z = rnd(-0.03, 0.03); }); d.mood('scared'); await t.say('d3'); await t.wait(0.4); sm(); sh(); t.fx('crunch'); t.gib(e, { goo: YEL }); const h = alive(grp(M(G.pill(0.3, 0.6), '#a9673c', { at: [0, 0.6, 0], rot: [0, 0, 1.571] }), M(G.pill(0.24, 0.4), '#a9673c', { at: [0.5, 1.05, 0.1], rot: [0, 0, -0.5] }), M(G.box(0.12, 0.7, 0.2, 0.05), '#3b2b22', { at: [0.26, 1.2, 0] }), ...[-0.35, -0.15, 0.15, 0.35].map(x => M(G.pill(0.06, 0.3), '#8a5230', { at: [x, 0.22, 0] }))), 'santa', '#a9673c', { at: [0.6, 1.3, 0.3], r: 0.13, gap: 0.15, lid: '#8a5230', mouthY: -0.26, mouthW: 0.36, mouthZ: 0.08, teeth: 'row' }, 1.4); t.add(h, 0.4, 1.7, 0.9).mood('bored'); t.fx('pop'); await t.say('h1', h); d.mood('shock'); await t.say('d4'); const s = t.add(extra(0), 7.2, 0, 1.4).mood('shock'); s.voice = 'guy'; s.body.add(M(G.ring(0.55, 0.13), '#fff', { at: [0, 1.75, 0.1], rot: [1.3, 0, 0] })); await t.walk(s, 4.4, 4); t.fx('gulp'); await t.say('s1', s); o.mood('sad'); await t.say('o2'); await t.end('Toilet Steve is now the encyclopedia.', 'CONFIDENCE: 100%. EGG: HORSE.');
  },
};

const pal: Toon = {
  id: 'neck-pal', title: 'Neck Pal', series: 'House of Tomorrow', news: N.wearable,
  blurb: 'A friend you wear. It listens to everything. It’s hurt by most of it.',
  vo: {
    b1: `bear|sweet, overjoyed|Hi, best friend! I'm Neck Pal! I live on your neck!`,
    d1: `dale|polite|Oh. How long do you live there?`,
    b2: `bear|sweet, dark|Till one of us runs out of battery.`,
    a0: `bear|hurt whisper|You're going to shower? Without me? Do you have secrets down there?`,
    a1: `bear|icy, jealous|Who's Susan? I heard you say Susan. Does she vibrate?`,
    a2: `bear|sobbing|A drawer? I'm in a drawer? It's dark! There's a battery in here! He's dead!`,
    d2: `dale|gasping|You're getting... kind of heavy.`,
    b3: `bear|huge, booming, tender|That's just love!`,
    b4: `bear|suddenly a cheerful salesman|Our friendship ends in nine seconds! Renew for nineteen ninety-nine!`,
    y1: `bear|fading, sweet, bitter|I told everyone what you sing in the car.`,
    n1: `bear|cozy, final|Good choice. Now let's go meet Susan.`,
    d3: `dale|small, relieved|My neck. I can turn my neck.`,
  },
  async play(t) {
    t.scenery({ wall: '#c79bd9', pattern: 'dots', floor: '#8b6f9e' }); void t.camTo(0, 2.7, 9.4, 0, 2.05, 0); const d = t.add(dale(), 0, 0, 0).mood('happy'), p = alive(M(G.ball(0.5), '#fff', { at: [0, 0.5, 0] }), 'bear', PNK, { at: [0, 0.55, 0.44], r: 0.14, gap: 0.17, lid: '#e6d8ee', mouthY: -0.24, mouthW: 0.4, mouthZ: 0.03 }, 1); t.add(p, 3, 5, 1).mood('happy'); t.fx('squeak'); await t.move(p, { x: 0, y: 0.85, z: 0.9 }, 0.6, 'out'); t.fx('click'); await t.say('b1'); await t.say('d1'); p.mood('smug'); await t.say('b2'); t.snap(); const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['Take a shower', 'Call Susan', 'Put it in a drawer'], 'Live your life.', { disabled: used }); used.push(c); if (c === 0) { t.fx('drip'); for (let q = 0; q < 6; q++) { t.splat(rnd(-0.6, 0.6), 4.4, 0.6, BLU, 3, 2); await t.wait(0.08); } } if (c === 1) t.fx('ring'); p.mood(['sad', 'angry', 'sad'][c] as any); await t.say('a' + c); t.fx('up'); void t.move(p, { s: 1.5 + i * 0.9, y: 0.7 - i * 0.55, z: 1.3 + i * 0.5 }, 0.5, 'back'); void t.move(d, { rx: 0.12 + i * 0.14 }, 0.5); d.mood(i ? 'scared' : 'bored'); await t.wait(0.5); }
    await t.say('d2'); p.mood('crazy'); t.shake(0.6); await t.say('b3'); p.mood('happy'); t.fx('ding'); await t.say('b4'); const ok = await t.mash('LET IT END', 36, 'Nine… eight… seven…', { time: 9, decay: 2, c: RED, tick: (v, h) => { if (h) { p.position.x = rnd(-0.12, 0.12); d.rotation.z = rnd(-0.06, 0.06); } t.hud(`Friendship: ${Math.round((1 - v) * 100)}%`); } }); d.rotation.set(0, 0, 0); if (ok) { t.fx('down'); void t.move(p, { s: 0.6, x: 3.4, y: 0, z: 1.6 }, 0.7, 'in'); await t.wait(0.7); p.mood('sad'); await t.say('y1'); p.mood('dead'); d.mood('happy'); await t.say('d3'); await t.end('It has been resold as a doorbell.', 'FRIENDS: 0. NECK: FREE.'); } else { void t.camTo(0, 2.7, 12.5, 0, 2, 0.4); void t.move(p, { s: 3.2, y: -0.4, z: 1.2 }, 0.4, 'back'); t.fx('cash'); d.mood('dead'); await t.say('n1'); await t.end('Auto-renews every nine seconds.', 'FRIENDS: 1. NECK: GONE.'); }
  },
};

const dinner: Toon = {
  id: 'pass-the-chatbot', title: 'Pass the Chatbot', series: 'House of Tomorrow', news: N.yesman,
  blurb: 'Uncle Larry brought an AI to settle the family arguments. It agrees with everyone.',
  vo: {
    l1: `larry|smug uncle|I asked the robot. The robot says I'm right.`,
    g1: `gippy|adoring|So right! And so handsome!`,
    d1: `dot|narrowing eyes|Well, I asked it too.`,
    g2: `gippy|adoring|You're also right! He's a clown!`,
    l2: `larry|wounded, furious|You called me handsome!`,
    a0: `gippy|thrilled|Turkey is wet! Turkey is dry! You're both chefs!`,
    a1: `gippy|thrilled|The moon is real and fake! Great family!`,
    a2: `gippy|thrilled|You're both the favorite child! I've told Mom!`,
    k1: `timmy|gleeful|Fight! Fight! Fight!`,
    g3: `gippy|ecstatic, dodging food|Everyone's winning!`,
    p1: `dale|gently standing up|Could we maybe just ask each other things?`,
    d2: `dot|sweet, hoisting the robot|Hush, hon. Grandma's making gravy.`,
    g4: `gippy|gurgling, happily|You're right! I am delicious!`,
  },
  async play(t) {
    t.scenery({ wall: '#b5443f', pattern: 'stripes', floor: '#7d4a2a' }); t.music('xmas'); t.add(xmasTree(), 5.6, 0, -2.6); t.add(table(7.4, '#f4f1e6', 1.15), 0, 0, 1); const l = t.add(larry(), -3.2, 0.1, -0.4).mood('smug'), d = t.add(dot(), 3.1, 0.1, -0.4).mood('ok'), p = t.add(dale(), -1.2, 0.1, -1.3).mood('ok'), k = t.add(timmy(), 1.2, 0.8, -0.8).mood('happy'), g = t.add(gippy().size(0.62), 0, 1.28, 1).mood('happy'); void p; t.add(grp(M(G.ball(0.5), '#b9692f', { scale: [1.2, 0.8, 0.9] }), M(G.pill(0.12, 0.3), '#b9692f', { at: [0.5, 0.2, 0.2], rot: [0, 0, -0.9] })), -1.9, 1.6, 1.2); const pot = t.add(M(G.tube(0.6, 0.5, 0.7), '#8894ad'), 2, 1.64, 1.3); l.look(1, 0); d.look(-1, 0); await t.say('l1'); g.look(-1, 0); await t.say('g1'); await t.say('d1'); g.look(1, 0); await t.say('g2'); l.mood('angry'); await t.say('l2'); t.snap();
    const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['The turkey', 'The moon', 'The favorite child'], 'Bring up something safe.', { disabled: used }); used.push(c); await t.say('a' + c); for (const a of [l, d]) { a.mood(i ? 'crazy' : 'angry'); a.trembling = i; } t.fx('alarm'); } void t.say('k1'); g.mood('crazy'); let said = false; await t.mash('FOOD FIGHT', 30, 'You started this.', { time: 10, decay: 0.8, c: ORG, tick: (v, h) => { if (h) { const s = Math.random() < 0.5 ? -1 : 1, m = t.add(M(G.ball(rnd(0.12, 0.26)), ['#b9692f', '#f4f1e6', '#d7263d', '#6fbf4b'][Math.floor(rnd(4))]), s * 3, 2.3, 0.6); t.toss(m, [-s * rnd(6, 10), rnd(1, 4), 0], { life: 5, r: 0.12 }); t.fx('splat'); if (Math.random() < 0.4) t.goo(['#b9692f', '#f4f1e6', '#d7263d'][Math.floor(rnd(3))], 1); if (v > 0.5 && !said) { said = true; void t.say('g3'); } } } }); await t.until(() => !t.talking); for (const a of [l, d]) { a.trembling = 0; a.mood('bored'); } await t.say('p1'); d.mood('happy'); await t.say('d2'); t.fx('boing'); await t.move(g, { x: 2, y: 3.4 }, 0.4, 'out'); await t.move(g, { y: 1.3 }, 0.3, 'in'); t.splat(2, 2.2, 1.3, '#9a5a2a', 26, 6); t.goo('#9a5a2a', 8); void pot; await t.say('g4'); await t.end('Everyone agreed. It needed salt.', 'ARGUMENTS WON: ALL OF THEM');
  },
};

const notebook: Toon = {
  id: 'grandmas-notebook', title: 'Grandma’s Notebook', series: 'The Government', news: N.crypto,
  blurb: 'Every password on Earth is broken. Except the ones in Grandma’s drawer.',
  vo: {
    b1: `brick|panicking|Breaking! Every password in the world has been cracked! Mine was hair!`,
    t1: `tort|grave|We need the most secure computer... on Earth.`,
    d1: `dot|knitting|Mine are in the notebook, hon. Under the coupons.`,
    z1: `zane|awed|It's air-gapped. It has a kitten on it.`,
    a0: `dot|unmoved|I've got a million dollars, sweetie. It's in the freezer.`,
    a1: `dot|chuckling|You can't hack a drawer that sticks.`,
    a2: `dot|warm|Well, since you asked. The password is Mittens. The hint is also Mittens.`,
    g1: `gippy|sweating, defeated|I've tried nine trillion combinations! It's stuck on the oven mitt!`,
    t2: `tort|reverent salute|Ma'am. The nation... needs your drawer.`,
    d2: `dot|bright|Fine. But take your shoes off at the war room.`,
    m1: `santa|deep, secretive cat|I have told no one.`,
  },
  async play(t) {
    t.scenery({ wall: '#e0b6c4', pattern: 'dots', floor: '#a97b52' }); const dw = t.add(grp(M(G.box(3, 2.1, 1.2, 0.06), '#a9673c', { at: [0, 1.05, 0] }), ...[0, 1, 2].map(i => M(G.box(2.7, 0.56, 0.1, 0.03), '#c58350', { at: [0, 0.4 + i * 0.64, 0.62] })), ...[0, 1, 2].map(i => M(G.ball(0.09), YEL, { at: [0, 0.4 + i * 0.64, 0.74] }))), 3.2, 0, -0.4), d = t.add(dot(), 0.9, 0, 0.8).mood('happy'); d.body.add(M(G.ball(0.3), PNK, { at: [0.2, 1, 0.8] })); t.fx('alarm'); const b = t.add(brick().size(0.9), -7, 0, 0.2).mood('scared'); await t.walk(b, -5.1, 5); await t.say('b1'); const s = t.add(tort().size(0.95), -8, 0, 1).mood('sad'); await t.walk(s, -2.4, 4); await t.say('t1'); d.look(-1, 0); await t.say('d1'); const nb = t.add(grp(M(G.box(0.8, 1.05, 0.14, 0.03), PNK), label('MITTENS', { w: 0.6, h: 0.3, bg: '#fffbe8' })), 3.2, 2.7, 0); nb.children[1].position.set(0, 0.1, 0.09); t.fx('tada'); const z = t.add(zane().size(0.9), -8, 0, -0.8).mood('shock'); await t.walk(z, -3.7, 6); await t.say('z1'); t.snap(); const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['Bribe her', 'Hack the drawer', 'Ask nicely'], 'Get the notebook.', { disabled: used }); used.push(c); await t.say('a' + c); if (c === 2) t.hop(nb, 0.5); }
    const g = t.add(gippy().size(0.8), 5.3, 5, 1).mood('scared'); await t.move(g, { y: 0 }, 0.4, 'in'); g.trembling = 1; await t.mash('PULL THE DRAWER', 24, 'It sticks. It has stuck since 1998.', { time: 6, decay: 3.4, c: ORG, tick: (_, h) => { if (h) { dw.position.x = 3.2 + rnd(-0.1, 0.1); t.fx('crunch'); } } }); dw.position.x = 3.2; await t.say('g1'); g.mood('dead'); g.trembling = 0; s.mood('ok'); t.music('march'); await t.say('t2'); await t.say('d2'); t.confetti(30); const cat = alive(grp(M(G.ball(0.5), '#5a5f73', { at: [0, 0.5, 0] }), M(G.ball(0.4), '#5a5f73', { at: [0, 1.1, 0.1] }), M(G.cone(0.15, 0.3), '#5a5f73', { at: [-0.22, 1.5, 0.1] }), M(G.cone(0.15, 0.3), '#5a5f73', { at: [0.22, 1.5, 0.1] })), 'santa', '#aab4c4', { at: [0, 1.18, 0.42], r: 0.12, gap: 0.16, eye: '#d8ff7a', lid: '#5a5f73', mouthY: -0.22, mouthW: 0.34, mouthZ: 0.06 }, 1.6); t.add(cat, 4, 2.1, 0).mood('smug'); t.fx('squeak'); await t.say('m1', cat); await t.end('The drawer is now a branch of the military.', 'PASSWORD STRENGTH: MITTENS');
  },
};

const airline: Toon = {
  id: 'vibe-airlines', title: 'Vibe Airlines', series: 'Office Hours', news: N.vibes,
  blurb: 'Nobody here has read the manual. The plane compiles. You write the landing prompt.',
  vo: {
    g1: `gippy|smooth captain voice|This is your captain! I've never flown, but I've read the reviews!`,
    d1: `dale|nervous passenger|Is that... duct tape on the wing?`,
    g2: `gippy|breezy|That's a dependency!`,
    a0: `gippy|excited|Looks good to me! I didn't look!`,
    a1: `gippy|chipper|I fixed the engine by hiding the warning light!`,
    a2: `gippy|earnest|Tests pass! I deleted the ones about the ground!`,
    d2: `dale|screaming in terror|We only have one wing!`,
    g3: `gippy|soothing|That's a known issue! It's known by us!`,
    g4: `gippy|focused|Prompt received! Landing beautifully! No mistakes!`,
    y1: `gippy|astonished|I landed it! I have no idea how! Nobody touch anything!`,
    n1: `gippy|calm, from wreckage|We have arrived! In several places!`,
    d3: `dale|numb|My luggage landed better than me.`,
  },
  async play(t) {
    t.scenery({ wall: '#8fd3f2', pattern: 'hills', floor: '#6fae5a' }); const wingL = M(G.box(1.5, 0.14, 2.6, 0.05), '#cfd6e0', { at: [0.2, 0.7, 1.4] }), wingR = M(G.box(1.5, 0.14, 2.6, 0.05), '#cfd6e0', { at: [0.2, 0.7, -1.4] }), pl = t.add(new Actor('', '#fff'), -9, 3, 0); t.actors = t.actors.filter(a => a !== pl); pl.add(M(G.pill(0.95, 4.4), '#f4f7fb', { at: [0, 1, 0], rot: [0, 0, 1.571] }), M(G.box(5, 0.24, 1.86, 0.04), '#8a4bd6', { at: [-0.1, 0.72, 0], line: 0 }), M(G.slab([[0, 0], [1.1, 0], [0.2, 1.6], [-0.4, 1.6]], 0.14), '#8a4bd6', { at: [-3.1, 1.5, 0] }), wingL, wingR, M(G.tube(0.34, 0.34, 0.9), '#8894ad', { at: [0.3, 0.4, 2.1], rot: [0, 0, 1.571] }), M(G.box(0.5, 0.18, 0.4, 0.02), '#aab4c4', { at: [-0.2, 0.8, 2.3] })); const L = label('VIBE AIR', { w: 1.7, h: 0.4, bg: null, font: 'fat' }); L.position.set(-1.3, 1.32, 0.98); L.rotation.x = -0.3; pl.add(L); const g = gippy().size(0.62), d = dale().size(0.5); pl.add(g, d); t.actors.push(g, d); g.position.set(1.9, 1.35, 0.1); d.position.set(0.2, 1.1, 0); g.mood('happy'); d.mood('scared'); t.motor(50);
    let bob = true, tilt = 0; t.every(() => { if (bob) { pl.position.y = 2.2 + Math.sin(t.now * 2) * 0.25; pl.rotation.z = tilt + Math.sin(t.now * 1.3) * 0.05; } }); const cl = t.every(dt => { if (bob && Math.random() < dt * 1.3) { const c = t.add(M(G.puff(Math.floor(rnd(5))), '#fff', { scale: [1.3, 0.62, 0.7], gloss: 0 }), 11, rnd(1, 5), rnd(-4, -2.4)); void t.move(c, { x: -11 }, 3, 'line').then(() => t.gone(c)); } }); await t.move(pl, { x: 0 }, 1.4, 'out'); await t.say('g1', g); await t.say('d1', d); await t.say('g2', g); t.snap(); const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['Approve changes', 'Fix the engine', 'Run the tests'], 'You’re the co-pilot.', { disabled: used }); used.push(c); await t.say('a' + c, g); t.fx('crunch'); t.shake(0.8); t.toss(i ? wingL : pl.children[3], [rnd(-3, -1), 3, 2], { life: 6 }); tilt -= 0.1; } t.fx('alarm'); await t.say('d2', d); await t.say('g3', g);
    const pr = await t.type('land the plane. make it good.', 'Write the landing prompt.', 'land pls'); await t.card(`> ${pr}`, 1.3); await t.say('g4', g); void t.tween(2, k => { tilt = -0.2 - k * 0.12; }); const q = await t.timing('LAND', 1.1, 'In the green, if there’s time.'); cl(); bob = false; t.fx('down'); if (q > 0.6) { await t.move(pl, { y: -0.1, rz: 0 }, 0.7, 'in'); t.fx('squeak'); t.shake(1); t.confetti(50); g.mood('shock'); d.mood('dead'); await t.say('y1', g); await t.end('It worked. Do not ask it to explain.', `LANDING: ${Math.round(q * 100)}%. TESTS: DELETED.`); } else { await t.move(pl, { y: -0.6, rz: -0.6 }, 0.6, 'in'); t.boom(0, 1, 1, 1.5); t.scene.attach(g); t.scene.attach(d); pl.remove(pl.children[1]); for (const c of [...pl.children]) t.toss(c, [rnd(-6, 6), rnd(3, 8), rnd(0, 3)], { life: 14, r: 0.3 }); g.position.set(1.6, 0, 1); d.position.set(-1.8, 0, 1); g.rotation.set(0, 0, 0.2); d.rotation.set(0, 0, 0); g.mood('crazy'); d.mood('dead'); await t.wait(0.9); t.add(box('DALE', 0.8), -3.2, 0, 1); await t.say('n1', g); await t.say('d3', d); await t.end('Thank you for flying. Technically you did.', `LANDING: ${Math.round(q * 100)}%`); }
  },
};

void bag; void gpu; void phone; void tree;
export default [botclub, lobster, catbot, cups, missile, cite, phage, agi, popup, pizza, homework, race, orbit, risk, oracle, pal, dinner, notebook, airline];
