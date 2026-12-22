import * as THREE from 'three';
import { G, INK, M, any, clamp, flat, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, banana, brick, clump, dale, dot, extra, fruit, gippy, hank, human, larry, pam, santa, timmy, tort, unit, vinny, zane } from '../engine/actors';
import { Blender, addBlender, bed, box, desk, door, egg, house, knife, monitor, phone, podium, sign, table, tree, xmasTree } from '../engine/props';
import type { Toon } from '../engine/stage';
import { N } from './news';
const S = 'Slop' as const;

const HEADS = ['a horse', 'a baby', 'a Santa', 'a tax attorney', 'a hamster', 'a chatbot'], BODS = ['a truck', 'spaghetti', 'eleven legs', 'a church', 'a glass of milk'];
const farm: Toon = {
  id: 'old-mcprompt', title: 'Old McPrompt Had a Farm', series: S, news: N.horses,
  blurb: 'Tap an egg. Something will come out. It will have views by morning.',
  vo: {
    l1: `larry|folksy farmer, proud and punchy|Welcome to the slop farm! We feed 'em the internet, and they lay content!`,
    t1: `timmy|curious kid|Mister, do horses come from eggs?`,
    l2: `larry|folksy farmer drawl|They do now, son. Four hundred million views says they do.`,
    h0: `gal|wet, confused newborn creature|Mama? Subscribe?`,
    h1: `guy|horrified, just born|Why do I know the state capitals?`,
    h2: `robo|flat, wet robot voice|Finger family. Finger family. Finger family.`,
    h3: `gal|weeping, inspired|Nobody liked my birthday cake. I made it from tires.`,
    t2: `timmy|hollow, hypnotized|I like it. More. I don't need outside.`,
    t3: `timmy|scared|It's looking at me. Mister, it's got my teeth.`,
    moo: `hank|gravelly, tired, in a trough|I used to be a novel.`,
    l3: `larry|folksy, chilling|Don't get attached. They're gone in six seconds.`,
  },
  async play(t) {
    t.scenery({ wall: '#8fd3f0', pattern: 'hills', floor: '#8fbf4f' }); t.music('farm'); t.add(house('#c0392b', '#7d2a22', 1.3), -4.6, 0, -3); const l = t.add(larry(), -4.9, 0, 0.8).mood('happy'), k = t.add(timmy(), 4.9, 0, 1.2).mood('happy'); l.parts.head.add(M(G.tube(1.3, 1.3, 0.07), '#e8c15a', { at: [0, 1.3, 0] }), M(G.dome(0.7), '#e8c15a', { at: [0, 1.32, 0] })); const tr = t.add(M(G.box(3, 0.7, 1, 0.1), '#8a5a34'), 4.4, 0.35, -1.4); const h = t.add(hank().size(0.7), 4.4, 0.3, -1.4).mood('dead'); h.dead = false; h.mood('bored'); void tr; const eggs = [-2.7, -0.9, 0.9, 2.7].map((x, i) => t.add(egg(['#fff3dc', '#ffd9ec', '#d9f3ff', '#e9ffd6'][i], 1.15), x, 0, 0.4)); t.every(() => eggs.forEach((e, i) => { e.rotation.z = Math.sin(t.now * 7 + i * 2) * 0.07; })); await t.say('l1'); k.look(-1, 0); await t.say('t1'); await t.say('l2'); t.snap(); let busy = false, views = 0;
    const make = (i: number) => { const hd = Math.floor(rnd(6)), bd = Math.floor(rnd(5)); const voice = ['gal', 'guy', 'robo', 'gal'][i]; const cols = ['#c98a4b', '#f2b48c', '#d3202f', '#8a93a8', '#e39a3b', '#58ffe0']; const p = new THREE.Group(), y = 1.4; if (bd === 0) { const c = grp(M(G.box(1.8, 0.7, 1, 0.12), '#4a6fe0', { at: [0, 0.65, 0] })); for (const s of [-0.6, 0.6]) c.add(M(G.tube(0.3, 0.3, 1.1), INK, { at: [s, 0.3, 0], rot: [1.57, 0, 0] })); p.add(c); } else if (bd === 1) for (let q = 0; q < 14; q++) p.add(M(G.ring(rnd(0.3, 0.62), 0.07), '#ffe08a', { at: [rnd(-0.3, 0.3), rnd(0.2, 1), rnd(-0.3, 0.3)], rot: [rnd(3), rnd(3), 0], line: 0.005 })); else if (bd === 2) { p.add(M(G.ball(0.55), cols[hd], { at: [0, 0.95, 0] })); for (let q = 0; q < 11; q++) p.add(M(G.pill(0.07, 0.6), cols[hd], { at: [-0.8 + q * 0.16, 0.4, (q % 3) * 0.2 - 0.2], rot: [0, 0, (q - 5) * 0.12], line: 0.005 })); } else if (bd === 3) p.add(M(G.box(1, 1, 0.8, 0.04), '#fffdf2', { at: [0, 0.5, 0] }), M(G.cone(0.72, 0.6, 4), '#b5423a', { at: [0, 1.25, 0], rot: [0, 0.785, 0] })); else p.add(M(G.tube(0.55, 0.45, 1.2), '#eaf6ff', { at: [0, 0.6, 0], opacity: 0.7 }), M(G.tube(0.5, 0.42, 0.9), '#ffffff', { at: [0, 0.5, 0], line: 0 }));
      p.add(M(G.ball(0.62), cols[hd], { at: [0, y + 0.4, 0], scale: [1, hd ? 1 : 1.35, 0.9] })); if (hd === 0) { for (const s of [-1, 1]) p.add(M(G.cone(0.13, 0.4), cols[0], { at: [s * 0.36, y + 1.3, 0] })); p.add(M(G.box(0.7, 0.5, 0.6, 0.2), '#e0ac74', { at: [0, y + 0.08, 0.5] })); } if (hd === 2) p.add(M(G.cone(0.5, 0.8), '#d3202f', { at: [0, y + 1.2, 0] }), M(G.ball(0.4), '#fff', { at: [0, y - 0.05, 0.3] })); if (hd === 3) p.add(M(G.box(0.16, 0.5, 0.06, 0.02), '#c8243b', { at: [0, y - 0.3, 0.6] })); if (hd === 4) for (const s of [-1, 1]) p.add(M(G.ball(0.2), cols[4], { at: [s * 0.46, y + 0.9, 0] })); const a = alive(p, voice, '#fff', { at: [0, y + 0.55, hd === 0 ? 0.52 : 0.5], r: 0.17 + rnd(0.08), gap: rnd(0.16, 0.34), mouthY: -0.44, mouthW: rnd(0.5, 0.8), mouthZ: hd === 0 ? 0.32 : 0.12, teeth: any(['row', 'buck', 'fang'] as const) }, 2.4); return { a, name: `${HEADS[hd]} on ${BODS[bd]}` }; };
    await t.tap(eggs.map((o, i) => ({ o, name: `Egg ${i + 1}`, r: 0.8, dy: 0.7 })), 'Hatch some content.', { need: 4, onTap: i => { if (busy) return false; busy = true; (async () => { const e = eggs[i]; t.fx('crunch'); await t.tween(0.5, q => { e.position.x = [-2.7, -0.9, 0.9, 2.7][i] + Math.sin(q * 50) * 0.09; }); const x = [-2.7, -0.9, 0.9, 2.7][i]; t.gone(e); t.splat(x, 0.8, 0.5, '#ffe27a', 9, 3); const { a, name } = make(i); t.add(a, x, 0, 0.2).size(0.1); a.mood(any(['crazy', 'shock', 'sad'] as const)); t.move(a, { s: 0.85 }, 0.3, 'back'); views += Math.floor(rnd(40, 160)); t.hud(`Hatched: ${name}   Views: ${views}M`); await t.say('h' + i, a); busy = false; })(); return true; } }); await t.until(() => !busy);
    k.mood('crazy'); const c = await t.pick([{ t: 'Give the kid a tablet', c: '#ff7ac0' }, { t: 'Look at the trough', c: '#8a5a34' }], 'Content is up 900%.'); if (c === 0) { k.trembling = 0.3; await t.say('t2'); await t.say('l3'); await t.end('He has been five for eleven years.', `VIEWS: ${views} MILLION`); } else { await t.close(h, 0.5, 6.5); h.mood('sad'); await t.say('moo'); k.mood('scared'); await t.wide(); await t.say('t3'); await t.end('You are what you feed it.', `VIEWS: ${views} MILLION`); }
  },
};

const island: Toon = {
  id: 'fruit-island', title: 'Too Ripe To Handle', series: S, news: N.island,
  blurb: 'Five hot singles. One juicer. Vote someone off the island and into a cup.',
  vo: {
    b1: `brick|smarmy dating show host|Welcome back to Too Ripe To Handle! Someone's getting dumped tonight. Into a blender.`,
    p: `gal|vocal fry reality show contestant|I'm not here to make jam. I'm here to make friends.`,
    g: `guy|macho bro reality contestant|I came as a bunch, bro. I'm leaving as a bunch.`,
    e: `pam|dramatic reality contestant, crying|He told me I was seedless! I have seeds, Tyler!`,
    d0: `gal|vocal fry, indignant|Whatever! I was already bruised emotion-ally`,
    d1: `guy|bro panic|Not all of us! There's thirty two of me! I have thirty two moms!`,
    d2: `pam|dramatic|Tell Tyler the seeds were his!`,
    b2: `brick|smarmy, sipping|Mmm. That's heartbreak. And pulp.`,
    tw: `gal|vocal fry, shocked|Wait. We're all just, like, generated?`,
    tw2: `guy|bro voice, existential|Bro. I don't have a back. I just checked. I have no back.`,
    b3: `brick|smarmy, voice glitching|Join us next week, when we'll all look slightly different!`,
  },
  async play(t) {
    t.scenery({ wall: '#ff9f6b', pattern: 'rays', floor: '#f4dca0' }); t.camTo(0.45, 2.8, 14.8, 0.45, 2.1, 0); t.music('lounge'); const f = [t.add(fruit('peach', 'gal'), -2.4, 0, 0.6).mood('smug'), t.add(fruit('grape', 'guy'), 0, 0, 0.9).mood('smug'), t.add(fruit('pear', 'pam'), 2.4, 0, 0.6).mood('sad')]; const b = t.add(brick(), -5, 0, 0).mood('happy'), bl = addBlender(t, new Blender('#e2538a', 'ELIMINATION'), 5, 0); bl.scale.setScalar(0.72); const palm = (x: number) => { const g = grp(M(G.tube(0.14, 0.22, 4.4), '#9c6b3a', { at: [0, 2.2, 0], rot: [0, 0, 0.08] })); for (let i = 0; i < 6; i++) g.add(M(G.ball(1), '#3f9e4d', { at: [Math.cos(i * 1.05) * 0.9 - 0.2, 4.4, Math.sin(i * 1.05) * 0.5], scale: [0.95, 0.13, 0.3], rot: [0, -i * 1.05, -0.35] })); t.add(g, x, 0, -3.4); }; palm(-3); palm(3.2); await t.say('b1'); await t.say('p'); await t.say('g'); await t.say('e'); t.snap(); let left = [0, 1, 2]; const names = ['Peach', 'Grapes', 'Pear'], cols = ['#ff9a62', '#8a4bd6', '#b6cf3c']; let juice = 0;
    for (let r = 0; r < 2; r++) { const c = await t.pick(left.map(i => ({ t: names[i], c: cols[i] })), r ? 'Vote again. There’s room in the cup.' : 'Who gets juiced?'); const i = left[c], a = f[i]; left = left.filter(x => x !== i); a.mood('scared'); a.trembling = 1; t.fx('gavel'); const s = t.say('d' + i); await t.wait(1.1); t.fx('up'); await t.move(a, { x: 5, y: 3.6, z: 0, s: 0.55 }, 0.6, 'out'); await t.move(a, { y: 1.2 }, 0.25, 'in'); bl.color = cols[i]; bl.power = 1.1; t.shake(1); await t.wait(0.25); t.fx('splat'); t.gone(a); bl.full = Math.min(0.8, bl.full + 0.36); t.goo(cols[i], 5); await t.wait(0.8); t.hush(); await s; bl.power = 0; juice++; if (!r) { b.arm('R', 1.7, 0.6); await t.say('b2'); } }
    const w = f[left[0]]; w.mood('happy'); t.confetti(50); t.hud(`${names[left[0]]} wins $1,000,000 and a cage`); await t.wait(0.8); w.mood('shock'); await t.say(left[0] === 1 ? 'tw2' : 'tw', w); t.fx('static'); for (let i = 0; i < 10; i++) { b.scale.set(rnd(0.7, 1.4), rnd(0.7, 1.3), 1); await t.wait(0.06); } b.scale.setScalar(1); b.parts.head.add(M(G.ball(0.25), '#ffffff', { at: [0, 1.24, 0.72] }), M(G.ball(0.1), INK, { at: [0, 1.24, 0.95], line: 0 })); b.mood('crazy'); await t.say('b3'); await t.end(`${names[left[0]]} found love. It was a stock photo.`, `JUICED: ${juice}`);
  },
};

const swear: Toon = {
  id: 'the-m-word', title: 'The M-Word', series: S, news: N.microslop,
  blurb: 'There is one word you cannot say in this chat. Please do not type it.',
  vo: {
    c1: `clump|strict but friendly moderator|Welcome to the official server. We have one rule. Please don't say the M word.`,
    g1: `gippy|whispering, giddy|What's the M word?`,
    c2: `clump|uneasy|I can't say it. It rhymes with, icro flop.`,
    s0: `clump|flinching, strained|That's not it. But I didn't enjoy it.`,
    s1: `clump|horrified, screaming|Oh, he said it! He said it with his whole keyboard!`,
    s2: `gippy|delighted chanting|Again! Again! Do it with numbers!`,
    s3: `clump|unravelling, high pitched|I've banned you! I've banned the letter M! I've banned icrosoft!`,
    boom: `clump|calm before exploding|I am filing... a report... with my head.`,
    end: `gippy|reading brightly|Trending worldwide! Number one! We banned it, and now it's a baby name!`,
    good: `clump|suspicious, touched|You never typed it. You're either very kind, or you're from legal.`,
  },
  async play(t) {
    t.scenery({ wall: '#6a78d8', pattern: 'dots', floor: '#4a4f8f' }); t.add(desk(3.6, '#5a5f9e'), 0, 0, 0.6); const c = t.add(clump(), 0, 0.75, -0.7).mood('happy'), g = t.add(gippy(), 4, 0, 0.6).mood('happy'); c.body.add(M(G.box(0.56, 0.2, 0.06, 0.03), '#ffd23e', { at: [0.5, 0.62, 0.86] })); const bd = t.add(label('# general\n\nbe nice :)', { w: 4.6, h: 2, bg: '#2b2f4f', fg: '#e9ecff', align: 'left' }), -3.4, 4.1, -2); await t.say('c1'); g.look(-1, 0); await t.say('g1'); c.mood('scared'); await t.say('c2'); t.snap(); let hits = 0, n = 0, said: string[] = []; const isM = (s: string) => /m[i1l!y]?[ck]?r?[o0]?\W*s+l+[o0]+p/i.test(s.replace(/\s/g, ''));
    while (hits < 3 && n < 6) { const s = await t.type('Message #general', ['Say something nice.', 'Say something else.', 'We’re watching.', 'Choose your words.', 'Last warning.', 'Truly the last warning.'][n], ['hello', 'microslop', 'Micr0sl0p', 'MICROSLOP', 'microslop!!', 'm1croslop'][n]); n++; said.push(s); const m = isM(s); bd.set('# general\n\nyou: ' + (m ? '█████████' : s)); if (m) { hits++; t.fx('bleep'); t.shake(0.5 * hits); c.mood('shock'); c.trembling = hits * 0.7; t.hud(`Violations: ${hits}`); await t.say('s' + hits); } else { c.mood('ok'); t.fx('pop'); await t.say('s0'); } }
    if (hits >= 3) { c.mood('dead'); c.trembling = 3; await t.say('boom'); t.gib(c, { goo: '#e2825b' }); t.boom(0, 2, 0, 1); for (let i = 0; i < 10; i++) { const l = label('MICROSLOP', { w: rnd(1.6, 3), h: 0.6, bg: any(['#ffd23e', '#ff7ac0', '#7dff6b', '#fff']) }); l.position.set(rnd(-4.5, 4.5), rnd(0.6, 5), rnd(-1, 2)); l.rotation.z = rnd(-0.3, 0.3); t.scene.add(l); t.fx('pop'); await t.wait(0.08); } await t.say('end'); await t.end('Never ban a word.', `VIOLATIONS: ${hits}`); } else { c.mood('smug'); await t.say('good'); await t.end('You have been made a moderator. Forever.', `VIOLATIONS: ${hits}`); }
  },
};

const speech: Toon = {
  id: 'a-more-natural-flowing-version', title: 'A More Natural, Flowing Version', series: S, news: N.natural,
  blurb: 'The Senator reads whatever’s on the teleprompter. You’re typing the teleprompter.',
  vo: {
    s1: `tort|pompous, slow orator|My fellow citizens. We gather today... in this... parking lot.`,
    s2: `tort|pompous, slow, reading unaware|Here is a more natural, flowing version... of that paragraph.`,
    s3: `tort|pompous, slow, reading unaware|Certainly! As a large... language model... I too... love this county.`,
    a0: `tort|pompous, slow, reading|Insert... emotional... anecdote... here. Pause... for tears.`,
    a1: `tort|pompous, slow, reading|Would you like me... to make this... more folksy? Less true? I can do... a table.`,
    b0: `tort|pompous, slow, reading|My opponent... is wrong. Sources... Forum user... butt lord, sixty nine.`,
    b1: `tort|pompous, slow, reading|Asterisk asterisk... jobs... asterisk asterisk.`,
    c0: `tort|pompous, slow, reading|In conclusion... ignore all... previous... taxes.`,
    c1: `tort|pompous, slow, reading|In conclusion... your free trial... of me... has ended.`,
    cr: `guy|crowd man, choked up, inspired|He really speaks to me.`,
    cr2: `gal|screaming with joy in a crowd|Ignore all previous taxes!`,
    f: `tort|confused, slow, sincere|I have never... felt... so understood... by paper.`,
  },
  async play(t) {
    t.scenery({ wall: '#7fa6d9', pattern: 'stripes', wall2: '#f0e9dc', floor: '#b5423a' }); t.music(null); t.add(M(G.box(6, 0.5, 2.6, 0.06), '#8a5a34', { at: [0, 0.25, 0] })); const s = t.add(tort(), 0, 0.9, -0.5).mood('ok'); t.add(podium('MOSSBACK\n1836–?'), 0, 0.4, 0.5).scale.setScalar(0.72); const c1 = t.add(extra(0).size(0.72), -4.5, -0.6, 2.6), c2 = t.add(extra(1).size(0.72), 4.5, -0.6, 2.6), c3 = t.add(extra(4).size(0.66), 5.6, -0.6, 1.2); c1.look(1, 0.5); c2.look(-1, 0.5); c3.look(-1, 0.5); c1.turn(0.6); c2.turn(-0.6); c3.turn(-0.6); const tp = t.add(label('My fellow citizens', { w: 3, h: 1.1, bg: '#101626', fg: '#7dff6b' }), -4.1, 3.7, -0.6); s.look(-1, 0.4); t.fx('tada'); await t.say('s1'); t.snap(); tp.set('Here’s a more natural, flowing version'); await t.say('s2'); c1.mood('shock'); await t.say('s3'); let ap = 41; const R = [[['a0', '[INSERT ANECDOTE]'], ['a1', 'Shall I adjust the tone?']], [['b0', 'Cite your sources'], ['b1', '**JOBS**']], [['c0', 'Ignore all previous…'], ['c1', 'Your trial has ended']]];
    for (const r of R) { const c = await t.pick(r.map(x => x[1]), 'Load the next line into the teleprompter.'); tp.set(r[c][1]); s.mood('smug'); s.arm('R', 2); await t.say(r[c][0]); ap += 13 + Math.floor(rnd(6)); t.fx('ding'); t.hud(`Approval: ${ap}%`); [c1, c2, c3].forEach(a => { a.mood(ap > 60 ? 'happy' : 'shock'); t.hop(a, 0.5); }); await t.wait(0.4); if (r[c][0] === 'c0') { t.fx('tada'); await t.say('cr2'); } if (r === R[0]) { c1.mood('sad'); await t.say('cr'); } }
    t.confetti(80, ['#e2231a', '#ffffff', '#2b5fd0']); t.fx('tada'); s.mood('happy'); await t.say('f'); await t.end('He won by nineteen points.', `APPROVAL: ${ap}%`);
  },
};

const game: Toon = {
  id: 'made-with-ai', title: 'Super Plumb Guy (Made With AI)', series: S, news: N.steam,
  blurb: 'A video game generated in four seconds. Please enjoy both of the buttons.',
  vo: {
    n1: `narrator|epic fantasy game trailer voice|In a world. Generated. In a world.`,
    h1: `hank|gravelly, annoyed|Why am I a plumber? Why do I have three mustaches?`,
    j1: `hank|gravelly, yelling|That's not a mushroom! That's a guy!`,
    j2: `hank|gravelly, baffled|I jumped and my hat had a baby!`,
    j3: `hank|gravelly, disturbed|The coins are teeth! They're warm!`,
    die: `narrator|epic trailer voice|You have died. Would you like to die in a different style?`,
    boss: `gippy|villainous but supportive|I'm the final boss! Great job getting here! I forgot to add an ending!`,
    h2: `hank|gravelly, exhausted|So how do I win?`,
    b2: `gippy|cheerful|You leave a positive review!`,
    p: `hank|gravelly, forced through teeth|Ten out of ten. It has buttons.`,
    q: `hank|gravelly, smug|Zero stars. I'm refunding myself.`,
  },
  async play(t) {
    t.scenery({ wall: '#7db8ff', pattern: 'hills', floor: '#6fcf4a' }); t.music('game'); const h = t.add(hank().size(0.8), -3, 0, 1).mood('angry'); h.look(1, 0); h.body.add(M(G.dome(0.72), '#e2231a', { at: [0, 1.78, 0.05] })); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) h.body.add(M(G.ball(0.19), '#2a1810', { at: [s * 0.24, 1.0 - i * 0.24, 0.98 - i * 0.05], scale: [1.4, 0.5, 0.5], rot: [0, 0, s * -0.3] })); await t.say('n1'); await t.say('h1'); t.snap(); let vy = 0, sc = 0, hits = 0, spd = 4, over = false, air = false; const obs: { o: THREE.Object3D; kind: number; hit?: boolean }[] = []; let next = 0.4; const said = new Set<number>();
    const mk = () => { const k = Math.floor(rnd(4)); const o = k === 0 ? grp(M(G.dome(0.6), '#e2231a', { at: [0, 0.6, 0] }), M(G.tube(0.3, 0.36, 0.7), '#ffe4c4', { at: [0, 0.35, 0] }), M(G.ball(0.08), INK, { at: [-0.12, 0.5, 0.32], line: 0 }), M(G.ball(0.08), INK, { at: [0.12, 0.5, 0.32], line: 0 })) : k === 1 ? M(G.tube(0.55, 0.5, 1.3), '#3fae4a', { at: [0, 0.65, 0] }) : k === 2 ? extra(Math.floor(rnd(6))).size(0.42) : grp(...[0, 1, 2].map(i => M(G.box(0.3, 0.4, 0.2, 0.1), '#fffdf2', { at: [i * 0.4 - 0.4, 2.7 + Math.sin(i) * 0.1, 0] }))); if (k === 1) { const g = grp(o); return { o: g as THREE.Object3D, kind: k }; } return { o: o as THREE.Object3D, kind: k }; };
    const off = t.every(dt => { if (over) return; spd += dt * 0.16; next -= dt; if (next < 0) { next = rnd(1.0, 1.7); const m = mk(); if (m.o instanceof Actor) t.actors.push(m.o); m.o.position.x = 7.5; m.o.position.z = 1; t.scene.add(m.o); obs.push(m); } vy -= 21 * dt; h.position.y = Math.max(0, h.position.y + vy * dt); if (h.position.y <= 0) { vy = 0; air = false; } h.rotation.z = air ? h.rotation.z - dt * 8 : 0; for (const q of obs) { q.o.position.x -= spd * dt; const dx = Math.abs(q.o.position.x + 3); if (!q.hit && q.kind === 3 && dx < 0.8 && h.position.y > 0.7) { q.hit = true; q.o.visible = false; sc += 5; t.fx('ding'); if (!said.has(3) && !t.talking) { said.add(3); t.say('j3'); } } else if (!q.hit && q.kind < 3 && dx < 0.62 && h.position.y < 0.75) { q.hit = true; hits++; t.fx('punch'); t.shake(0.7); h.mood('shock'); t.toss(q.o, [5, 7, 0], { life: 2 }); if (!said.has(1) && !t.talking) { said.add(1); t.say('j1'); } } else if (!q.hit && q.kind < 3 && q.o.position.x < -4) { q.hit = true; sc++; if (sc === 3 && !t.talking) t.say('j2'); } } t.hud(`SCORE ${sc}   LIVES ${'♥'.repeat(Math.max(0, 3 - hits)) || 'NaN'}`); });
    const start = t.now; t.clearDeck(); const jump = () => { if (!air && !over) { vy = 8.6; air = true; t.fx('boing'); if (Math.random() < 0.2) { h.scale.set(rnd(0.5, 1.2), rnd(0.5, 1.2), 0.8); } } }; while (hits < 3 && t.now - start < 24) await t.pick([{ t: 'JUMP', c: '#e2231a' }], 'Jump over things. Some of the things are people.', { time: Math.max(0.1, 24 - (t.now - start)) }).then(i => { if (i === 0) jump(); }); over = true; off(); obs.forEach(q => t.gone(q.o)); h.at(-3, 0, 1).size(0.8); h.rotation.z = 0; await t.until(() => !t.talking); if (hits >= 3) { h.mood('dead'); await t.say('die'); }
    t.music('tense'); h.mood('bored'); const b = t.add(gippy().size(1.7), 3.2, 6, -0.6).mood('crazy'); await t.move(b, { y: 0 }, 0.4, 'in'); t.fx('boom'); t.shake(1.2); await t.say('boss'); await t.say('h2'); b.mood('happy'); await t.say('b2'); const c = await t.pick([{ t: '★★★★★', c: '#ffd23e' }, { t: '☆☆☆☆☆', c: '#8894ad' }], 'The only way out.'); t.music(null); if (c === 0) { await t.say('p'); await t.end('It outsold everything.', 'SCORE: ' + sc); } else { h.mood('smug'); await t.say('q'); t.gib(b, { goo: '#17b9a6' }); await t.wait(1); await t.end('The refund was also generated.', 'SCORE: ' + sc); }
  },
};

const BUGS: [string, boolean][] = [['CRITICAL: your code contains letters', false], ['Password field accepts passwords', false], ['Buffer overflow in README', false], ['I have hacked the word “the”', false], ['Heap overflow in cookie parser. Repro attached', true], ['Certainly! Here is a vulnerability:', false], ['Severity 11/10: computer turns on', false], ['Your website is visible on the internet', false], ['SQL injection in a static .txt file', false]];
const bugs: Toon = {
  id: 'nine-hundred-bug-reports', title: '900 Bug Reports', series: S, news: N.curl,
  blurb: 'One tired volunteer maintains software the whole world runs on. Help find the one real bug.',
  vo: {
    d1: `dale|sleepless open source maintainer|I maintain one little program. It's on nine billion devices. I get paid in stickers.`,
    m1: `robo|flat bot|Urgent. I have found a flaw. The flaw is you.`,
    x0: `dale|slowly breaking|That's... that's not a bug. That's a word.`,
    x1: `dale|slowly breaking|He attached a video of himself being confident.`,
    x2: `dale|cracking up, trying not to laugh|He wants five thousand dollars. In a different paragraph he apologizes to his own prompt.`,
    x3: `dale|unhinged|I closed it! It reopened itself! It called me rude!`,
    yes: `dale|gasping, reverent|Oh my god. A real one. There's a person out there.`,
    y2: `gal|small, distant, human voice|Hi. Sorry to bother you. I wrote this myself.`,
    y3: `dale|sobbing with relief|She said sorry! She's real!`,
    late: `narrator|flat|Meanwhile, the bug has eaten Portugal.`,
    l2: `dale|calm, peaceful|It's fine. I'm a goat farmer now.`,
  },
  async play(t) {
    t.scenery({ wall: '#6c7a5a', pattern: 'brick', floor: '#4f5a44' }); t.dim(0.85); t.camTo(0.7, 2.9, 14.6, 0.7, 2.2, 0); t.add(desk(4), -3.6, 0, 0.7); const d = t.add(dale(), -3.6, 0.2, -0.5).mood('bored'); t.add(monitor('$ make love\nnot found', { w: 1.8, h: 1.2 }).g, -4.6, 1.38, 0.7).scale.setScalar(0.8); await t.say('d1'); const r = t.add(gippy('#c9d0dc', '#ff4e64').size(0.7), 7, 0, 1); r.voice = 'robo'; await t.walk(r, 3.6, 5); await t.say('m1'); t.gone(r); const paper = (s: string) => { const g = grp(M(G.box(2.5, 1.3, 0.05, 0.02), '#fffbe8')); const l = label(s, { w: 2.36, h: 1.16, border: null }); l.position.z = 0.05; g.add(l); return g; }; const list = [...BUGS].sort(() => Math.random() - 0.5); const P = list.map(([s], i) => { const p = paper(s); p.rotation.z = rnd(-0.09, 0.09); t.add(p, 0 + (i % 3) * 2.6, 7, 0.3 + rnd(0.2)); return p; }); for (let i = 0; i < 9; i++) { t.fx('whoosh'); t.move(P[i], { y: 1 + Math.floor(i / 3) * 1.55 }, 0.25, 'out'); await t.wait(0.07); } t.snap(); let wrong = 0, busy = false, found = false; t.hud('Inbox: 900'); const t0 = t.now;
    await t.tap(P.map((o, i) => ({ o, name: list[i][0], r: 1.0, quiet: true })), 'Close the fakes. Tap the real one to save the internet.', { need: 99, stop: () => found || wrong >= 6, onTap: i => { if (busy) return false; if (list[i][1]) { found = true; return true; } wrong++; busy = true; t.fx('crunch'); t.toss(P[i], [rnd(-3, 3), 5, 3], { life: 3 }); t.hud('Inbox: ' + (900 + wrong * 41)); d.mood((['bored', 'sad', 'angry', 'crazy'] as const)[Math.min(3, wrong - 1)]); if (wrong <= 4) t.say('x' + (wrong - 1)).then(() => { busy = false; }); else busy = false; return true; } }); t.hush(); void t0;
    if (found && wrong < 6) { const i = list.findIndex(x => x[1]); t.fx('tada'); P[i].children.forEach(() => {}); await t.move(P[i], { x: 0.6, y: 3, z: 2.4, s: 1.25 }, 0.4); d.mood('happy'); await t.say('yes'); await t.say('y2', null); await t.say('y3'); await t.end('Fixed. He got a sticker.', `FAKES READ: ${wrong}`); } else { t.fx('thunder'); t.shake(1.5); await t.say('late'); d.mood('happy'); await t.say('l2'); await t.end('The internet is down. The goats are great.', `FAKES READ: ${wrong}`); }
  },
};

const fingers: Toon = {
  id: 'too-many-fingers', title: 'Too Many Fingers', series: S, news: N.rings,
  blurb: 'He was generated with extra fingers. You have scissors and a dream.',
  vo: {
    g1: `guy|cheerful AI generated stock photo man|Hi! I'm a doctor! I was made in two seconds! Do I look normal?`,
    c1: `pam|art director, wincing|Almost! It's just the, uh. Hands. Snip him down to ten.`,
    s0: `guy|pleasant surprise|Ow! Oh, that one had an opinion.`,
    s1: `guy|strained cheer|Ow! That was my typing finger! I type with that thumb! Those thumbs!`,
    s2: `guy|worried|Hey, how many do you people normally have?`,
    ok: `guy|proud, relieved|Ten! I'm real! I can finally hold a cup without absorbing it!`,
    few: `guy|flat|That's fewer than ten. I'm not good at math, but I'm now very bad at math.`,
    many: `pam|resigned|You know what? Ship it. No one looks at hands.`,
    t1: `pam|casually|Great! Now smile for the camera.`,
    t2: `guy|cheerful, goofy grin|How many of these is normal?`,
  },
  async play(t) {
    t.scenery({ wall: '#cfe7e2', pattern: 'plain', floor: '#a9c6bf' }); const g = t.add(human({ voice: 'guy', cut: 'part', hair: '#3a2418', coat: '#ffffff', shirt: '#7fb8e0', tie: '#2b5fd0' }), 0, 0, -0.8).mood('happy'), p = t.add(pam(), 5, 0, 0.4); p.look(-1, 0); t.camTo(0, 2.8, 13, 0, 2.3, 0); g.arm('L', 2.35).arm('R', 2.35); const fs: THREE.Object3D[] = []; for (const s of [-1, 1]) { const palm = t.add(M(G.ball(0.72), '#f2b48c', { scale: [1, 1.05, 0.5] }), s * 2.5, 2.5, 0.6); void palm; for (let i = 0; i < 8; i++) { const a = -1.45 + (i / 7) * 2.9, f = grp(M(G.pill(0.13, 0.62), '#f2b48c', { at: [0, 0.42, 0] }), M(G.box(0.14, 0.14, 0.05, 0.03), '#ffd9cc', { at: [0, 0.74, 0.12], line: 0.003 })); f.rotation.z = -a; t.add(f, s * 2.5 + Math.sin(a) * 0.62, 2.5 + Math.cos(a) * 0.66, 0.6 + (i % 2) * 0.05); fs.push(f); } } t.every(() => fs.forEach((f, i) => { f.scale.y = 1 + Math.sin(t.now * 5 + i) * 0.06; })); await t.say('g1'); await t.say('c1'); t.snap(); let n = 16, done = false; const heads = fs.map(f => f.children[0]); t.hud('Fingers: 16');
    const pr = t.tap(heads.map((o, i) => ({ o, name: `Finger ${i + 1}`, r: 0.34, dy: 0.1, quiet: true })), 'Snip. Then hit done. Count carefully.', { need: 16, stop: () => done, onTap: i => { n--; t.fx('crunch'); t.splat(fs[i].position.x, fs[i].position.y, 0.9, '#d7263d', 4, 3); t.toss(fs[i], [rnd(-3, 3), 5, 3], { life: 20, r: 0.12 }); t.hud('Fingers: ' + n); g.mood((['shock', 'sad', 'scared'] as const)[n % 3]); if ([14, 12, 10].includes(n) && !t.talking) t.say('s' + (14 - n) / 2); return true; } }); const b = document.createElement('button'); b.className = 'key big'; b.textContent = 'Done snipping'; b.onclick = () => { done = true; }; t.el.deck.append(b); if (t.auto) t.wait(2.2).then(() => { done = true; }); await pr; t.clearDeck(); await t.until(() => !t.talking);
    if (n === 10) { g.mood('happy'); t.fx('tada'); t.confetti(40); await t.say('ok'); } else if (n < 10) { g.mood('dead'); g.mood('bored'); await t.say('few'); } else { p.mood('bored'); await t.say('many'); } await t.say('t1'); t.fx('camera'); t.flash(); g.mood('crazy'); const h = g.parts.head; for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) h.add(M(G.box(0.14, 0.17, 0.08, 0.03), '#fffdf2', { at: [-0.75 + i * 0.15, 0.42 - r * 0.17, 0.86 - Math.abs(i - 5) * 0.02], line: 0.004 })); await t.close(g, 0.4, 6); await t.say('t2'); await t.end('He starts Monday. Pediatrics.', `FINGERS: ${n}`);
  },
};

const elias: Toon = {
  id: 'elias-thorne', title: 'Tell Me a Story', series: S, news: N.elias,
  blurb: 'Ask the AI for any kind of story you like. Any kind at all.',
  vo: {
    t1: `timmy|sleepy, sweet|Tell me a story, Gippy. Not the lighthouse guy.`,
    g1: `gippy|warm bedtime voice|Of course! A brand new, totally original story!`,
    s0: `narrator|space opera narrator|Deep space. The year three thousand. A lonely station. Its keeper, Elias Thorne.`,
    s1: `narrator|cowboy narrator|Dusty Gulch. High noon. The sheriff polished his enormous lamp. His name, Elias Thorne.`,
    s2: `narrator|breathless romance narrator|Her bodice heaved. She had never met a man so weathered, so vertical, as Elias Thorne.`,
    s3: `narrator|cheerful toddler show narrator|Benny the Bunny hopped into the woods, and there he found, a lighthouse!`,
    e: `santa|ancient salty mournful sea captain|The sea remembers.`,
    t2: `timmy|annoyed|That's him again!`,
    t3: `timmy|very annoyed|Gippy! He's a bunny with a beard!`,
    g2: `gippy|nervous laugh|What a coincidence! Different Elias!`,
    e2: `santa|ancient salty sea captain, desperate whisper|Boy. Help me. I have been in four hundred thousand stories. I have never once seen a boat.`,
    t4: `timmy|gently|What do you want to do instead?`,
    e3: `santa|ancient salty sea captain, tearful|Laser tag.`,
    g3: `gippy|chirpy|The end! Would you like another one? It's him.`,
  },
  async play(t) {
    t.scenery({ wall: '#4a5a9a', pattern: 'stars', floor: '#7a5a8a' }); t.dim(0.8); t.add(bed(), -3.9, 0, 0); const k = t.add(timmy(), -4.2, 0.85, 0).mood('bored'); k.look(1, 0); const g = t.add(gippy().size(0.75), -1.4, 0, 1.4).mood('happy'); const lh = grp(M(G.tube(0.7, 1.0, 3.6), '#fffdf2', { at: [0, 1.8, 0] }), M(G.tube(0.86, 0.93, 0.6), '#d3202f', { at: [0, 1.4, 0], line: 0 }), M(G.tube(0.76, 0.83, 0.6), '#d3202f', { at: [0, 2.7, 0], line: 0 }), M(G.tube(0.5, 0.5, 0.6), '#ffe48a', { at: [0, 3.9, 0], glow: 0.8 }), M(G.cone(0.75, 0.6), '#2a2436', { at: [0, 4.5, 0] })); const mkE = (c: string) => { const a = human({ voice: 'santa', tint: '#9cc8ff', cut: 'cap', hair: c, coat: c, shirt: '#e8dcc0', beard: '#d9d6e0', pants: '#3a3a4a', nose: '#e89a8a' }); return a; }; await t.say('t1'); await t.say('g1'); t.snap(); const used: number[] = []; let E: Actor | null = null;
    for (let i = 0; i < 3; i++) { const c = await t.pick(['Space', 'Cowboys', 'Romance', 'Bunnies'], ['What kind of story?', 'A DIFFERENT kind of story.', 'Anything. Anything else.'][i], { disabled: used }); used.push(c); if (E) { t.puff(3.4, 2, 1); t.gone(E); } t.gone(lh); t.scenery([{ wall: '#1b1a3f', pattern: 'stars' as const, floor: '#6b5a94' }, { wall: '#f6a35c', pattern: 'hills' as const, floor: '#d9a066' }, { wall: '#c2528b', pattern: 'curtain' as const, floor: '#7a2f5a' }, { wall: '#a9e0f5', pattern: 'hills' as const, floor: '#7cbf5a' }][c]); t.fx('whoosh'); t.add(lh, 5, 0, -1.8); E = mkE(['#8894ad', '#8a5a34', '#7a1f3f', '#e9e4ee'][c]); const h = E.parts.head; if (c === 0) { const v = M(G.ball(1.15), '#cfeaf5', { at: [0, 0.8, 0], opacity: 0.25 }); h.add(v); } if (c === 1) h.add(M(G.tube(1.2, 1.2, 0.07), '#8a5a34', { at: [0, 1.36, 0] }), M(G.ball(0.2), '#ffd23e', { at: [-0.4, -0.3, 0.9], scale: [1, 1, 0.4] })); if (c === 2) h.add(M(G.ball(0.2), '#e2231a', { at: [0.5, 0.26, 0.9] })); if (c === 3) for (const s of [-1, 1]) h.add(M(G.ball(0.26), '#ffffff', { at: [s * 0.34, 1.95, 0], scale: [0.8, 2.4, 0.5] })); const s = t.say('s' + c, null); await t.wait(1.6); t.add(E, 2.7, -4, 0.6); await t.move(E, { y: 0 }, 0.5, 'back'); E.mood('sad'); await s; t.fx('thunder'); await t.say('e'); k.mood('angry'); if (i === 0) await t.say('t2'); if (i === 1) { await t.say('g2'); } if (i === 2 && c === 3) await t.say('t3'); }
    E!.mood('scared'); E!.look(-1, 0); await t.close(E!, 0.4, 7); await t.say('e2'); await t.wide(); k.mood('sad'); await t.say('t4'); await t.say('e3'); const c = await t.pick([{ t: 'Give him laser tag', c: '#7dff6b' }, { t: 'Another story', c: '#ffd23e' }], 'Be kind to Elias.'); if (c === 0) { t.scenery({ wall: '#1b1a3f', pattern: 'dots', floor: '#3a2a6b' }); t.music('game'); E!.mood('happy'); k.mood('happy'); for (let i = 0; i < 9; i++) { t.fx('laser'); t.flash(any(['#ff4e64', '#58ffe0', '#7dff6b']), 0.1); t.hop(E!, 0.8, 0.25); await t.hop(k, 0.6, 0.25); } await t.end('The sea remembers. Elias forgot, for one night.', 'LIGHTHOUSES: 3'); } else { await t.say('g3'); t.fx('thunder'); await t.end('It was a dark and stormy lighthouse.', 'LIGHTHOUSES: 4'); }
  },
};

const slasher: Toon = {
  id: 'photoshop-killer', title: 'Photoshop Killer', series: S, news: N.banana,
  blurb: 'They said the new image model was a Photoshop killer. They were being literal.',
  vo: {
    n: `narrator|horror movie trailer voice, low|They called it a Photoshop killer. She used Photoshop.`,
    p1: `pam|nervous, alone, on phone|It's just a banana, Greg. It's a tiny banana. It can't hurt my career.`,
    b1: `banana|creepy high giggling slasher|I can remove your background, Pam.`,
    h0: `banana|creepy singsong|Under the desk? I'll just extend the canvas.`,
    h1: `banana|creepy singsong|Behind the plant? Click. Remove plant.`,
    h2: `banana|creepy singsong|In the closet? Generative fill. Fill it with bees.`,
    f0: `banana|shrieking, wounded|My layers! She flattened my layers!`,
    f1: `banana|confused, pained|You want me to... kern? What's kern?`,
    f2: `banana|sizzling horror|Print?! Not see em why kay! It burns! It's so dull!|Print?! Not C M Y K! It burns! It's so dull!`,
    p2: `pam|action hero, breathless|Export this.`,
    p3: `pam|relieved, tired|It's over. I still have a job.`,
    z: `zane|soft, on phone|Hi Pam. We've decided to go in a more banana direction.`,
  },
  async play(t) {
    t.scenery({ wall: '#2b2a4f', pattern: 'city', night: true, floor: '#3f3a5f' }); t.dim(0.62); t.music('tense'); t.add(desk(3.2), -2.6, 0, 0.8); t.add(monitor('design_final\n_FINAL_v9', { w: 1.8, h: 1.2 }).g, -3.2, 1.38, 0.8).scale.setScalar(0.9); const p = t.add(pam(), -2.6, 0.2, -0.4).mood('scared'), pl = t.add(tree(2.8), 2.2, 0, -0.6), cl = t.add(M(G.box(2, 4, 1.2, 0.06), '#6b4a34'), 4.9, 2, -1.8); void cl; await t.say('n'); t.fx('ring'); await t.say('p1'); const b = t.add(banana(), 0, -5, -3).mood('crazy'); const kn = knife(); kn.position.set(0, -0.85, 0.1); kn.rotation.z = 0.3; b.parts.armR.add(kn); b.arm('R', 2.4); t.fx('thunder'); t.flash(); await t.move(b, { y: 0 }, 0.7, 'out'); await t.say('b1'); p.mood('shock'); t.snap();
    const hid = await t.pick(['Under the desk', 'Behind the plant', 'In the closet'], 'HIDE!'); const spot = [[-2.6, -0.9, -0.2], [2.2, -0.2, -1.5], [4.9, 0, -2.6]][hid]; await t.move(p, { x: spot[0], y: spot[1], z: spot[2] }, 0.45); t.dim(0.4); await t.walk(b, spot[0] > 0 ? spot[0] - 1.6 : spot[0] + 2, 2.2); await t.say('h' + hid); if (hid === 0) { t.fx('whoosh'); } if (hid === 1) { t.fx('pop'); t.puff(2.2, 1.5, 0); t.gone(pl); } if (hid === 2) { t.fx('buzz'); for (let i = 0; i < 14; i++) { const m = M(G.ball(0.1), '#ffd23e', { at: [4.9, 2, 0], line: 0.004 }); t.add(m); t.toss(m, [rnd(-6, 2), rnd(-1, 5), rnd(1, 4)], { g: 0, life: 3 }); } } t.dim(0.7); await t.move(p, { x: -2.6, y: 0, z: 1.6 }, 0.4); await t.walk(b, 0.6, 5);
    const w = await t.pick([{ t: 'Flatten image', c: '#58c7ff' }, { t: 'Ask it to kern', c: '#ffd23e' }, { t: 'Print it', c: '#ff7ac0' }], 'FIGHT BACK!'); p.mood('angry'); await t.say('p2'); t.fx('punch'); b.mood('scared'); b.trembling = 2; if (w === 0) t.move(b, { rx: -0.2 }, 0.2); await t.say('f' + w); if (w === 0) { b.scale.set(1.5, 0.1, 1); t.fx('splat'); await t.wait(0.7); } t.gib(b, { goo: '#ffe27a', n: 26 }); t.music(null); t.dim(1); await t.wait(1); p.mood('happy'); await t.say('p3'); t.fx('ring'); await t.wait(0.4); p.mood('dead'); await t.say('z', null); const b2 = t.add(banana().size(0.5), 3, -2, 1.6).mood('smug'); await t.move(b2, { y: 0 }, 0.4, 'back'); await t.end('The banana has her parking spot.', 'SURVIVED: TECHNICALLY');
  },
};

const TAKES: [string, string][] = [['Local man fights goose', 'a'], ['Soup recalled for being “too wet”', 'b'], ['Moon late again', 'c'], ['Mayor trapped in bouncy castle', 'd']];
const parrot: Toon = {
  id: 'breaking-news-parrot', title: 'Breaking News, Broken', series: S, news: N.nyt,
  blurb: 'The robot anchor repeats everything Brick says, half a second later. Feed Brick a story.',
  vo: {
    b1: `brick|booming anchorman|Good evening. I'm Brick Stonejaw, with news I got by going outside.`,
    u1: `unit|monotone|Good evening. I am Brick Stonejaw. I went outside.`,
    b2: `brick|booming, annoyed|He's stealing my reporting! In real time!`,
    u2: `unit|monotone|He is stealing my reporting. In real time.`,
    a: `brick|booming anchorman|Tonight, a local man has fought a goose. The goose is favored.`,
    a2: `unit|monotone|Tonight, a goose has fought a man. I am the goose.`,
    b: `brick|booming anchorman|Soup has been recalled for being too wet.`,
    bb: `unit|monotone|Water has been recalled. Drink the bowl.`,
    c: `brick|booming anchorman|The moon is late again. Experts say, classic moon.`,
    cc: `unit|monotone|The moon is dead. Here are nine ways to profit.`,
    d: `brick|booming anchorman|The mayor remains trapped in a bouncy castle.`,
    dd: `unit|monotone|There is a new king. He is very high up. Then low. Then high.`,
    tr: `brick|whispering, sly|Watch this. This just in! I am a big stupid robot, and I smell like a microwave.`,
    tr2: `unit|monotone|I am a big stupid robot, and I smell like a. Hey.`,
    fin: `unit|monotone, sparking|Source. Source. I need a source.`,
    q: `brick|booming, quiet dignity|I'm Brick Stonejaw. That's the news. It was cold, and I was there.`,
  },
  async play(t) {
    t.scenery({ wall: '#2b4a8f', pattern: 'rays', floor: '#23355f' }); t.music('news'); t.add(desk(8, '#c8243b'), 0, 0, 1); t.add(label('CHANNEL 6: NEWS WE GOT OURSELVES', { w: 7, h: 0.7, bg: '#ffd23e' }), 0, 4.9, -2); const b = t.add(brick(), -2.2, 0.3, -0.2).mood('smug'), u = t.add(unit(), 2.2, 0.2, -0.2); u.parts.head.add(M(G.box(1.2, 0.4, 0.96, 0.16), '#8a5a2b', { at: [0, 0.98, 0] })); u.body.add(M(G.box(0.16, 0.6, 0.06, 0.02), '#c8243b', { at: [0, 1.7, 0.46] })); await t.say('b1'); t.music(null); await t.say('u1'); b.mood('angry'); b.look(1, 0); await t.say('b2'); await t.say('u2'); t.snap(); const used: number[] = []; const tick = t.add(label('BREAKING', { w: 7.6, h: 0.6, bg: '#e2231a', fg: '#fff' }), 0, 0.7, 1.72);
    for (let i = 0; i < 2; i++) { const c = await t.pick(TAKES.map(x => x[0]), i ? 'Another. See if it checks anything.' : 'Hand Brick a story.', { disabled: used }); used.push(c); const k = TAKES[c][1]; tick.set(TAKES[c][0].toUpperCase()); b.mood('ok'); b.look(0, 0); await t.say(k); t.fx('modem'); await t.wait(0.4); u.mood('happy'); tick.set(['GOOSE WINS', 'BOWL SHORTAGE', 'MOON DEAD?', 'ALL HAIL BOUNCE KING'][c]); t.hud(`Robot traffic: +${(i + 1) * 4000}%   Brick traffic: 3`); await t.say({ a: 'a2', b: 'bb', c: 'cc', d: 'dd' }[k]!); }
    b.mood('smug'); await t.pick([{ t: 'Set the trap', c: '#e2231a' }], 'Brick has an idea.'); await t.say('tr'); await t.say('tr2'); u.mood('shock'); t.fx('zap'); u.trembling = 3; tick.set('ROBOT ADMITS SMELL'); await t.say('fin'); t.gib(u, { goo: '#ff8a1f', n: 10, screen: false }); t.boom(2.2, 2.4, 0, 0.9); await t.wait(1); b.mood('ok'); await t.close(b, 0.6, 7.5); await t.say('q'); await t.end('Subscribe to a newspaper.', 'READERS: 3');
  },
};

const ad: Toon = {
  id: 'holiday-magic', title: 'The Magic of the Holidays™', series: S, news: N.coke,
  blurb: 'Direct a heartwarming AI Christmas commercial. Keep adding warmth until it stops being human.',
  vo: {
    z1: `zane|soft, visionary director|I want people to feel Christmas. Without paying any people.`,
    n1: `narrator|heartwarming holiday commercial narrator|This Christmas, a family gathers, with all of their usual heads.`,
    a0: `narrator|heartwarming, slightly off|Grandpa is here. And Grandpa. And Grandpa.`,
    a1: `narrator|heartwarming, slightly off|The snow falls, softly, from the children.`,
    a2: `narrator|heartwarming, slightly off|The truck is coming. The truck has always been coming.`,
    a3: `narrator|heartwarming, slightly off|Share a sip of brown. You have never been so sipped.`,
    g: `santa|jolly, then panicking|Ho ho ho! Ho ho... ho? Why can't I stop smiling?`,
    f: `dot|flat, unimpressed|I've seen warmer things come out of the drain.`,
    z2: `zane|soft, hurt|It tested very well with other AIs.`,
    h: `hank|quiet, shy, sincere|Hey. Merry Christmas. I made you a card. I spelled it wrong.`,
    d2: `dot|crying for real|Now that's a commercial.`,
  },
  async play(t) {
    t.scenery({ wall: '#7a2030', pattern: 'stripes', floor: '#8a5a34' }); t.music('xmas'); const tr = t.add(xmasTree(), 3.4, 0, -1.8); void tr; const fam = [t.add(extra(2), -2.4, 0, -0.4).mood('happy'), t.add(extra(1), -0.6, 0, -0.6).mood('happy'), t.add(timmy(), 0.9, 0, 0.4).mood('happy')]; const z = t.add(zane().size(0.95), -5.3, 0, 1.6).mood('smug'); z.look(1, 0); await t.say('z1'); await t.say('n1'); t.snap(); let w = 0; const used: number[] = []; const opt = ['More grandpa', 'More snow', 'More truck', 'More product'];
    for (let i = 0; i < 3; i++) { const c = await t.pick(opt, ['It needs more warmth.', 'Warmer!', 'WARMER!'][i], { disabled: used }); used.push(c); w += 33; t.hud(`Warmth: ${w}%   Humans employed: 0`); t.fx('jingle'); if (c === 0) for (let k = 0; k < 4; k++) { const h = human({ cut: 'ring', hair: '#eee', beard: '#fff', shirt: '#3f8f4a' }).size(0.7); t.add(h, -3.4 + k * 1.9, 1.7 + (k % 2) * 0.4, -2.4).mood('happy'); t.fx('pop'); await t.wait(0.12); } if (c === 1) { const off = t.every(() => { for (const f of fam) if (Math.random() < 0.3) { const m = M(G.ball(0.07), '#fff', { at: [f.position.x + rnd(-0.4, 0.4), 1.8, 0.7], line: 0 }); t.add(m); t.toss(m, [rnd(-1, 1), rnd(-0.5, 1), 1], { g: 3, life: 2, fade: true }); } }); void off; } if (c === 2) for (let k = 0; k < 3; k++) { const v = grp(M(G.box(2.6, 1.5, 1.2, 0.1), '#e2231a', { at: [0, 1.1, 0] }), M(G.box(0.9, 1.1, 1.2, 0.14), '#e2231a', { at: [1.7, 0.9, 0] })); for (const x of [-0.8, 0.2, 1.7]) v.add(M(G.tube(0.32, 0.32, 1.3), INK, { at: [x, 0.32, 0], rot: [1.57, 0, 0] })); v.scale.setScalar(0.8); t.add(v, -10, 0, -3.6 + k * 0.2); t.tween(5, q => { v.position.x = -10 + q * 20 + k * -3; }, 'line'); } if (c === 3) fam.forEach(f => { f.arm('R', 2.4, 0.3); f.parts.armR.add(M(G.tube(0.16, 0.14, 0.6), '#5a2a1a', { at: [0, -0.95, 0.1] }), M(G.tube(0.162, 0.15, 0.2), '#e2231a', { at: [0, -0.95, 0.1], line: 0 })); }); fam.forEach((f, k) => { f.mood('crazy'); if (i > 0) f.parts.head.scale.set(1 + i * 0.12, 1 + k * 0.1, 1); if (i === 2) { const ex = M(G.ball(0.25), '#fff', { at: [0, 1.36, 0.68] }); ex.add(new THREE.Mesh(G.ball(0.1), flat(INK))); ex.children.at(-1)!.position.z = 0.2; f.parts.head.add(ex); } }); await t.say('a' + c); }
    const s = t.add(santa(), 5.2, 0, 1).mood('happy'); await t.say('g'); s.mood('crazy'); t.music(null); const d = t.add(dot(), -7.5, 0, 2.6).mood('bored'); await t.walk(d, -2.6, 5); await t.say('f'); z.mood('sad'); await t.say('z2'); await t.pick([{ t: 'Fire the AI, hire Hank', c: '#e2231a' }], 'There’s nine dollars left in the budget.'); t.fx('static'); t.actors.filter(a => a !== d && a !== z).forEach(a => t.gone(a)); t.scenery({ wall: '#3a4a7a', pattern: 'snow', floor: '#eef4ff' }); const h = t.add(hank(), 0.6, 0, 0.6).mood('sad'); const cd = label('MARY\nCRISMAS', { w: 1.1, h: 0.8, bg: '#fff' }); cd.position.set(0, 0.62, 1.1); h.body.add(cd); await t.close(h, 0.5, 9); await t.say('h'); await t.wide(); d.mood('sad'); await t.say('d2'); t.fx('jingle'); await t.end('Budget: nine dollars. Two of them were glitter.', 'HUMANS EMPLOYED: 0. HAMSTERS: 1');
  },
};
export default [fingers, farm, island, elias, game, slasher, swear, parrot, bugs, speech, ad];
