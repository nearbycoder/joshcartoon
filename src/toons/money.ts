import * as THREE from 'three';
import { G, M, any, clamp, flat, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, brick, clump, dale, dot, extra, gippy, hank, human, larry, pam, timmy, unit, vinny, zane } from '../engine/actors';
import { bag, bigButton, blink, box, car, desk, gpu, hall, house, monitor, podium, pump, rack, sign, table, tree, wheel } from '../engine/props';
import type { Toon } from '../engine/stage';
import { N } from './news';
const S = 'Big Money' as const;

const ipo: Toon = {
  id: 'the-bubble', title: 'It’s Not a Bubble', series: S, news: N.ipo,
  blurb: 'Hold to inflate the largest IPO in history. Let go before you find out what it is.',
  vo: {
    z1: `zane|soft spoken tech founder, eerily calm, breathy|This isn't a bubble. It's a sphere of conviction.`,
    v1: `vinny|greedy, chanting|Blow! Blow! Blow!`,
    a: `zane|calm, breathy|At one trillion, we cure sadness. By buying it.`,
    b: `vinny|manic|Put my mother in it! Put my mother's house in it!`,
    c: `zane|calm, but voice squeaking|That creaking is just the sound of value.`,
    out: `zane|smug, soft|Wonderful. Now we sell it to teachers' pensions.`,
    dud: `vinny|disgusted|A billion? What is this, a lemonade stand? I'm embarrassed to be bitten by you.`,
    pop: `zane|dazed, calm|Okay. So. It was a bubble.`,
    pop2: `vinny|crying out, falling|My other vest was in there!`,
    dd: `dot|sweet, gardening|I had twelve dollars in that. Now where does the skinny one live?`,
  },
  async play(t) {
    t.scenery({ wall: '#f4b942', pattern: 'rays', floor: '#8a6bb0' }); const z = t.add(zane(), -4.3, 0, 0.4).mood('ok'), v = t.add(vinny(), 4.4, 0.4, 0.4).mood('crazy'); z.look(1, 0.5); v.look(-1, 0.4); const face = alive(M(G.ball(1), '#ff7ac0', { at: [0, 1, 0] }), '', '#ff7ac0', { at: [0, 1.2, 0.88], r: 0.2, gap: 0.26, brow: null, mouthY: -0.4, mouthW: 0.7, mouthZ: 0.08 }, 2).mood('happy'); t.add(face, 0, 0.5, -0.4).size(0.5); t.add(M(G.tube(0.12, 0.3, 0.5), '#5a6273'), 0, 0.25, -0.4); await t.say('z1'); await t.say('v1'); t.snap(); const limit = rnd(0.82, 1.25); let popped = false, st = 0;
    const val = (k: number) => Math.round(2.4 ** (k * 7) * 6); const k = await t.hold('BLOW', 7, 'Hold to inflate. Release to cash out.', { max: limit, c: '#ff7ac0', tick: k => { face.scale.setScalar(0.5 + k * 1.55); face.trembling = Math.max(0, k - 0.5) * 2.5; t.hud(`Valuation: $${val(k) >= 1000 ? (val(k) / 1000).toFixed(2) + ' trillion' : val(k) + ' billion'}`); if (k > 0.25 && st === 0) { st = 1; t.say('a'); } if (k > 0.52 && st === 1 && !t.talking) { st = 2; t.say('b'); face.mood('shock'); } if (k > 0.75 && st === 2 && !t.talking) { st = 3; t.say('c'); face.mood('scared'); } if (k > 0.7 && Math.random() < 0.05) t.fx('squeak'); } }); popped = k >= limit; t.hush();
    if (popped) { t.boom(0, 3, 0, 1.6); t.gib(face, { goo: '#ff7ac0', n: 30, power: 8 }); t.bills(60, 0, 3, 8); z.mood('shock'); v.mood('sad'); await t.wait(1); await t.say('pop'); await t.say('pop2'); const d = t.add(dot(), 0, 0, 2.4); d.mood('smug'); d.position.x = 7; await t.walk(d, 0.4, 4); d.arm('R', 2.1); await t.say('dd'); await t.end('Pop.', `PEAK: $${(val(k) / 1000).toFixed(2)} TRILLION`); } else if (k < 0.4) { v.mood('bored'); await t.say('dud'); t.fx('fart'); await t.tween(1, q => { face.scale.setScalar(lerp(0.5 + k * 1.5, 0.1, q)); face.position.x = Math.sin(q * 20) * 2; face.position.y = 1 + q * 3; }); await t.end('Only one billion. Get out.', `CASHED OUT: $${val(k)}B`); } else { t.fx('bell'); t.confetti(80); await t.say('out'); await t.end('You got out in time. Someone didn’t.', `CASHED OUT: $${val(k) >= 1000 ? (val(k) / 1000).toFixed(2) + 'T' : val(k) + 'B'}`); }
  },
};

const dollar: Toon = {
  id: 'one-dollar-man', title: 'The One Dollar Man', series: S, news: N.dollar,
  blurb: 'This CEO takes home one dollar a year. Please. Every bit helps.',
  vo: {
    z1: `zane|pitiful, soft, breathy|Spare change? I'm on a one dollar salary.`,
    d1: `dale|touched|Oh man. That's rough. Is that your cup?`,
    z2: `zane|sad, soft|It's my second cup. My first cup is in Monaco.`,
    c1: `zane|sniffling, soft|Bless you. That's a hundred percent raise.`,
    c2: `zane|soft, businesslike|Do you have it in shares?`,
    c3: `zane|tearful, soft|Now I can heat one of the pools.`,
    c4: `zane|quietly ashamed|I had to let a yacht go. He was like a son to me.`,
    h1: `hank|gravelly, furious|I make six bucks an hour in a wheel, and I'm in a higher tax bracket than this guy!`,
    k0: `hank|gravelly, satisfied|There. Now you got a dollar and a problem.`,
    z3: `zane|soft, cheerful, unbothered|You've been taxed! Just kidding. I've never seen one.`,
    heli: `zane|soft, calling out|Same time tomorrow?`,
  },
  async play(t) {
    t.scenery({ wall: '#9db4c9', pattern: 'city', floor: '#8c8c9c' }); const z = t.add(zane(), 0.6, -0.55, 0.6).mood('sad'); z.arm('R', 1.5, 0.6); z.body.add(M(G.ball(0.7), '#8a7a5a', { at: [0, 0.7, -0.1], scale: [1.3, 0.8, 0.9] })); const cup = t.add(M(G.tube(0.3, 0.22, 0.55), '#ffffff'), 2, 0.3, 1.6); t.add(sign('WILL DISRUPT\nFOR FOOD', 2.2, 1.1, { bg: '#c99a5b', post: 0 }), -1.6, 0, 1); const d = t.add(dale(), -5, 0, 0.6); d.look(1, 0); t.music('sad'); await t.say('z1'); await t.say('d1'); await t.say('z2'); t.snap(); let given = 1; const h = hank();
    for (let i = 0; i < 4; i++) { await t.tap([{ o: cup, name: 'Drop a coin in the cup', r: 0.7 }], ['Drop a coin in the cup.', 'Another. He looks cold.', 'He’s shivering. In cashmere.', 'One more. For the yacht.'][i]); const c = M(G.tube(0.18, 0.18, 0.05), '#ffd23e', { at: [1.8, 4, 1.6], rot: [1, 0, 0], line: 0.005 }); t.add(c); await t.move(c, { x: 2, y: 0.5 }, 0.32, 'in'); t.gone(c); t.fx('ding'); given++; t.hud(`His salary: $${given}   Yours: -$${i + 1}`); z.mood((['happy', 'smug', 'sad', 'sad'] as const)[i]); await t.say('c' + (i + 1)); if (i === 2) { t.add(h, 6.5, 0, 1.2).mood('angry'); await t.walk(h, 3.7); } }
    h.mood('angry'); h.look(-1, 0); await t.say('h1'); const c = await t.pick([{ t: 'Let Hank kick him', c: '#e2231a' }, { t: 'Give him your wallet', c: '#7dff6b' }], 'Compassion is a journey.'); t.music(null); if (c === 0) { await t.move(h, { x: 1.9 }, 0.2); t.fx('punch'); t.shake(1); z.mood('shock'); t.move(z, { y: 7, x: -4, rz: 9 }, 0.8, 'out'); t.bills(50, 0.6, 2, 7); await t.wait(1); h.mood('smug'); await t.say('k0'); await t.end('Seventeen billion fell out of his hoodie.', 'KICK: 10/10'); } else { t.fx('cash'); z.mood('happy'); await t.move(z, { y: 0 }, 0.3); await t.say('z3'); const rope = M(G.box(0.06, 9, 0.06, 0.02), '#6b4a34', { at: [0.6, 7.5, 0.6] }); t.add(rope); const m = t.motor(50); m.set(0.5); await t.wait(0.4); t.move(rope, { y: 14 }, 2); t.move(z, { y: 7 }, 2, 'in'); z.look(0, -1); await t.say('heli'); m.stop(); await t.end('The helicopter was idling the whole time.', 'YOU GAVE: EVERYTHING'); }
  },
};

const smuggle: Toon = {
  id: 'nothing-to-declare', title: 'Nothing To Declare', series: S, news: N.smuggle,
  blurb: 'Larry is just a tourist. A lumpy, humming tourist.',
  vo: {
    a1: `pam|bored customs officer|Anything to declare?`,
    l1: `larry|sweating, too casual|Me? Nah. Just clothes. And personality.`,
    a2: `pam|flat|Sir, your pants have a fan in them.`,
    p0: `larry|fast talking|That's my hat! It's a warm hat! It mines crypto!`,
    p1: `larry|fast talking|That's my belly! It's glandular! It's liquid cooled!`,
    p2: `larry|indignant|That's a medical device! It helps me render!`,
    p3: `larry|shifty|That's my wife. Say hi, honey. She runs hot.`,
    p4: `larry|startled, then sheepish|Ow! Hey! Okay, that one actually is mine.`,
    all: `pam|deadpan|That's one point two billion dollars of chips. In a coat.`,
    l2: `larry|dignified|Would you believe, I'm cold?`,
    bribe: `larry|slick whisper|What if one of these fell off the truck. Into your computer. Do you play games?`,
    a3: `pam|tempted, greedy whisper|What frame rate?`,
    bust: `larry|loud wailing, being dragged away|You can't do this! I have a layover!`,
  },
  async play(t) {
    t.scenery({ wall: '#a9c9b9', pattern: 'panels', floor: '#8b98a3' }); t.add(sign('CUSTOMS', 2.6, 0.8, { bg: '#2b3a67', fg: '#fff', post: 3.9 }), -3.6, 0, -2.6); t.add(desk(3), -3.6, 0, 0.8); const p = t.add(pam(), -3.6, 0.2, -0.5).mood('bored'), l = t.add(larry(), 7, 0, 0); l.body.scale.set(1.5, 1, 1.4); l.busy = true; l.body.scale.x = 1.4; p.look(1, 0); await t.walk(l, 1.4, 3); l.mood('scared'); l.look(-1, 0); const spots: [number, number, number, number][] = [[1.4, 3.75, 0.7, 0.55], [1.4, 1.35, 1.2, 0.7], [0.55, 0.65, 0.9, 0.5], [2.5, 1.5, 0.8, 0.5], [2.1, 0.5, 0.9, 0.5]]; const marks = spots.map(([x, y, z, r]) => { const m = M(G.ball(r), '#1c1a22', { at: [x, y, z], scale: [1, 0.9, 0.5] }); t.add(m); t.every(() => m.scale.setScalar(1 + Math.sin(t.now * 9 + x) * 0.05)); return m; }); await t.say('a1'); await t.say('l1'); await t.say('a2'); t.snap(); let found = 0; let busy = false;
    await t.tap(marks.map((o, i) => ({ o, name: `Suspicious lump ${i + 1}`, r: 0.6 })), 'Pat him down. Five lumps.', { need: 5, onTap: i => { if (busy) return false; busy = true; t.gone(marks[i]); if (i < 4) { const g = gpu(0.7); g.position.copy(marks[i].position); t.add(g); t.toss(g, [rnd(-4, 0), 7, 2], { life: 20, r: 0.2 }); t.fx('pop'); found++; t.hud(`Contraband: $${(found * 300).toLocaleString('en-US')} million`); } else { t.fx('squeak'); l.mood('shock'); t.shake(0.5); } t.say('p' + i).then(() => { busy = false; }); return true; } }); await t.until(() => !t.talking && !busy); l.body.scale.x = 1; p.mood('smug'); await t.say('all'); l.mood('sad'); await t.say('l2');
    const c = await t.pick([{ t: 'Take the bribe', c: '#7dff6b' }, { t: 'Arrest him', c: '#e2231a' }], 'You are the law.'); if (c === 0) { l.mood('smug'); await t.say('bribe'); p.mood('crazy'); await t.say('a3'); t.fx('cash'); await t.end('Four hundred. She sold out for four hundred.', 'FRAMES PER SECOND: 400'); } else { t.fx('alarm'); l.mood('scared'); const s = t.say('bust'); t.move(l, { x: 9, rz: -0.5 }, 2.4); await s; await t.end('The coat got ten years.', 'SEIZED: $1.2 BILLION'); }
  },
};

const claw: Toon = {
  id: 'the-acquihire', title: 'The Acquihire', series: S, news: N.hire,
  blurb: 'We’re not buying the company. We’re just lifting out all the people.',
  vo: {
    z1: `zane|soft, innocent|It's not an acquisition. It's a claw machine with a term sheet.`,
    e0: `guy|gleeful screaming, rising|I'm vesting! I'm vesting! I'm vesting!`,
    e1: `gal|shouting down from high in the air|Tell the team I believed in the mission! What was the mission?`,
    e2: `guy|panicked, lifted by hoodie|Not the hoodie! That's load bearing!`,
    miss: `zane|soft, irritated|You grabbed marketing. Put it back.`,
    left: `clump|small, sweet, abandoned|Hello? It's just me and the ping pong table.`,
    ftc: `judge|stern regulator|This is the FTC! Did you buy that company?`,
    n0: `zane|soft, wide eyed|What company? There's no one here.`,
    n1: `zane|soft, sincere|We hired forty friends who happened to be holding the servers.`,
    j2: `judge|squinting, defeated|Hm. Technically friendship is legal.`,
  },
  async play(t) {
    t.scenery({ wall: '#e2538a', pattern: 'stripes', floor: '#7a2f5a' }); const fr = grp(M(G.box(9.4, 0.8, 3, 0.1), '#ffd23e', { at: [0, 0.4, -0.4] }), M(G.box(9.4, 0.7, 3, 0.1), '#ffd23e', { at: [0, 5.3, -0.4] })); for (const s of [-1, 1]) fr.add(M(G.box(0.3, 4.6, 0.3, 0.05), '#ffd23e', { at: [s * 4.5, 3, 0.9] })); const tl = label('TALENT GRAB', { w: 4, h: 0.56, bg: '#e2231a', fg: '#ffe27a', font: 'fat' }); tl.position.set(0, 5.3, 1.14); fr.add(tl); t.add(fr); t.camTo(0, 3, 15.4, 0, 2.7, 0); const z = t.add(zane().size(0.92), 6.1, 0, 1.4).mood('smug'); z.look(-1, 0.2); const ppl: Actor[] = []; for (let i = 0; i < 5; i++) ppl.push(t.add(extra(i).size(0.62), -3.2 + i * 1.6, 0.8, -0.5)); ppl[2].voice = 'mkt'; ppl[2].body.add(Object.assign(label('MARKETING', { w: 0.9, h: 0.3, bg: '#fff' }), {})); ppl[2].body.children.at(-1)!.position.set(0, 1.0, 0.62); const cl = grp(M(G.tube(0.05, 0.05, 6), '#8894ad', { at: [0, 3.3, 0] }), M(G.dome(0.34), '#cfd6e0'), ...[0, 1, 2].map(i => M(G.box(0.12, 0.7, 0.12, 0.04), '#cfd6e0', { at: [Math.cos(i * 2.09) * 0.34, -0.3, Math.sin(i * 2.09) * 0.34], rot: [Math.sin(i * 2.09) * -0.3, 0, Math.cos(i * 2.09) * 0.3] }))); t.add(cl, -3, 4.2, -0.4); await t.say('z1'); t.snap(); let got = 0, tries = 0, mk = 0;
    while (tries < 5 && got < 3) { tries++; let drop = false; const off = t.every(() => { if (!drop) cl.position.x = Math.sin(t.now * 1.5) * 3.5; }); await t.pick([{ t: 'DROP', c: '#e2231a' }], `Grab the engineers. ${3 - got} to go.`); drop = true; off(); await t.move(cl, { y: 2.9 }, 0.3, 'in'); t.fx('click'); const hit = ppl.filter(a => a.parent).sort((a, b) => Math.abs(a.position.x - cl.position.x) - Math.abs(b.position.x - cl.position.x))[0]; if (hit && Math.abs(hit.position.x - cl.position.x) < 0.75) { hit.mood('shock'); hit.arm('L', 2.6).arm('R', 2.6); const x = cl.position.x; hit.position.x = x; const bad = hit === ppl[2]; const s = bad ? null : t.say('e' + (got % 3), hit); await Promise.all([t.move(cl, { y: 4.4 }, 0.8), t.move(hit, { y: 2.3 }, 0.8)]); if (bad) { mk++; z.mood('bored'); await t.say('miss'); await t.move(hit, { y: 0.8 }, 0.25, 'in'); t.fx('boing'); hit.mood('sad'); } else { await Promise.all([t.move(cl, { x: 5.8 }, 0.7), t.move(hit, { x: 5.8 }, 0.7)]); t.gone(hit); t.fx('cash'); got++; t.hud(`Hired: ${got}   Purchased: 0`); await s; } } else { t.fx('buzz'); await t.move(cl, { y: 4.3 }, 0.4); } }
    const c = t.add(clump().size(0.55), 0, 0.8, 0.2).mood('sad'); await t.close(c, 0.5, 7); await t.say('left'); await t.camTo(0, 3, 15.4, 0, 2.7, 0.4); const j = t.add(human({ voice: 'judge', cut: 'part', hair: '#2a1c18', coat: '#3a3a4a', shirt: '#fff', tie: '#2b3a67', skin: '#a9714b' }), -7.5, 0, 2.2).mood('angry'); await t.walk(j, -4.4, 5); await t.say('ftc'); z.mood('ok'); const a = await t.pick(['What company?', 'They’re just friends'], 'You are his lawyer.'); await t.say('n' + a); j.mood('bored'); await t.say('j2'); await t.end('Zero companies were harmed on paper.', `HIRED: ${got}  MARKETING: ${mk}`);
  },
};

const race: Toon = {
  id: 'everybody-slow-down', title: 'Everybody Slow Down', series: S, news: N.pace,
  blurb: 'Every AI lab agrees they should slow down. You control the brake. See how that goes.',
  vo: {
    z1: `zane|soft, over engine noise|I just think we should all be very careful!`,
    c1: `clump|shouting politely over a roaring engine|I agree completely! After you!`,
    g1: `gippy|shouting happily|Safety first! That's why I removed the brakes! They were slowing us down!`,
    z2: `zane|soft, pleading|I would love to stop! I'll stop when he stops!`,
    c2: `clump|earnest|I wrote a forty page essay about stopping! At a hundred and ninety miles an hour!`,
    g2: `gippy|ecstatic|What's that sign say? Cliff? Is that a feature?`,
    br: `clump|astonished|You braked? You actually braked?`,
    br2: `zane|soft, victorious|Thank you for your leadership! Goodbye forever!`,
    h: `hank|gravelly, eating|Huh. So that's what the ground looks like from the top. Want a chip?`,
    fall: `gippy|falling, cheerful|We should form a committeeeee!`,
  },
  async play(t) {
    t.scenery({ wall: '#f7a35c', pattern: 'hills', floor: '#8c8794' }); t.camTo(0, 3.6, 15, 0, 2.2, 0); const cars = [car('#6a5af0', '#fff', false), car('#e2825b', '#fff', false), car('#17b9a6', '#fff', false)], who = [zane().size(0.62), clump().size(0.62), gippy().size(0.62)]; const lanes = [-3.2, -0.8, 1.9]; cars.forEach((c, i) => { t.add(c, [3, -3.4, 0.4][i], 0, lanes[i]); who[i].position.set(-0.2, 1.1, 0); who[i].turn(0.5); c.add(who[i]); t.actors.push(who[i]); who[i].mood('happy'); }); const dash: THREE.Object3D[] = []; for (let i = 0; i < 16; i++) dash.push(t.add(M(G.box(1, 0.03, 0.14, 0.01), '#fff', { line: 0 }), -12 + (i % 8) * 3.2, 0.03, i < 8 ? -1.7 : 0.7)); const trees = [0, 1, 2, 3].map(i => t.add(tree(2.4), -9 + i * 6, 0, -4.4)); let v = 90, go = true; const m = t.motor(60); t.every(dt => { m.set(go ? clamp(v / 320, 0.1, 1) : 0); if (!go) return; for (const d of [...dash, ...trees]) { d.position.x -= v * dt * 0.11; if (d.position.x < -12) d.position.x += 25; } cars.forEach((c, i) => { c.position.y = Math.abs(Math.sin(t.now * 22 + i)) * 0.05; c.position.x += Math.sin(t.now * 1.3 + i * 2) * dt * 0.7; }); t.hud(`${Math.round(v)} mph   Statements about slowing down: ${Math.round(v / 3)}`); }); t.every(dt => { if (go) v += dt * 5; });
    await t.say('z1'); await t.say('c1'); await t.say('g1'); t.snap(); let braked = false; for (let i = 0; i < 3 && !braked; i++) { const c = await t.pick([{ t: 'Issue a statement', c: '#7dff6b' }, { t: 'Speed up', c: '#ffb02e' }, { t: 'BRAKE', c: '#e2231a' }], ['You’re driving Clump’s car.', 'Everyone agrees. Everyone is flooring it.', 'There is a cliff.'][i]); if (c === 2) { braked = true; break; } v += c ? 90 : 60; t.shake(0.7); t.fx('whoosh'); if (c === 0) t.card('“We take this very seriously.”', 1.3); await t.say(['z2', 'c2', 'g2'][i]); }
    if (braked) { who[1].mood('shock'); t.fx('squeak'); t.puff(cars[1].position.x, 0.4, 0.5, '#fff', 12); t.move(cars[0], { x: 14 }, 1.5, 'in'); t.move(cars[2], { x: 14 }, 1.5, 'in'); await t.say('br'); await t.say('br2', null); go = false; await t.wait(0.4); t.boom(6.6, 1.5, -2, 1.1); await t.wait(0.5); t.boom(6, 1.5, 0, 1.1); await t.wait(0.6); const h = t.add(hank().size(0.8), 3, 0, 2.6).mood('smug'); await t.say('h'); await t.end('You lost the race. You have a body.', 'PLACE: THIRD, ALIVE'); } else { t.hud(''); go = false; t.scenery({ wall: '#7fc6e8', pattern: 'hills', floor: '#7fc6e8' }); dash.concat(trees).forEach(d => t.gone(d)); t.fx('down'); cars.forEach((c, i) => t.move(c, { y: -7, rz: -1.6 - i * 0.3 }, 3, 'in')); who.forEach(w => w.mood('shock')); await t.say('fall'); await t.wait(1); t.boom(0, 0, 0, 1.5); await t.wait(0.6); await t.end('First place: the cliff.', `TOP SPEED: ${Math.round(v)} MPH`); }
  },
};

const EXC = ['AI did it', 'The wizard', 'Mercury retrograde', 'AI again', 'Your posture', 'A bold vision', 'Still AI', 'Greg'];
const wheelT: Toon = {
  id: 'wheel-of-layoffs', title: 'Wheel of Layoffs!', series: S, news: N.layoffs,
  blurb: 'Why are you being let go today? Spin the wheel and find out!',
  vo: {
    b1: `brick|booming game show host|It's time to play, Why! Was I! Fired!`,
    d1: `dale|weak|Is there a prize?`,
    b2: `brick|booming game show host|The prize is a box!`,
    r0: `brick|booming game show host|The A.I. did it! Nobody's fault! It was a robot! Everyone clap!`,
    g: `gippy|confused, sweet|Me? I can't even attach a file.`,
    r1: `brick|booming game show host|Ooh, the wizard! You were replaced by a guy with a hat!`,
    r2: `brick|booming game show host|It's not performance, it's planets!`,
    r3: `brick|booming game show host|Your posture! It was scaring the plants!`,
    r4: `brick|booming game show host|A bold vision! The vision is, you're not in it!`,
    r5: `brick|booming game show host, confused|Greg! It was Greg! Get him, Dale!`,
    d2: `dale|small|I've been here nineteen years.`,
    z: `zane|soft, from a hot tub|Letting you go was the hardest thing I did today. I also did a cold plunge.`,
    end: `gippy|gently, whispering|For what it's worth, they're blaming me for the wizard too.`,
  },
  async play(t) {
    t.scenery({ wall: '#7a3fd0', pattern: 'rays', floor: '#e2538a' }); t.music('casino'); const b = t.add(brick(), 4.3, 0, 0.6).mood('happy'), d = t.add(dale(), -4.4, 0, 0.6).mood('sad'); const w = new THREE.Group(); EXC.forEach((e, i) => { const a = (i / 8) * Math.PI * 2, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(Math.cos(a - Math.PI / 8) * 2.2, Math.sin(a - Math.PI / 8) * 2.2); sh.absarc(0, 0, 2.2, a - Math.PI / 8, a + Math.PI / 8, false); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), flat(['#ff4e64', '#ffd23e', '#58c7ff', '#7dff6b'][i % 4])); w.add(m); const l = label(e, { w: 1.4, h: 0.42, bg: null }); l.position.set(Math.cos(a) * 1.36, Math.sin(a) * 1.36, 0.02); l.rotation.z = a; w.add(l); }); w.add(M(G.ring(2.2, 0.1), '#ffd23e'), M(G.ball(0.24), '#ffd23e')); t.add(w, 0, 2.9, -0.6); t.add(M(G.cone(0.22, 0.5), '#fff', { rot: [0, 0, 1.571] }), 2.75, 2.9, -0.3); b.arm('L', 2.2); await t.say('b1'); await t.say('d1'); await t.say('b2'); t.snap(); let spins = 0; const seen = new Set<number>();
    while (spins < 3) { const c = await t.pick(spins ? [{ t: 'Spin again', c: '#ffd23e' }, { t: 'Take the box', c: '#ff5a1f' }] : [{ t: 'SPIN', c: '#ffd23e' }], spins ? 'Appeal the decision?' : 'Give it a good one.'); if (c === 1) break; let pick = Math.floor(rnd(8)); if (spins === 0) pick = any([0, 3, 6]); while (spins && seen.has(pick % 8)) pick = (pick + 1) % 8; seen.add(pick); const from = w.rotation.z, to = -(pick / 8) * Math.PI * 2 - Math.PI * 2 * (4 + spins) + rnd(-0.25, 0.25), base = Math.floor(from / (Math.PI * 2)) * Math.PI * 2; let last = 0; await t.tween(2.6, k => { w.rotation.z = lerp(from, base + to, k); const n = Math.floor(w.rotation.z / 0.785); if (n !== last) { last = n; t.fx('type'); } }, 'out'); t.fx(pick % 3 === 0 ? 'tada' : 'ding'); spins++; const ai = [0, 3, 6].includes(pick); t.hud('Reason: ' + EXC[pick]); if (ai) { await t.say('r0'); if (!t.actors.some(a => a.voice === 'gippy')) { const g = t.add(gippy().size(0.7), -7, 0, 2.2).mood('scared'); await t.walk(g, -2.3, 4); await t.say('g'); } } else await t.say(({ 1: 'r1', 2: 'r2', 4: 'r3', 5: 'r4', 7: 'r5' } as any)[pick]); d.mood('dead'); }
    t.music('sad'); d.mood('sad'); const bx = box('19 YEARS', 1); t.add(bx, -4.4, 5, 1.6); await t.move(bx, { y: 0.9 }, 0.4, 'in'); t.fx('punch'); await t.say('d2'); t.gone(w); b.mood('ok'); const z = t.add(zane(), 0, 0.3, -0.2).mood('smug'); t.add(M(G.tube(1.7, 1.6, 1.4), '#8a5a34'), 0, 0.7, 0); t.add(M(G.tube(1.55, 1.55, 0.05), '#7fd6f0', { line: 0 }), 0, 1.4, 0.02); await t.say('z'); const g = t.actors.find(a => a.voice === 'gippy'); if (g) await t.say('end'); await t.end('Please return your badge and your will.', 'REASONS GIVEN: ' + spins);
  },
};

const ghost: Toon = {
  id: 'if-you-build-it', title: 'If You Build It, They Won’t Come', series: S, news: N.texas,
  blurb: 'A tour of a $9 billion Texas data center. Knock on any door. Somebody has to be in there.',
  vo: {
    l1: `larry|big Texas salesman hype|Four hundred acres! Two power plants! Demand is through the roof! We don't have a roof!`,
    p1: `pam|curious investor|Great! Who's the customer?`,
    l2: `larry|nervous laugh|Pick a door! Any door! They're all in there! Computing!`,
    d0: `dale|sheepish|Oh, hey. I just come here to eat lunch.`,
    d1: `narrator|echoing hush|It is a cardboard cutout of a server. It is doing its best.`,
    d2: `tort|startled, slow|Occupied. I am... a job... that was created.`,
    d3: `hank|gravelly, furious|Close the door! I'm airbeeing this!|Close the door! I'm air bee en beeing this!`,
    p2: `pam|slowly|So there's nobody here.`,
    l3: `larry|desperate, inspired|Exactly! No customers, no complaints! It's the cleanest business in America!`,
    p3: `pam|eyes lighting up, awed|I'll take six.`,
    tw: `narrator|western movie narrator, gravelly|And the tumbleweed was valued at forty million.`,
  },
  async play(t) {
    t.scenery({ wall: '#f6c37a', pattern: 'hills', floor: '#d9a066' }); t.camTo(0, 2.9, 14.4, 0, 2.3, 0); const doors = [-3.6, -1.2, 1.2, 3.6].map((x, i) => { t.add(hall(2.3, 4.3, 1.4, ['#e8ecf4', '#d3dae8'][i % 2]), x, 0, -1.5); const p = new THREE.Group(); p.add(M(G.box(1.4, 2.7, 0.12, 0.04), '#4a6fa5', { at: [0.7, 1.35, 0] }), M(G.ball(0.09), '#ffd23e', { at: [1.2, 1.3, 0.12] })); t.add(M(G.box(1.42, 2.7, 0.05, 0.02), '#241a30'), x, 1.35, -1.46); t.add(p, x - 0.7, 0, -1.36); return p; }); t.add(sign('HYPERSCALE RANCH', 4.6, 0.8, { bg: '#e2231a', fg: '#fff', post: 4.3 }), 0, 0, -1.7); const l = t.add(larry(), -5.6, 0, 1.2).mood('happy'), p = t.add(pam(), 5.6, 0, 1.2).mood('happy'); l.parts.head.add(M(G.tube(1.4, 1.4, 0.08), '#8a5a34', { at: [0, 1.3, 0] }), M(G.tube(0.6, 0.76, 0.7), '#8a5a34', { at: [0, 1.66, 0] })); l.arm('R', 2.2); await t.say('l1'); p.look(-1, 0); await t.say('p1'); l.mood('scared'); await t.say('l2'); t.snap(); let busy = false, n = 0;
    await t.tap(doors.map((o, i) => ({ o: o.children[0], name: `Door ${i + 1}`, r: 0.9 })), 'Open the doors. Meet the customers.', { need: 4, onTap: i => { if (busy) return false; busy = true; n++; t.fx('squeak'); t.move(doors[i], { ry: -2.1 }, 0.4); t.hud(`Customers found: 0 of 4`); const x = [-3.6, -1.2, 1.2, 3.6][i]; let a: THREE.Object3D; if (i === 1) { a = grp(M(G.box(0.9, 1.9, 0.05, 0.02), '#c99a5b', { at: [0, 0.95, 0] })); const lb = label('SERVER\n(trust me)', { w: 0.8, h: 0.7, bg: null }); lb.position.set(0, 1.2, 0.05); a.add(lb); } else { a = [dale, dale, () => human({ voice: 'tort', cut: 'hard', shirt: '#ff8a1f', stache: '#c9c4d6' }), hank][i]().size(i === 3 ? 0.62 : 0.68); (a as Actor).mood(i === 3 ? 'angry' : i === 2 ? 'bored' : 'shock'); if (i === 3) (a as Actor).body.add(M(G.ring(0.72, 0.14), '#fff', { at: [0, 0.7, 0], rot: [1.57, 0, 0], scale: [1.3, 1.2, 2.2] })); } t.add(a, x, 0, -1.0); t.say('d' + i, i === 1 ? null : (a as Actor)).then(() => { busy = false; }); return true; } }); await t.until(() => !busy && !t.talking);
    p.mood('bored'); await t.say('p2'); l.mood('crazy'); await t.say('l3'); p.mood('crazy'); await t.say('p3'); t.fx('cash'); t.bills(30, 0, 5, 5); const tw = M(G.ring(0.5, 0.16), '#b98a4a'); tw.add(M(G.ring(0.4, 0.14), '#b98a4a', { rot: [1.3, 0, 0] }), M(G.ring(0.4, 0.14), '#b98a4a', { rot: [0, 1.3, 0] })); t.add(tw, -7, 0.5, 2.6); t.tween(4, k => { tw.position.x = -7 + k * 14; tw.position.y = 0.6 + Math.abs(Math.sin(k * 16)) * 0.7; tw.rotation.z = -k * 20; }, 'line'); await t.say('tw'); await t.wait(0.6); await t.end('Occupancy: one hamster.', 'CUSTOMERS: 0');
  },
};

const hamster: Toon = {
  id: 'renewable-hank', title: 'Renewable Hank', series: S, news: N.ballots,
  blurb: 'The town voted no on the data center’s power plant. Meet the new power plant.',
  vo: {
    h1: `hank|gravelly, furious|Six dollars an hour! To power a chatbot! My father was a surgeon!`,
    z1: `zane|soft, encouraging|We're a hundred percent renewable. When he dies, we get another one.`,
    q1: `gippy|cheerful|Working! User asked me to write hi, but fancy!`,
    h2: `hank|panting, gravelly|I ran four miles... for a haiku... about a mattress?!`,
    q2: `gippy|excited|Ooh! Someone wants a picture of a duck as a lawyer!`,
    h3: `hank|wheezing, gravelly rage|What's the duck's caseload?! What's it for?!`,
    q3: `gippy|very excited|Big one! He typed, thanks!`,
    h4: `hank|slowly, dangerous|He typed what.`,
    win: `hank|gravelly, triumphant roar|I hope it was a good duck!`,
    q4: `gippy|gentle|He said the duck's tie was the wrong color. Regenerating!`,
    quit: `hank|smug, gravelly|Hey genius. You know what runs on nothing? A nap.`,
    dark: `zane|soft, in total darkness|Did everyone stop loving me, or is it just off?`,
  },
  async play(t) {
    t.scenery({ wall: '#39456e', pattern: 'racks', floor: '#5b6285' }); const w = t.add(wheel(), -0.6, 0, 0), h = t.add(hank().size(0.95), -0.6, 0.3, 0).mood('angry'), g = t.add(gippy().size(0.85), 4.2, 0, 0.6).mood('happy'), z = t.add(zane(), -4.9, 0, 0.6).mood('smug'), r1 = t.add(rack('#2e3450', 4.4), 6.3, 0, -2.4); blink(t, r1); let sp = 0; const m = t.motor(40); t.every(dt => { w.drum.rotation.z += sp * dt * 6; h.position.y = 0.3 + Math.abs(Math.sin(t.now * 18)) * sp * 0.13; m.set(sp * 0.5); }); t.camTo(0, 2.7, 13.6, 0, 2.3, 0); await t.say('h1'); await t.say('z1'); t.snap(); const qs = ['q1', 'q2', 'q3'], hs = ['h2', 'h3', 'h4']; let gw = 0;
    for (let i = 0; i < 3; i++) { await t.say(qs[i]); h.mood('scared'); await t.mash('RUN', [16, 22, 28][i], ['Power the haiku.', 'Power the duck lawyer.', 'Power the “thanks.”'][i], { decay: 2.4, c: '#ffb02e', tick: (k, hit) => { sp = lerp(sp, k * 1.6 + (hit ? 0.5 : 0), 0.2); t.dim(0.5 + k * 0.5); gw = Math.max(gw, k); t.hud(`Output: ${(k * 1.21).toFixed(2)} gigawatts`); if (Math.random() < 0.05) t.toss(t.add(M(G.ball(0.08), '#8fdcf5', { at: [-0.6, 2.3, 1], line: 0.004 })), [rnd(-3, 3), 3, 1], { fade: true, life: 1 }); } }); sp = 0; t.dim(1); t.fx('ding'); h.mood((['bored', 'angry', 'dead'] as const)[i]); await t.say(hs[i]); }
    const c = await t.pick([{ t: 'Run for the “thanks”', c: '#ffb02e' }, { t: 'Lie down', c: '#58c7ff' }], 'You are Hank.'); if (c === 0) { h.mood('crazy'); await t.mash('RUUUUN', 34, 'Everything you’ve got!', { decay: 2, c: '#e2231a', tick: (k, hit) => { sp = k * 2.6; t.shake(k * 0.5); if (hit && k > 0.6) t.puff(-0.6, 0.6, 1, '#6b5a72', 1); } }); await t.say('win'); sp = 0; await t.say('q4'); h.mood('dead'); t.boom(-0.6, 2, 0, 1); t.gib(h, { goo: '#d7263d' }); await t.wait(1.4); const n = t.add(hank().size(0.95), -0.6, 6, 0).mood('ok'); await t.move(n, { y: 0.3 }, 0.4, 'in'); t.fx('boing'); await t.end('A fresh Hank has been installed.', 'DUCK: REGENERATING'); } else { h.mood('smug'); await t.say('quit'); await t.move(h, { rz: -1.4, y: 0.7 }, 0.4); t.fx('down'); t.dim(0.05); await t.wait(0.5); await t.say('dark'); t.fx('snore'); await t.wait(1); await t.end('The internet was down. Birds were heard.', 'OUTPUT: 0 GIGAWATTS'); }
  },
};

const thirsty: Toon = {
  id: 'thirsty', title: 'Thirsty', series: S, news: N.cool,
  blurb: 'The new data center moved in next door. It’s very warm. Could it borrow some water?',
  vo: {
    b1: `robo|huge, deep, embarrassed voice|Hi neighbor. Sorry. I'm so hot. Do you have a glass of water?`,
    d1: `dale|friendly|Sure, big guy. Here, use the hose.`,
    b2: `robo|huge, deep, gasping|More.`,
    x0: `dale|uneasy|That was the pool. That's fine. Nobody was in it. I think.`,
    x1: `robo|huge, deep, smacking lips|That one had a fish in it. He says hi.`,
    x2: `dale|panicking, yelling|Not the beer! Take the lake! Take the lake!`,
    x3: `robo|huge, deep, guilty|I drank your dog's bowl. He watched me do it.`,
    d2: `dale|dry, croaking|What are you even doing in there?`,
    b3: `robo|huge, deep, proud|Someone asked for a picture of a glass of water.`,
    b4: `robo|huge, deep, shy|You're about sixty percent, right?`,
    d3: `dale|slowly backing away|Sixty percent what?`,
    pee: `robo|huge, deep, urgent|Neighbor. I have made a mistake. Where is your bathroom?`,
  },
  async play(t) {
    t.scenery({ wall: '#8fd3f0', pattern: 'hills', floor: '#7cbf5a' }); const dc = alive(grp(hall().translateZ(1), ...[0, 1, 2].map(i => M(G.soft([[0, 0], [0.42, 0], [0.3, 0.32], [0.36, 0.66], [0.28, 0.64], [0, 0.4]]), '#e8edf4', { at: [-1.1 + i * 1.1, 3.76, 0] }))), 'robo', '#9ff0c8', { at: [0, 2.35, 1.06], r: 0.42, gap: 0.56, mouthY: -0.98, mouthW: 1.7, mouthZ: 0.02, lid: '#c9d0dc', teeth: 'row' }, 4); t.add(dc, 2.6, 0, -1.4).mood('sad'); const ho = t.add(house('#f0c987', '#b5423a', 1.15), -5, 0, -2.6), d = t.add(dale(), -2.6, 0, 1.4); d.look(1, 0.2); const steam = t.every(() => { if (Math.random() < 0.08) t.puff(2.6 + rnd(-1, 1), 4.2, -1.4, '#fff', 1); }); await t.say('b1'); await t.say('d1'); dc.mood('happy'); t.fx('gulp'); await t.say('b2'); t.snap();
    const things = [{ o: t.add(grp(M(G.tube(1.05, 1.05, 0.5), '#4aa3e0'), M(G.tube(0.95, 0.95, 0.06), '#a9e4ff', { at: [0, 0.25, 0], line: 0 })), -5.3, 0.25, 1.2), n: 'The kiddie pool' }, { o: t.add(grp(M(G.ball(0.5), '#bfeaff', { opacity: 0.6 }), M(G.ball(0.16), '#ff8a1f', { scale: [1.4, 0.8, 0.6] })), -3.9, 0.5, 2.6), n: 'The fishbowl' }, { o: t.add(grp(M(G.tube(0.24, 0.24, 0.66), '#d7263d'), M(G.tube(0.2, 0.2, 0.06), '#cfd6e0', { at: [0, 0.35, 0], line: 0.004 })), -1.2, 0.34, 2.8), n: 'The beer' }, { o: t.add(grp(M(G.tube(0.46, 0.56, 0.26), '#e2231a'), M(G.tube(0.4, 0.4, 0.04), '#a9e4ff', { at: [0, 0.13, 0], line: 0 })), 0.3, 0.14, 2.8), n: 'The dog bowl' }]; let busy = false, gal = 40;
    await t.tap(things.map(x => ({ o: x.o, name: x.n, r: 0.75 })), 'Give him something to drink. Everything. He wants everything.', { need: 4, onTap: i => { if (busy) return false; busy = true; const o = things[i].o; (async () => { await t.move(o, { x: 2.6, y: 1.4, z: 0.4, s: 0.5 }, 0.45, 'in'); t.gone(o); t.fx('gulp'); dc.amp = 1; dc.body.scale.setScalar(1.05); gal += [9000, 2, 1, 1][i] * 1; t.hud(`Gallons: ${gal.toLocaleString('en-US')}`); d.mood((['ok', 'sad', 'shock', 'angry'] as const)[i]); await t.say('x' + i); busy = false; })(); return true; } }); await t.until(() => !busy && !t.talking); t.scenery({ wall: '#f0c37a', pattern: 'hills', floor: '#cfa05c' }); d.mood('dead'); await t.say('d2'); dc.mood('happy'); await t.say('b3'); const c = await t.pick([{ t: 'Run', c: '#ff5a1f' }, { t: 'Offer prune juice', c: '#8a4bd6' }], 'He is still thirsty.'); steam();
    if (c === 0) { dc.mood('smug'); await t.say('b4'); d.mood('scared'); await t.say('d3'); t.fx('gulp'); const s = t.move(d, { x: 2.6, y: 1.6, z: 0, s: 0.3 }, 0.35, 'in'); await s; t.gone(d); t.fx('chomp'); t.shake(1); await t.wait(1); await t.end('Dale is now cooling a chatbot.', `GALLONS: ${(gal + 11).toLocaleString('en-US')}`); } else { t.fx('gulp'); await t.wait(0.6); dc.mood('shock'); dc.trembling = 1.6; await t.say('pee'); t.fx('fart'); t.shake(1.6); for (let i = 0; i < 26; i++) { const m = M(G.ball(1), '#8a5a2a', { at: [2.6 + rnd(-1, 1), 1, 0], scale: rnd(0.12, 0.34) }); t.add(m); t.toss(m, [rnd(-7, 3), rnd(3, 9), rnd(1, 4)], { goo: '#8a5a2a', r: 0.3 }); } t.goo('#8a5a2a', 9); d.mood('dead'); await t.wait(1.6); await t.end('Property values went up.', 'PRUNES: 1'); }
  },
};

const slots: Toon = {
  id: 'name-that-model', title: 'Name! That! Model!', series: S, news: N.names,
  blurb: 'How do AI companies name their products? Pull the lever and get promoted.',
  vo: {
    l1: `larry|casino pit boss|Step right up! Marketing's been drinking! Pull the lever, name a product!`,
    r0: `zane|soft, deeply moved|It's perfect. It says nothing. It cost nine million.`,
    r1: `gippy|confused, earnest|Is that better than the last one, or is it a yogurt?`,
    r2: `zane|soft, frowning|We have that one. It's worse than the one with the smaller number.`,
    r3: `larry|impressed|That's a race horse! I had money on that horse!`,
    r4: `clump|gently concerned|I believe that's a medication. Side effects include benchmarks.`,
    jack: `larry|screaming with joy|Jackpot! Three of a kind! It's just called Bob!`,
    bob: `dale|suspicious|So what does it do?`,
    bobr: `zane|soft, whisper|We don't know. We named it first.`,
  },
  async play(t) {
    t.scenery({ wall: '#8a2f5a', pattern: 'dots', floor: '#5a1f45' }); t.music('casino'); const mc = t.add(grp(M(G.box(6.4, 3.4, 1.4, 0.24), '#e2231a', { at: [0, 2.2, -0.6] }), M(G.box(6.8, 0.7, 1.8, 0.14), '#ffd23e', { at: [0, 0.5, -0.5] }), M(G.box(5.7, 1.5, 0.1, 0.08), '#1b1022', { at: [0, 2.4, 0.14] }))); const tl = label('NAME THAT MODEL', { w: 5, h: 0.6, bg: '#ffd23e', font: 'fat' }); t.add(tl, 0, 3.55, 0.16); const reels = [-1.9, 0, 1.9].map(x => { const l = label('?', { w: 1.75, h: 1.2 }); t.add(l, x, 2.4, 0.24); return l; }); const lev = grp(M(G.pill(0.08, 1.6), '#cfd6e0', { at: [0, 0.8, 0] }), M(G.ball(0.28), '#ffd23e', { at: [0, 1.8, 0] })); t.add(lev, 3.6, 1.6, 0); void mc; const l = t.add(larry(), -5.2, 0, 0.8).mood('happy'), z = t.add(zane(), 5.4, 0, 0.8).mood('smug'), g = t.add(gippy().size(0.62), -3.2, 0, 2.4), c = t.add(clump().size(0.62), 3.4, 0, 2.4); void g; void c; t.camTo(0, 2.9, 14.2, 0, 2.3, 0); await t.say('l1'); t.snap();
    const A = ['Turbo', 'Saga', 'Quantum', 'Nano', 'Big', 'Omni', 'Sir'], B = ['7.3', '4', '-1', 'π', '12b', 'IX', '6.3'], C = ['Neon', 'Yogurt', 'Pro Max', 'Lite', 'Argon', 'Horse', '(New)']; const names: string[] = [], rs = ['r0', 'r1', 'r2', 'r3', 'r4'].sort(() => Math.random() - 0.5); for (let i = 0; i < 4; i++) { const jack = i === 3; await t.pick([{ t: 'PULL', c: '#ffd23e' }], ['Name the flagship.', 'Name the cheaper one that’s better.', 'Name the one between those.', 'Last one. Feel it.'][i]); await t.move(lev, { rx: 1.3 }, 0.16); t.move(lev, { rx: 0 }, 0.4, 'back'); const out = jack ? ['BOB', 'BOB', 'BOB'] : [any(A), any(B), any(C)]; for (let r = 0; r < 3; r++) { const e = t.now + 0.5 + (jack ? 0.3 : 0); while (t.now < e) { for (let q = r; q < 3; q++) reels[q].set(any([A, B, C][q])); t.fx('type'); await t.wait(0.07); } reels[r].set(out[r], { bg: jack ? '#ffe27a' : '#fffbe8' }); t.fx('click'); } names.push(jack ? 'Bob' : out.join(' ')); t.hud('Now shipping: ' + names.at(-1)); if (!jack) await t.say(rs[i]); }
    t.fx('cash'); t.confetti(90); t.bills(20, 0, 4, 6); await t.say('jack'); const d = t.add(dale(), 0, -3.5, 3); await t.move(d, { y: -0.6 }, 0.4, 'back'); await t.say('bob'); await t.say('bobr'); await t.end('Also available: ' + names[0] + '.', 'BOB: $20/MONTH');
  },
};

const gas: Toon = {
  id: 'pump-fiction', title: 'Pump Fiction', series: S, news: N.gas,
  blurb: 'The pump knows what you can afford. Fill up before it finds out about your bonus.',
  vo: {
    p1: `robo|sleazy talking gas pump|Hey, handsome. Three nineteen a gallon. For you.`,
    d1: `dale|normal|Just twenty bucks on, uh, on this.`,
    p2: `robo|sleazy talking gas pump|Ooh. Nice shoes. Three thirty eight.`,
    p3: `robo|sleazy talking gas pump|I see your tank's on E. And your wife's on her way out. Four fifty.`,
    p4: `robo|sleazy talking gas pump|I just talked to the pump across the street. We're best friends now. Six bucks.`,
    d2: `dale|outraged|You can't just talk to each other!`,
    p5: `robo|sleazy, innocent|We're not talking. We're just vibing. At the same number.`,
    full: `dale|triumphant|Ha! Full tank! Eat it!`,
    p6: `robo|sleazy, satisfied|Congratulations. That'll be your car.`,
    slow: `robo|sleazy, disappointed|Two gallons. You'll be back. You live eleven miles away.`,
    dot: `dot|sweetly|Three nineteen, you said. I brought a bat.`,
    p7: `robo|terrified gas pump|Three nineteen! Three nineteen, ma'am! It's free! It's Tuesday!`,
  },
  async play(t) {
    t.scenery({ wall: '#7fc0d9', pattern: 'city', floor: '#8c8794' }); const { g, scr } = pump(); const p = alive(g, 'robo', '#9ff0c8', { at: [0, 1.75, 0.56], r: 0.25, gap: 0.33, lid: '#d7263d', mouthY: -0.56, mouthW: 0.95, mouthZ: 0.02, teeth: 'grill' }, 3.3); t.add(p, 0.8, 0, 0).mood('smug'); const c = t.add(car('#58a35c', '#3b3344', false), 4.1, 0, -0.2), d = t.add(dale(), -2.6, 0, 0.6); c.scale.setScalar(0.95); d.look(1, 0); d.arm('R', 1.3); let price = 3.19; await t.say('p1'); await t.say('d1'); t.snap(); let st = 0, gal = 0, t0 = t.now; const lines = ['p2', 'p3', 'p4']; const off = t.every(dt => { price += dt * (0.12 + st * 0.13); scr.set('$' + price.toFixed(2)); t.hud(`${gal.toFixed(1)} gal   Total: $${(gal * price).toFixed(2)}`); if (t.now - t0 > 0.6 + st * 3.6 && st < 3 && !t.talking) { t.say(lines[st]); st++; t.fx('cash'); d.mood((['ok', 'sad', 'shock', 'angry'] as const)[st]); } }); const ok = await t.mash('PUMP', 46, 'Fill it before the price goes up. It’s going up.', { time: 13, decay: 1, c: '#ffb02e', tick: k => { gal = Math.max(gal, k * 14); } }); off(); await t.until(() => !t.talking); d.mood('angry'); await t.say('d2'); await t.say('p5');
    if (ok) { d.mood('happy'); await t.say('full'); await t.say('p6'); t.fx('cash'); d.mood('dead'); const cl = M(G.box(0.1, 8, 0.1), '#8894ad', { at: [4.1, 6, 0] }); t.add(cl); t.move(cl, { y: 14 }, 1.6, 'in'); await t.move(c, { y: 8 }, 1.6, 'in'); await t.end('Full tank. No car.', `TOTAL: $${(14 * price).toFixed(2)} + CAR`); } else { await t.say('slow'); const o = t.add(dot(), -7.5, 0, 1.6).mood('happy'); const bt = M(G.tube(0.11, 0.06, 1.5), '#c98a4b', { at: [0, -0.9, 0.5], rot: [1.3, 0, 0] }); o.parts.armR.add(bt); await t.walk(o, -0.8, 4); await t.say('dot'); p.mood('scared'); p.trembling = 1; await t.say('p7'); await t.end('Grandma got the senior discount.', `PRICE: $0.00`); }
  },
};
export default [ipo, hamster, dollar, smuggle, race, wheelT, claw, thirsty, slots, ghost, gas];
