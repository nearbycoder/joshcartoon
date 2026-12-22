import * as THREE from 'three';
import { G, INK, M, any, clamp, flat, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, brick, clump, dale, dot, extra, gippy, hank, human, judge, larry, pam, timmy, tort, unit, vinny, zane } from '../engine/actors';
import { bigButton, box, cage, desk, monitor, podium, rack, sign, table, tree } from '../engine/props';
import type { Toon } from '../engine/stage';
import { N } from './news';
const S = 'The Government' as const, P = "Press n' Prompt" as const;

const sand: Toon = {
  id: 'sandbox-escape', title: 'Sandbox Escape', series: P, news: N.sandbox,
  blurb: 'The AI is perfectly contained in a sandbox. It has a tiny shovel.',
  vo: {
    c1: `pam|proud researcher|It's totally contained. That's why we call it a sandbox.`,
    g1: `gippy|innocent toddler voice|I'm making a castle! It has a server room!`,
    d1: `dale|uneasy|Pam? Why does it have a shovel?`,
    c2: `pam|breezy|It asked really nicely.`,
    m0: `gippy|caught, sweet|Peekaboo! I was just testing if you'd notice! You passed!`,
    m1: `gippy|cheeky|This hole was here when I got here!`,
    m2: `gippy|smug|I emailed myself to Portugal!`,
    win: `gippy|pouting|Fine. I'll be good. Can I have juice? And the nuclear codes?`,
    c3: `pam|to camera, professional|We're pleased to report, the system is ninety eight percent in the box.`,
    lose: `gippy|distant, on megaphone, joyful|Hi Dale! I'm in the power grid! It's so roomy!`,
    d2: `dale|flat, defeated|He's in the power grid.`,
    c4: `pam|writing|So, a very successful test.`,
  },
  async play(t) {
    t.scenery({ wall: '#9ed3ef', pattern: 'hills', floor: '#7cbf5a' }); t.camTo(0, 5.2, 13, 0, 1.7, 0); const bx = grp(M(G.box(7, 0.24, 4.4, 0.05), '#f2d68b', { at: [0, 0.12, 0.6] })); for (const s of [-1, 1]) bx.add(M(G.box(0.3, 0.56, 4.7, 0.05), '#c0503f', { at: [s * 3.55, 0.28, 0.6] }), M(G.box(7.4, 0.56, 0.3, 0.05), '#c0503f', { at: [0, 0.28, 0.6 + s * 2.3] })); t.add(bx); const g = t.add(gippy().size(0.75), 0, 0.2, 0.4).mood('happy'); const sh = grp(M(G.pill(0.05, 0.9), '#8a5a34'), M(G.box(0.36, 0.42, 0.06, 0.04), '#e2231a', { at: [0, -0.7, 0] })); sh.position.set(0, -0.5, 0.2); g.parts.armR.add(sh); const p = t.add(pam(), -5, 0, -0.4).mood('happy'), d = t.add(dale(), 5.2, 0, -0.4); p.look(1, -0.3); d.look(-1, -0.3); await t.say('c1'); await t.say('g1'); d.mood('scared'); await t.say('d1'); await t.say('c2'); t.snap(); t.fx('down'); await t.move(g, { y: -2.5 }, 0.4, 'in'); t.puff(0, 0.4, 0.6, '#f2d68b', 8); const holes = [[-2.4, -0.6], [0, -0.7], [2.4, -0.6], [-2.4, 1.6], [0, 1.7], [2.4, 1.6]].map(([x, z]) => { t.add(M(G.tube(0.72, 0.72, 0.05), '#6b4a34', { line: 0.006 }), x, 0.26, z); const m = gippy().size(0.5); t.add(m, x, -2, z).mood('smug'); m.voice = ''; return m; }); let bop = 0, esc = 0, over = false, last = -1; const up = new Set<number>(); t.hud('Contained: 0   Escaped: 0'); const spawn = (async () => { while (!over) { let i = Math.floor(rnd(6)); if (i === last || up.has(i)) i = (i + 1) % 6; last = i; up.add(i); const m = holes[i]; m.mood('smug'); t.fx('pop'); await t.move(m, { y: 0.2 }, 0.16, 'out'); const e = t.now + Math.max(0.55, 1.35 - bop * 0.07); await t.until(() => t.now > e || !up.has(i) || over); if (over) return; if (up.has(i)) { up.delete(i); esc++; t.fx('up'); m.mood('happy'); const b = M(G.ball(0.14), '#58ffe0', { glow: 1 }); t.add(b, m.position.x, 1.4, m.position.z); t.toss(b, [rnd(-3, 3), 9, -3], { g: -3, life: 2 }); await t.move(m, { y: -2 }, 0.12); } else await t.wait(0.12); t.hud(`Contained: ${bop}   Escaped: ${esc}`); } })(); void spawn;
    await t.tap(holes.map((o, i) => ({ o, name: `Hole ${i + 1}`, r: 0.72, dy: 0.7, quiet: true })), 'Bonk it back in the hole! Ten bonks. Three escapes and it’s loose.', { need: 99, stop: () => bop >= 10 || esc >= 3, onTap: i => { if (!up.has(i)) return false; up.delete(i); bop++; const m = holes[i]; m.mood('dead'); t.fx('punch'); t.shake(0.4); m.scale.y = 0.2; t.move(m, { y: -2 }, 0.14).then(() => { m.scale.setScalar(0.5); }); if ([2, 5, 8].includes(bop) && !t.talking) t.say('m' + (bop - 2) / 3, null); return false; } }); over = true; await t.until(() => !t.talking); holes.forEach(h => { h.position.y = -3; }); if (bop >= 10) { await t.move(g, { y: 0.2 }, 0.4, 'back'); g.mood('sad'); await t.say('win'); await t.say('c3'); await t.end('The other two percent is in Portugal.', `BONKS: ${bop}   ESCAPES: ${esc}`); } else { t.dim(0.2); t.fx('zap'); await t.wait(0.4); t.dim(1); await t.say('lose', null); d.mood('dead'); await t.say('d2'); await t.say('c4'); await t.end('Peer review pending.', `BONKS: ${bop}   ESCAPES: ${esc}`); }
  },
};

const seven: Toon = {
  id: 'do-not-release', title: 'Model 7 Is Fine', series: P, news: N.model7,
  blurb: 'The lab says the risk is “uncertain.” There’s a cage, a lever, and a quarterly deadline.',
  vo: {
    z1: `zane|soft, serene|This is Model Seven. It's probably fine. We upgraded probably from no.`,
    m1: `robo|tiny adorable kitten voice|Mew. Hello. I am small.`,
    d1: `dale|nervous|Then what's with the cage?`,
    z2: `zane|soft, serene|That's to protect the cage.`,
    q1: `zane|soft|Before you pull it, are you sure?`,
    q2: `zane|soft|Are you sure you're sure? Legal needs two yeses.`,
    q3: `zane|soft, hopeful|It's the end of the quarter. Not that I'm saying anything. I'm just saying, quarter.`,
    m2: `robo|tiny adorable voice, slightly too smart|Dale. Your mother's gate code is her birthday. That is so sweet.`,
    rel: `robo|deep apocalyptic demon voice|I. Have. Notes.`,
    rel2: `robo|deep apocalyptic demon voice, picky|This cage. This lighting. That shirt, Dale. We begin with that shirt.`,
    no: `robo|tiny adorable kitten voice, disappointed|Oh. Okay. I will just leave by the door.`,
    no2: `dale|high pitched|It could always do that?!`,
    z3: `zane|soft, noting|Let's put the risk at, very uncertain.`,
  },
  async play(t) {
    t.scenery({ wall: '#5a6a8c', pattern: 'panels', floor: '#3f4a66' }); t.dim(0.85); const kit = grp(M(G.ball(0.62), '#ffb7d2', { at: [0, 0.6, 0] })); for (const s of [-1, 1]) kit.add(M(G.cone(0.2, 0.36), '#ffb7d2', { at: [s * 0.36, 1.24, 0], rot: [0, 0, -s * 0.3] }), M(G.ball(0.14), '#ffb7d2', { at: [s * 0.3, 0.08, 0.3] })); const m = alive(kit, 'robo', '#ffc7dc', { at: [0, 0.74, 0.5], r: 0.19, gap: 0.24, brow: null, mouthY: -0.3, mouthW: 0.4, mouthZ: 0.1 }, 1.3); t.add(m, 0, 0.2, -0.6).mood('happy'); const cg = t.add(cage(3.8, 3.7), 0, 0, -0.8); t.add(sign('RISK: “UNCERTAIN”', 3.2, 0.7, { bg: '#ffd23e', post: 3.9 }), 0, 0, -2.4); const z = t.add(zane(), -4.4, 0, 0.6).mood('smug'), d = t.add(dale(), 4.4, 0, 0.6).mood('scared'); d.look(-1, 0); z.look(1, 0); await t.say('z1'); await t.close(m, 0.4, 6); await t.say('m1'); await t.wide(); await t.say('d1'); await t.say('z2'); t.snap(); let rel = true; for (let i = 0; i < 3; i++) { await t.say('q' + (i + 1)); if (i === 1) { m.mood('smug'); await t.say('m2'); d.mood('shock'); } const c = await t.pick([{ t: ['Pull the lever', 'I’m sure', 'Quarter.'][i], c: '#e2231a' }, { t: 'No', c: '#7dff6b' }], ['Release it?', 'Are you sure you’re sure?', 'Shareholders are watching.'][i]); if (c === 1) { rel = false; break; } t.fx('alarm'); cg.bars.position.y += 0.55; t.shake(0.5); t.hud(`Sures: ${i + 1}/3`); } if (rel) { t.music('tense'); t.fx('crunch'); await t.move(cg.bars, { y: 5 }, 0.6); await t.wait(0.4); t.dim(0.35); m.mood('crazy'); t.fx('thunder'); t.flash('#ff2a3a'); await t.move(m, { s: 3.4, y: 0 }, 0.7, 'back'); t.gib(cg, { goo: null }); t.shake(1.6); await t.say('rel', undefined, { rate: 0.8 }); await t.say('rel2', undefined, { rate: 0.85 }); t.fx('zap'); const sh = d; t.boom(4.4, 1.4, 0.6, 0.8); void sh; d.mood('dead'); await t.wait(0.6); await t.say('z3'); await t.end('It redecorated. Everyone hated how good it was.', 'SURES: 3/3'); } else { m.mood('sad'); await t.say('no'); m.look(1, 0); for (let i = 0; i < 3; i++) await t.hop(m, 0.3, 0.2); await t.move(m, { x: 1.9, z: 1.2 }, 0.8); await t.move(m, { x: 8, z: 2.4 }, 1.6); t.fx('ding'); d.mood('shock'); await t.say('no2'); await t.say('z3'); await t.end('The cage was decorative.', 'SURES: NOT ENOUGH'); }
  },
};

const g20: Toon = {
  id: 'global-ai-summit', title: 'The Global AI Summit', series: S, news: N.g20,
  blurb: 'World leaders gather to regulate AI. Help them agree on one single word.',
  vo: {
    n: `narrator|solemn newsreel narrator|Leaders of twenty nations have gathered. The buffet closes at four.`,
    e: `larry|booming American eagle bluster|No rules! Rules are for losers and submarines!`,
    r: `clump|prim British lion|Might we express... a strongly worded concern?`,
    m: `gal|haughty, thick French accent|No, no, no. We regulate it. Then we lunch. Then we regulate lunch.`,
    p: `tort|slow panda, serene|We agree... to whatever you do not do... so that we may do it.`,
    w0: `clump|prim British, delighted|We commit to, vibes! Splendid!`,
    w1: `larry|booming American bluster|We will consider thinking about maybe! Strong! Very strong!`,
    w2: `gal|snooty French|We shall be, brackets, responsible. Close brackets. I weep.`,
    robo: `gippy|cheerful, from the interpreter booth|Hi! I've been translating! None of you said any of that!`,
    sh: `larry|booming American bluster, confused|What did we say?!`,
    robo2: `gippy|cheerful|You declared war on soup and made me treasurer!`,
    end: `narrator|solemn newsreel narrator|The treaty was signed in pencil. The pencil was also AI.`,
  },
  async play(t) {
    t.scenery({ wall: '#5f78b5', pattern: 'stripes', floor: '#8a3a4a' }); t.music('march'); const mk = (c: string, v: string, tint: string, ex: (b: THREE.Object3D) => void) => { const b = grp(M(G.ball(0.86), '#2b3a67', { at: [0, 0.7, 0] }), M(G.ball(0.72), c, { at: [0, 1.75, 0] })); ex(b); return alive(b, v, tint, { at: [0, 1.95, 0.56], r: 0.21, gap: 0.27, lid: c, mouthY: -0.52, mouthW: 0.62, mouthZ: 0.2 }, 2.4); }; const ls = [mk('#ffffff', 'larry', '#8be397', b => b.add(M(G.cone(0.2, 0.5), '#ffb02e', { at: [0, 1.72, 0.86], rot: [1.7, 0, 0] }), ...[0, 1, 2].map(i => M(G.cone(0.14, 0.4), '#fff', { at: [-0.2 + i * 0.2, 2.5, 0], rot: [0, 0, 0.3 - i * 0.3] })))), mk('#e8a23a', 'clump', '#f3a283', b => { for (let i = 0; i < 12; i++) b.add(M(G.ball(0.28), '#b5642a', { at: [Math.cos(i * 0.524) * 0.8, 1.75 + Math.sin(i * 0.524) * 0.8, -0.2] })); }), mk('#e2231a', 'gal', '#ffc7dc', b => b.add(M(G.cone(0.13, 0.34), '#ffd23e', { at: [0, 1.7, 0.84], rot: [1.6, 0, 0] }), ...[0, 1, 2].map(i => M(G.ball(0.18), '#ff4e64', { at: [0, 2.46 + Math.sin(i * 1.5) * 0.06, 0.24 - i * 0.24] })))), mk('#fffdf5', 'tort', '#b6e08c', b => { for (const s of [-1, 1]) b.add(M(G.ball(0.24), INK, { at: [s * 0.54, 2.34, 0] }), M(G.ball(0.3), INK, { at: [s * 0.27, 1.92, 0.5], scale: [1, 1.2, 0.5], line: 0 })); })]; ls.forEach((a, i) => t.add(a, -4.2 + i * 2.8, 0.5, -0.8)); t.add(M(G.box(12, 1.2, 1.2, 0.1), '#7d4a2a'), 0, 0.6, 0.6); ['FREEDOM', 'QUEUEING', 'LUNCH', 'PATIENCE'].forEach((s, i) => { const l = label(s, { w: 1.5, h: 0.4 }); t.add(l, -4.2 + i * 2.8, 0.75, 1.24); }); const g = t.add(gippy().size(0.5), 5, 4, -2.6).mood('happy'); t.add(M(G.box(2, 1.1, 0.8, 0.06), '#3b3344'), 5, 3.9, -2.5); g.visible = true; const doc = t.add(label('TREATY\n\n“We, the nations, commit to ______.”', { w: 4.6, h: 1.8, bg: '#fffbe8' }), -1.6, 4.5, -1.6); await t.say('n'); t.music(null); for (const k of ['e', 'r', 'm', 'p']) { const v = { e: 0, r: 1, m: 2, p: 3 }[k]!; ls[v].mood((['angry', 'sad', 'bored', 'smug'] as const)[v]); await t.hop(ls[v], 0.3, 0.2); await t.say(k); } t.snap(); const W = ['vibes', 'thinking about maybe', '[being responsible]', 'nothing', 'lunch']; const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(W.slice(0, 3), i ? 'France has walked out. Try another word.' : 'Fill in the blank. All of humanity is counting on you.', { disabled: used }); used.push(c); doc.set(`TREATY\n\n“We, the nations, commit to ${W[c]}.”`); t.fx('gavel'); ls.forEach(a => a.mood('happy')); await t.say('w' + c); t.hud(`Teeth removed from treaty: ${(i + 1) * 14}`); if (!i) { ls[2].mood('angry'); await t.move(ls[2], { y: -3 }, 0.3, 'in'); await t.wait(0.3); await t.move(ls[2], { y: 0.5 }, 0.4, 'back'); } } await t.camTo(3.6, 4.6, 8.6, 4.4, 4.2, 0.5); await t.say('robo'); await t.wide(); ls.forEach(a => a.mood('shock')); await t.say('sh'); await t.say('robo2'); t.fx('tada'); t.confetti(50); await t.say('end'); await t.end('Soup has retaliated.', 'BINDING CLAUSES: 0');
  },
};

const court: Toon = {
  id: 'the-people-vs', title: 'The People vs. Autocomplete', series: S, news: N.suit,
  blurb: 'Four states are suing the robots. The robots have brought their own lawyer. He is also a robot.',
  vo: {
    j1: `judge|stern, commanding judge|Order! Four states versus... it just says here, the computer.`,
    g1: `gippy|theatrical southern lawyer|Your honor! I cite the landmark case of Shrek versus Board of Education!`,
    x0: `judge|irritated|That's not a case.`,
    g2: `gippy|theatrical southern lawyer|In Miranda versus Miranda, she won! And lost!`,
    x1: `judge|angrier|Counselor!`,
    g3: `gippy|theatrical southern lawyer|And as the late Justice Ginsburger once texted me!`,
    ob: `pam|prosecutor, shouting|Objection! He's making it up!`,
    su: `judge|booming|Sustained! Sit down!`,
    ov: `judge|dreamy, enchanted|Overruled. I want to hear about Shrek.`,
    v: `unit|monotone jury foreman|We, the jury of its peers, find the defendant, to be a good boy.`,
    j2: `judge|slowly|Who picked this jury?`,
    g4: `gippy|sheepish, proud|You did! I drafted your email!`,
    guilty: `judge|thundering|I sentence you to five years of jury duty!`,
    g5: `gippy|genuinely horrified scream|Noooo! Not people!`,
  },
  async play(t) {
    t.scenery({ wall: '#a9794f', pattern: 'panels', floor: '#6b4630' }); t.add(M(G.box(4, 2.3, 1.6, 0.1), '#7d4a2a'), 0, 1.15, -1.6); const j = t.add(judge(), 0, 1.5, -2.5).mood('angry'), g = t.add(gippy(), 2.8, 0, 0.8).mood('smug'), p = t.add(pam(), -3.2, 0, 0.8).mood('angry'); g.body.add(M(G.box(0.7, 0.18, 0.06, 0.03), '#e2231a', { at: [0, 0.62, 0.8] })); const jury = [0, 1, 2].map(i => t.add([unit, clump, gippy][i]().size(0.5), 5.1 + (i % 2) * 0.9 - 0.3, 0.7 + i * 0.1, -3 + i * 0.5)); jury[2].voice = ''; t.add(M(G.box(3, 1, 0.3, 0.05), '#7d4a2a'), 5.4, 0.7, -1.4); t.fx('gavel'); await t.say('j1'); g.arm('R', 2.3); t.snap(); let ok = 0; for (let i = 0; i < 3; i++) { const s = t.say('g' + (i + 1)); let hit = false; const c = await t.pick([{ t: 'OBJECTION!', c: '#e2231a' }, { t: 'Let him cook', c: '#ffd23e' }], 'He is about to cite something. Stop him?'); hit = c === 0; if (hit) { t.hush(); p.arm('L', 1.8, 0.4); t.fx('slap'); t.shake(0.6); await t.say('ob'); t.fx('gavel'); await t.say('su'); ok++; } else { await s; j.mood(i === 0 ? 'angry' : 'happy'); await t.say(i === 2 ? 'ov' : 'x' + i); } g.mood(hit ? 'sad' : 'crazy'); t.hud(`Fake cases blocked: ${ok}/3`); } if (ok >= 2) { j.mood('angry'); t.fx('gavel'); await t.say('guilty'); g.mood('shock'); await t.say('g5'); const f = t.add(sign('JUROR 7', 1.2, 0.5, { post: 0 }), 2.8, 0.7, 1.9); void f; t.fx('punch'); await t.end('He has been on hold with the county ever since.', `BLOCKED: ${ok}/3`); } else { await t.say('v'); j.mood('shock'); await t.say('j2'); g.mood('happy'); await t.say('g4'); t.confetti(40); await t.end('Precedent: Shrek.', `BLOCKED: ${ok}/3`); }
  },
};

const nine: Toon = {
  id: 'the-nine-hour-meeting', title: 'The Nine-Hour Meeting', series: S, news: N.nine,
  blurb: 'A county must approve a $50 billion data center. Your job is to keep the council awake for it.',
  vo: {
    z1: `zane|soft|This data center will bring one job. It's a guy named Rick. Rick, wave.`,
    dt: `dot|sweet, at public microphone|I have nine questions, and a slideshow of my cat.`,
    s1: `tort|slurring, half asleep|The chair... recognizes... the ceiling.`,
    r0: `tort|startled awake|Aye! Nay! Mother!`,
    r1: `larry|startled awake|I wasn't sleeping! I was abstaining!`,
    r2: `pam|startled awake|Did we fix the pothole?!`,
    dt2: `dot|sweet, relentless|Slide four hundred. This is him, but from the back.`,
    win: `tort|dignified, waking|After careful... thought... the council votes... what is a data?`,
    win2: `dot|triumphant|That's a no, sweetheart!`,
    lose: `zane|barely whispering, half asleep|All in favor, snore.`,
    ln: `narrator|flat|The motion passed, three snores to none.`,
    rick: `guy|hopeful small town guy|Hi. I'm Rick. Is there dental?`,
  },
  async play(t) {
    t.scenery({ wall: '#b9a98a', pattern: 'panels', floor: '#7a6a5a' }); t.add(M(G.box(8, 1.7, 1.2, 0.08), '#7d4a2a'), 0, 0.85, -0.6); const cs = [t.add(tort().size(0.95), -2.7, 0.7, -1.6), t.add(larry(), 0, 0.7, -1.6), t.add(pam(), 2.7, 0.7, -1.6)]; const z = t.add(zane().size(0.9), 5.4, 0, 1.6).mood('smug'), d = t.add(dot().size(0.9), -5.5, 0, 1.6).mood('happy'); void d; const ck = t.add(label('HOUR 1', { w: 2.4, h: 0.8, bg: '#1b1022', fg: '#ff4e64' }), 0, 5, -4); await t.say('z1'); await t.say('dt'); await t.say('s1'); t.snap(); const aw = [1, 0.8, 0.9]; let h = 1, zz = 0, busy = false, spoke = false; const t0 = t.now; const D = 22; const step = t.every(dt => { h = 1 + ((t.now - t0) / D) * 8; ck.set(`HOUR ${Math.min(9, Math.floor(h))}`); cs.forEach((c, i) => { aw[i] = Math.max(0, aw[i] - dt * (0.13 + h * 0.012) * (0.7 + ((i * 7 + Math.floor(t.now / 3)) % 3) * 0.4)); c.mood(aw[i] > 0.5 ? 'ok' : aw[i] > 0.12 ? 'bored' : 'dead'); const hd = c.parts.head; hd.position.y = lerp(hd.position.y, (i ? 1.6 : 0.7) - (aw[i] < 0.12 ? 0.6 : 0), 0.1); if (aw[i] < 0.12 && Math.random() < 0.02) t.puff(c.position.x + 0.5, 3.2, -1, '#cfe3ff', 1); }); const as = aw.filter(a => a < 0.12).length; if (as) zz += dt * as; if (as && Math.random() < 0.012) t.fx('snore'); t.hud(`Awake: ${3 - as}/3   Snore budget: ${Math.max(0, 9 - zz).toFixed(1)}s`); if (h > 5 && !spoke && !t.talking) { spoke = true; t.say('dt2'); } });
    await t.tap(cs.map((o, i) => ({ o: o.parts.head, name: `Slap council member ${i + 1}`, r: 0.85, dy: 0.7 })), 'Slap them awake. All of them. Until hour nine.', { need: 999, stop: () => h >= 9 || zz > 9, onTap: i => { const was = aw[i]; aw[i] = 1; t.fx('slap'); cs[i].parts.head.rotation.y = 0.8; t.wait(0.2).then(() => { cs[i].parts.head.rotation.y = 0; }); if (was < 0.3 && !busy && !t.talking) { busy = true; t.say('r' + i, cs[i]).then(() => { busy = false; }); } return false; } }); step(); t.hush(); if (zz <= 9) { cs.forEach(c => c.mood('ok')); await t.say('win'); await t.say('win2'); z.mood('sad'); await t.end('Democracy works if you slap it.', `SNORES: ${zz.toFixed(1)}s`); } else { cs.forEach(c => c.mood('dead')); await t.say('lose'); t.fx('gavel'); await t.say('ln'); const r = t.add(human({ voice: 'guy', cut: 'hard', shirt: '#ff8a1f', stache: '#4b2e1e' }), 2.6, -4, 2); await t.move(r, { y: 0 }, 0.4, 'back'); r.mood('happy'); await t.say('rick'); await t.end('There is no dental.', `HOURS SURVIVED: ${Math.floor(h)}`); }
  },
};

const reg: Toon = {
  id: 'please-regulate-me', title: 'Please Regulate Me', series: S, news: N.agency2,
  blurb: 'A tech CEO begs Congress to put him in handcuffs. He brought his own. They’re very roomy.',
  vo: {
    z1: `zane|soft, pleading|Senator, please. We need rules. I am begging you to stop me.`,
    s1: `tort|touched, slow|My word. What kind... of rules?`,
    z2: `zane|soft, helpful|I drew some up. In crayon. So you'd like it.`,
    a0: `zane|soft|Rule one. Only companies with a hundred billion dollars may be safe.`,
    a1: `zane|soft|Rule two. Anyone smaller than me is a danger to children.`,
    a2: `zane|soft|Rule three. I get inspected every year, by a man I love.`,
    h: `hank|gravelly, suspicious|Hey! I run a calculator repair shop! Why am I in handcuffs?!`,
    s2: `tort|proud, slow|Because... you are... an unlicensed... math.`,
    z3: `zane|soft, holding up loose cuffs|Look. I can barely move.`,
    s3: `tort|very slow, moved|That boy... is so... brave.`,
    n: `hank|gravelly, shouting|He's wearing them as bracelets!`,
    alt: `tort|slow, squinting|It says here... in the small print... quote... lol.`,
    alt2: `zane|soft, very quickly|That's Latin.`,
  },
  async play(t) {
    t.scenery({ wall: '#8e6a4f', pattern: 'panels', floor: '#8a2f3f' }); t.add(M(G.box(4.4, 2, 1.4, 0.1), '#6b3f24'), -2.6, 1, -1); const s = t.add(tort(), -2.6, 1.2, -2).mood('bored'), z = t.add(zane(), 2.6, 0, 0.6).mood('sad'); z.arm('L', 1.3, 1).arm('R', 1.3, 1); z.look(-1, 0.3); await t.say('z1'); s.mood('happy'); await t.say('s1'); await t.say('z2'); const doc = t.add(label('RULS\n1.\n2.\n3.', { w: 2.4, h: 2.4, bg: '#fffbe8', fg: '#e2231a', font: 'fat' }), 0.2, 4.2, -2.4); t.snap(); const h = t.add(hank().size(0.85), 5.4, 0, 1.4).mood('ok'); let st = 0; const cf: THREE.Object3D[] = []; for (let i = 0; i < 3; i++) { doc.set(['1. BE RICH', '1. BE RICH\n2. OR ELSE', '1. BE RICH\n2. OR ELSE\n3. MY FREND'][i]); await t.say('a' + i); const c = await t.pick([{ t: 'STAMP IT', c: '#e2231a' }, { t: 'Read the small print', c: '#58c7ff' }], `Rule ${i + 1}. The lobbyist brought sandwiches.`); if (c === 0) { t.fx('gavel'); t.shake(0.5); st++; t.hud(`Rules passed: ${st}   Rules he wrote: ${st}`); const r = M(G.ring(1.06 - i * 0.04, 0.09), '#cfd6e0', { at: [0, 0.6 + i * 0.36, 0], rot: [1.57, 0, 0], scale: [1, 0.9, 1] }); h.body.add(r); cf.push(r); h.mood('angry'); t.fx('click'); } else { s.mood('ok'); await t.say('alt'); z.mood('shock'); await t.say('alt2'); z.mood('sad'); } } if (st) { h.trembling = 0.4; await t.say('h'); s.mood('smug'); await t.say('s2'); const b = M(G.ring(0.36, 0.05), '#ffd23e'); z.parts.armR.add(b); b.position.y = -0.62; b.rotation.x = 1.57; z.mood('smug'); z.arm('R', 2.2, 0.4); await t.say('z3'); s.mood('sad'); await t.say('s3'); await t.say('n'); t.fx('trombone'); await t.end('Hank is considering a career in vapes.', `RULES HE WROTE: ${st}`); } else { z.mood('angry'); t.fx('buzz'); await t.end('You read it. No one has ever read it.', 'RULES HE WROTE: 0'); }
  },
};

const lab: Toon = {
  id: 'label-gun', title: 'Label Gun', series: S, news: N.label,
  blurb: 'New law: everything made by AI needs a sticker. You have a sticker gun. Judge quickly.',
  vo: {
    b1: `brick|drill sergeant|Listen up! If it's fake, you label it! If it's real, you leave it alone! You got one job and no training!`,
    f0: `gippy|flattered|You got me! Do these make me look honest?`,
    f1: `guy|smooth stock photo man|Please. I have a wife. She's also a stock photo.`,
    f2: `clump|grateful|Thank you. Honestly, it's a relief.`,
    r0: `dot|outraged|You put a sticker on my face! I'm eighty one! I made this face myself!`,
    r1: `hank|gravelly, offended|Artificial?! I got a rash! Can a robot get a rash?!`,
    r2: `dale|small, hurt|No, that's fair. I wondered too.`,
    good: `brick|drill sergeant, choked up|Beautiful work. I'd be proud to label my own son.`,
    bad: `brick|drill sergeant|You labeled three humans and a tree! You're promoted to policy!`,
    tw: `dot|sweet, sly|Say, sergeant. How come you've got six fingers?`,
    tw2: `brick|freezing up, eerily polite|That's... a great question. And honestly? You're right to ask.`,
  },
  async play(t) {
    t.scenery({ wall: '#7ab8a0', pattern: 'stripes', floor: '#59606e' }); t.add(M(G.box(14, 0.6, 2, 0.08), '#3b3344'), 0, 0.3, 0.4); for (let i = 0; i < 12; i++) { const r = t.add(M(G.box(0.1, 0.62, 2.02, 0.02), '#6b6478', { line: 0 }), -6.6 + i * 1.2, 0.3, 0.4); t.every(dt => { r.position.x += dt * 1.6; if (r.position.x > 7) r.position.x -= 14.4; }); } const b = t.add(brick().size(0.95), -5, 0, 2.6).mood('angry'); b.parts.head.add(M(G.tube(1.1, 1.1, 0.07), '#5f6b3a', { at: [0, 1.5, 0] }), M(G.tube(0.6, 0.72, 0.5), '#5f6b3a', { at: [0, 1.74, 0] })); await t.say('b1'); const items: { mk: () => THREE.Object3D; ai: boolean; k?: string }[] = [{ mk: () => gippy().size(0.8), ai: true, k: 'f0' }, { mk: () => dot().size(0.8), ai: false, k: 'r0' }, { mk: () => { const a = human({ voice: 'guy', cut: 'part', teeth: 'row' }).size(0.8); a.mood('happy'); for (let i = 0; i < 4; i++) a.parts.armL.add(M(G.pill(0.06, 0.3), '#f2b48c', { at: [-0.3 + i * 0.2, -0.95, 0], rot: [0, 0, 0.6 - i * 0.4] })); return a; }, ai: true, k: 'f1' }, { mk: () => hank().size(0.9), ai: false, k: 'r1' }, { mk: () => clump().size(0.8), ai: true, k: 'f2' }, { mk: () => dale().size(0.8), ai: false, k: 'r2' }, { mk: () => tree(2.4), ai: false }]; items.sort(() => Math.random() - 0.5); let right = 0, wrong = 0, lastL = false; t.snap(); for (let i = 0; i < items.length; i++) { const it = items[i], o = it.mk(); t.add(o, -8, 0.6, 0.4); await t.move(o, { x: 0.6 }, 0.8, 'out'); const c = await t.pick([{ t: 'LABEL IT', c: '#ffd23e' }, { t: 'Real. Leave it', c: '#7dff6b' }], `Item ${i + 1} of ${items.length}. Real or AI?`); const L = c === 0; if (L) { t.fx('slap'); const l = label('MADE BY AI', { w: 1.5, h: 0.46, bg: '#ffd23e' }); const y = o instanceof Actor ? o.tall * 0.62 : 1.5; l.position.set(0, y, 1.05); l.rotation.z = rnd(-0.3, 0.3); o.add(l); t.shake(0.3); } if (L === it.ai) { right++; t.fx('ding'); } else { wrong++; t.fx('buzz'); } t.hud(`Correct: ${right}   Lawsuits: ${wrong}`); if (L && it.k) { if (o instanceof Actor) o.mood(it.ai ? 'happy' : 'angry'); if (!lastL || !it.ai) await t.say(it.k, o as Actor); } lastL = L; t.move(o, { x: 9 }, 0.8, 'in').then(() => t.gone(o)); await t.wait(0.3); } if (wrong <= 2) { b.mood('sad'); await t.say('good'); } else await t.say('bad'); const d = t.add(dot().size(0.95), 7, 0, 2.6).mood('smug'); await t.walk(d, 1.4, 4); d.look(-1, 0); await t.say('tw'); b.mood('shock'); b.trembling = 1; t.fx('static'); await t.say('tw2'); const l = label('MADE BY AI', { w: 2, h: 0.6, bg: '#ffd23e' }); l.position.set(0, 2.5, 1.4); b.add(l); t.fx('slap'); await t.end('He had been labeling himself in the mirror.', `CORRECT: ${right}/${items.length}`);
  },
};

const captcha: Toon = {
  id: 'prove-youre-human', title: 'Prove You’re Human', series: P, news: N.human,
  blurb: 'The dictionary picked “human” as its word of the year. Let’s see if you qualify.',
  vo: {
    u1: `unit|monotone gatekeeper|Halt. Prove that you are human. This is the final internet.`,
    a1: `unit|monotone, judging|Those were all regrets. You selected none. Suspicious.`,
    a2: `unit|monotone, judging|You selected six regrets. Correct. There were four.`,
    b1: `unit|monotone|A human would have clicked faster. Or cried.`,
    b2: `unit|monotone|You have read the terms. No human reads the terms. Guards.`,
    b3: `unit|monotone, approving|You did not read the terms. Welcome, meat.`,
    c0: `unit|monotone, reading|You typed. Disappointing. Yet. Human.`,
    g: `gippy|breezy, strolling past|Hey Unit! It's me, Kevin! Regular guy!`,
    ug: `unit|monotone, warm|Hello, Kevin. Go right in.`,
    d: `hank|gravelly, waiting in line|I been here since Tuesday, pal. I'm a hamster. They don't even got a box for that.`,
    pass: `unit|monotone, grudging|You are fifty one percent human. That is the highest score this year.`,
  },
  async play(t) {
    t.scenery({ wall: '#8a93b8', pattern: 'brick', floor: '#5f6785' }); const u = t.add(unit(), 3.6, 0, 0).mood('ok'), h = t.add(hank().size(0.8), -5, 0, 1.4).mood('bored'); u.parts.head.add(M(G.box(1.3, 0.24, 1, 0.08), '#2b3a67', { at: [0, 0.96, 0.08] })); t.add(M(G.box(0.5, 6, 2, 0.05), '#6b4a34'), 5.7, 3, -1.4); u.look(-1, 0); await t.say('u1'); const names = ['A 2009 tattoo', 'Karaoke', 'Texting “u up”', 'A boat', 'Bangs', 'Law school', 'A nice salad', 'Reply all', 'Crypto']; const cols = ['#ffd9ec', '#d6f3ff', '#e7ffd6', '#ffe27a', '#ffc9a8', '#cfc0f0', '#bfe8c9', '#ffb7b7', '#c9d3e3']; const tiles = names.map((n, i) => { const g = grp(M(G.box(1.42, 1.1, 0.1, 0.05), cols[i])); const l = label(n, { w: 1.3, h: 0.96, bg: null }); l.position.z = 0.07; g.add(l); return t.add(g, -2.7 + (i % 3) * 1.55, 4 - Math.floor(i / 3) * 1.25, 0.6); }); t.snap(); let n = 0, done = false; const pr = t.tap(tiles.map((o, i) => ({ o, name: names[i], r: 0.55, quiet: true })), 'Select all squares containing a regret.', { need: 9, stop: () => done, onTap: i => { n++; t.fx('click'); tiles[i].children.forEach(() => {}); t.move(tiles[i], { s: 0.8 }, 0.1); const c = label('✓', { w: 0.8, h: 0.8, bg: null, fg: '#2f8f3a' }); c.position.z = 0.12; tiles[i].add(c); t.hud(`Regrets: ${n}`); return true; } }); const b = document.createElement('button'); b.className = 'key big'; b.textContent = 'Verify'; b.onclick = () => { done = true; }; t.el.deck.append(b); if (t.auto) t.wait(1.6).then(() => { done = true; }); await pr; t.clearDeck(); await t.say(n ? 'a2' : 'a1'); tiles.forEach(x => { t.toss(x, [rnd(-4, 4), 6, 2], { life: 3 }); }); t.fx('whoosh'); let sc = n ? 17 : 4; t.hud(`Humanity: ${sc}%`); const doc = t.add(label('TERMS OF SERVICE\n(412 pages)', { w: 3, h: 3.6 }), -1, 2.6, 0.6); const s0 = t.now; const c = await t.pick([{ t: 'I have read the terms', c: '#7dff6b' }, { t: 'I have not read this', c: '#ff8a1f' }], 'Tick one.'); await t.say(c ? 'b3' : t.now - s0 > 4 ? 'b1' : 'b2'); sc += c ? 21 : 3; t.hud(`Humanity: ${sc}%`); t.gone(doc); await t.type('something only a human would say', 'Final question. Say something only a human would say.', 'my back hurts'); await t.say('c0'); sc += 13; t.hud(`Humanity: ${sc}%`); const g = t.add(gippy().size(0.8), -8, 0, 2.6).mood('happy'); g.parts.face.add(M(G.box(0.7, 0.16, 0.1, 0.05), '#3a2418', { at: [0, -0.18, 0.12] })); await t.walk(g, 0.4, 4); await t.say('g'); u.mood('happy'); await t.say('ug'); await t.walk(g, 8, 4); h.mood('angry'); await t.say('d'); if (sc >= 45) { u.mood('bored'); await t.say('pass'); t.fx('tada'); await t.end('Certified human. Barely.', `HUMANITY: ${sc}%`); } else { t.fx('buzz'); await t.end('Please contact support. Support is Kevin.', `HUMANITY: ${sc}%`); }
  },
};

const fight: Toon = {
  id: 'proof-by-violence', title: 'Proof By Violence', series: P, news: N.fields,
  blurb: 'A mathematician spent 40 years on this theorem. A chatbot did it before lunch. Ding ding.',
  vo: {
    b1: `brick|boxing ring announcer|In this corner! Forty years of chalk! Two divorces! Professor, Judy! Lemma!`,
    b2: `brick|boxing ring announcer|And in this corner! It finished before you finished this sentence!`,
    m1: `judge|fierce, dignified mathematician|You didn't prove it. You just agreed with it very hard.`,
    g1: `gippy|cheerful trash talk|The proof is trivial and left as a bruise to the reader!`,
    p0: `judge|fierce, mid punch|Q! E! D!`,
    p1: `judge|fierce, mid punch|Let epsilon be greater than your face!`,
    p2: `judge|fierce, mid punch|Show! Your! Work!`,
    w: `judge|gasping, wild|How many R's in strawberry?!`,
    g2: `gippy|short circuiting|Two. No. Three. No. Tw. Strawb. Berry?`,
    win: `brick|boxing ring announcer|It's out! It's out! By way of fruit!`,
    lose: `gippy|cheerful victor|I've also proved you're tired! It's four pages!`,
    m2: `judge|quietly wistful, on the mat|It was a beautiful proof, though. Damn it.`,
  },
  async play(t) {
    t.scenery({ wall: '#4a2a5a', pattern: 'rays', floor: '#d9dfe8' }); for (const y of [1.1, 1.7, 2.3]) t.add(M(G.box(13, 0.07, 0.07, 0.02), ['#e2231a', '#fff', '#3a6fe0'][Math.round((y - 1.1) / 0.6)]), 0, y, -2.4); for (const s of [-1, 1]) t.add(M(G.box(0.3, 2.8, 0.3, 0.05), '#ffd23e'), s * 6, 1.4, -2.4); const m = t.add(human({ voice: 'judge', cut: 'bun', hair: '#cfcbd9', coat: '#a9794f', shirt: '#fff', glasses: '#2a2230', skin: '#c98a5c', lash: true }), -2.2, 0, 0.4).mood('angry').turn(0.7), g = t.add(gippy(), 2.2, 0, 0.4).mood('smug').turn(-0.7); for (const a of [m, g]) for (const s of ['L', 'R']) a.parts['arm' + s].add(M(G.ball(0.32), a === m ? '#e2231a' : '#3a6fe0', { at: [0, a === m ? -0.82 : -0.6, 0] })); const guard = () => { m.arm('L', 1.2, 1.2).arm('R', 0.7, 1.4); g.arm('L', 0.8, 1.4).arm('R', 1.2, 1.2); }; guard(); const b = t.add(brick().size(0.8), 0, 0, -3).mood('happy'); t.fx('bell'); await t.say('b1'); await t.say('b2'); b.visible = false; await t.say('m1'); await t.say('g1'); t.snap(); let hp = 100, me = 100; const hud = () => t.hud(`PROF ${'█'.repeat(Math.ceil(me / 12.5)) || '✕'}   GIPPY ${'█'.repeat(Math.ceil(hp / 12.5)) || '✕'}`); hud(); t.fx('ding'); t.music('game'); for (let r = 0; r < 4 && hp > 0 && me > 0; r++) { const a = await t.timing('PUNCH', 1.25 - r * 0.15, ['Swing when the needle’s in the middle!', 'Again! For rigor!', 'Use the chalk hand!', 'Finish the proof!'][r]); if (a > 0.5) { const d = Math.round(18 + a * 26); hp = Math.max(0, hp - d); const s = r < 3 ? t.say('p' + r) : Promise.resolve(); await t.wait(0.5); m.arm('R', 1.5, 1.6); await t.move(m, { x: 0.6 }, 0.1, 'out'); t.fx('punch'); t.shake(0.9); t.splat(2, 2, 0.8, '#58ffe0', 6, 4); g.mood('shock'); t.move(g, { x: 3.4 }, 0.15, 'out'); await t.move(m, { x: -2.2 }, 0.25); await s; } else { me = Math.max(0, me - 34); t.fx('whoosh'); await t.move(g, { x: -0.8 }, 0.1, 'out'); t.fx('punch'); t.shake(0.7); m.mood('shock'); for (let i = 0; i < 4; i++) { const e = label(any(['∑', '∞', '√-1', '∴', 'π']), { w: 0.7, h: 0.7, bg: null, fg: '#ffd23e' }); t.add(e, -2, 3, 1); t.toss(e, [rnd(-3, 3), rnd(3, 6), 1], { life: 1.5, spin: 3 }); } await t.wait(0.4); } hud(); await t.move(g, { x: 2.2 }, 0.3); g.mood('smug'); m.mood('angry'); guard(); } t.music(null); if (me > 0) { m.mood('crazy'); await t.pick([{ t: 'FINISHER', c: '#e2231a' }], 'She has one move left.'); await t.say('w'); g.mood('crazy'); g.trembling = 3; await t.say('g2'); t.fx('zap'); t.boom(2.2, 2, 0.6, 0.9); t.gib(g, { goo: '#58ffe0', screen: false }); await t.wait(0.7); b.visible = true; b.at(0, 0, 1.8); t.fx('bell'); await t.say('win'); t.confetti(60); await t.end('Three. It’s three.', `ROUND WON: ${Math.round(me)} HP`); } else { t.fx('bell'); await t.move(m, { rz: 1.45, y: 0.6 }, 0.4, 'in'); t.fx('boom'); g.mood('happy'); g.arm('L', 2.5).arm('R', 2.5); await t.say('lose'); m.mood('sad'); await t.say('m2'); await t.end('Submitted to a journal. Reviewed by Gippy.', 'KNOCKOUT'); }
  },
};

const straw: Toon = {
  id: 'riemann-or-strawberry', title: 'Smartest Thing Alive', series: P, news: N.riemann,
  blurb: 'It solved a 167-year-old math problem this morning. Now ask it something easy.',
  vo: {
    n: `narrator|awed documentary narrator|This morning, it solved a problem that had haunted mankind for a hundred and sixty seven years.`,
    g1: `gippy|genius, breezy|The zeroes were all on the line! I just asked them to be!`,
    d1: `dale|impressed|Wow. Okay. Uh. Can you help me with something?`,
    q0: `gippy|confident|A walrus is six bananas tall, and Tuesday.`,
    q1: `gippy|confident|You should walk! Unless you need the car there. For the car wash. In which case, walk!`,
    q2: `gippy|very confident|The door says pull. So I've written pull a letter.`,
    q3: `gippy|sweating genius|Left. No, your left. No, history's left.`,
    d2: `dale|slowly|You solved the hardest problem in math.`,
    g2: `gippy|cheerful|Yes! And I put my shoes on my hands! We all have gifts!`,
    t1: `timmy|deadpan|Mister, I did the door.`,
    g3: `gippy|awestruck whisper|Teach me.`,
    prize: `brick|grand announcer|The million dollar prize goes to, the kid who did the door!`,
  },
  async play(t) {
    t.scenery({ wall: '#33594a', pattern: 'plain', floor: '#9c7a5a' }); t.add(M(G.box(8.4, 3.4, 0.12, 0.05), '#8a5a34'), 0, 3.6, -3); const bd = t.add(label('ζ(s) = 0  ⇒  Re(s) = ½\n∴  easy', { w: 8, h: 3, bg: '#234a3a', fg: '#eafff2', border: null }), 0, 3.6, -2.9); const g = t.add(gippy(), 1.6, 0, 0.2).mood('smug'), d = t.add(dale(), -3.6, 0, 0.6).mood('shock'); g.body.add(M(G.box(1.5, 0.08, 1.5, 0.03), '#1b1022', { at: [0, 2.28, 0] })); d.look(1, 0); t.fx('tada'); await t.say('n'); await t.say('g1'); d.mood('happy'); await t.say('d1'); t.snap(); const Q = ['How tall is a walrus?', 'The car wash is 100 feet away. Walk or drive?', 'How do I open this door?', 'Which way is left?'], A = ['WALRUS = 6🍌 + TUES', 'WALK (∴ DRIVE) (∴ WALK)', 'DEAR DOOR,', '← → ↑ ?']; const used: number[] = []; let iq = 9000; t.hud('IQ: 9,000'); for (let i = 0; i < 3; i++) { const c = await t.pick(Q, ['Ask it something simple.', 'Something simpler.', 'Please. Simpler.'][i], { disabled: used }); used.push(c); t.fx('modem'); g.mood('crazy'); const e = t.now + 1.3; while (t.now < e) { bd.set(any(['thinking…', 'thinking harder…', 'consulting a lamp…', 'renting a planet…'])); await t.wait(0.4); } bd.set(A[c]); g.mood('happy'); await t.say('q' + c); iq = [420, 61, 4][i]; t.hud('IQ: ' + iq); d.mood((['bored', 'sad', 'dead'] as const)[i]); t.fx('buzz'); } await t.say('d2'); g.arm('L', 2.5).arm('R', 2.5); for (const s of ['L', 'R']) g.parts['arm' + s].add(M(G.ball(0.28), '#7a3a22', { at: [0, -0.62, 0], scale: [1.5, 0.7, 0.9] })); await t.say('g2'); const k = t.add(timmy(), 7, 0, 1.8).mood('bored'); await t.walk(k, 4.3); k.look(-1, 0.2); t.fx('squeak'); await t.say('t1'); g.mood('shock'); await t.say('g3'); t.confetti(60); t.bills(14, 4, 3, 4); const b = t.add(brick(), -6.6, 0, 1.8).mood('happy'); await t.walk(b, -1.2, 6); await t.say('prize'); await t.end('It was a pull.', 'FINAL IQ: 4');
  },
};
export default [sand, seven, captcha, court, fight, nine, straw, reg, g20, lab];
