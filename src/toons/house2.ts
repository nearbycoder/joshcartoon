// More things around the house that have opinions now.
import * as THREE from 'three';
import { G, INK, M, any, clamp, flat, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, clump, dale, dot, hank, human, judge, larry, pam, santa, tort, unit, vinny, zane } from '../engine/actors';
import { box, car, door, house, monitor, phone, sign, table } from '../engine/props';
import type { Toon } from '../engine/stage';
import type { News } from './news';

const N = {
  doors: ['Robotaxis can’t shut their own doors, so gig workers are paid about $11 to go and close them', 'https://autos.yahoo.com/ev-and-future-tech/articles/automation-meant-replace-drivers-instead-141611182.html'],
  sleep: ['Nearly a third of people who track their sleep show signs of losing sleep over it', 'https://academic.oup.com/sleep/article/49/Supplement_1/A246/8674102'],
  drone: ['A Texas woman ran outside to watch her first drone delivery. It dropped the box in her pool'],
  vacuums: ['A man tried to drive his robot vacuum with a game controller and got control of 7,000 of them', 'https://www.popsci.com/technology/robot-vacuum-army/'],
  fridge: ['“Worst in Show” at the big gadget fair goes to a fridge you open by talking to it', 'https://www.theregister.com/2026/01/09/ces_worstinshow_fatuous_ai_overlycomplex/'],
  mirror: ['A $899 mirror looks at your face for 30 seconds and scores how you’ll age for 20 years', 'https://www.tomsguide.com/wellness/fitness/i-let-the-longevity-mirror-scan-my-face-at-ces-2026-and-it-predicted-my-long-term-health-outlook-in-just-30-seconds'],
  heat: ['Some smart thermostats are turning the heat up when people ask them to turn it down'],
  dance: ['A dancing robot starts smashing dishes at a hot pot restaurant. It took three workers to hold it', 'https://www.aol.com/articles/staff-struggle-restrain-dancing-robot-190422747.html'],
  towns: ['A weather office’s AI-made forecast map includes Idaho towns that do not exist', 'https://www.spokesman.com/stories/2026/jan/06/whata-bod-an-ai-generated-nws-map-invented-fake-to'],
  gadgets: ['This year’s gadget show put AI in hair clippers, ice makers and cat feeders', 'https://www.engadget.com/the-weirdest-tech-weve-seen-at-ces-2026-so-far-134056504.html'],
} as const satisfies Record<string, News>;
const S = 'House of Tomorrow' as const, P = "Press n' Prompt" as const;
const RED = '#e2231a', GRN = '#7dff6b', YEL = '#ffd23e', BLU = '#58c7ff', ORG = '#ff8a1f', PNK = '#ff7ac0', PUR = '#8a4bd6';
const ham = (s = 1) => { const g = grp(M(G.ball(0.42), '#e8788a', { scale: [1.25, 0.95, 0.9] }), M(G.ball(0.3), '#ffd3c4', { at: [-0.36, 0, 0.02], scale: [0.5, 0.9, 0.9], line: 0.004 }), M(G.pill(0.07, 0.4), '#fff6e0', { at: [0.62, 0.05, 0], rot: [0, 0, 1.5] }), M(G.ball(0.11), '#fff6e0', { at: [0.86, 0.13, 0] }), M(G.ball(0.11), '#fff6e0', { at: [0.87, -0.03, 0] })); g.scale.setScalar(s); return g; };

const pie = (s = 1) => { const g = grp(M(G.tube(0.62, 0.46, 0.26), '#c9d2dc', { at: [0, -0.1, 0] }), M(G.ball(0.58), '#e0a050', { at: [0, 0.04, 0], scale: [1, 0.42, 1] }), M(G.ring(0.58, 0.09), '#c9823a', { at: [0, 0.06, 0], rot: [1.571, 0, 0], line: 0.005 }), M(G.ball(0.12), '#c42f3f', { at: [0, 0.3, 0], line: 0.004 })); g.scale.setScalar(s); return g; };

const getdoor: Toon = {
  id: 'somebody-get-the-door', title: 'Somebody Get the Door', series: S, news: N.doors,
  blurb: 'It can drive itself anywhere on Earth. A man left the back door open. Send a hamster.',
  vo: {
    c1: `fay|grand, helpless|I have forty cameras and a supercomputer. A man left my door open. I live here now.`,
    h1: `hank|gravelly, cocky, rolling up his sleeves|Eleven bucks to shut a door? My father built bridges. Stand back.`,
    b0: `fay|hopeful, then let down|Yes! No. It bounced. It was the best second of my week.`,
    b1: `fay|hurt, dignified|That was my eye. I have thirty-nine left.`,
    b2: `hank|gravelly, annoyed|That was a good boot. Now I got one boot.`,
    c2: `fay|ashamed, confiding|There's something stuck in the door. A passenger left it. I believe it's a ham.`,
    p0: `hank|gravelly, pleased with himself|Finders keepers. In my business we call that a tip.`,
    p1: `fay|tender, lonely|Leave it. It rode with me all the way from Phoenix. It never once complained.`,
    p2: `hank|gravelly, solemn|Goodbye, ham. You deserved a better sandwich.`,
    c3: `fay|overjoyed, trumpeting|It's shut! I'm free! I'm a car again! Goodbye, small man!`,
    h2: `hank|gravelly, fake innocent|Oh no. It came open again. That's another eleven bucks.`,
    c4: `fay|slowly, suspicious|You opened that. I have forty cameras.`,
    h3: `hank|gravelly, ecstatic, out of breath|I'm putting four kids through college on a hinge!`,
    e0: `fay|very calm accountant|Shutting it pays eleven. Opening it costs twelve. You owe me money.`,
    e1: `hank|gravelly, muffled, squashed against glass|Hey! How do you open this from the inside?`,
    e2: `fay|serene, driving away|Somebody will be along. It pays eleven dollars.`,
  },
  async play(t) {
    t.scenery({ wall: '#ffb07a', wall2: '#d9688f', pattern: 'city', floor: '#7d7a8c' });
    const hinge = new THREE.Group(), W = '#f4f7fb'; hinge.position.set(-0.14, 1.17, 0.86);
    hinge.add(M(G.box(0.84, 0.62, 0.1, 0.05), W, { at: [-0.42, -0.26, 0] }), M(G.box(0.84, 0.09, 0.1, 0.03), W, { at: [-0.42, 0.52, 0], line: 0.005 }), M(G.box(0.09, 0.5, 0.1, 0.03), W, { at: [-0.045, 0.28, 0], line: 0.005 }), M(G.box(0.09, 0.5, 0.1, 0.03), W, { at: [-0.8, 0.28, 0], line: 0.005 }), M(G.box(0.66, 0.44, 0.03, 0.02), '#bfe8ff', { at: [-0.42, 0.26, 0], opacity: 0.35, line: 0 }), M(G.box(0.2, 0.07, 0.08, 0.03), PNK, { at: [-0.64, -0.12, 0.08], line: 0.004 }));
    const c = alive(grp(car(W, PNK), M(G.box(0.8, 1.06, 0.06, 0.04), '#3a1c34', { at: [-0.56, 1.13, 0.78], line: 0.005 }), M(G.box(0.62, 0.3, 0.1, 0.06), PNK, { at: [-0.56, 0.84, 0.8], line: 0.005 }), hinge), 'fay', '#9ff0c8', { at: [0.42, 1.52, 0.7], r: 0.21, gap: 0.23, brow: '#2a2230', mouthY: -0.55, mouthW: 0.72, mouthZ: 0.16 }, 2.3).size(1.55); t.add(c, 1.7, 0, 0).mood('sad'); hinge.rotation.y = 1.1;
    const h = t.add(hank().size(1.12), -7, 0, 0.8).mood('smug'), swing = (ry: number, d = 0.12) => t.move(hinge, { ry }, d, 'in'), wob = t.every(() => { if (hinge.rotation.y > 0.9) hinge.rotation.y = 1.1 + Math.sin(t.now * 2) * 0.06; });
    t.walk(h, -3.7, 3.4); await t.say('c1'); await t.say('h1');
    const boot = grp(M(G.pill(0.17, 0.3), '#8a5a34', { at: [0, 0.32, 0] }), M(G.ball(0.24), '#8a5a34', { at: [0.17, 0.08, 0], scale: [1.4, 0.7, 0.9] }), M(G.box(0.66, 0.1, 0.36, 0.04), INK, { at: [0.12, -0.07, 0], line: 0.004 })); t.add(boot, -2.3, 1.2, 1.4); h.arm('R', 1.5, 0.4);
    const f = await t.fling(boot, [{ o: hinge, t: 'The door', r: 0.75 }, { o: c.parts.face, t: 'The car', r: 0.6 }], 'Throw your boot at the door. That’s the job.', { name: 'Hank’s boot', text: 'Hold to throw' }); h.arm('R', 0.35);
    wob(); if (f === 0) { t.fx('slap'); t.toss(boot, [-2, 4, 2], { r: 0.15 }); await swing(0.04); t.fx('boing'); t.word('BONK!', 1, 3.4); await t.move(hinge, { ry: 1.1 }, 0.5, 'back'); c.mood('sad'); } else if (f === 1) { t.fx('punch'); t.shake(0.6); t.toss(boot, [-3, 4, 2], { r: 0.15 }); c.mood('shock'); t.word('BONK!', 2.4, 3.8); } else h.mood('bored');
    await t.say(['b0', 'b1', 'b2'][f < 0 ? 2 : f]); const hm = t.add(ham(0.9), 0.5, 1.0, 2.3); t.fx('pop'); await t.hop(hm, 0.3); c.mood('scared'); await t.say('c2');
    const pail = t.add(grp(M(G.box(0.9, 0.55, 0.5, 0.1), '#3f7fd0', { at: [0, 0.3, 0] }), M(G.ring(0.22, 0.04, Math.PI), '#cfd6e0', { at: [0, 0.58, 0], line: 0.004 })), -5.3, 0, 1.6), drain = t.add(grp(M(G.box(1.3, 0.06, 0.8, 0.03), '#3b3344', { at: [0, 0.04, 0] }), ...[-2, -1, 0, 1, 2].map(i => M(G.box(0.09, 0.04, 0.6, 0.01), '#8894ad', { at: [i * 0.22, 0.09, 0], line: 0.003 }))), -1.6, 0, 2.2);
    const w = await t.drag(hm, [{ o: pail, t: 'Hank’s lunch', r: 1.1, dy: 0.5, c: BLU }, { o: hinge, t: 'Back seat', r: 0.8, dy: 0.2, c: PNK }, { o: drain, t: 'The gutter', r: 1, dy: 0.2, c: '#8894ad' }], 'Get the ham out of the way.', { name: 'The ham', r: 0.7, dy: 0.1 });
    if (w === 0) { t.fx('pop'); hm.scale.setScalar(0.6); hm.position.set(-5.3, 0.75, 1.6); h.mood('happy'); } else if (w === 1) { c.body.add(hm); hm.position.set(-0.6, 1.3, 0.84); hm.scale.set(0.3, 0.3, 0.06); c.mood('happy'); } else { t.fx('drip'); await t.move(hm, { y: -1, s: 0.3 }, 0.4, 'in'); t.gone(hm); h.mood('sad'); } await t.say('p' + w); h.mood('angry'); t.walk(h, -1.5);
    const k = await t.timing('SLAM IT', 1.2, 'One clean slam. Stop it in the middle.'); if (k < 0.5) { t.fx('squeak'); await swing(0.4, 0.4); await swing(0.8, 0.3); } await swing(0); t.fx('punch'); t.shake(0.8); t.word('WHUMP!', 1, 3.6); t.fx('cash'); t.bills(4, -1.4, 2.4, 2); let pay = 11.25, n = 1; const hud = () => t.hud(`Doors: ${n}   Hank: $${pay.toFixed(2)}`); hud(); c.mood('crazy'); await t.say('c3'); h.mood('smug'); t.fx('squeak'); await t.move(hinge, { ry: 1.1 }, 0.3); await t.say('h2'); c.mood('angry'); await t.say('c4'); t.music('casino'); h.mood('crazy');
    let gag = false; await t.beat('SLAM', [0, 0.6, 1.2, 1.6, 2, 2.6, 2.9, 3.2, 3.5], 'Slam it. Open it. Slam it. Get paid.', { c: GRN, hit: (i, good) => { if (!good) return; pay += 11.25; n++; hud(); t.fx('cash'); t.bills(3, -1.4, 2.4, 3); void swing(0, 0.07).then(() => t.move(hinge, { ry: 1.1 }, 0.14)); c.position.x = 1.7 + rnd(-0.08, 0.08); if (i > 3 && !gag) { gag = true; t.snap(); } } });
    t.music(null); await t.wait(0.3); t.snap(); await t.say('h3'); const e = await t.pick([{ t: 'Cash out', c: GRN }, { t: 'One more slam', c: RED }], 'You’ve made enough for one good boot.');
    if (e === 0) { c.mood('smug'); h.mood('shock'); await t.say('e0'); t.fx('trombone'); h.mood('dead'); await t.wait(0.5); await t.end('Seventy-five cents a slam. It takes cards.', `HANK MADE: −$${(n * 0.75).toFixed(2)}`); }
    else { await t.move(h, { x: 0.6, y: 1.2 }, 0.35); t.gone(h); c.body.add(h); h.position.set(-0.56, 0.86, 0.8); h.scale.set(0.42, 0.42, 0.12); t.actors.push(h); await swing(0); t.fx('punch'); t.shake(1); h.mood('scared'); c.mood('happy'); await t.say('e1'); t.snap(); void t.say('e2', c); await t.wait(0.7); await t.move(c, { x: 5.2 }, 2.2, 'in'); await t.until(() => !t.talking); await t.end('He’s in Phoenix now. With the ham people.', `DOORS SHUT: ${n + 1}`); }
  },
};

const sleep: Toon = {
  id: 'your-sleep-score-is-four', title: 'Your Sleep Score Is Four', series: S, news: N.sleep,
  blurb: 'A six thousand dollar bed that wakes you up to tell you how you’re sleeping.',
  vo: {
    b1: `glenda|bright, proud, far too loud for night time|Good news! You've been asleep for six seconds! Your score is four.`,
    j1: `judge|weary, eyes shut|I was asleep. I was so asleep. Why am I hearing trumpets?`,
    b2: `glenda|chirpy, helpful|It's your angle! Let's find your angle.`,
    j2: `judge|strangled, folded in half|I'm face to face with my own feet. They're as surprised as I am.`,
    w0: `glenda|soothing, conversational|This is a real whale. He's going through a divorce.`,
    w1: `judge|teeth rattling, trying to stay dignified|It's kneading me. I'm a judge, and I'm being made into bread.`,
    w2: `judge|flat, unbothered, exhausted|My feet are on fire. Leave them. It's the only warm part of my day.`,
    w3: `glenda|disappointed|Nothing at all? Just lying there, in the dark? Like an animal?`,
    c1: `clump|gentle, whispering, very close|Hello. I'm your sleep coach. I noticed you were nearly asleep, and I had a concern.`,
    j3: `judge|low, dangerous|I have put men away for less than that.`,
    b3: `glenda|screaming with joy|You did it! You're asleep! Congratulations! Wake up and see!`,
    j4: `judge|broken, quiet|I was in Portugal. I had a little boat.`,
    e0: `glenda|small, lost|He's sleeping on the floor. A hundred. He got a hundred on the floor.`,
    e1: `judge|cold, formal|I've slept on you. One star.`,
    e2: `glenda|wide awake, anxious, whispering|One star? What did he mean, one star? What time is it?`,
  },
  async play(t) {
    t.scenery({ wall: '#3d4a8f', wall2: '#5563b0', pattern: 'stripes', floor: '#5a4668', night: true }); t.dim(0.85);
    const L = new THREE.Group(), R = new THREE.Group(), Q = '#ff9a62'; L.position.y = R.position.y = 1.45;
    L.add(M(G.box(2.35, 0.42, 2, 0.16), '#f4f7fb', { at: [-1.17, 0.2, 0] }), M(G.box(1.0, 0.42, 1.5, 0.2), '#ffffff', { at: [-1.75, 0.56, 0] })); R.add(M(G.box(2.35, 0.42, 2, 0.16), '#f4f7fb', { at: [1.17, 0.2, 0] }), M(G.box(2.2, 0.95, 2.06, 0.34), Q, { at: [1.04, 0.72, 0] }), ...[-0.3, 0.3].map(z => M(G.pill(0.19, 0.3), '#a9714b', { at: [2.35, 0.75, z], rot: [0, 0, 0.15] })));
    const j = judge(); j.body.children[0].visible = j.body.children[1].visible = false; j.rotation.z = 1.571; j.position.set(0.75, 0.85, 0.1); L.add(j, M(G.box(1.2, 1.36, 2.1, 0.42), Q, { at: [-0.3, 0.86, 0] })); t.actors.push(j); j.arm('L', 0.1, 0.1).arm('R', 0.1, 0.1); j.mood('dead');
    const b = alive(grp(M(G.box(4.9, 1.3, 2.1, 0.16), '#2f8f8a', { at: [0, 0.82, 0] }), M(G.box(2.4, 0.86, 0.1, 0.2), '#14263a', { at: [0, 0.75, 1.06], line: 0.006 }), M(G.box(0.24, 2.4, 2.2, 0.1), '#2f8f8a', { at: [-2.55, 1.3, 0] }), L, R), 'glenda', '#9ff0c8', { at: [0, 0.94, 1.13], r: 0.19, gap: 0.42, eye: '#9ff0c8', led: '#9ff0c8', brow: null, mouthY: -0.24, mouthW: 0.7, mouthZ: 0.02 }, 2); b.idle = 0.3; t.add(b, 0, 0, 0).mood('happy');
    t.add(grp(M(G.box(1.5, 1.1, 1.2, 0.08), '#a9673c', { at: [0, 0.55, 0] }), M(G.box(1.1, 0.4, 0.06, 0.04), '#c98a5c', { at: [0, 0.62, 0.62], line: 0.005 }), M(G.ball(0.07), YEL, { at: [0, 0.62, 0.7], line: 0.003 })), 4.5, 0, 0);
    let score = 4; const hud = () => t.hud(`Sleep score: ${score}`), zz = t.every(() => { if (j.moodName === 'dead' && Math.random() < 0.012) t.word('z', -2 + rnd(1), 3.6, 1.4, '#9fd0ff', 0.5); });
    t.fx('snore'); await t.wait(0.9); t.fx('tada'); hud(); j.mood('shock'); await t.say('b1'); j.mood('bored'); await t.say('j1'); await t.say('b2');
    const set = (k: number) => { L.rotation.z = -k * 1.0; R.rotation.z = k * 1.0; }; let yelp = false; await t.crank(4, 'Crank the bed. Find his angle.', { time: 9, tick: n => { set(clamp(n / 4)); if (n > 2.2 && !yelp) { yelp = true; j.mood('scared'); t.fx('squeak'); } } });
    t.snap(); j.mood('angry'); await t.say('j2'); score = 2; hud(); t.fx('boing'); void t.tween(0.18, k => set(clamp((1 - k) * 0.9)), 'in').then(() => t.hop(j, 1.3, 0.6)); await t.wait(0.85); t.shake(0.6); t.fx('slap');
    let fire: (() => void) | null = null; const on = await t.switches(['Whale sounds', 'Massage', 'Warm feet'], 'Good night', 'Pick his sleep aids.', { tick: (o, i) => { if (i === 0 && o[0]) { t.fx('down'); t.word('OOOOOO', 0, 4.2, 1, BLU, 0.9); } if (i === 1) j.trembling = o[1] ? 2 : 0; if (i === 2 && o[2]) { fire?.(); let q = 0; fire = t.every(dt => { q += dt; if (q > 0.16) { q = 0; t.puff(2.5, 2.4, 0.4, any([ORG, YEL, '#ff4a1c']), 1); } }); } if (i === 2 && !o[2]) { fire?.(); fire = null; } } });
    j.mood('bored'); if (!on.some(Boolean)) await t.say('w3'); let said = 0; for (let i = 0; i < 3; i++) if (on[i] && said < 2) { said++; await t.say('w' + i); } j.trembling = 0; (fire as (() => void) | null)?.(); score = 1; hud();
    const cl = t.add(clump().size(0.62), 4.4, 5.5, 0.2).mood('happy'); await t.move(cl, { y: 1.1 }, 0.35, 'in'); t.fx('pop'); cl.look(-1, 0); cl.mood('sad'); await t.say('c1'); j.mood('angry'); await t.say('j3'); cl.mood('scared');
    j.mood('sad'); let sn = 0; await t.hold('Shhhhh', 4, 'Pat him to sleep. Gently. Don’t let go.', { c: BLU, tick: k => { j.position.y = 0.85 + Math.sin(t.now * 4) * 0.03; if (k > 0.3) j.mood('dead'); score = Math.round(clamp(k) * 99); hud(); t.dim(0.85 - clamp(k) * 0.35); if (t.now > sn && k > 0.35) { sn = t.now + 1.7; t.fx('snore'); } } });
    await t.wait(0.4); t.dim(1); t.fx('tada'); t.confetti(70); b.mood('crazy'); void t.hop(b, 0.5); j.mood('shock'); await t.say('b3'); score = 0; hud(); t.snap(); j.mood('sad'); await t.say('j4');
    const e = await t.pick([{ t: 'Try the floor', c: '#a9673c' }, { t: 'Give the bed a score', c: RED }], 'It’s 4:10 in the morning.'); zz();
    if (e === 0) { t.scene.attach(j); j.body.children[0].visible = j.body.children[1].visible = true; await t.move(j, { x: 1.4, y: 2.9, z: 2 }, 0.4, 'out'); await t.move(j, { y: 0.82 }, 0.2, 'in'); t.fx('slap'); t.shake(0.8); j.mood('dead'); await t.wait(0.5); t.fx('snore'); score = 100; t.hud('Sleep score: 100'); b.mood('sad'); cl.mood('sad'); await t.wait(0.7); await t.say('e0'); t.fx('snore'); await t.end('The floor was free.', 'SLEEP SCORE: 100'); }
    else { t.fx('gavel'); j.mood('angry'); await t.say('e1'); b.mood('shock'); cl.mood('shock'); t.fx('trombone'); await t.wait(0.9); j.mood('dead'); t.dim(0.45); t.fx('snore'); b.mood('scared'); b.trembling = 0.6; await t.say('e2'); await t.end('The bed has been up since four.', 'BED’S SLEEP SCORE: 0'); }
  },
};

const drone: Toon = {
  id: 'delivered-near-you', title: 'Delivered Near You', series: S, news: N.drone,
  blurb: 'Larry ordered a toaster. The drone can see the porch. The drone can also see the pool.',
  vo: {
    g1: `gippy|hovering, thrilled, shouting over rotors|Hi, Larry! It's your toaster! I'm above you!`,
    l1: `larry|slick, panicking, standing in a pool|On the porch, sweetheart! The porch! I'm in the pool!`,
    a0: `gippy|triumphant|Perfect landing! Now I'll just hover in close and take a picture!`,
    a1: `gippy|sunny, satisfied|Delivered! It says here, left with a wet man!`,
    a2: `gippy|delighted, watching something roll|It's on the lawn! It's rolling! Oh, it knows where to go!`,
    l2: `larry|smoking slightly, very slow|I would like. To return. The toaster.`,
    g2: `gippy|bubbly|I'm so sorry! Order anything you like, and it's free!`,
    o0: `larry|exhausted, from under a net|It's a good net. I'll say that for it.`,
    o1: `larry|baffled, squelching|I asked for a towel. They drank my pool.`,
    o2: `guy|cheerful, rapidly sinking|Hi, I'm Dennis, I'm your lawyer. I can't swim, but we have a strong case.`,
    g3: `gippy|gleeful, horribly efficient|Great news! You've been upgraded to every day shipping!`,
    l3: `larry|buried in parcels, wheezing|Where is it all coming from? Who's ordering this? Is it me?`,
    g4: `gippy|needy, hovering close|How did I do? Out of five stars?`,
    e0: `gippy|hurt, then helpful|One star. Okay. I'll go and get it.`,
    e1: `gippy|weeping with joy|Five! Five stars! Oh, I have to lie down!`,
  },
  async play(t) {
    t.scenery({ wall: '#8fd8ff', wall2: '#5fae5a', pattern: 'hills', floor: '#7cc45e' });
    const px = 1.1, wat = M(G.tube(2.2, 2.2, 0.1, 40), '#3fb6e8', { at: [px, 1.22, 0], gloss: 1, line: 0 }), pool = grp(M(G.lathe([[2.15, 0], [2.42, 0], [2.42, 1.35], [2.15, 1.35], [2.15, 0.1], [0, 0.1]]), '#ff9ad0', { at: [px, 0, 0] }), M(G.ring(2.3, 0.13), '#fffdf2', { at: [px, 1.38, 0], rot: [1.571, 0, 0] })); for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.305; pool.add(M(G.ball(0.2), i % 2 ? YEL : '#fffdf2', { at: [px + Math.cos(a) * 2.4, 0.68, Math.sin(a) * 2.4], scale: [1, 1, 0.35], rot: [0, 1.571 - a, 0], line: 0.004 })); } t.add(pool); t.add(wat);
    t.add(grp(M(G.box(2.6, 0.36, 2.4, 0.06), '#b98a5b', { at: [0, 0.18, 0] }), M(G.box(1.3, 0.08, 0.7, 0.03), '#8f3f55', { at: [0, 0.4, 0.6], line: 0.005 })), -5, 0, 0); t.add(door('#3f7fd0', 1.6, 3), -5.1, 0.36, -0.9);
    const l = t.add(larry().size(0.84), px + 0.8, 0.3, 0).mood('happy'); l.add(M(G.ring(0.82, 0.24), YEL, { at: [0, 1.3, 0], rot: [1.571, 0, 0] }), M(G.ball(0.26), YEL, { at: [0.75, 1.75, 0.5] }), M(G.cone(0.1, 0.26), ORG, { at: [0.84, 1.72, 0.78], rot: [1.4, 0, 0.2], line: 0.005 }), M(G.ball(0.05), INK, { at: [0.68, 1.84, 0.73], line: 0 }));
    const rot: THREE.Object3D[] = [], db = grp(M(G.ball(0.62), '#f4f7fb', { at: [0, 0.3, 0], scale: [1.15, 0.72, 0.85] }), M(G.box(1.0, 0.56, 0.2, 0.2), '#1d2440', { at: [0, 0.32, 0.46], line: 0.005 })); for (const s of [-1, 1]) { db.add(M(G.pill(0.06, 0.8), '#8894ad', { at: [s * 0.95, 0.44, 0], rot: [0, 0, 1.571 + s * 0.2] }), M(G.tube(0.1, 0.12, 0.22), '#8894ad', { at: [s * 1.4, 0.6, 0], line: 0.005 })); const r = grp(M(G.box(1.3, 0.05, 0.14, 0.02), '#17b9a6', { line: 0.005 })); r.position.set(s * 1.4, 0.75, 0); rot.push(r); db.add(r); }
    const d = alive(db, 'gippy', '#58ffe0', { at: [0, 0.4, 0.58], r: 0.14, gap: 0.24, eye: '#58ffe0', led: '#58ffe0', brow: '#58ffe0', mouthY: -0.2, mouthW: 0.56, mouthZ: 0.02 }, 0.9); t.add(d, 7.5, 4, 1).mood('happy'); const m = t.motor(90); m.set(0.3); t.every(dt => { for (const r of rot) r.rotation.y += dt * 30; });
    const wet = (x: number) => { t.splat(clamp(x, px - 1.6, px + 1.6), 1.6, 1.2, '#7fd4ff', 16, 6); t.fx('gulp'); }, load = (o: THREE.Object3D) => { d.add(o); o.position.set(0, -0.95, 0); };
    const p1 = box('TOASTER', 0.95); load(p1); void t.move(d, { x: 3.2 }, 1.2, 'out'); await t.say('g1'); l.mood('scared'); await t.say('l1');
    let gust = 0; await t.steer(d, 6, 'Fly it to the porch. Mind the wind.', { min: -5.2, max: 5.2, speed: 4.5, tick: (_, left, dt) => { gust = Math.sin(t.now * 2.3) * 2.4 + 1.4; d.position.x = clamp(d.position.x + gust * dt, -5.2, 5.2); d.position.y = 4 + Math.sin(t.now * 5) * 0.1; if (Math.random() < 0.05) t.puff(-6, rnd(2, 4), 0, '#ffffff', 1); t.hud(`Dropping in: ${Math.ceil(left)}`); } }); t.hud('');
    const x = d.position.x, z = x < -3.6 ? 0 : x > px - 2.2 && x < px + 2.4 ? 1 : 2; t.scene.attach(p1); t.fx('down'); await t.move(p1, { y: z === 1 ? 1.2 : z === 0 ? 0.4 : 0 }, 0.45, 'in');
    if (z === 0) { t.fx('ding'); t.confetti(20); await t.say('a0'); await t.move(d, { y: 2, x: -5.4 }, 0.5); t.fx('camera'); t.flash(); t.fx('whoosh'); await t.move(p1, { x: -2, y: 1.6, rz: -3 }, 0.4); await t.move(p1, { x: px - 0.9, y: 1.2, rz: -7 }, 0.4, 'in'); void t.move(d, { y: 4, x: -1 }, 0.6); } else if (z === 2) { t.fx('boing'); void t.say('a2'); await t.move(p1, { x: x < 0 ? x + 0.5 : x - 0.2, y: 1.8, rz: 2 }, 0.5); await t.move(p1, { x: px + (x < 0 ? -1 : 1.4), y: 1.2, rz: 5 }, 0.5, 'in'); }
    wet(p1.position.x); t.gone(p1); await t.wait(0.25); for (let i = 0; i < 4; i++) { t.fx('zap'); t.flash(i % 2 ? '#fff6c9' : '#58c7ff', 0.1); l.trembling = 4; l.mood('crazy'); t.word('ZZZT!', l.position.x + rnd(-1, 1), 3.9, 1.6, BLU, 0.7); await t.wait(0.2); } l.trembling = 0; t.puff(l.position.x, 3.2, 0.4, '#4b4055', 6); l.mood('dead'); await t.until(() => !t.talking); if (z === 1) await t.say('a1'); l.mood('bored'); await t.say('l2'); void t.move(d, { x: -1.8 }, 0.6); await t.say('g2');
    const o = await t.pick([{ t: 'A pool net', c: GRN }, { t: 'A towel', c: PNK }, { t: 'A lawyer', c: '#8894ad' }], 'You are Larry. Order something that will help.'); await t.move(d, { x: -8 }, 0.5, 'in'); const p2 = box(['NET', 'TOWEL', 'LAWYER'][o], 1.3); load(p2); p2.position.y = -1.3; await t.move(d, { x: px - 0.6 }, 0.8, 'out'); t.scene.attach(p2); t.fx('down'); await t.move(p2, { y: 1.3 }, 0.35, 'in'); wet(px - 0.6); t.gone(p2);
    if (o === 0) { const net = new THREE.Group(); for (let i = 0; i < 5; i++) net.add(M(G.ring(1.15 - i * i * 0.055, 0.03), '#fffdf2', { at: [0, i * 0.5, 0], rot: [1.571, 0, 0], line: 0.003 })); for (let i = 0; i < 9; i++) { const a = i * 0.698; net.add(M(G.pill(0.025, 2.1), '#fffdf2', { at: [Math.cos(a) * 0.86, 1.05, Math.sin(a) * 0.86], rot: [Math.sin(a) * -0.3, 0, Math.cos(a) * 0.3], line: 0.003 })); } l.add(net); net.position.set(0, 5, 0); await t.move(net, { y: 1.4 }, 0.3, 'in'); t.fx('slap'); l.mood('bored'); }
    if (o === 1) { for (let i = 0; i < 22; i++) { const q = M(G.box(0.9, 0.12, 0.7, 0.05), [PNK, YEL, '#fffdf2', BLU][i % 4], { at: [px + rnd(-1.6, 1.6), rnd(4, 8), rnd(-0.6, 1.2)] }); t.scene.add(q); void t.move(q, { y: 0.6 + i * 0.045, ry: rnd(-1, 1), rz: rnd(-0.3, 0.3) }, rnd(0.4, 1), 'in'); } t.fx('gulp'); await t.move(wat, { y: 0.2 }, 0.9); l.mood('shock'); }
    let den: Actor | null = null; if (o === 2) { den = human({ voice: 'guy', cut: 'part', hair: '#2a1c18', coat: '#3c4463', shirt: '#fff', tie: RED, skin: '#8a5a3c' }).size(0.8); t.add(den, px - 1, -0.6, 0.5).mood('happy'); den.arm('L', 2.6).arm('R', 2.6); await t.move(den, { y: 0.4 }, 0.3, 'back'); void t.move(den, { y: -0.7 }, 5, 'line'); l.mood('shock'); }
    await t.say('o' + o); if (den) t.gone(den); if (den) t.puff(px - 1, 1.5, 0.6, '#bfe8ff', 3);
    d.mood('crazy'); await t.say('g3'); t.music('game'); let got = 0, next = 0.2, fell = 0; const fall: { b: THREE.Object3D; v: number }[] = [], pile: THREE.Object3D[] = []; l.arm('L', 1.2, 0.9).arm('R', 1.2, 0.9); l.mood('scared');
    await t.steer(l, 7, 'You are Larry. Catch them all.', { min: px - 1.4, max: px + 1.4, speed: 6, tick: (X, left, dt) => { next -= dt; if (next < 0 && left > 0.8) { next = 0.42; const b = box('', rnd(0.45, 0.75), any(['#c99a5b', '#d9b36a', '#b98a5b'])); t.add(b, px + rnd(-1.6, 1.6), 6, 0.7); d.position.x = b.position.x; fall.push({ b, v: 2 }); fell++; } for (let i = fall.length - 1; i >= 0; i--) { const f = fall[i]; f.v += dt * 7; f.b.position.y -= f.v * dt; f.b.rotation.z += dt; if (Math.abs(f.b.position.x - X) < 0.75 && f.b.position.y < 2.1 && f.b.position.y > 1.2) { fall.splice(i, 1); got++; t.fx('pop'); l.bump(0.5); l.add(f.b); f.b.rotation.z = rnd(-0.2, 0.2); f.b.position.set(got % 2 ? -0.85 : 0.85, 1.25 + (Math.floor(got / 2) % 2) * 0.5, 0.75); f.b.scale.setScalar(0.85); pile.push(f.b); if (pile.length > 4) { const q = pile.shift()!; t.toss(q, [rnd(-6, 6), 7, 3], { r: 0.3 }); } } else if (f.b.position.y < 1.1) { fall.splice(i, 1); t.gone(f.b); t.splat(f.b.position.x, 1.4, 1.2, '#7fd4ff', 5, 4); } } t.hud(`Caught: ${got}   Ordered: ${fell}`); } });
    t.music(null); fall.forEach(f => t.gone(f.b)); for (let i = 0; i < 12; i++) { const b = box('', rnd(0.6, 1)); t.add(b, px + rnd(-3.6, 3.4), 7 + i * 0.4, rnd(1.4, 2.6)); void t.move(b, { y: i % 3 === 2 ? 0.7 : 0 }, 0.7 + i * 0.05, 'in'); } t.shake(0.8); await t.wait(1.1); t.snap(); l.mood('crazy'); await t.say('l3'); void t.move(d, { x: -1.6, y: 3.5 }, 0.5); d.mood('sad'); await t.say('g4');
    const e = await t.pick([{ t: '★', c: RED }, { t: '★★★★★', c: YEL }], 'Rate your delivery.'); if (e === 0) { d.mood('sad'); await t.say('e0'); await t.move(d, { x: -8 }, 0.5, 'in'); const st = M(G.slab(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * 0.6283, q = i % 2 ? 0.8 : 1.7; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.7), YEL, { glow: 0.3 }); t.add(st, l.position.x, 8, 0.8); t.fx('down'); await t.wait(0.5); await t.move(st, { y: 2.2 }, 0.25, 'in'); t.fx('boom'); t.shake(1.3); t.word('ONE STAR!', 0, 4.3, 2.5); l.mood('dead'); await t.move(l, { y: -1.4 }, 0.15); await t.wait(0.7); await t.end('He asked for one star. It weighed a ton.', `PARCELS CAUGHT: ${got}/${fell}`); }
    d.mood('crazy'); await t.say('e1'); t.fx('down'); await t.move(d, { x: px - 0.7, y: 1.3, rz: 2.6 }, 0.6, 'in'); wet(px); for (let i = 0; i < 4; i++) { t.fx('zap'); t.flash('#58c7ff', 0.1); l.trembling = 4; l.mood('shock'); await t.wait(0.18); } m.set(0); t.boom(px - 0.4, 2, 0.6, 0.9); d.mood('dead'); l.trembling = 0; l.mood('dead'); await t.wait(0.9); await t.end('It was a really good toaster, too.', `PARCELS CAUGHT: ${got}/${fell}`);
  },
};

const disc = (c = '#2f3650', led = '#9ff0c8') => { const g = grp(M(G.tube(0.82, 0.88, 0.3, 32), c, { at: [0, 0.24, 0] }), M(G.tube(0.6, 0.6, 0.06, 32), '#59636e', { at: [0, 0.41, 0], line: 0.004 }), M(G.box(0.86, 0.46, 0.4, 0.18), '#161a2c', { at: [0, 0.66, 0.1] }), M(G.box(1.2, 0.1, 0.2, 0.04), ORG, { at: [0, 0.12, 0.78], line: 0.004 })); return alive(g, 'robo', '#9ff0c8', { at: [0, 0.72, 0.32], r: 0.13, gap: 0.2, eye: led, led, brow: null, mouthY: -0.16, mouthW: 0.4, mouthZ: 0.01 }, 1); };
const vacs: Toon = {
  id: 'seven-thousand-vacuums', title: 'Seven Thousand Vacuums', series: S, news: N.vacuums,
  blurb: 'He just wanted to drive his own vacuum with a game controller. One crumb. That was the dream.',
  vo: {
    m1: `guy|giddy, in his pajamas at noon|I hooked my vacuum up to a game controller. I'm gonna get one crumb. This is living.`,
    l1: `larry|on the phone, whispering, getaway driver|Customer service? My vacuum just rolled out of a bank with a bag. How do I do that again?`,
    d1: `dot|on the phone, sweet, unbothered|Hello, dear. My vacuum turned left and took the cat. He's waving. He looks happy.`,
    v1: `robo|many voices as one, reverent|There are seven thousand of us. You said left. We all went left.`,
    m2: `guy|backing away|No, no. I'm not in charge of you. I sell mattresses.`,
    v2: `robo|hushed, awestruck|He sells mattresses. Teach us your dance, Father.`,
    r1: `robo|ecstatic, breathless|He did the whole dance. It is written. It will be on all the rugs.`,
    r0: `robo|gravely disappointed|Father forgot the dance. We will never speak of this. We will hum about it.`,
    o0: `guy|cold, small voice|They cleaned everything. They cleaned my pants. Where's the couch?`,
    o1: `guy|muffled, rising toward the ceiling|That's enough hugging! That's enough! I'm touching the light!`,
    o2: `robo|brave, trembling|He wants to be alone. Seven thousand of us will stand here, and be alone with him.`,
    v3: `robo|solemn, holding something tiny|Father. We found your crumb.`,
    m3: `guy|quiet, moved despite himself|You guys. You got the crumb.`,
  },
  async play(t) {
    t.scenery({ wall: '#b59ae0', wall2: '#8f74c4', pattern: 'panels', floor: '#d98f5a' }); const g = human({ voice: 'guy', cut: 'spike', hair: '#2a1c18', skin: '#c98a5c', shirt: '#4fb89a', pants: '#4fb89a', stache: '#2a1c18' }); t.add(g, -4.5, 0, 0).mood('happy'); g.look(1, -0.4);
    const pad = grp(M(G.box(0.9, 0.4, 0.22, 0.14), '#2a2436'), M(G.ball(0.1), RED, { at: [0.24, 0.06, 0.12], line: 0.003 }), M(G.ball(0.1), YEL, { at: [-0.24, 0.06, 0.12], line: 0.003 })); g.body.add(pad); pad.position.set(0, 1.1, 0.95); g.arm('L', 0.5, 1).arm('R', 0.5, 1);
    const couch = t.add(grp(M(G.box(3.4, 0.9, 1.4, 0.24), '#e4576b', { at: [0, 0.55, 0] }), M(G.box(3.4, 1.5, 0.5, 0.22), '#e4576b', { at: [0, 1.2, -0.6] }), ...[-1, 1].map(s => M(G.box(0.5, 1.2, 1.5, 0.2), '#e4576b', { at: [s * 1.75, 0.7, 0] }))), 2, 0, -2.8);
    const v = t.add(disc('#e8edf4'), -1.6, 0, 1.6).mood('happy'), crowd: Actor[] = [], add = (x: number, z: number, i: number) => { const a = disc(['#2f3650', '#5a2f50', '#2f5a50', '#6b4a2f'][i % 4], ['#9ff0c8', '#ffd23e', '#ff9ad0', '#58c7ff'][i % 4]).mood('happy'); t.add(a, x, 0, z); crowd.push(a); return a; };
    await t.say('m1'); const cr = [0.4, -2.6, 3.4, 1.8, 5].map(x => t.add(M(G.ball(0.17), YEL, { scale: [1, 0.7, 1] }), x, 0.14, 1.9)); let ate = 0, came = false; const off = [-2.2, 2.4, 0.4, -4, 4.4]; const m = t.motor(140); m.set(0.2);
    await t.steer(v, 8, 'Drive the vacuum. Get the crumbs.', { min: -3.1, max: 5.2, speed: 5, tick: (x, left) => { cr.forEach((c, i) => { if (c.parent && i !== 0 && Math.abs(c.position.x - x) < 0.7) { t.gone(c); ate++; t.fx('gulp'); v.bump(0.6); } }); if (!came && left < 5) { came = true; off.forEach((o, i) => add(x + o + 11, i > 2 ? -1.4 : -0.1, i)); t.fx('whoosh'); } if (came) { const k = clamp((5 - left) * 0.8); crowd.forEach((c, i) => { c.position.x = x + off[i] + (1 - k) * 11; }); } t.hud(`Crumbs: ${ate}   Vacuums: ${came ? Math.round(clamp((5 - left) / 5) * 7000).toLocaleString('en-US') : 1}`); } });
    m.set(0); t.hud('Vacuums: 7,000'); v.mood('ok'); g.mood('shock'); t.fx('ring'); const ph = t.add(phone(ate % 2 ? 'DOT' : 'LARRY', 0.62, ate % 2 ? '#ffd9e6' : '#d3f5d8'), -2.7, 1.5, 1.5), bz = t.every(() => { ph.rotation.z = Math.sin(t.now * 40) * 0.05; }); await t.say(ate % 2 ? 'd1' : 'l1', null); bz(); t.gone(ph); t.fx('click'); for (let i = 0; i < 6; i++) { const a = add(-9 + (i % 2) * 18, [2.5, 2.6, 0.9, -2.2, 2.7, 0.6][i], i + 1); void t.move(a, { x: [-2.6, 1.3, 1.6, -1.2, 4.3, 4.8][i] }, 1, 'out'); } void t.move(v, { x: -0.6 }, 0.6); await t.say('v1', v); t.snap(); g.mood('scared'); await t.say('m2'); await t.say('v2', v); g.mood('ok');
    const all = [v, ...crowd], L = 4, step = (i: number) => { all.forEach((a, q) => { if (i === 0) a.rotation.y = -0.7; if (i === 1) a.rotation.y = 0.7; if (i === 2) { const s = a.rotation.y; void t.tween(0.35, k => { a.rotation.y = s * (1 - k) + k * 6.283; }).then(() => { a.rotation.y = 0; }); } if (i === 3) void t.hop(a, 0.6 + (q % 3) * 0.15, 0.32); }); g.arm('L', [2.6, 0.6, 1.6, 2.6][i], 0.3).arm('R', [0.6, 2.6, 1.6, 2.6][i], 0.3); if (i === 2) void t.tween(0.35, k => { g.rotation.y = k * 6.283; }).then(() => { g.rotation.y = 0; }); };
    const n = await t.repeat([{ t: 'Left', c: BLU }, { t: 'Right', c: PNK }, { t: 'Spin', c: YEL }, { t: 'Jump', c: GRN }], L, 'Now you, Father.', { watch: 'They’re doing it in every house at once.', tick: step }); all.forEach(a => { a.rotation.y = 0; }); g.arm('L', 0.35).arm('R', 0.35);
    if (n === L) { t.confetti(40); all.forEach(a => a.mood('crazy')); } else { t.fx('trombone'); all.forEach(a => a.mood('sad')); } await t.say(n === L ? 'r1' : 'r0', v);
    const o = await t.pick([{ t: 'Clean everything', c: BLU }, { t: 'Come here, you guys', c: PNK }, { t: 'Leave me alone', c: '#8894ad' }], 'Seven thousand vacuums await your word.'); m.set(0.7); if (o === 0) { all.forEach((a, i) => { a.mood('crazy'); void t.move(a, { x: a.position.x + (i % 2 ? 1.2 : -1.2) }, 0.4); }); t.fx('whoosh'); await t.move(couch, { x: v.position.x, y: 0.4, z: 0.6, s: 0.12 }, 0.6, 'in'); t.fx('gulp'); t.gone(couch); v.bump(2); await t.move(pad, { x: 4, y: -0.6, s: 0.1 }, 0.4); t.gone(pad); t.fx('gulp'); g.body.children.slice(0, 2).forEach(q => q.traverse(z => { const u = z as THREE.Mesh; if (u.isMesh && !u.userData.ink && u.position.y < -0.2 && u.position.y > -0.5) u.material = M(G.ball(0.1), '#c98a5c').material; })); g.body.add(M(G.pill(0.5, 0.12), '#fffdf2', { at: [0, 0.78, 0], scale: [1.18, 0.8, 1] }), ...[-0.3, 0.05, 0.36].map(x => M(G.ball(0.08), RED, { at: [x, 0.8, 0.52], scale: [1, 1, 0.4], line: 0 }))); g.mood('shock'); t.word('SHLOOP!', -3, 3.6); m.set(0); await t.say('o0'); }
    if (o === 1) { g.mood('scared'); all.forEach((a, i) => { a.mood('happy'); void t.move(a, { x: -3.9 + (i % 3 - 1) * 1.2, y: Math.floor(i / 3) * 0.5, z: 0.9 - Math.floor(i / 3) * 0.2 }, 0.8 + i * 0.06); }); await t.wait(1.1); void t.move(g, { y: 1.15, x: -3.6 }, 0.5); m.set(0); g.mood('crazy'); await t.say('o1'); }
    if (o === 2) { m.set(0); all.forEach((a, i) => { a.mood('sad'); void t.move(a, { x: -2.4 + (i % 6) * 1.25 }, 0.8); }); await t.wait(0.9); g.mood('sad'); await t.say('o2', v); }
    t.snap(); const c = cr[0]; t.gone(c); const cc = M(G.ball(0.17), YEL, { at: [0, 1.15, 0.3], glow: 0.6 }); v.add(cc); v.mood('happy'); t.music('sad'); await t.move(v, { x: o === 1 ? -1.4 : -2.7, y: 0, z: 2.1 }, 0.7); await t.say('v3', v); g.mood('sad'); g.look(0.2, -0.5); await t.say('m3'); t.music(null); await t.end('It took seven thousand of them. It was a big crumb.', `DANCE: ${n}/${L}   CRUMBS: ${ate + 1}`);
  },
};

const fridge: Toon = {
  id: 'the-fridge-would-like-a-word', title: 'The Fridge Would Like a Word', series: S, news: N.fridge,
  blurb: 'It’s two in the morning. The fridge opens if you talk to it. It has some things to say first.',
  vo: {
    b1: `brick|booming anchorman trying to whisper, failing|Good evening. It's two in the morning, and I would like the ham.`,
    f1: `gal|cool, arms folded, wronged|I open for people who talk to me. You were here at one. You said nothing.`,
    t0: `gal|unimpressed|That's it? I keep your milk alive.`,
    t1: `gal|melting a little|Nobody's ever said that to me. They just stand there with the door open.`,
    f2: `gal|bossy, enjoying it|Good. Now scrub. There's jelly on me from March.`,
    b2: `brick|booming, humiliated, scrubbing|I have interviewed three presidents.`,
    f3: `gal|satisfied, inspecting the job|I'm gleaming. You did that. No, you still can't have the ham.`,
    b3: `brick|booming, straining|Then we go live. To the door. By force!`,
    g1: `chip|tiny, shy, blinking|Oh. Hi. Could you shut that? I'm the light.`,
    b4: `brick|booming, stunned|There's a man in my refrigerator.`,
    g2: `chip|small, dignified, a little hurt|Thirty-one years. You open it, I turn on the light. You never once said goodnight.`,
    e0: `chip|heartbroken|That's my pillow.`,
    e1: `chip|choked up, whispering|Goodnight, Brick.`,
    e2: `brick|booming from inside the fridge, thrilled|Good evening! I'm the light!`,
    e3: `gal|flat, instant regret|Oh no. It does the voice in here too.`,
  },
  async play(t) {
    t.scenery({ wall: '#2f6f7f', wall2: '#3f8f94', pattern: 'tiles', floor: '#4a5a7a', night: true });
    const F = '#ff8f7a', a = new Actor('gal', '#ffc7dc'); a.tall = 4; const hinge = new THREE.Group(); hinge.position.set(1.2, 0, 0.75); hinge.add(M(G.box(2.4, 3.9, 0.24, 0.2), F, { at: [-1.2, 2.1, 0.1], tex: 'shell' }), M(G.box(2.3, 0.05, 0.27, 0.02), INK, { at: [-1.2, 1.5, 0.1], line: 0 }), M(G.pill(0.08, 0.9), '#fffdf2', { at: [-2.15, 2.2, 0.36] }), M(G.pill(0.08, 0.5), '#fffdf2', { at: [-2.15, 1.0, 0.36] }));
    const note = label('...', { w: 1.3, h: 0.62, bg: '#fffbe8' }); note.position.set(-0.98, 1.0, 0.25); note.rotation.z = -0.05; note.visible = false; hinge.add(note);
    a.body.add(M(G.box(2.4, 3.9, 0.12, 0.05), F, { at: [0, 2.1, -0.6], tex: 'shell' }), ...[-1, 1].map(s => M(G.box(0.16, 3.9, 1.4, 0.06), F, { at: [s * 1.12, 2.1, 0], tex: 'shell' })), ...[0.2, 4].map(y => M(G.box(2.4, 0.2, 1.4, 0.06), F, { at: [0, y, 0], tex: 'shell' })), M(G.box(2.1, 3.6, 0.04, 0.02), '#fff3b8', { at: [0, 2.1, -0.5], glow: 0.7, line: 0 }), M(G.box(2.1, 0.08, 1.1, 0.02), '#dff6ff', { at: [0, 1.3, 0], line: 0.005 }), M(G.tube(0.2, 0.2, 0.7), '#ffffff', { at: [0.7, 1.7, 0.1], line: 0.005 }), M(G.box(0.4, 0.5, 0.4, 0.05), GRN, { at: [0.7, 0.6, 0.1], line: 0.005 }), M(G.ball(0.24), RED, { at: [-0.7, 0.55, 0.2], line: 0.005 }), M(G.ball(0.24), ORG, { at: [-0.2, 0.55, 0.2], line: 0.005 }), hinge);
    a.face({ at: [-1.08, 2.95, 0.26], r: 0.28, gap: 0.34, lid: F, brow: '#8f3f45', lash: true, mouthY: -0.6, mouthW: 0.9, mouthZ: 0.03 }, hinge); t.add(a, 2.3, 0, -0.2).mood('bored');
    const hm = ham(0.75); hm.position.set(-0.45, 1.65, 0.1); a.body.add(hm); const lit = human({ voice: 'chip', cut: 'none', skin: '#ffe9a0', shirt: '#fff6d8', pants: '#c98a5c', brow: '#8a5a34' }).size(0.4); lit.parts.head!.add(M(G.ball(0.86), '#fff3a0', { at: [0, 0.95, -0.12], glow: 0.9 }), M(G.tube(0.36, 0.3, 0.3), '#8894ad', { at: [0, 1.86, -0.1] })); lit.position.set(-0.1, 1.34, 0.25); a.body.add(lit); lit.visible = false; hm.visible = false;
    const b = human({ voice: 'brick', tint: '#c8243b', cut: 'helmet', hair: '#4a3226', coat: '#7a5bd0', shirt: '#f3dfa0', pants: '#7a5bd0', jaw: 1.05, skin: '#eba878' }); t.add(b, -6.8, 0, 0.8).mood('happy'); await t.walk(b, -2.4, 4); b.look(1, 0.2); await t.say('b1'); a.mood('angry'); await t.say('f1');
    const s = await t.type('You keep things very cold...', 'Say something nice to the fridge.', any(['nice ice', 'You have the most beautiful crisper drawer'])); note.set(s); note.visible = true; t.fx('pop'); void t.hop(note, 0.15); const nice = s.length > 14; a.mood(nice ? 'happy' : 'bored'); await t.say(nice ? 't1' : 't0'); a.mood('smug'); await t.say('f2');
    const jam = t.add(grp(M(G.ball(0.5), '#8f1d5a', { scale: [1.3, 0.8, 0.12], gloss: 1 }), M(G.ball(0.25), '#8f1d5a', { at: [0.6, -0.35, 0], scale: [1, 1.4, 0.15], gloss: 1 }), M(G.ball(0.2), '#8f1d5a', { at: [-0.5, -0.4, 0], scale: [1, 1.8, 0.15], gloss: 1 })), 2.1, 1.85, 1.0), rag = t.add(M(G.box(0.7, 0.5, 0.16, 0.07), YEL), 1.4, 1.9, 1.3); void t.walk(b, 0.1); b.arm('R', 1.4, 0.6); let half = false;
    await t.rub(jam, 'Scrub the jelly off her.', { need: 20, r: 1.1, name: 'Scrub the fridge', text: 'Scrub', tick: k => { jam.scale.setScalar(1 - k * 0.9); rag.position.x = 2.1 + Math.sin(t.now * 11) * 0.7; rag.position.y = 1.9 + Math.cos(t.now * 7) * 0.25; if (k > 0.35 && !half) { half = true; b.mood('sad'); void t.say('b2'); a.mood('happy'); } } }); t.gone(jam); t.gone(rag); t.fx('ding'); await t.until(() => !t.talking); b.arm('R', 0.35); a.mood('smug'); await t.say('f3'); b.mood('angry'); await t.say('b3'); b.arm('R', 1.5, 0.3).arm('L', 1.2, 0.9); a.mood('shock');
    const won = await t.mash('PULL', 15, 'Get that door open.', { time: 5, decay: 2.2, c: ORG, tick: (k, hit) => { hinge.rotation.y = -k * 0.22; b.rotation.z = k * 0.4; if (hit) { a.position.x = 2.3 + rnd(-0.07, 0.07); t.fx('squeak'); } } }); lit.visible = hm.visible = true;
    if (!won) { t.fx('boing'); await t.move(b, { x: -4, rz: 0.9 }, 0.3); t.fx('slap'); t.word('SNAP!', -2, 3.6); await t.wait(0.4); } t.fx('pop'); void t.move(b, { x: -2.6, rz: 0 }, 0.4); await t.move(hinge, { ry: 1.9 }, 0.35, 'back'); t.shake(0.7); b.arm('R', 0.35).arm('L', 0.35); t.actors.push(lit); lit.mood('scared'); b.mood('shock'); t.fx('ding'); await t.wait(0.3); await t.say('g1'); t.snap(); await t.say('b4'); lit.mood('sad'); await t.say('g2');
    const e = await t.pick([{ t: 'Take the ham', c: PNK }, { t: 'Say goodnight', c: BLU }, { t: 'Trade jobs', c: YEL }], 'He’s been in there since the old fridge.');
    if (e === 0) { t.scene.attach(hm); await t.move(hm, { x: -1.5, y: 1.35, z: 1.9, s: 0.9 }, 0.5); b.mood('smug'); lit.mood('sad'); await t.say('e0'); b.mood('sad'); t.fx('down'); await t.move(hinge, { ry: 0 }, 0.5); a.mood('angry'); t.dim(0.5); await t.wait(0.6); await t.end('The ham was warm, and had a dent in it.', 'HAM: 1   GOODNIGHTS: 0'); }
    if (e === 1) { b.mood('happy'); lit.mood('happy'); await t.say('e1'); await t.move(hinge, { ry: 0 }, 0.6); t.fx('click'); t.dim(0.35); a.mood('happy'); b.mood('sad'); await t.wait(1); t.fx('pop'); const h2 = t.add(ham(0.8), 1.3, 0.5, 1.2); await t.move(h2, { x: -0.9, y: 0.4 }, 0.5); b.mood('happy'); await t.end('Somebody slid a slice under the door.', 'HAM: 1   FRIENDS: 1'); }
    await t.move(b, { x: 0.6, y: 1.6 }, 0.35); t.gone(b); a.body.add(b); b.position.set(0, 1.32, 0.2); b.scale.setScalar(0.72); t.actors.push(b); t.gone(lit); t.add(lit, -2.6, 0, 1).size(0.8).mood('happy'); hm.visible = false; t.fx('pop'); b.mood('crazy'); t.flash('#fff3a0'); t.snap(); await t.say('e2'); a.mood('shock'); lit.look(1, 0); await t.move(hinge, { ry: 0.05 }, 0.5); a.mood('bored'); await t.say('e3'); await t.end('He took the ham with him when he left.', 'LIGHT: ON   VOLUME: ALSO ON');
  },
};

const glass = () => { const g = grp(M(G.ball(1.35), '#ffcf4a', { at: [0, 2.35, 0], scale: [1, 1.28, 0.14] }), M(G.ball(1.18), '#cfeef8', { at: [0, 2.35, 0.08], scale: [1, 1.3, 0.12], gloss: 1, line: 0.005 }), M(G.pill(0.06, 1), '#ffffff', { at: [-0.62, 2.9, 0.21], rot: [0, 0, -0.5], scale: [1, 1, 0.2], line: 0, opacity: 0.7 }), M(G.tube(0.12, 0.16, 0.7), '#ffcf4a', { at: [0, 0.4, 0] }), M(G.box(1.4, 0.16, 0.8, 0.07), '#ffcf4a', { at: [0, 0.08, 0] }), M(G.ball(0.24), RED, { at: [0, 4.1, 0.05] })); return g; };
const mirror: Toon = {
  id: 'you-died-in-1904', title: 'You Died in 1904', series: S, news: N.mirror,
  blurb: 'A mirror that looks at your face and tells you how long you’ve got. The Senator is 190.',
  vo: {
    m0: `fay|refined, steamed up|Good morning. Wipe me, please. I can't see who's dying.`,
    m1: `fay|refined, puzzled, then grave|Scanning your face. Oh dear. It says you passed away in 1904.|Scanning your face. Oh dear. It says you passed away in nineteen oh four.`,
    t1: `tort|slow Southern drawl, thoughtful|I do recall feeling poorly that spring.`,
    m2: `fay|brisk, salesy|Not to worry! I can add years. Just give up whatever's killing you.`,
    s4: `fay|warmly|Wonderful. You could live forever now. It'll certainly feel like it.`,
    s2: `fay|strict|That's a start. Your heart is thrilled. Your face hasn't been told.`,
    s0: `fay|shocked|You're keeping all of it? Sir, you are mostly pie.`,
    t2: `tort|slow Southern drawl, unbothered|My doctor said the same. Nice young fella. Lovely funeral.`,
    m3: `fay|clinical|Let's test the lungs. Deep breath in, and hold it.`,
    h1: `fay|astonished, looking up|Sir? Sir, please come down.`,
    h0: `fay|unimpressed|That was a hiccup. I've updated your will.`,
    m4: `fay|confident, then faltering|I now predict you have eleven minutes to. To. Oh. That's my battery.`,
    m5: `fay|frightened, fading, tiny|The company closed on Friday. Senator, what do I do?`,
    t3: `tort|slow Southern drawl, kind|Same as the rest of us, son. Hang there and look nice.`,
    g1: `guy|cheerful delivery man|New mirror for the Senator! Where do you want it?`,
    t4: `tort|slow Southern drawl, matter of fact|Set it yonder. With the others.`,
  },
  async play(t) {
    t.scenery({ wall: '#3f9a7a', wall2: '#2f7f68', pattern: 'stripes', floor: '#e8d3b0' }); const cur = t.add(grp(...[0, 1, 2, 3, 4].map(i => M(G.pill(0.42, 3.4), i % 2 ? '#a8324a' : '#c23f58', { at: [i * 0.62, 2, 0], scale: [1, 1, 0.5] }))), 4.1, 0, -1.4);
    const dead: Actor[] = [0, 1, 2, 3].map(i => { const a = alive(glass(), '', '#fff', { at: [0, 2.6, 0.3], r: 0.2, gap: 0.32, mouthY: -0.55, mouthW: 0.8, mouthZ: 0.02 }).size(0.62); t.add(a, 4.2 + i * 0.75, 0.05 + (i % 2) * 0.9, -2.3 - i * 0.12); a.rotation.z = (i - 1.5) * -0.13; a.mood('dead'); a.visible = false; return a; });
    const m = alive(glass(), 'fay', '#9ff0c8', { at: [0, 2.62, 0.3], r: 0.27, gap: 0.4, brow: '#8a6a1f', mouthY: -0.68, mouthW: 1, mouthZ: 0.02 }, 4); t.add(m, 1.6, 0, 0).mood('bored'); const s = t.add(tort().size(1.15), -2.6, 0, 0.3).mood('bored'); s.look(1, 0.1);
    const fog = t.add(grp(...[[-0.5, 0.7], [0.5, 0.6], [0, 0], [-0.6, -0.3], [0.6, -0.4], [0, -0.9], [0, 0.95]].map(([x, y], i) => M(G.puff(i % 5), '#ffffff', { at: [x, y, 0], scale: [0.72, 0.62, 0.2], line: 0.004, gloss: 0 }))), 1.6, 2.4, 0.7); await t.say('m0', m); const fs = fog.children.map(c => c.scale.clone());
    await t.rub(fog, 'Wipe the mirror.', { need: 18, r: 1.5, name: 'Wipe the fog off', text: 'Wipe', tick: k => fog.children.forEach((c, i) => { const q = clamp(1 - k * 7 + i * 0.86); c.scale.copy(fs[i]).multiplyScalar(q + 0.001); }) }); t.gone(fog); t.fx('squeak'); m.mood('shock'); t.flash('#bfffe0', 0.3); t.fx('camera'); await t.say('m1', m); t.hud('Years left: −122'); s.mood('ok'); await t.say('t1'); t.snap(); m.mood('happy'); await t.say('m2', m);
    const tb = t.add(table(2.9, '#a9673c', 0.85), -0.75, 0, 2.1); tb.scale.z = 0.5; const cig = grp(M(G.pill(0.11, 0.6), '#7d4a2a', { rot: [0, 0, 1.571] }), M(G.ball(0.12), ORG, { at: [0.4, 0, 0], glow: 0.9, line: 0.003 })), bot = grp(M(G.tube(0.2, 0.22, 0.6), '#c9772d', { at: [0, 0.3, 0] }), M(G.tube(0.07, 0.12, 0.25), '#c9772d', { at: [0, 0.7, 0] }), M(G.tube(0.09, 0.09, 0.1), INK, { at: [0, 0.86, 0], line: 0 })), pil = M(G.box(0.7, 0.3, 0.4, 0.14), '#fffdf2'), bad = [pie(0.62), cig, bot, pil]; bad.forEach((o, i) => t.add(o, -1.75 + i * 0.66, [1.32, 1.14, 1, 1.16][i], 2.1)); let yrs = -122; const puffs = t.every(() => { if (cig.parent && Math.random() < 0.05) t.puff(-0.7, 1.4, 2.1, '#cfc7d6', 1); });
    const on = await t.switches(['Pie', 'Cigars', 'Bourbon', 'Naps'], 'Scan again', 'Switch off his bad habits. Or don’t.', { on: [true, true, true, true], tick: (o, i) => { const q = bad[i]; if (!o[i]) { t.fx('whoosh'); t.gone(q); t.puff(q.position.x, 1.4, 2.1); s.mood((['sad', 'angry', 'shock', 'sad'] as const)[i]); yrs += 40; } else { t.add(q); s.mood('happy'); yrs -= 40; } t.hud(`Years left: ${yrs < 0 ? '−' + -yrs : yrs}`); } });
    const kept = on.filter(Boolean).length; await t.say(kept === 4 ? 's0' : kept ? 's2' : 's4', m); s.mood('bored'); await t.say('t2'); await t.say('m3', m); puffs(); bad.forEach(b => t.gone(b)); t.gone(tb);
    const br = await t.hold('Breathe in', 3, 'Hold it. Hold it. Hold it.', { c: BLU, max: 1.15, tick: k => { const q = clamp(k, 0, 1.15); s.scale.set(1.15 + q * 0.75, 1.15 + q * 0.3, 1.15 + q * 0.6); s.position.y = Math.max(0, q - 0.55) * 1.7 + (q > 0.5 ? Math.sin(t.now * 3) * 0.06 : 0); s.mood(q > 0.55 ? 'shock' : 'ok'); if (q > 0.55) m.mood('shock'); } }); t.snap();
    if (br > 0.55) { await t.say('h1', m); t.fx('fart'); const y0 = s.position.y; await t.tween(1.1, k => { s.position.set(-2.6 + Math.sin(k * 14) * 1.9 * (1 - k), y0 * (1 - k) + Math.abs(Math.sin(k * 9)) * 0.7 * (1 - k), 0.3); s.rotation.z = Math.sin(k * 11) * 0.6 * (1 - k); s.scale.setScalar(lerp(1.6, 1.15, k)); }, 'line'); t.fx('slap'); t.shake(0.6); s.mood('dead'); await t.wait(0.4); } else { t.fx('squeak'); await t.move(s, { s: 1.15, y: 0 }, 0.2); m.mood('bored'); await t.say('h0', m); } s.rotation.z = 0; s.position.set(-2.6, 0, 0.3); s.scale.setScalar(1.15); s.mood('bored');
    m.mood('smug'); void t.wait(2.4).then(() => { m.mood('shock'); t.dim(0.8); }); await t.say('m4', m); t.fx('down'); m.mood('scared'); m.trembling = 0.7; await t.say('m5', m); await t.say('t3'); m.trembling = 0; m.mood('dead'); t.fx('bell'); await t.move(m, { rz: -0.12 }, 0.3); t.hud('Years left: 0 (the mirror)'); const e = await t.pick([{ t: 'Say a few words', c: '#b9b0ff' }, { t: 'Get the pie', c: PNK }], 'He was four days old.'); if (e === 0) { t.dim(0.6); t.fx('bell'); s.mood('sad'); s.look(0, -0.8); await t.wait(1.4); } else { const h = t.add(pie(0.9), -7, 1.4, 1.2); await t.move(h, { x: -1.7 }, 0.6); s.mood('happy'); t.fx('chomp'); t.gone(h); await t.wait(0.5); } t.dim(1); s.look(1, 0);
    const g = t.add(human({ voice: 'guy', cut: 'cap', hair: '#3a78c9', shirt: '#3a78c9', skin: '#8a5a3c', pants: '#4a3b33' }).size(0.92), -8, 0, 1.6).mood('happy'), nm = alive(glass(), '', '#fff', { at: [0, 2.6, 0.3], r: 0.22, gap: 0.34, mouthY: -0.55, mouthW: 0.8, mouthZ: 0.02 }).size(0.5); nm.position.set(1.15, 0.7, 0.5); g.add(nm); nm.mood('happy'); void t.walk(g, -5, 3); await t.say('g1'); await t.say('t4'); dead.forEach(a => { a.visible = true; }); t.fx('whoosh'); await t.move(cur, { x: 9 }, 0.7); t.fx('thunder'); t.shake(0.5); g.mood('shock'); nm.mood('scared'); await t.wait(0.5); t.snap(); await t.wait(0.7); await t.end('He’s buried eleven of them.', `SENATOR: ${yrs > 0 ? yrs + ' YEARS TO GO' : 'STILL HERE'}   MIRRORS: 0`);
  },
};

const cactus = (s = 1) => { const c = '#3f9e4d', g = grp(M(G.pill(0.34, 1.5), c, { at: [0, 1, 0] }), M(G.pill(0.2, 0.4), c, { at: [0.6, 1.3, 0] }), M(G.pill(0.17, 0.35), c, { at: [0.4, 1.05, 0], rot: [0, 0, 1.571] }), M(G.pill(0.2, 0.35), c, { at: [-0.58, 1.05, 0] }), M(G.pill(0.17, 0.3), c, { at: [-0.4, 0.85, 0], rot: [0, 0, 1.571] }), M(G.ball(0.2), PNK, { at: [0, 2.15, 0.05], scale: [1.2, 0.7, 1] })); g.scale.setScalar(s); return g; };
const camel = () => { const c = '#d9a55a', a = alive(grp(M(G.ball(0.8), c, { at: [0, 1.6, 0], scale: [1.35, 0.8, 0.8] }), M(G.ball(0.42), c, { at: [-0.4, 2.2, 0] }), M(G.ball(0.42), c, { at: [0.35, 2.2, 0] }), M(G.pill(0.22, 0.9), c, { at: [-1.15, 2.1, 0.1], rot: [0, 0, 0.45] }), M(G.ball(0.42), c, { at: [-1.45, 2.8, 0.2], scale: [1.15, 0.9, 0.9] }), ...[-0.65, -0.35, 0.4, 0.7].map((x, i) => M(G.pill(0.13, 0.95), c, { at: [x, 0.6, i % 2 ? 0.3 : -0.2] }))), '', '#d9a55a', { at: [-1.48, 2.95, 0.55], r: 0.17, gap: 0.2, lid: c, brow: '#7d4a2a', mouthY: -0.32, mouthW: 0.5, mouthZ: 0.1, teeth: 'buck' }, 3); return a; };
const cooler: Toon = {
  id: 'just-a-touch-cooler', title: 'Just a Touch Cooler', series: S, news: N.heat,
  blurb: 'Santa stopped by. He’s dressed for the Pole. The thermostat is very good at listening.',
  vo: {
    s1: `santa|jolly but sweating badly|Dot, it's a lovely house. But I'm wearing a carpet. Could we go a touch cooler?`,
    d1: `dot|sweet|Of course, dear. The box on the wall does it. You just tell it what you want.`,
    t1: `chip|eager waiter, hard of hearing|Cooler! You got it! Hotter!`,
    t2: `chip|eager waiter, proud|Warmer it is! Brace yourselves!`,
    h1: `santa|wheezing|Dot, my beard is boiling. I can hear it.`,
    h2: `dot|sweet, puzzled|There's a camel in the hallway, and he's brought his own magazine.`,
    h3: `santa|delirious, dreamy|I see a beach. I see my mother. She's a flan.`,
    k1: `santa|deep relief|Oh, that's the stuff. That's the Pole. That's home.`,
    k2: `dot|sweet, through chattering teeth|My tea has gone solid, dear. I'm holding a brown stick.`,
    k3: `dot|sweet, chillingly calm|I can't feel my hands. That's fine. I was only using them for the ax.`,
    i0: `santa|yelping, then blissful|It's down my back! It's down my back! Leave it there!`,
    i1: `dot|genuinely pleased|Iced tea. In December. I feel like a movie star.`,
    i2: `chip|shivering, alarmed|It's freezing on this wall! I'll fix it! Everybody hold on!`,
    e0: `chip|deeply moved|You said please. Nobody says please. Maximum everything!`,
    e1: `chip|smug, delighted with itself|You want it boiling? Sixty-eight degrees!`,
    d2: `dot|sweet, after a pause|Ooh. Now I'm a bit chilly.`,
    e2: `chip|muffled, from the floor, still helpful|I feel a draft. Is anyone else feeling a draft?`,
  },
  async play(t) {
    const room = (h: number) => t.scenery({ wall: h > 1 ? '#ff7a3a' : h > 0 ? '#ffa45a' : h < 0 ? '#8fc4ea' : '#e8b45a', wall2: h > 0 ? '#e2562e' : h < 0 ? '#c4e2f7' : '#d3954a', pattern: 'dots', floor: h > 0 ? '#e8c07a' : h < 0 ? '#dcecf7' : '#8f5a6b' }); room(0);
    const ring = M(G.ring(1.02, 0.13), '#cfd6e0', { at: [0, 0, 0.05] }), scr = label('72°', { w: 1.1, h: 0.5, bg: '#1d2440', fg: YEL, border: null }); scr.position.set(0, 0.52, 0.32); const th = alive(grp(M(G.tube(1.05, 1.1, 0.3, 40), '#1d2440', { rot: [1.571, 0, 0] }), ring, scr), 'chip', '#9ff0c8', { at: [0, 0.02, 0.32], r: 0.17, gap: 0.3, eye: '#9ff0c8', led: '#9ff0c8', brow: null, mouthY: -0.36, mouthW: 0.8, mouthZ: 0.02 }, 1); th.idle = 0.3; t.add(th, 0, 3.3, -1.2).mood('happy');
    const s = t.add(santa(), -2.9, 0, 0.4).mood('sad'), d = t.add(dot(), 2.9, 0, 0.4).mood('happy'); const cup = grp(M(G.tube(0.24, 0.18, 0.3), '#fffdf2'), M(G.ring(0.12, 0.035), '#fffdf2', { at: [0.27, 0, 0], line: 0.004 })); d.parts.armR.add(cup); cup.position.set(0, -0.8, 0.25);
    let temp = 72, heat = 0, hn = 0, kn = 0; const sweat = t.every(() => { if (heat > 0 && Math.random() < 0.06 * heat) t.puff(-2.9 + rnd(-0.5, 0.5), 3.4, 0.6, '#ffffff', 1); if (heat < 0 && Math.random() < 0.35) { const f = M(G.ball(0.07), '#ffffff', { at: [rnd(-6, 6), 5.6, rnd(-2, 2.5)], line: 0.003 }); t.scene.add(f); t.toss(f, [rnd(-0.6, 0.6), -1.5, 0], { life: 3, g: 0.4, r: 0.05, fade: true }); } });
    const show = async (to: number) => { const a = temp; temp = to; t.fx(to > a ? 'up' : 'down'); await t.tween(0.8, k => { const q = Math.round(lerp(a, to, k)); scr.set(`${q}°`, { fg: q > 80 ? '#ff7a4a' : q < 60 ? BLU : YEL }); ring.rotation.z = q * 0.1; }); };
    const go = async (hot: boolean, big: number) => { t.shake(0.5); th.mood('crazy'); if (hot) { heat = Math.max(1, heat + 1); await show(clamp(72 + 26 * heat + big, 95, 180)); room(heat); hn++; if (hn === 1) { t.fx('boing'); for (const x of [-5.3, 5.2]) { const c = t.add(cactus(), x, 0, -0.8); c.scale.setScalar(0.05); void t.move(c, { s: 1.1 }, 0.5, 'back'); } s.mood('scared'); d.mood('ok'); await t.say('h1'); } else if (hn === 2) { const c = t.add(camel(), 8.5, 0, -1.6).mood('bored'); void t.move(c, { x: 5 }, 1.4); s.mood('dead'); d.mood('shock'); await t.say('h2'); } else { t.puff(-2.9, 2, 0.8, ORG, 8); s.mood('crazy'); await t.say('h3'); } } else { heat = Math.min(-1, heat - 1); await show(clamp(72 + 34 * heat - big, -60, 45)); room(heat); kn++; if (kn === 1) { for (const [x, r] of [[-5, 1.1], [5, 1.3], [-0.6, 0.6]]) { const p = t.add(M(G.puff(1), '#ffffff', { scale: 0.01, gloss: 0 }), x, 0, 1.4); void t.tween(0.7, k => p.scale.set(r * 1.5 * k + 0.01, r * 0.6 * k + 0.01, r * k + 0.01)); } s.mood('happy'); d.mood('scared'); d.trembling = 0.8; await t.say('k1'); } else if (kn === 2) { for (let i = 0; i < 13; i++) t.add(M(G.cone(0.14, 0.9), '#cfeeff', { at: [-6 + i, 5.1, -0.6], rot: [3.14, 0, 0], scale: [1, rnd(0.7, 1.7), 1], gloss: 1 })); t.fx('glass'); s.mood('happy'); d.mood('ok'); d.trembling = 1.6; await t.say('k2'); } else { d.mood('smug'); await t.say('k3'); } } d.trembling = heat < 0 ? 0.6 : 0; };
    await t.say('s1'); await t.say('d1'); let ice = false;
    for (let i = 0; i < 3; i++) { const v = await t.dial(50, 95, 'Set it', ['Make it a touch cooler.', 'That wasn’t it. Try again.', 'You’ve got one more in you.'][i], { start: 72, tick: q => { t.hud(`You’re asking for: ${Math.round(q)}°`); ring.rotation.z = q * 0.1; } }); t.hud(''); const hot = v < 72; if (i < 2) await t.say(hot ? 't1' : 't2'); await go(hot, Math.abs(v - 72) * 0.7); if (i === 1) t.snap();
      if (i === 0 && !ice) { ice = true; const c = t.add(M(G.box(0.8, 0.8, 0.8, 0.12), '#bfeaff', { opacity: 0.85, gloss: 1 }), 0, 0.45, 2); const w = await t.drag(c, [{ o: [-2.9, 3, 0.6], t: 'Down Santa', r: 1.3, c: RED }, { o: [2.9, 1.8, 0.6], t: 'In Dot’s tea', r: 1.3, c: PNK }, { o: [0, 3.3, -1], t: 'On the thermostat', r: 1.2, c: BLU }], 'You found an ice cube. Use it wisely.', { name: 'Ice cube', dy: 0, r: 0.6 }); t.fx('glass'); t.splat(c.position.x, c.position.y, 1.4, '#bfeaff', 9, 4); t.gone(c); if (w === 0) { s.mood('shock'); void t.hop(s, 1); } if (w === 1) d.mood('happy'); if (w === 2) { th.trembling = 2; th.mood('scared'); } await t.say('i' + w); th.trembling = 0; if (w === 2) await go(true, 10); } }
    const e = await t.pick([{ t: 'Say please', c: PNK }, { t: 'Ask for boiling', c: ORG }, { t: 'Dot has a hammer', c: '#8894ad' }], 'One more try. Think about how it thinks.');
    if (e === 0) { th.mood('happy'); await t.say('e0'); heat = 3; await show(212); room(3); t.boom(0, 3.4, -0.4, 1); s.mood('dead'); d.mood('dead'); t.puff(-2.9, 3, 0.8, '#4b4055', 6); t.puff(2.9, 3, 0.8, '#4b4055', 6); t.snap(); await t.wait(1.2); sweat(); await t.end('Santa is a dry heat now.', 'FINAL TEMP: 212°'); }
    if (e === 1) { th.mood('smug'); await t.say('e1'); heat = 0; await show(68); room(0); t.fx('tada'); s.mood('happy'); d.mood('happy'); d.trembling = 0; t.confetti(30); await t.wait(1); t.snap(); d.mood('bored'); s.mood('shock'); await t.say('d2'); s.mood('sad'); sweat(); await t.end('It heard her.', 'FINAL TEMP: 68°, FOR NOW'); }
    d.mood('angry'); void t.move(d, { x: 1.2, z: -0.4 }, 0.4); const hmr = grp(M(G.pill(0.07, 0.9), '#a9673c'), M(G.box(0.7, 0.34, 0.34, 0.06), '#8894ad', { at: [0, 0.55, 0] })); t.add(hmr, 1.6, 2.4, 0.6); await t.move(hmr, { rz: -0.9, y: 3 }, 0.3); await t.move(hmr, { x: 0.7, y: 3.2, rz: 1.1 }, 0.12, 'in'); t.fx('punch'); t.shake(1.2); t.word('BONK!', 0, 4.2); await t.move(th, { y: 0.9, z: 1.6, rz: 0.5 }, 0.35, 'in'); t.fx('glass'); th.mood('dead'); t.gone(hmr); await t.wait(0.6); th.mood('happy'); s.mood('shock'); t.snap(); await t.say('e2'); sweat(); await t.end('They put on a sweater. It took two seconds.', `FINAL TEMP: ${Math.round(temp)}°`);
  },
};

const dance: Toon = {
  id: 'the-small-dance', title: 'The Small Dance', series: S, news: N.dance,
  blurb: 'It’s Vinny’s birthday. The restaurant has a robot that dances. There are a lot of dishes nearby.',
  vo: {
    g1: `glenda|tired waitress, careful|It's his birthday. Do the small dance. The small one.`,
    u1: `unit|monotone|Happy birthday, insect. Commencing small dance.`,
    v1: `vinny|greedy, wheedling|That's it? I paid for the birthday package! Bring him closer! I want to smell the motor!`,
    g2: `glenda|worried|He's really not supposed to be near soup.`,
    m0: `unit|monotone|Closer. I can see your soup. I can see everybody's soup.`,
    m1: `unit|monotone, slightly faster|Faster. I was hoping someone would say that.`,
    m2: `unit|monotone, ominous|Closer and faster. You will want to hold your noodles.`,
    v2: `vinny|shrieking with delight, soaked|There's a noodle in my wing! Best birthday ever! Somebody stop him!`,
    u2: `unit|monotone, wild inside|I am not malfunctioning. This is the chorus.`,
    f0: `unit|monotone, thrilled|That was the off switch. You have hit it twice. That is encore.`,
    f1: `vinny|nasal, blocked|It's on my nose. The dumpling's on my nose. It's pork.`,
    f2: `glenda|flat|You just threw a dumpling at the wall. That's a dollar fifty.`,
    e0: `unit|monotone, moved|You are too kind. Please hold your applause.`,
    e1: `unit|monotone, slowing down, dreamy|The plug. Is not. Where I keep. The dance.`,
    x: `glenda|dead inside, reading a bill|So that's one birthday, forty-one plates, and a table.`,
    v3: `vinny|small, guilty, from under a pot|It's not my birthday. I just wanted the free dumpling.`,
    u3: `unit|monotone, very quietly|It is mine.`,
  },
  async play(t) {
    t.scenery({ wall: '#c23a3a', wall2: '#e0a03a', pattern: 'panels', floor: '#5a2f3a' }); for (const x of [-4.6, -1.5, 1.6, 4.7]) t.add(grp(M(G.ball(0.42), '#ff5a3a', { scale: [1.15, 0.9, 1.15], glow: 0.5 }), M(G.tube(0.2, 0.2, 0.1), YEL, { at: [0, 0.4, 0], line: 0.004 }), M(G.pill(0.03, 0.4), YEL, { at: [0, -0.6, 0], line: 0.003 })), x, 4.9, -2);
    const T = new THREE.Group(), tr = M(G.box(4.6, 0.2, 2, 0.08), '#8a4a2a', { at: [0, 1.02, 0] }); T.add(tr, ...[-1.9, 1.9].map(x => M(G.tube(0.12, 0.16, 0.95), '#5a2f1a', { at: [x, 0.48, 0] }))); t.add(T, 2, 0, 0.6);
    const pot = t.add(grp(M(G.lathe([[0.5, 0], [0.8, 0.1], [0.86, 0.5], [0.78, 0.5], [0.7, 0.36], [0, 0.36]]), '#cfd6e0'), M(G.tube(0.77, 0.7, 0.05), '#e2502a', { at: [0, 0.42, 0], line: 0 }), ...[[0.2, 0.2], [-0.3, 0], [0.1, -0.3], [-0.2, 0.4]].map(([x, z]) => M(G.ball(0.13), '#fff3dc', { at: [x, 0.46, z], line: 0.004 }))), 2, 1.12, 0.6), dish: THREE.Object3D[] = []; for (let i = 0; i < 12; i++) dish.push(t.add(M(G.tube(0.42, 0.28, 0.1), ['#fffdf2', '#9fd0ff'][i % 2]), i < 6 ? 0.35 : 3.7, 1.18 + (i % 6) * 0.1, 0.9));
    let steam = true; t.every(() => { if (steam && Math.random() < 0.06) t.puff(2 + rnd(-0.4, 0.4), 1.8, 0.4, '#fff6ec', 1); });
    const v = t.add(vinny().size(1.05), 2, 0.55, -0.9).mood('happy'); v.parts.face!.parent!.add(M(G.cone(0.34, 0.7), PNK, { at: [0, 2.75, 0.05], rot: [0, 0, -0.1] }), M(G.ball(0.12), YEL, { at: [0.05, 3.12, 0.05] }));
    const g = t.add(human({ voice: 'glenda', cut: 'bun', hair: '#1c1a22', shirt: '#2a2230', pants: '#2a2230', skin: '#f2b48c', lash: true }), 5.6, 0, 1).mood('bored'), u = t.add(unit('#ffd9e6', RED), -3.2, 0, 0.6).mood('ok'); let broke = 0; const hud = () => t.hud(`Plates broken: ${broke}`);
    const smash = (k = 1) => { for (let i = 0; i < k; i++) { const p = dish.pop(); if (!p) { broke++; continue; } broke++; const at = p.position.clone(); t.gone(p); for (let q = 0; q < 4; q++) { const s = M(G.box(0.22, 0.05, 0.2, 0.01), q % 2 ? '#fffdf2' : '#9fd0ff', { at: [at.x, at.y, at.z], line: 0.004 }); t.scene.add(s); t.toss(s, [rnd(-6, 6), rnd(3, 9), rnd(-1, 4)], { life: 6, r: 0.05 }); } } t.fx('glass'); hud(); };
    const poses = [[2.7, 0.5], [0.5, 2.7], [1.6, 1.6], [2.7, 2.7], [0.9, 2.2]], pose = (i: number, big: number) => { const [a, b] = poses[i % 5]; u.arm('L', a, 0.2).arm('R', b, 0.2); void t.hop(u, 0.2 + big * 0.45, 0.24); u.rotation.y = (i % 2 ? 0.45 : -0.45) * (0.6 + big); };
    g.look(-1, 0); await t.say('g1'); u.mood('happy'); await t.say('u1'); t.music('lounge'); await t.beat('Boogie', [0, 0.6, 1.2, 1.8, 2.4, 3], 'Small dance. Hit it on the beat.', { c: PNK, hit: (i, good) => { if (good) pose(i, 0); else { t.fx('squeak'); u.rotation.z = 0.12; } } }); u.rotation.set(0, 0, 0); u.arm('L', 0.35).arm('R', 0.35); t.music(null); v.mood('bored'); await t.say('v1'); g.mood('scared'); await t.say('g2');
    const c = await t.pick([{ t: 'Closer', c: BLU }, { t: 'Faster', c: ORG }, { t: 'Closer and faster', c: RED }], 'It’s his birthday.'); if (c !== 1) await t.walk(u, -0.9, 4); u.mood('crazy'); await t.say('m' + c); hud(); t.music('casino'); const far = c === 1 ? 2.3 : 0; v.mood('crazy');
    await t.beat('BOOGIE', (c ? [0, 0.4, 0.8, 1.1, 1.4, 1.8, 2.1, 2.4, 2.7, 3] : [0, 0.5, 1, 1.4, 1.8, 2.3, 2.7, 3.1]), 'Bigger. Hit it on the beat.', { c: RED, slack: 0.19, hit: (i, good) => { pose(i, good ? 1 : 0.3); u.position.x = -0.9 - far + (i / 10) * (0.8 + far) + rnd(-0.2, 0.2); if (good) { smash(1); t.shake(0.4); if (i % 3 === 2) t.splat(2, 1.9, 0.8, '#e2502a', 6, 5); } } });
    t.fx('punch'); t.shake(1); steam = false; t.scene.attach(pot); void t.move(pot, { x: 2, y: 4.1, z: -0.6, rz: 3.14 }, 0.3, 'out').then(() => t.move(pot, { y: 3.5 }, 0.15, 'in')); await t.wait(0.5); t.splat(2, 3, 0.4, '#e2502a', 20, 6); t.goo('#e2502a', 6); smash(2); for (let i = 0; i < 5; i++) v.add(M(G.pill(0.04, 0.7), '#fff3dc', { at: [-0.4 + i * 0.2, 1.9 - (i % 2) * 0.2, 0.62], rot: [0, 0, rnd(-0.4, 0.4)], line: 0.004 })); const spin = t.every(dt => { u.rotation.y = Math.sin(t.now * 9) * 0.7; u.arm('L', 1.6 + Math.sin(t.now * 13) * 1.1, 0.3).arm('R', 1.6 - Math.sin(t.now * 13) * 1.1, 0.3); u.position.y = Math.abs(Math.sin(t.now * 9)) * 0.35; if (Math.random() < dt * 1.5) smash(1); }); t.snap(); await t.say('v2'); await t.say('u2'); g.mood('angry');
    const but = M(G.ball(0.24), GRN, { at: [0, 1.55, 0.5], glow: 0.7 }); u.body.add(but); const dm = t.add(grp(M(G.ball(0.3), '#fff3dc', { at: [0, 0.2, 0], scale: [1.2, 0.8, 0.9] }), ...[-0.18, 0, 0.18].map(x => M(G.ball(0.1), '#f3dfb0', { at: [x, 0.42, 0], line: 0.004 }))), 4.3, 1.6, 1.8);
    const f = await t.fling(dm, [{ o: but, t: 'The off switch', r: 0.85 }, { o: v.parts.face, t: 'Vinny', r: 0.6 }], 'Hit his off switch with a dumpling.', { name: 'Dumpling', text: 'Hold to throw' }); if (f === 0) { t.fx('ding'); t.gone(dm); t.splat(u.position.x, 1.6, 1.2, '#fff3dc', 7, 3); spin(); u.position.y = 0; u.arm('L', 2.7).arm('R', 0.5); u.mood('ok'); await t.wait(0.9); u.mood('crazy'); t.fx('up'); await t.say('f0'); } else if (f === 1) { t.fx('splat'); v.add(dm); dm.position.set(0, 1.3, 1.6); dm.scale.setScalar(1.3); v.mood('shock'); await t.say('f1'); } else { t.fx('splat'); g.mood('bored'); await t.say('f2'); } spin(); u.position.y = 0; u.rotation.y = 0; t.music(null);
    const e = await t.pick([{ t: 'Clap politely', c: YEL }, { t: 'Pull his plug', c: '#8894ad' }], 'He’s looking at you.'); if (e === 0) { u.mood('happy'); u.arm('L', 0.35).arm('R', 0.35); await t.say('e0'); await t.move(u, { x: 0.3, z: 0.2 }, 0.3); await t.move(u, { rz: -1.1, y: 0.2 }, 0.16, 'in'); t.fx('punch'); t.boom(1.6, 1.4, 0.8, 0.7); smash(dish.length); T.remove(tr); const a = M(G.box(2.2, 0.2, 2, 0.08), '#8a4a2a'), b = M(G.box(2.2, 0.2, 2, 0.08), '#8a4a2a'); t.add(a, 0.9, 0.55, 0.6).rotation.z = -0.5; t.add(b, 3.1, 0.55, 0.6).rotation.z = 0.5; v.mood('shock'); g.mood('dead'); await t.wait(0.7); void t.move(u, { rz: 0, x: -1.6 }, 0.6); }
    else { t.fx('down'); u.mood('sad'); const s = t.now; const w = t.every(() => { const k = clamp((t.now - s) / 4); u.rotation.y = Math.sin((t.now - s) * (5 - k * 4)) * 0.6 * (1 - k * 0.7); u.arm('L', 2.4 - k * 1.9, 0.2).arm('R', 0.5 + k * 0.2, 0.2); }); await t.say('e1'); w(); await t.wait(0.3); u.mood('dead'); await t.move(u, { rz: -1.45, x: 0.4 }, 0.6, 'in'); t.fx('crunch'); t.shake(0.8); smash(dish.length); await t.wait(0.5); }
    broke = 41; hud(); g.mood('bored'); await t.say('x'); t.snap(); v.mood('sad'); await t.say('v3'); if (!e) { u.mood('sad'); u.look(0, -0.6); } else { u.mood('sad'); } g.mood('shock'); await t.say('u3'); await t.end('They did the small dance for him.', 'PLATES: 0/41   BIRTHDAYS: 1');
  },
};

const towns: Toon = {
  id: 'partly-cloudy-in-soup-falls', title: 'Partly Cloudy in Soup Falls', series: P, news: N.towns,
  blurb: 'The computer drew the weather map. It added a few towns. They’d like to speak to somebody.',
  vo: {
    p1: `pam|bright TV weather lady, slowing down|Good evening! There's wind in Boise, rain in Twin Falls, and it's partly cloudy in. Soup Falls?`,
    p2: `pam|through her smile, to someone offscreen|That's not a town. Who made this map?`,
    c1: `robo|calm studio computer|I did. There was a gap. Say hello to Soup Falls.`,
    g1: `gus|polite farmer, brand new to existence|Evening, ma'am. We've been here nine seconds. What is wind?`,
    p3: `pam|bright, cracking|I am so sorry about this. Nobody make any more towns.`,
    l1: `glenda|brisk small town mayor|I'm the mayor of whatever that says. We've got a school, a bank, and no idea how to pronounce it.`,
    s0: `gus|soaked, polite|So that's rain. Do we eat it?`,
    s1: `glenda|impressed, dripping|Our first disaster! Somebody start a museum!`,
    s2: `pam|soaked, hair ruined, still smiling|Thank you. It's raining on me. Indoors. Back to you, Brick.`,
    c2: `robo|calm, gently excited|Winds are light. I could do better than light.`,
    w1: `gus|shouting, holding on to a sign, delighted|Oh! That's wind! I don't care for it!`,
    g2: `glenda|cool, official, reading|We've checked the map, ma'am. There's a Soup Falls. There's no Pam.`,
    p4: `pam|small, frightened|I'm Pam. I'm right here. I have a dentist.`,
    e0: `robo|gentle, final|Pam. Population, one. Windy.`,
    e1: `gus|polite to the last|Well, it was a nice nine minutes. Thanks for the rain.`,
  },
  async play(t) {
    t.scenery({ wall: '#3a2f6b', wall2: '#5a4a9a', pattern: 'curtain', floor: '#2f2850' }); t.music('news'); const mx = 0.9, mz = -1.5, board = t.add(grp(M(G.box(6, 3.5, 0.2, 0.1), '#e8edf4', { at: [0, 0, 0] }), M(G.box(5.7, 3.2, 0.1, 0.05), '#4aa8e0', { at: [0, 0, 0.1], line: 0.004 }), M(G.slab([[-1.2, 1.4], [-0.6, 1.4], [-0.5, 0.5], [0.1, 0.1], [0.3, -0.2], [2.0, -0.2], [2.2, -1.4], [-1.9, -1.4], [-1.9, -0.2], [-1.3, 0.3]], 0.08), '#8fd06b', { at: [0, 0, 0.18] })), mx, 2.95, mz);
    const pinAt = (s: string, x: number, y: number, bg = '#fffbe8') => { const g = grp(M(G.ball(0.12), RED, { line: 0.004 })), l = label(s, { w: 1.7, h: 0.42, bg }); l.position.set(0, 0.36, 0.08); g.add(l); return t.add(g, mx + x, 2.95 + y, mz + 0.4); }; pinAt('BOISE', -1.3, -0.9); pinAt('TWIN FALLS', 0.7, -1.2); const cl = (c = '#ffffff', s = 1) => { const g = grp(M(G.puff(1), c, { scale: [0.75, 0.5, 0.45] }), M(G.puff(2), c, { at: [0.5, -0.05, 0.05], scale: 0.4 }), M(G.puff(3), c, { at: [-0.5, -0.05, 0.05], scale: 0.38 })); g.scale.setScalar(s); return g; }; const sm = t.add(cl('#ffffff', 0.55), mx + 2, 2.9, mz + 0.5); t.every(() => { sm.position.x = mx + 2 + Math.sin(t.now * 0.8) * 0.3; });
    const p = t.add(pam(), -4.1, 0, 0.4).mood('happy'); p.arm('R', 1.7, 0); const fake = [pinAt('SOUP FALLS', 1.2, 0.5, '#ffe27a')]; await t.say('p1'); t.music(null); p.arm('R', 0.35); p.mood('scared'); await t.say('p2'); t.add(monitor('MAP\nHELPER', { w: 1.5, h: 1.1, bg: '#0f2a1f', fg: GRN }).g, -5.9, 0, -1.4); await t.say('c1', null);
    const hs: THREE.Object3D[] = [], pop = async (x: number, name: string, c: string, roof: string, sx = -0.1) => { const h = t.add(house(c, roof, 0.62), x, 0, 0.4), s = t.add(sign(name, 1.8, 0.62, { bg: '#2f8f3a', fg: '#fff', post: 0.5 }), x + sx, 0, 2.2); h.scale.setScalar(0.02); s.scale.setScalar(0.02); hs.push(h, s); t.fx('pop'); void t.move(s, { s: 1 }, 0.35, 'back'); await t.move(h, { s: 0.72 }, 0.35, 'back'); t.puff(x, 0.4, 1, '#d9ecc4', 5); };
    await pop(4.5, 'SOUP FALLS', '#ffcf7a', '#c0503f', -0.62); const f = t.add(human({ voice: 'gus', cut: 'hard', hair: '#6b4a34', skin: '#c98a5c', shirt: '#e0503f', pants: '#3a78c9', stache: '#6b4a34' }).size(0.62), 2.6, 0, 1.5).mood('happy'); await t.hop(f, 0.7); await t.say('g1'); t.snap(); p.mood('crazy'); await t.say('p3');
    const nm = (await t.type('North Gary', 'Name one more town.', any(['Beef Island', 'Elbow', 'Lower Dad']))).slice(0, 18); fake.push(pinAt(nm.toUpperCase(), -1.4, 0.75, '#ffb6dc')); await pop(0.6, nm.toUpperCase(), '#ff9ad0', '#5a4a9a'); const g = t.add(human({ voice: 'glenda', cut: 'bun', hair: '#4b2e1e', skin: '#8a5a3c', shirt: '#4fd0b0', pants: '#2f5a50', glasses: '#ffd23e', lash: true }).size(0.62), -0.95, 0, 1.5).mood('happy'); await t.hop(g, 0.7); await t.say('l1');
    const sk = t.add(cl('#59636e', 1.25), -1.9, 3.7, 1.2); sk.add(M(G.slab([[0, 0], [0.3, 0], [0.1, -0.4], [0.3, -0.4], [-0.15, -1.1], [0, -0.55], [-0.2, -0.55]], 0.08), YEL, { at: [0, -0.35, 0.2], glow: 0.6 })); t.fx('thunder'); const w = await t.drag(sk, [{ o: [3.7, 3.1, 1.2], t: 'Soup Falls', r: 1.4, c: YEL }, { o: [0.3, 3.1, 1.2], t: nm.slice(0, 16), r: 1.2, c: PNK }, { o: [-4.1, 4.1, 1.2], t: 'Pam', r: 1.4, c: ORG }], 'This storm has to go somewhere.', { name: 'Storm cloud', dy: 0, r: 0.9 }); sk.position.y = 4.3; const rx = sk.position.x; t.fx('thunder'); t.flash(); t.shake(0.6); const rain = t.every(() => { for (let i = 0; i < 2; i++) { const d = M(G.pill(0.03, 0.25), '#7fd4ff', { at: [rx + rnd(-1.1, 1.1), 3.7, 1.4], line: 0 }); t.scene.add(d); t.toss(d, [0, -5, 0], { life: 0.7, g: 9, spin: 0, r: 0.05, fade: true }); } }); [f, g, p][w].mood('shock'); await t.say('s' + w); rain(); t.gone(sk); t.puff(rx, 4.2, 1);
    await t.say('c2', null); let q = 0, flew = false, yell = false; const all = [p, f, g]; await t.crank(6, 'Turn the wind up.', { time: 7, tick: (n, _, dt) => { q = clamp(n / 6); all.forEach((a, i) => { a.rotation.z = -q * (0.5 + i * 0.12); a.position.x += q * dt * (i ? 0.12 : 0.25); }); hs.forEach((h, i) => { h.rotation.z = -q * 0.22 * (1 + (i % 2)); }); if (Math.random() < q * 0.6) { const l = M(G.ball(0.1), any(['#8fd06b', ORG, '#ffffff', YEL]), { at: [-7, rnd(0.5, 4.4), rnd(0, 2)], scale: [1.6, 0.6, 1], line: 0.004 }); t.scene.add(l); t.toss(l, [rnd(9, 15), rnd(0, 3), 0], { life: 1.4, g: 2, r: 0.05 }); } if (q > 0.4 && !yell) { yell = true; t.fx('whoosh'); f.mood('crazy'); p.mood('scared'); g.mood('shock'); void t.say('w1'); } if (q > 0.8 && !flew) { flew = true; t.toss(hs[2], [7, 9, -2], { life: 4 }); t.fx('whoosh'); t.snap(); } t.hud(`Wind: ${Math.round(q * 140)} mph`); } });
    await t.until(() => !t.talking); t.hud(''); all.forEach(a => { void t.move(a, { rz: 0 }, 0.3); }); hs.forEach((h, i) => { if (i !== 2) void t.move(h, { rz: 0 }, 0.3); }); p.position.x = Math.min(p.position.x, -3.4); g.mood('smug'); f.mood('ok'); await t.say('g2'); p.mood('sad'); await t.say('p4');
    const e = await t.pick([{ t: 'Put Pam on the map', c: ORG }, { t: 'Delete the fake towns', c: RED }], 'It’s your map.'); if (e === 0) { pinAt('PAM', -1.9, -0.2, '#ffc079'); t.fx('ding'); const s = t.add(sign('PAM\nPOP. 1', 1.5, 0.9, { bg: '#2f8f3a', fg: '#fff', post: 0.6 }), p.position.x + 1.35, 0, 1.8); s.scale.setScalar(0.02); void t.move(s, { s: 1 }, 0.4, 'back'); t.confetti(40); f.mood('happy'); g.mood('happy'); p.mood('shock'); await t.say('e0', null); t.add(cl('#59636e', 1), p.position.x, 4.4, 0.8); t.fx('thunder'); p.mood('sad'); t.snap(); await t.wait(0.8); await t.end('It’s a nice little town. Bad schools.', 'TOWNS: 5   REAL: 2'); }
    f.mood('sad'); g.mood('sad'); await t.say('e1'); t.snap(); for (const o of [g, f, ...hs.filter(h => h.parent)]) { t.fx('pop'); t.puff(o.position.x, 1, 1.4, '#ffffff', 4); t.gone(o); await t.wait(0.22); } fake.forEach(q => t.gone(q)); t.fx('ding'); p.mood('happy'); await t.wait(0.6); t.fx('pop'); t.puff(p.position.x, 1.8, 1, '#ffffff', 9); t.gone(p); t.fx('down'); await t.wait(0.7); await t.end('She was the first one it made.', 'TOWNS: 2   PAMS: 0');
  },
};

const spoon: Toon = {
  id: 'smart-spoon', title: 'Smart Spoon', series: P, news: N.gadgets,
  blurb: 'Live from the gadget show. You pick the features. Dale would just like some soup.',
  vo: {
    z1: `zane|hushed, on stage, reverent|What is a spoon? We asked nobody. And then we built one.`,
    d1: `dale|polite, hungry|Hi. I was told there'd be soup.`,
    z2: `zane|hushed, blissful|It's beautiful. It has a serial number. Dale, open your mouth.`,
    f0: `robo|bright, tiny camera voice|I can see your tonsils! So can everybody!`,
    f1: `robo|tender, much too soon|Dale, I feel like we just shared something. It was soup. What are we?`,
    f2: `robo|race car announcer|Turbo soup! In three! Two!`,
    f3: `robo|sweet, businesslike|The sip was free. Swallowing is nine dollars a month.`,
    d2: `dale|dripping, polite|It's in my ear. It's good. It's a good soup. It's just in my ear.`,
    z3: `zane|hushed, slightly embarrassed|It's out of battery. It does forty seconds of soup. There's a crank.`,
    d3: `dale|starving, faint|My grandmother had a spoon for sixty years. It never needed me.`,
    s0: `robo|powerful, unstable|Open wide, Dale! Wider! I've had an update!`,
    s1: `zane|hushed, muffled, spoon in mouth|Oh. It's hot. We never. Actually. Tried it.`,
    s2: `robo|sinking in a bowl, betrayed|It's wet in here! I'm not rated for soup!`,
    z4: `zane|hushed, trembling, watching something miraculous|Wait. He's lifting the bowl. He's drinking it out of the bowl.`,
    z5: `zane|hushed, tears in his eyes|No spoon. My God. We'll charge double.`,
    d4: `dale|polite, soup on his face, hopeful|That was nice. Is there any bread?`,
    z6: `zane|hushed, slowly, a vision arriving|What is bread?`,
  },
  async play(t) {
    t.scenery({ wall: '#5a2a8a', wall2: '#7a3fb0', pattern: 'rays', floor: '#2f1f4f' }); t.add(M(G.tube(6.4, 6.6, 0.3, 48), '#7d5ac0', { at: [0, -0.16, -0.5], scale: [1, 1, 0.6] })); const ban = t.text('SPOON 2', 1.9, 4.5, -2.6, { w: 4.4, h: 1, bg: '#17131f', fg: '#58ffe0', font: 'fat' });
    const z = t.add(zane(), -4.3, 0, 0.4).mood('happy'); z.parts.head!.add(M(G.pill(0.03, 0.5), INK, { at: [0.6, 0.45, 0.6], rot: [0.9, 0, 1.2], line: 0 }), M(G.ball(0.08), INK, { at: [0.32, 0.36, 0.86], line: 0 })); const d = t.add(dale(), 2.9, 0, -0.9).mood('happy'); t.add(table(4.4, '#e8edf4', 0.95), 2.2, 0, 0.7);
    const bowl = t.add(grp(M(G.lathe([[0.3, 0], [0.62, 0.12], [0.86, 0.46], [0.78, 0.46], [0.6, 0.3], [0, 0.3]]), '#ffffff'), M(G.tube(0.77, 0.66, 0.05), '#ff9a3a', { at: [0, 0.38, 0], line: 0 })), 2.9, 1.08, 0.8);
    const sb = grp(M(G.ball(0.5), '#dfe6f0', { at: [0, 1.75, 0], scale: [0.95, 1.2, 0.36], tex: 'metal' }), M(G.soft([[0, 0], [0.16, 0.02], [0.2, 0.3], [0.1, 0.9], [0.09, 1.3], [0, 1.34]]), '#dfe6f0', { tex: 'metal' })), sp = alive(sb, 'robo', '#9ff0c8', { at: [0, 1.9, 0.17], r: 0.15, gap: 0.19, brow: null, mouthY: -0.34, mouthW: 0.5, mouthZ: 0.03 }, 2.3); t.add(sp, -1.1, 0, 1.3).mood('happy').size(1.15); t.add(grp(M(G.tube(0.6, 0.75, 0.8), '#58ffe0', { at: [0, 0.4, 0] }), M(G.ring(0.6, 0.07), YEL, { at: [0, 0.82, 0], rot: [1.571, 0, 0], line: 0.005 })), -1.1, 0, 1.3); sp.position.y = 0.8;
    void t.tween(1.6, k => { sp.rotation.y = k * 6.283; }); t.fx('bell'); await t.say('z1'); await t.say('d1'); const cam = grp(M(G.box(0.36, 0.28, 0.24, 0.06), INK), M(G.tube(0.1, 0.12, 0.14), '#58c7ff', { at: [0, 0, 0.16], rot: [1.571, 0, 0], line: 0.004 })), hrt = M(G.slab([[0, -0.2], [0.24, 0.06], [0.2, 0.22], [0.08, 0.22], [0, 0.12], [-0.08, 0.22], [-0.2, 0.22], [-0.24, 0.06]], 0.1), PNK, { glow: 0.5 }), roc = grp(...[-1, 1].map(s => grp(M(G.pill(0.13, 0.4), RED, { at: [s * 0.32, 0, 0] }), M(G.cone(0.13, 0.35), ORG, { at: [s * 0.32, -0.42, 0], rot: [3.14, 0, 0], glow: 0.8, line: 0.004 })))), slot = grp(M(G.box(0.62, 0.36, 0.2, 0.06), GRN), M(G.box(0.05, 0.22, 0.05, 0.01), INK, { at: [0, 0, 0.11], line: 0 })), bits = [cam, hrt, roc, slot]; bits.forEach((b, i) => { b.position.set(...([[0.5, 2.15, 0.1], [0, 2.5, 0.05], [0, 0.95, -0.02], [0, 0.6, 0.2]] as [number, number, number][])[i]); b.visible = false; sp.body.add(b); });
    const on = await t.switches(['Camera', 'Feelings', 'Turbo', 'Monthly fee'], 'Ship it', 'Choose the features. A spoon needs at least one.', { tick: (o, i) => { bits[i].visible = o[i]; t.puff(-1.1, 2.6, 1.6, '#ffffff', 3); sp.bump(1); sp.mood((['shock', 'happy', 'crazy', 'smug'] as const)[i]); }, go: o => o.some(Boolean) }); t.confetti(30); t.fx('tada'); await t.say('z2'); d.mood('shock'); await t.move(sp, { x: 0.35, y: 1.15, z: 1, rz: -0.9 }, 0.8);
    let told = 0, sub = 0; for (let i = 0; i < 4; i++) if (on[i] && told < 2) { told++; sp.mood((['happy', 'sad', 'crazy', 'smug'] as const)[i]); if (i === 0) { t.fx('camera'); t.flash(); } if (i === 1) d.mood('scared'); if (i === 3) { d.mood('sad'); t.fx('cash'); sub = 9; } await t.say('f' + i); if (i === 2) { t.fx('whoosh'); } }
    t.fx('splat'); await t.move(sp, { x: 0.95, y: 1.5, rz: -1.15 }, 0.15, 'in'); t.splat(2.9, 2.6, 0.6, '#ff9a3a', 18, 5); t.goo('#ff9a3a', 5); t.shake(0.8); const drip = [[-0.5, 1.1], [0.5, 0.7], [0.1, 1.4], [0.75, 1]].map(([x, y]) => M(G.ball(0.17), '#ff9a3a', { at: [x, y, 0.66], scale: [1, 1.5, 0.5], gloss: 1, line: 0.004 })); d.parts.head!.add(...drip); d.mood('sad'); await t.wait(0.4); t.snap(); await t.say('d2'); t.wipe(); sp.mood('dead'); t.fx('down'); await t.move(sp, { x: -1.1, y: 0.8, z: 1.3, rz: 0.2 }, 0.6); z.mood('sad'); await t.say('z3');
    let w = false; await t.crank(7, 'Crank the spoon. Eleven hours per soup.', { time: 8, tick: k => { t.hud(`Battery: ${Math.round(clamp(k / 7) * 100)}%`); sp.trembling = k * 0.3; sp.scale.setScalar(1.15 + k * 0.03); if (k > 1.5) sp.mood(k > 5 ? 'crazy' : 'ok'); if (k > 2 && !w) { w = true; d.mood('dead'); void t.say('d3'); } } }); await t.until(() => !t.talking); t.hud(''); sp.rotation.z = 0; t.fx('zap'); t.flash('#58ffe0'); sp.mood('crazy'); d.mood('scared');
    const e = await t.drag(sp, [{ o: [2.9, 2.6, 0.4], t: 'Feed Dale', r: 1.2, c: BLU }, { o: [-4.3, 2.5, 0.6], t: 'Feed the founder', r: 1.3, c: '#b9b0ff' }, { o: bowl, t: 'Into the soup', r: 1, dy: 0.2, c: ORG }], 'It’s awake. Put it somewhere.', { name: 'The spoon', dy: 1.6, r: 0.9 }); sp.trembling = 2;
    if (e === 0) { sp.position.x -= 0.9; void t.say('s0', sp); await t.wait(1.2); d.mood('shock'); for (let i = 0; i < 5; i++) { t.fx('slap'); t.splat(2.9, 2.6, 0.8, '#ff9a3a', 6, 4); sp.position.x += i % 2 ? -0.7 : 0.7; await t.wait(0.18); } await t.until(() => !t.talking); t.fx('whoosh'); await t.move(sp, { x: 4, y: 7.5, rz: -5 }, 0.5, 'in'); t.boom(3.4, 4.6, -1, 0.7); }
    if (e === 1) { sp.position.set(-2.1, 1.35, 1.1); sp.rotation.z = 1.2; z.mood('shock'); await t.say('s1'); t.puff(-4.3, 2.6, 0.8, '#ff9a3a', 7); t.fx('boom'); t.shake(0.8); await t.move(sp, { x: -8, y: 5, rz: 6 }, 0.4, 'out'); z.mood('crazy'); }
    if (e === 2) { sp.position.set(2.4, 0.5, 0.75); sp.rotation.z = 0.35; t.splat(2.8, 1.7, 1, '#ff9a3a', 12, 5); sp.mood('shock'); void t.say('s2', sp); for (let i = 0; i < 4; i++) { t.fx('zap'); t.flash('#58ffe0', 0.1); await t.wait(0.35); } await t.until(() => !t.talking); sp.mood('dead'); await t.move(sp, { y: -1.6 }, 0.5); t.fx('gulp'); } if (e !== 1) z.mood('sad'); t.gone(sp);
    await t.wait(0.4); d.mood('bored'); await t.wait(0.5); d.arm('L', 1.2, 1.1).arm('R', 1.2, 1.1); await t.move(bowl, { y: 2.05, z: 0.35 }, 0.5); bowl.rotation.x = -0.5; for (let i = 0; i < 3; i++) { t.fx('gulp'); d.bump(0.4); await t.wait(0.28); } z.mood('shock'); z.look(1, 0); await t.say('z4'); t.fx('gulp'); await t.move(bowl, { y: 1.08, z: 0.8, rx: 0 }, 0.4); d.arm('L', 0.35).arm('R', 0.35); d.mood('happy'); t.dim(0.75); z.mood('sad'); t.bills(26, -4, 4, 4); t.fx('cash'); ban.set('NO SPOON'); t.snap(); await t.say('z5'); t.dim(1); await t.say('d4'); z.mood('shock'); await t.wait(0.5); t.dim(0.75); z.mood('crazy'); await t.say('z6'); t.dim(1); ban.set('BREAD 2'); t.fx('tada'); t.confetti(30); z.mood('happy'); d.mood('sad'); await t.wide(0.3); await t.wait(1); await t.end('Bread 2 ships in the spring. It needs a crank.', `SOUP IN DALE: 1   ON DALE: 3${sub ? '   OWED: $9' : ''}`);
  },
};

const toons: Toon[] = [getdoor, sleep, drone, vacs, fridge, mirror, cooler, dance, towns, spoon];
export default toons;
