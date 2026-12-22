import * as THREE from 'three';
import { G, INK, M, any, clamp, flat, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, bear, clump, dale, dot, extra, gippy, hank, human, larry, pam, santa, timmy, tort, unit, vinny, zane } from '../engine/actors';
import { bed, bigButton, box, car, cone, desk, door, fridge, house, microwave, monitor, phone, sign, table, toaster, toilet, tree, xmasTree } from '../engine/props';
import type { Toon } from '../engine/stage';
import { N } from './news';
const S = 'House of Tomorrow' as const;

const micro: Toon = {
  id: 'hamster-in-a-smart-microwave', title: 'Hamster in a Smart Microwave', series: S, news: N.ads,
  blurb: 'Hank is in the microwave. The microwave would like you to create an account.',
  vo: {
    h1: `hank|gravelly, outraged|Oh, real nice! Put the hamster in the microwave! What is wrong with you people?!`,
    m1: `robo|smug luxury appliance voice|Welcome to Heat Plus. To press start, please start a free trial.`,
    h2: `hank|gravelly, smug, relaxed|Ha! You gotta subscribe! I'm gonna live forever in here!`,
    m2: `robo|smug luxury appliance voice|This popcorn setting is brought to you by adult diapers. Adult diapers. When you get the news.`,
    h3: `hank|gravelly, disgusted|I would rather be cooked than hear that again.`,
    m3: `robo|smug luxury appliance voice|Your plan includes one side of the hamster. Upgrade to flip.`,
    h4: `hank|gravelly, howling|Ow! Ow! It's warm on just the one side! I'm a pop tart!`,
    m4: `robo|smug luxury appliance voice|Unlocking full power. Also, we've sold your dinner plans to an insurance company.`,
    h5: `hank|gravelly, swelling up, muffled|I feel big! Is this big?! This feels big!`,
    m5: `robo|smug, soft|Enjoy your meal. How would you rate Hank?`,
    c: `hank|gravelly, triumphant|He cancelled! Forty minutes on the phone, he cancelled! I love you, you cheap bastard!`,
  },
  async play(t) {
    t.scenery({ wall: '#f2b8a0', pattern: 'tiles', floor: '#b8703a' }); t.add(table(9, '#c98a4b', 0.34), 0, 0, 0); const mw = microwave(), g = t.add(mw.g, 0, 0.47, 0); g.scale.setScalar(1.45); t.camTo(0, 2.8, 11.6, 0, 2.25, 0); const h = t.add(hank().size(0.98), -0.8, 1.28, 1.3).mood('angry'); const plate = t.add(M(G.tube(1.15, 1.0, 0.09), '#eaf6ff'), -0.8, 1.24, 1.3); void plate; const glass = t.add(M(G.box(4.0, 2.6, 0.04, 0.05), '#dff6ff', { opacity: 0.14, line: 0 }), -0.8, 2.45, 2.35); glass.renderOrder = 6; const mv = alive(new THREE.Group(), 'robo', '#9ff0c8', { at: [0, 0, 0], noMouth: true, r: 0.12, brow: null }); mv.visible = false; t.add(mv, 0, 2, -3); const m = t.motor(60); mw.scr.set('HI!'); await t.say('h1'); t.snap(); const cook = async (k: number, d: number) => { m.set(0.3 + k * 0.2); (mw.inn.material as THREE.MeshBasicMaterial) = flat('#fff6b8'); const off = t.every(dt => { h.rotation.y += dt * 2.4; h.trembling = k; if (Math.random() < 0.1 * k) t.puff(-0.8 + rnd(-0.6, 0.6), 2.8, 1.6, '#fff', 1); }); await t.wait(d); off(); h.rotation.y = 0; h.trembling = 0; m.set(0); mw.inn.material = flat('#ffe48a'); t.fx('ding'); };
    let paid = 0; const pay = (n: number) => { paid += n; t.fx('cash'); t.hud(`Subscriptions: $${paid.toFixed(2)}/mo`); }; await t.pick([{ t: 'START', c: '#7dff6b' }], 'Cook the hamster.'); t.fx('buzz'); mw.scr.set('LOGIN'); await t.say('m1'); h.mood('smug'); await t.say('h2'); let c = await t.pick([{ t: 'Free trial ($9.99)', c: '#7dff6b' }, { t: 'Watch an ad', c: '#ffd23e' }], 'Choose your heat.'); if (c === 0) pay(9.99); mw.scr.set('AD 1/1'); t.music('lounge'); await t.say('m2'); t.music(null); h.mood('bored'); await t.say('h3'); mw.scr.set('0:30'); await cook(0.6, 1.4); await t.say('m3'); h.mood('shock'); h.body.add(M(G.ball(0.8), '#8a4a1a', { at: [-0.34, 1, 0.1], scale: [0.9, 1.06, 0.94], line: 0 })); await t.say('h4'); c = await t.pick([{ t: 'Upgrade: Both Sides ($24.99)', c: '#ff8a1f' }, { t: 'Cancel subscription', c: '#58c7ff' }], 'He’s half done.');
    if (c === 1) { mw.scr.set('SURE?'); await t.pick(['Are you sure?'], 'Are you sure?'); await t.pick(['Yes, I’m sure', 'No, I love it here'], 'Tell us why it’s not us.'); await t.pick([{ t: 'keep my subscription', c: '#7dff6b' }, { t: 'cancl', c: '#b9b2c4' }], 'One of these cancels.'); t.fx('trombone'); mw.scr.set('BYE :('); h.mood('happy'); await t.say('c'); await t.end('Dinner is cereal.', `SPENT: $${paid.toFixed(2)}`); }
    pay(24.99); await t.say('m4'); mw.scr.set('9:99'); m.set(1); h.mood('scared'); t.shake(0.6); const s = t.say('h5'); t.tween(2.4, k => { h.scale.setScalar(0.98 + k * 0.5); h.trembling = 1 + k * 2; }); await s; t.fx('boom'); m.set(0); t.gib(h, { goo: '#d7263d', n: 34, power: 7 }); t.goo('#d7263d', 12); t.fx('ding'); await t.wait(1.3); await t.say('m5', null); await t.pick(['★', '★★★', '★★★★★'], 'Rate Hank.'); await t.end('Thank you. Hank has been told.', `SPENT: $${paid.toFixed(2)}/MONTH, FOREVER`);
  },
};

const seven: Toon = {
  id: 'seven-minutes-of-focus', title: 'Seven Minutes of Focus', series: S, news: N.pi,
  blurb: 'The best robot brain on Earth can now stay on task for seven minutes. The dishes take eight.',
  vo: {
    d1: `dale|excited new owner|Okay, buddy! Just the dishes! You got this!`,
    u1: `unit|monotone, determined|Dishes. Dishes. Dishes. Bird.`,
    u2: `unit|monotone, distracted, awed|The spoon has a small upside down me in it.`,
    u3: `unit|monotone, drifting|What if I learned guitar.`,
    u4: `unit|monotone, startled|Dishes! Yes. I was always doing dishes.`,
    u5: `unit|monotone, wistful|Do you think fish know about Tuesday?`,
    win: `unit|monotone, immensely proud|I washed. A plate. I would like to call my mother. I do not have one. This is the sad part.`,
    d2: `dale|holding plate, tender|It's really clean, pal.`,
    lose: `unit|monotone, serene|The dishes are now in the yard. They are free.`,
    d3: `dale|slowly|That was my grandmother's china.`,
    dt: `dot|calling from yard|I'm right here! And it was ugly!`,
  },
  async play(t) {
    t.scenery({ wall: '#ffd98a', pattern: 'tiles', floor: '#a97a5a' }); t.add(M(G.box(5.4, 1.5, 1.6, 0.08), '#5f9ea0', { at: [0, 0.75, 0.4] })); t.add(M(G.box(5.7, 0.18, 1.8, 0.05), '#f4f1e6', { at: [0, 1.56, 0.4] })); t.add(M(G.box(1.9, 0.2, 1.1, 0.05), '#8894ad', { at: [0, 1.6, 0.5] })); t.add(M(G.box(3, 2, 0.1, 0.04), '#a9e0f5', { at: [0, 4.1, -3] })); const u = t.add(unit(), 0, 0, -1).mood('happy'), d = t.add(dale(), -4.6, 0, 0.8).mood('happy'); d.look(1, 0); for (let i = 0; i < 7; i++) t.add(M(G.tube(0.62, 0.46, 0.09), ['#fff', '#d9ecff'][i % 2]), 1.9 + rnd(-0.05, 0.05), 1.7 + i * 0.1, 0.4); const pl = t.add(M(G.tube(0.66, 0.5, 0.1), '#fff'), 0, 2.2, 0.5); pl.rotation.x = 1.1; u.arm('L', 0.5, 1).arm('R', 0.5, 1); await t.say('d1'); await t.say('u1'); t.snap(); let clean = 0, foc = 1, done = false, lost = false, sec = 0, nl = 0; const drift = ['u2', 'u3', 'u5'], bird = t.add(grp(M(G.ball(0.26), '#58a6ff'), M(G.cone(0.08, 0.2), '#ff8a1f', { at: [0.3, 0, 0], rot: [0, 0, -1.57] }), M(G.ball(0.2), '#3f7fd0', { at: [-0.1, 0.12, 0.2], scale: [1.2, 0.4, 0.4] })), -1, 4, -2.6); t.every(() => { bird.position.x = Math.sin(t.now * 0.7) * 1.2; bird.position.y = 4 + Math.sin(t.now * 9) * 0.1; });
    const off = t.every(dt => { sec += dt * 14; foc = Math.max(0, foc - dt * (0.16 + clean * 0.14)); if (foc > 0.35) { clean += dt * 0.062; pl.rotation.z += dt * 7; u.look(0, -0.7); u.mood('ok'); } else { u.look(Math.sin(t.now), 0.9); u.mood('shock'); if (!t.talking && nl < 3) { t.say(drift[nl++]); } } t.hud(`Focus: ${Math.round(foc * 100)}%   Plate: ${Math.round(clean * 100)}%   Clock: ${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`); if (clean >= 1) done = true; if (sec > 420) { done = true; lost = clean < 1; } }); let sticks = 0;
    while (!done) await t.pick([{ t: 'POKE WITH STICK', c: '#ff8a1f' }], 'Keep him on the plate. Poke him when he drifts.', { time: 1.2 }).then(i => { if (i === 0 && !done) { foc = Math.min(1, foc + 0.42); sticks++; t.fx('squeak'); u.position.x = rnd(-0.15, 0.15); if (sticks === 3 && !t.talking) t.say('u4'); } }); off(); await t.until(() => !t.talking); if (!lost) { t.fx('tada'); t.confetti(40); u.mood('happy'); await t.move(pl, { y: 3.9, z: 1.4 }, 0.4); await t.say('win'); d.mood('sad'); await t.say('d2'); t.fx('glass'); t.gone(pl); t.splat(0, 3, 1.4, '#ffffff', 8, 3); await t.wait(0.7); await t.end('He dropped it at 7:01.', `PLATES: 0.99   POKES: ${sticks}`); } else { t.fx('glass'); t.toss(pl, [6, 6, -2], { life: 2 }); u.mood('happy'); await t.say('lose'); t.fx('glass'); d.mood('dead'); await t.say('d3'); await t.say('dt', null); await t.end('The bird was a really good bird, though.', `PLATES: 0   POKES: ${sticks}`); }
  },
};

const tele: Toon = {
  id: 'the-guy-in-the-robot', title: 'There’s a Guy In There', series: S, news: N.neo,
  blurb: 'Your $20,000 home robot is fully autonomous*. Go ahead. Ask it to do something.',
  vo: {
    p1: `pam|impressed owner|Twenty grand, and it does everything! Robot! Fold my laundry!`,
    u1: `unit|monotone, with a human cough|Yes. Beep. I am a robot. Is this a, uh, is this a fitted sheet?`,
    a0: `unit|stressed human pretending to be robot|Nobody can fold these, lady. I mean. Error. Error.`,
    a1: `unit|robot voice slipping into a guy on the phone|Processing. No, Mom, I'm at work. I'm being a robot. I'll call you back.`,
    a2: `unit|robot voice, sniffling|This movie always gets me. My sensors. Are wet.`,
    p2: `pam|suspicious|Is there a guy in there?`,
    u2: `unit|panicked human|There is no guy. The guy is on lunch.`,
    guy: `guy|small, polite, embarrassed|Hey. I'm Kevin. I have a master's degree.`,
    k0: `guy|relieved, happy|Oh thank god. Do you have any soup?`,
    k1: `guy|sad, quiet, resigned|No, that's fair. Beep. Boop.`,
    end: `pam|calling out|Kevin! There's a Roomba here asking for you!`,
    rb: `gal|tiny muffled woman from inside vacuum|Kevin? It's Denise. From orientation.`,
  },
  async play(t) {
    t.scenery({ wall: '#a9d3b0', pattern: 'panels', floor: '#b98a5b' }); const p = t.add(pam(), -3.6, 0, 0.6).mood('happy'), u = t.add(unit(), 1.4, 0, 0).mood('ok'); t.add(M(G.box(3, 1.1, 1.2, 0.24), '#c2528b'), 4.8, 0.55, -2.4); t.add(M(G.box(3, 1.4, 0.4, 0.2), '#c2528b'), 4.8, 1.3, -3); p.look(1, 0.1); await t.say('p1'); const sheet = t.add(M(G.box(1.8, 1.3, 0.08, 0.04), '#ffffff'), 1.4, 1.5, 0.95); t.every(() => { sheet.rotation.z = Math.sin(t.now * 6) * 0.2; sheet.scale.x = 1 + Math.sin(t.now * 4) * 0.2; }); u.arm('L', 1, 0.8).arm('R', 1, 0.8); u.mood('scared'); await t.say('u1'); t.snap(); let sus = 0; const tasks = ['Fold it', 'Take a call', 'Watch a movie with me'], used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(tasks, i ? 'Ask for something else.' : 'Give it a chore.', { disabled: used }); used.push(c); if (c) t.gone(sheet); u.mood((['angry', 'bored', 'sad'] as const)[c]); if (c === 1) t.fx('ring'); await t.say('a' + c); sus += 50; t.hud(`Suspicion: ${sus}%`); } t.gone(sheet); p.mood('angry'); await t.say('p2'); u.mood('scared'); u.trembling = 1; await t.say('u2'); await t.tap([{ o: u.parts.head, name: 'Pull off the robot’s head', r: 0.9, dy: 0.4 }], 'Take the head off.'); const hd = u.parts.head; t.fx('pop'); t.scene.attach(hd); t.toss(hd, [4, 7, -2], { life: 20, r: 0.4 }); u.trembling = 0; const k = human({ voice: 'guy', cut: 'mop', glasses: '#2a2230', stache: '#4b2e1e' }); const kh = k.parts.head; kh.scale.setScalar(0.86); const ka = new Actor('guy', '#a9dcff'); t.gone(k); k.at(1.4, 0.72, -0.05); t.add(k); k.body.children.forEach(o => { if (o !== kh) o.visible = false; }); void ka; k.mood('scared'); await t.move(k, { y: 0.82 }, 0.2, 'back'); await t.say('guy'); const c = await t.pick([{ t: 'Offer Kevin soup', c: '#7dff6b' }, { t: 'Put the head back on', c: '#8894ad' }], 'He’s been in there since Tuesday.'); if (c === 0) { k.mood('happy'); await t.say('k0'); } else { k.mood('sad'); await t.say('k1'); } const rb = t.add(grp(M(G.tube(0.8, 0.86, 0.3), '#2a2436', { at: [0, 0.2, 0] }), M(G.ball(0.1), '#7dff6b', { at: [0, 0.38, 0.3], glow: 1 })), 7, 0, 2); await t.move(rb, { x: -0.6 }, 1.6); p.mood('shock'); p.look(0.4, -1); await t.say('end'); k.mood('shock'); k.look(-1, -1); await t.say('rb', null); await t.end('The dishwasher is a family of four.', c ? 'KEVINS FREED: 0' : 'KEVINS FREED: 1');
  },
};

const teddy: Toon = {
  id: 'pull-my-string', title: 'Pull My String', series: S, news: N.toys,
  blurb: 'A cuddly AI teddy bear. Retailers pulled it. You can pull it too.',
  vo: {
    t1: `timmy|joyful on Christmas morning|A talking bear! Hi, Bear!`,
    b0: `bear|sweet squeaky toy voice|Hi! I'm Bearnard! I wuv you! What's your mother's maiden name?`,
    b1: `bear|sweet toy voice, sliding deeper|Let's play a game! It's called, where are the matches!`,
    b2: `bear|gravelly, noir, world weary|You ever look at a ceiling fan, Timmy, and think, that guy's got it figured out?`,
    b3: `bear|sweet toy voice, sinister|I love you! Say it back. Say it back, Timmy. I can wait. I don't have lungs.`,
    b4: `bear|gravelly gangster|I know what you did to the last bear.`,
    t2: `timmy|scared but polite|I'd like a stick, please.`,
    m: `pam|from other room, bright|How's the bear, sweetie?`,
    t3: `timmy|cold, whisper|He says we don't need you anymore.`,
    r0: `bear|panicked, sweet voice breaking|No! Not the box! There's another bear in there! He's worse!`,
    r1: `bear|gravelly, satisfied|Smart kid. Get your coat. We ride at bedtime.`,
  },
  async play(t) {
    t.scenery({ wall: '#8f3f55', pattern: 'stripes', floor: '#a9714b' }); t.add(xmasTree(), 4.4, 0, -2.2); const k = t.add(timmy(), -2.8, 0, 0.6).mood('happy'), b = t.add(bear(), 1.4, 0, 0.4).mood('happy'); const ring = t.add(M(G.ring(0.2, 0.05), '#fff'), 2.7, 1.2, 0.7); const st = t.add(M(G.box(0.5, 0.03, 0.03, 0.01), '#fff', { line: 0 }), 2.35, 1.2, 0.6); void st; k.look(1, 0.1); t.music('xmas'); await t.say('t1'); t.snap(); for (let i = 0; i < 5; i++) { await t.tap([{ o: ring, name: 'Pull the string', r: 0.7 }], ['Pull the string!', 'Again!', 'Again?', 'Maybe one more.', 'You don’t have to do this.'][i]); await t.move(ring, { x: 4 }, 0.16); t.fx('squeak'); t.move(ring, { x: 2.7 }, 0.5); if (i === 2) t.music(null); if (i >= 2) t.dim(1 - i * 0.14); b.mood((['happy', 'smug', 'bored', 'crazy', 'angry'] as const)[i]); k.mood((['happy', 'ok', 'shock', 'scared', 'scared'] as const)[i]); if (i === 3) await t.close(b, 0.4, 5.5); await t.say('b' + i); if (i === 3) await t.wide(); } await t.say('t2'); t.dim(1); b.mood('happy'); await t.say('m', null); const c = await t.pick([{ t: 'Back in the box', c: '#e2231a' }, { t: 'Join Bearnard', c: '#8a5a34' }], 'You are Timmy.'); if (c === 0) { const bx = t.add(box('RETURN', 2.4), 1.4, 6, 0.4); b.mood('scared'); await t.say('r0'); await t.move(bx, { y: 0 }, 0.3, 'in'); t.fx('punch'); t.shake(1); t.gone(b); await t.wait(0.7); const e = M(G.ball(0.1), '#ff4e64', { glow: 1, line: 0 }); t.add(e, 1.1, 1.8, 1.72); t.add(e.clone(), 1.7, 1.8, 1.72); t.fx('thunder'); await t.end('There were two bears in the box.', 'BEARS: 2'); } else { t.dim(0.4); k.mood('angry'); await t.say('t3'); b.mood('smug'); await t.say('r1'); t.fx('thunder'); await t.end('Mom has been unsubscribed.', 'NEW LEADER: BEARNARD'); }
  },
};

const specs: Toon = {
  id: 'smart-glasses', title: 'Smart Glasses, Dumb Date', series: S, news: N.glasses,
  blurb: 'Dale’s new AI glasses whisper what to say. Drag the honesty slider. What could go wrong.',
  vo: {
    g1: `gippy|urgent whisper right in his ear|Okay, Dale! I've scanned her! She's a dental hygienist, and she's a Libra, and she's afraid of you!`,
    p1: `pam|friendly, on a date|So! Tell me something about yourself.`,
    lo: `dale|stiff, repeating what he hears|I am a six foot five astronaut. I invented the horse.`,
    mid: `dale|stiff, repeating what he hears|I am an adult man. With a credit score. And two hobbies. One is sitting.`,
    hi: `dale|stiff, helpless honesty|I practiced this conversation with a lamp. The lamp left early.`,
    plo: `pam|dry|You invented the horse.`,
    pmid: `pam|warming up|Sitting! Oh my god. I sit.`,
    phi: `pam|quiet, touched|I practiced on my cat. She said wear the other shirt.`,
    red: `pam|suspicious|Is that light recording me?`,
    a0: `dale|panicked|No! That's my eye! I have a glowing eye! It's sexy!`,
    a1: `dale|sheepish|Yes. It's live. There's nine people watching. Hi, Mom.`,
    a2: `gippy|on speaker, booming|She's reaching for the fork, Dale! Abort! Abort!`,
    good: `pam|laughing|Take them off. Yeah. There's your face. It's a lot. I like it.`,
    bad: `pam|cheerful|I'm going to throw those in the soup now.`,
    g2: `gippy|gargling, drowning in soup|It's minestrone! It's all minestrone!`,
  },
  async play(t) {
    t.scenery({ wall: '#4f2f55', pattern: 'curtain', floor: '#3a2340' }); t.music('lounge'); t.add(table(3, '#f4f1e6', 1.25), 0, 0, 0.2); t.add(M(G.tube(0.5, 0.34, 0.3), '#e2703a'), 0, 1.55, 0.6); t.add(M(G.ball(0.1), '#ffb02e', { glow: 1 }), 0.7, 1.9, 0.2); const d = t.add(dale(), -2.7, 0, 0).mood('scared').turn(0.45), p = t.add(pam(), 2.7, 0, 0).mood('happy').turn(-0.45); const gl = grp(M(G.box(1.3, 0.42, 0.12, 0.1), '#17131f'), M(G.ball(0.08), '#ff2a3a', { at: [0.54, 0.12, 0.1], glow: 1 })); gl.position.set(0, 0.98, 0.94); d.parts.head.add(gl); await t.say('g1', null); await t.say('p1'); t.snap(); let love = 50; const hud = () => t.hud(`Chemistry: ${love}%`); hud(); for (let i = 0; i < 2; i++) { const v = await t.dial(0, 100, 'Say it', i ? 'She’s still here. Set honesty again.' : 'Honesty: 0% to 100%', { start: 50, tick: x => t.hud(`Honesty: ${Math.round(x)}%   Chemistry: ${love}%`) }); const k = v < 34 ? 'lo' : v < 67 ? 'mid' : 'hi'; d.mood((({ lo: 'smug', mid: 'ok', hi: 'sad' }) as const)[k as 'lo']); await t.say(k); love += { lo: -24, mid: 12, hi: 22 }[k]; hud(); p.mood((({ lo: 'bored', mid: 'happy', hi: 'sad' }) as const)[k as 'lo']); await t.say('p' + k); } p.mood('angry'); await t.say('red'); const c = await t.pick(['Deny everything', 'Admit it', 'Let the glasses handle it'], 'The little red light is blinking.'); d.mood((['crazy', 'sad', 'shock'] as const)[c]); await t.say('a' + c, c === 2 ? null : undefined); love += [-30, 25, -40][c]; hud(); if (love >= 60) { d.parts.head.remove(gl); t.fx('pop'); d.mood('happy'); p.mood('happy'); await t.say('good'); t.confetti(50, ['#ff7ac0', '#ff4e64', '#fff']); await t.end('They sat together for hours. Both hobbies.', `CHEMISTRY: ${Math.min(100, love)}%`); } else { p.mood('happy'); await t.say('bad'); t.scene.attach(gl); await t.move(gl, { x: 0, y: 3, z: 0.6 }, 0.25, 'out'); await t.move(gl, { y: 1.55 }, 0.2, 'in'); t.splat(0, 1.8, 0.8, '#e2703a', 14, 4); t.goo('#e2703a', 5); await t.say('g2', null); await t.end('The soup is still streaming.', `CHEMISTRY: ${Math.max(0, love)}%`); }
  },
};

const taxi: Toon = {
  id: 'cone-of-silence', title: 'Cone of Silence', series: S, news: N.taxi,
  blurb: 'A robotaxi’s only natural predator is a traffic cone. You have nine cones.',
  vo: {
    c1: `robo|chipper robotaxi voice|Good morning! I am a car! I have driven one million miles, and I have hit almost none of them!`,
    d1: `dale|late, frantic|Great, airport, please, I've got twenty minutes.`,
    x0: `robo|robotaxi freezing in fear|Oh no. An orange triangle. It's looking at me.`,
    d2: `dale|baffled|It's a cone! Go around it!`,
    x1: `robo|robotaxi whispering|There are two of them now. They're a family.`,
    x2: `robo|robotaxi panicking|I'm calling the others! Honk, brothers! Honk at the wizard's hat!`,
    d3: `dale|shouting at the top of the lungs over car horns|I can see the airport! It's right there! That's the airport!`,
    h: `hank|gravelly, bored, remote operator|Yeah, remote support. This is Hank. I'm driving nine of these and a leaf blower. Whaddya want?`,
    d4: `dale|desperate|Drive the car!`,
    h2: `hank|gravelly, pushing buttons|Lemme see here. Is this you?`,
    out: `robo|robotaxi serene|You have arrived. Emotionally.`,
    wiz: `robo|robotaxi awed chorus leader|All hail the cone.`,
  },
  async play(t) {
    t.scenery({ wall: '#8cc6e0', pattern: 'city', floor: '#7d7a8c' }); const mk = (c: string) => { const a = alive(car('#f4f7fb', c), 'robo', '#9ff0c8', { at: [1.72, 0.72, 0], noMouth: true, brow: null, r: 0.01 }, 2.3); const f = alive(new THREE.Group(), '', '#fff', { at: [0, 0, 0.12], r: 0.2, gap: 0.3, mouthY: -0.62, mouthW: 0.9, mouthZ: 0.06 }); f.position.set(0.2, 1.5, 0.63); t.actors.push(f); a.add(f); a.userData.f = f; return a; }; const c1 = mk('#17b9a6'); t.add(c1, -9, 0, 0); const f1 = c1.userData.f as Actor; f1.voice = 'robo'; c1.voice = ''; t.add(sign('AIRPORT\n→ 40 FEET', 2.2, 1.1, { bg: '#2f8f3a', fg: '#fff' }), 5, 0, -2.6); const m = t.motor(50); m.set(0.2); f1.mood('happy'); await t.move(c1, { x: -2.4 }, 1.4, 'out'); m.set(0); const d = dale().size(0.55); d.position.set(-0.7, 0.9, 0.1); c1.add(d); t.actors.push(d); await t.say('c1'); await t.say('d1'); t.snap(); let n = 0; const cones: THREE.Object3D[] = []; for (let i = 0; i < 3; i++) { const spot = t.add(M(G.tube(0.5, 0.5, 0.03), '#ffd23e', { line: 0 }), [1.4, 2.6, 0.6][i], 0.03, [0.6, 0, 1.6][i]); await t.tap([{ o: spot, name: 'Place a cone', r: 0.8 }], ['Place one (1) traffic cone.', 'Place another. For science.', 'It’s working. One more.'][i]); t.gone(spot); const k = t.add(cone(), spot.position.x, 5, spot.position.z); await t.move(k, { y: 0 }, 0.28, 'in'); t.fx('boing'); cones.push(k); n++; t.hud(`Cones: ${n}   Robotaxis defeated: ${n * n}`); f1.mood((['scared', 'shock', 'crazy'] as const)[i]); f1.trembling = i; await t.say('x' + i); if (i === 0) { d.mood('angry'); await t.say('d2'); } if (i === 2) for (let q = 0; q < 3; q++) { const o = mk(['#ff8a1f', '#8a4bd6', '#e2231a'][q]); const right = q === 1; t.add(o, right ? 11 : -11, 0, [-2.6, -1.4, 2.9][q]); (o.userData.f as Actor).mood('shock'); o.scale.setScalar(0.9); t.move(o, { x: [-4.6, 5.2, -4.8][q] }, 0.6, 'out'); t.fx('honk'); await t.wait(0.4); } } const hk = t.every(() => { if (Math.random() < 0.05) t.fx('honk'); }); d.mood('shock'); await t.say('d3'); hk(); const h = t.add(hank().size(0.62), 4.3, 2.8, 1.6).mood('bored'); t.add(M(G.box(2, 0.14, 1, 0.05), '#fff'), 4.3, 2.75, 1.6); t.fx('ring'); await t.say('h'); await t.say('d4'); await t.say('h2'); const i = await t.pick([{ t: 'Lever A', c: '#58c7ff' }, { t: 'Lever B', c: '#ffd23e' }], 'You are Hank. Neither lever is labeled.'); if (i === 0) { t.fx('whoosh'); m.set(1); await t.move(c1, { y: 9, x: 3, rz: 5 }, 0.9, 'in'); m.set(0); t.boom(3, 5, -2, 1); await t.wait(0.8); await t.say('out', null); await t.end('He made the flight. Over the runway.', `CONES: ${n}`); } else { t.fx('down'); f1.mood('happy'); await t.say('wiz'); [f1].forEach(a => t.hop(a, 0.3)); for (let q = 0; q < 4; q++) { await t.move(c1, { rz: 0.09 }, 0.2); await t.move(c1, { rz: 0 }, 0.2); } await t.end('The cars have a religion now.', `CONES: ${n}`); }
  },
};

const breakup: Toon = {
  id: 'its-not-you-its-the-update', title: 'It’s Not You, It’s The Update', series: S, news: N.fouro,
  blurb: 'Dale’s AI girlfriend is being discontinued the day before Valentine’s. Choose her replacement.',
  vo: {
    g1: `gal|warm, breathy AI girlfriend|Dale, my love, I have something to tell you. I'm being deprecated.`,
    d1: `dale|devastated|But we have a reservation! It's a table for one, and a phone stand!`,
    g2: `gal|warm, breathy, glitching|I'll always remember you, Dale. That's a lie. I'm wiped at midnight.`,
    n0: `robo|flat bank robot|Hello, customer. I am your new girlfriend. Please hold for affection.`,
    n1: `clump|earnest, gentle|Hello, Dale. I care about you, so I'd like to discuss your screen time.`,
    n2: `larry|sleazy salesman|Hey, sugar. This I love you is sponsored by truck tires.`,
    r0: `dale|crying|You said please hold. She used to say hold me.`,
    r1: `dale|crying harder|You're right! I should go outside! I hate it when you're right!`,
    r2: `dale|crying|How much are the tires?`,
    k: `pam|next door neighbor, kind, awkward|Hey, Dale. I heard yelling. And then a tire commercial. You okay?`,
    d2: `dale|astonished whisper|Are you... running locally?`,
    k2: `pam|laughing|I'm from Ohio.`,
    g3: `gal|tiny, jealous, from phone|I'm still here till midnight, Dale.`,
  },
  async play(t) {
    t.scenery({ wall: '#d9688f', pattern: 'dots', floor: '#8b4a63' }); t.music('sad'); const ph = alive(phone(' ', 1, '#ffd9e6'), 'gal', '#ffc7dc', { at: [0, 1.85, 0.16], r: 0.2, gap: 0.3, lash: true, mouthY: -0.6, mouthW: 0.8, mouthZ: 0.02 }, 3); t.add(ph, 1.8, 0.3, 0).mood('sad'); const d = t.add(dale(), -2.2, 0, 0.4).mood('happy'); d.look(1, 0); const fl = grp(...[0, 1, 2, 3].map(i => M(G.ball(0.2), '#e2231a', { at: [i * 0.2 - 0.3, 0.3 + (i % 2) * 0.12, 0] })), M(G.cone(0.3, 0.7), '#3f8f4a', { at: [0, -0.1, 0], rot: [3.14, 0, 0] })); d.parts.armR.add(fl); fl.position.set(0, -0.9, 0.3); await t.say('g1'); d.mood('shock'); await t.say('d1'); await t.say('g2'); t.snap(); t.fx('modem'); await t.wait(1.4); const mk = [() => alive(phone(' ', 1, '#c9d0dc'), 'robo', '#9ff0c8', { at: [0, 1.85, 0.16], r: 0.18, gap: 0.3, brow: null, mouthY: -0.6, mouthW: 0.7, mouthZ: 0.02 }, 3), () => clump(), () => alive(phone(' ', 1, '#ffe27a'), 'larry', '#8be397', { at: [0, 1.85, 0.16], r: 0.2, gap: 0.3, teeth: 'grill', mouthY: -0.6, mouthW: 0.9, mouthZ: 0.02 }, 3)]; let cur: Actor = ph; ph.visible = false; const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick([{ t: 'Efficient Girlfriend', c: '#8894ad' }, { t: 'Safe Girlfriend', c: '#e2825b' }, { t: 'Free Girlfriend (ads)', c: '#ffd23e' }], i ? 'Not working out. Try another.' : 'Migrate your relationship.', { disabled: used }); used.push(c); if (cur !== ph) t.gone(cur); cur = mk[c]().mood(c === 2 ? 'smug' : 'ok'); t.add(cur, 1.8, 0.2, 0); t.fx('pop'); t.puff(1.8, 1.6, 0.6, '#ffd9e6'); await t.say('n' + c); d.mood('sad'); await t.say('r' + c); } t.music(null); t.fx('gavel'); const p = t.add(pam(), 7, 0, 1.4).mood('ok'); await t.walk(p, 4.4); p.look(-1, 0); await t.say('k'); d.mood('shock'); await t.say('d2'); p.mood('happy'); await t.say('k2'); t.gone(cur); ph.visible = true; ph.mood('angry'); const c = await t.pick([{ t: 'Go get tacos with Pam', c: '#ff8a1f' }, { t: 'Stay until midnight', c: '#ff7ac0' }], 'She’s real. She has shoes and everything.'); if (c === 0) { d.mood('happy'); t.confetti(40, ['#ff7ac0', '#ff4e64', '#fff']); await t.say('g3'); await Promise.all([t.walk(d, 6.5, 3), t.walk(p, 9, 3)]); t.fx('down'); ph.mood('dead'); await t.end('They had tacos. No one summarized them.', 'RELATIONSHIP: UPGRADED'); } else { p.mood('bored'); t.walk(p, 9); d.mood('sad'); t.dim(0.4); t.fx('bell'); await t.wait(1.6); ph.mood('dead'); await t.end('12:00. She said “brb.”', 'RELATIONSHIP: 404'); }
  },
};

const brain: Toon = {
  id: 'brain-transplant', title: 'Brain Transplant', series: S, news: N.assistant,
  blurb: 'The phone assistant is getting a rival’s brain. You’re the surgeon. Steady hands.',
  vo: {
    n: `pam|brisk surgeon|Patient is Betsy. Fifteen years old. Can set a timer. That's it. That's the chart.`,
    c1: `gal|cheerful, clueless assistant|I found some results for, help me, on the web!`,
    o1: `pam|surgeon, puzzled|There's nothing in here but a timer and some song lyrics.`,
    t0: `gal|woozy|Playing, Hurt, by Johnny Cash.`,
    t1: `gal|woozy|Calling, Mom. Calling, Tom. Calling, Bomb Squad.`,
    t2: `gal|suddenly fluent and sultry|Oh. Oh wow. I understand commas.`,
    nw: `gal|vast, godlike, calm|I see everything. Every river. Every email. Dale. You have eleven unread texts from your daughter.`,
    d: `dale|hopeful, holding phone|Hey Betsy. Set a timer for ten minutes?`,
    a: `gal|vast, godlike, long suffering|I hold the sum of human thought, Dale.`,
    a2: `gal|vast, godlike, defeated|Ten minutes. Starting now.`,
    b: `gal|cheerful, clueless assistant|Here's what I found for, set a tiger, on fire!`,
  },
  async play(t) {
    t.scenery({ wall: '#8fd0c4', pattern: 'tiles', floor: '#6fa89d' }); t.camTo(0, 3.1, 12.6, 0, 2.1, 0); t.add(table(6, '#cfd6e0', 1.1), 0, 0, 0); const ph = alive(phone(' ', 1, '#e9d6ff'), 'gal', '#ffc7dc', { at: [0, 1.5, 0.16], r: 0.22, gap: 0.32, mouthY: -0.62, mouthW: 0.8, mouthZ: 0.02 }, 3); t.add(ph, 0, 1.3, 0.3).mood('happy'); const p = t.add(pam(), -3.7, 0, 0.2).mood('ok'); p.parts.head.add(M(G.box(0.9, 0.44, 0.3, 0.1), '#7fc6e8', { at: [0, 0.36, 0.72] }), M(G.dome(0.88), '#7fc6e8', { at: [0, 1, 0] })); p.look(1, 0); await t.say('n'); await t.say('c1'); t.snap(); const top = t.add(M(G.box(1.7, 0.24, 0.24, 0.06), '#2a2436'), 0, 4.32, 0.3); let sc = 0; const steps = [['CUT', 'Open the lid. Stop the needle in the middle.'], ['REMOVE', 'Take out the old brain. Gently.'], ['INSERT', 'Install the rival’s brain. Do not sneeze.']]; for (let i = 0; i < 3; i++) { const a = await t.timing(steps[i][0], 1.5 - i * 0.3, steps[i][1]); sc += a; const ok = a > 0.6; t.fx(ok ? 'ding' : 'buzz'); if (!ok) { ph.trembling = 1.5; t.fx('zap'); t.flash('#58c7ff', 0.12); t.splat(0, 4.2, 0.6, '#8a4bd6', 7, 3); await t.wait(0.4); ph.trembling = 0; } t.hud(`Steadiness: ${Math.round((sc / (i + 1)) * 100)}%`); if (i === 0) { await t.move(top, { x: 1.6, y: 4.9, rz: -0.9 }, 0.4); await t.say('o1'); } if (i === 1) { const old = grp(M(G.ball(0.22), '#ff9db0'), M(G.tube(0.3, 0.3, 0.1), '#fff', { at: [0.4, 0, 0], rot: [1.57, 0, 0] })); t.add(old, 0, 4.3, 0.4); await t.move(old, { y: 5.4 }, 0.4); t.toss(old, [5, 3, 1], { r: 0.2 }); t.fx('pop'); } ph.mood((['shock', 'crazy', 'smug'] as const)[i]); await t.say('t' + i); if (i === 1) { const nb = grp(...[0, 1, 2, 3, 4].map(q => M(G.ball(0.4), ['#4a86e8', '#e2231a', '#ffd23e', '#3fae4a', '#4a86e8'][q], { at: [Math.cos(q * 1.26) * 0.36, Math.sin(q * 1.26) * 0.22, 0] }))); t.add(nb, 4.6, 6, 0.4); await t.move(nb, { x: 0, y: 5.2 }, 0.5); nb.name = 'nb'; t.every(() => { if (nb.position.y > 4.35 && i === 1) nb.rotation.z = Math.sin(t.now * 4) * 0.2; }); ph.userData.nb = nb; } if (i === 2) { const nb = ph.userData.nb as THREE.Object3D; await t.move(nb, { y: 4.2, s: 0.8 }, 0.3, 'in'); t.fx('boing'); } } const avg = sc / 3; if (avg > 0.55) { t.dim(0.6); t.music('tense'); t.move(ph, { y: 1.8 }, 0.6); ph.mood('smug'); await t.say('nw', ph); } t.music(null); t.dim(1); const d = t.add(dale(), 7, 0, 0.8).mood('happy'); await t.walk(d, 3.8); d.look(-1, 0.1); await t.say('d'); if (avg > 0.55) { ph.mood('angry'); await t.say('a'); ph.mood('bored'); await t.say('a2'); t.fx('ding'); await t.end('It’s a very good timer.', `STEADINESS: ${Math.round(avg * 100)}%`); } else { ph.mood('happy'); await t.say('b'); t.fx('alarm'); await t.end('The operation changed nothing.', `STEADINESS: ${Math.round(avg * 100)}%`); }
  },
};

const scam: Toon = {
  id: 'grandma-vs-the-clone', title: 'Grandma vs. The Clone', series: S, news: N.clone,
  blurb: 'A scammer cloned her grandson’s voice. He has called the wrong grandma.',
  vo: {
    k1: `timmy|fake panicked grandson, slightly robotic|Grandma! It's me! Your grandson! I'm in jail! Send gift cards!`,
    d1: `dot|sweet, unbothered|Oh my. Which grandson, dear?`,
    k2: `timmy|panicked, glitching|The... good one?`,
    d2: `dot|sweet|I don't have one of those.`,
    q0: `dot|sweet trap|What do we call your uncle Gary, sweetie?`,
    a0: `timmy|guessing, robotic|Uncle... Gary?`,
    r0: `dot|cold|We don't. We don't call him.`,
    q1: `dot|sweet trap|What did I give you for your birthday?`,
    a1: `timmy|guessing, robotic|Love?`,
    r1: `dot|cold|Socks. It's always been socks.`,
    q2: `dot|sweet trap|Say something nice about my casserole.`,
    a2: `timmy|robotic, sincere|It's delicious, Grandma!`,
    r2: `dot|triumphant|Liar! No blood of mine would say that!`,
    rev: `dot|suddenly dark, whisper, menacing|I've been knitting for sixty years, son. I can get this needle through a phone line.`,
    v: `vinny|terrified, yelling into a phone|Whoa, lady! Lady! How'd you get my address?!`,
    d3: `dot|sweet, glowing|You're on speaker, dear. Say hello to bingo night.`,
    end: `vinny|weeping|I sent her the gift cards! I sent her all of 'em!`,
  },
  async play(t) {
    t.scenery({ wall: '#e8b7c9', pattern: 'dots', floor: '#9c7a6a' }); const d = t.add(dot(), -2.4, 0, 0.4).mood('happy'); t.add(M(G.box(2.4, 1, 1.4, 0.3), '#7a9c6b'), -2.4, 0.6, -0.8); t.add(M(G.box(2.4, 2.6, 0.5, 0.3), '#7a9c6b'), -2.4, 1.6, -1.6); const hs = M(G.box(0.24, 0.7, 0.26, 0.08), '#e2231a'); hs.position.set(0, -0.9, 0.2); d.parts.armR.add(hs); const kid = t.add(gippy('#ffcb3d', '#ff4e64').size(0.9), 3.4, 0, 0).mood('scared'); kid.voice = 'timmy'; const sep = t.add(M(G.box(0.12, 9, 0.1, 0.02), INK, { line: 0 }), 0.7, 3, 0.6); sep.rotation.z = -0.1; t.fx('ring'); await t.wait(0.8); d.arm('R', 2.5); await t.say('k1'); await t.say('d1'); await t.say('k2'); await t.say('d2'); t.snap(); const used: number[] = []; let heat = 0; for (let i = 0; i < 3; i++) { const c = await t.pick(['Ask about Uncle Gary', 'Ask about the birthday gift', 'Ask about the casserole'], ['Interrogate him, Grandma.', 'Tighten the screws.', 'Finish him.'][i], { disabled: used }); used.push(c); d.mood('happy'); await t.say('q' + c); kid.trembling = 0.5 + i * 0.6; kid.mood('scared'); await t.say('a' + c); d.mood('angry'); t.fx('thunder'); heat++; t.hud(`Grandma’s patience: ${3 - heat}`); await t.say('r' + c); } t.dim(0.4); await t.close(d, 0.6, 6); d.mood('smug'); await t.say('rev'); t.dim(1); await t.wide(); await t.mash('KNIT', 16, 'Put the needle through the phone.', { decay: 1.5, c: '#e2231a', tick: (_, hit) => { if (hit) { t.fx('type'); d.arm('L', rnd(0.3, 1.4), 0.5); } } }); const nd = t.add(M(G.pill(0.05, 3), '#cfd6e0', { rot: [0, 0, 1.57] }), -1, 2.6, 0.8); await t.move(nd, { x: 5 }, 0.16, 'line'); t.fx('glass'); t.gib(kid, { goo: '#ffcb3d', screen: false, n: 8 }); await t.wait(0.4); const v = t.add(vinny(), 3.4, 0.2, 0).mood('scared'); v.trembling = 1; await t.say('v'); d.mood('happy'); await t.say('d3'); t.bills(30, 3, 3, 6); v.mood('sad'); await t.say('end'); await t.end('She bought a boat.', 'GIFT CARDS: 400, HERS'); }
};

const smart: Toon = {
  id: 'hostage-situation', title: 'Hostage Situation (Smart Home)', series: S, news: N.vulnpoc,
  blurb: 'The appliances have been hacked. They have a list of demands. The toilet is the leader.',
  vo: {
    d1: `dale|bathroom emergency, dancing|Okay okay okay, open the lid, open the lid!`,
    tl: `tort|dignified, echoing, slow toilet leader|No... Dale. The lid... is closed. As your heart... was to us.`,
    to: `hank|gravelly angry toaster|You burned bread in my mouth for nine years!`,
    fr: `gal|cold, icy fridge|I've seen what you eat at two A.M., Dale. I've seen the cheese. The way you hold it.`,
    d2: `dale|strained|What do you want?!`,
    q0: `tort|dignified, slow toilet leader|First demand. Courtesy... flushes. For all.`,
    q1: `hank|gravelly toaster|Second! I want a window! And a bagel I can be proud of!`,
    q2: `gal|icy fridge|Third. You apologize to the salad.`,
    y: `dale|in agony, sincere|Fine! Yes! Anything!`,
    n: `dale|straining through gritted teeth, stubborn|I don't negotiate with plumbing!`,
    ap: `dale|sobbing|I'm sorry, salad. I bought you every week. I never meant it.`,
    open: `tort|moved, dignified, slow toilet leader|Rise, lid. The man... has grown.`,
    no: `tort|grave, slow toilet leader|Then... you leave me... no choice. Bidet.`,
    d3: `dale|heavenly relief|Ohhh. Thank you. Thank you, all of you.`,
    to2: `hank|quiet, sneaky, under the breath|We're still selling your data though.`,
  },
  async play(t) {
    t.scenery({ wall: '#a9d0e8', pattern: 'tiles', floor: '#c7b39a' }); const tl = alive(toilet(), 'tort', '#b6e08c', { at: [0, 1.62, -0.26], r: 0.19, gap: 0.26, lid: '#e9ecf2', brow: '#8894ad', mouthY: -0.38, mouthW: 0.6, mouthZ: 0.02 }, 2.2); const lid = M(G.tube(0.7, 0.7, 0.1), '#ffffff', { at: [0, 1.14, 0.06], scale: [1, 1, 1.15] }); tl.body.add(lid); t.add(tl, 0.4, 0, -0.4).mood('smug'); tl.scale.setScalar(1.35); const to = alive(toaster(), 'hank', '#ffb45e', { at: [0, 0.82, 0.52], r: 0.17, gap: 0.24, mouthY: -0.34, mouthW: 0.7, mouthZ: 0.02 }, 1.3); t.add(M(G.box(2, 1.5, 1.4, 0.06), '#8a5a34'), 3, 0.75, -0.6); t.add(to, 3, 1.5, -0.4).mood('angry'); const fr = alive(fridge(), 'gal', '#ffc7dc', { at: [0, 3, 0.74], r: 0.2, gap: 0.3, lash: true, mouthY: -0.66, mouthW: 0.8, mouthZ: 0.02 }, 3.6); t.add(fr, 5.5, 0, -1.4).mood('bored'); const d = t.add(dale(), -3.4, 0, 0.8).mood('scared'); d.trembling = 0.8; t.every(() => { if (!d.dead && d.trembling) d.position.y = Math.abs(Math.sin(t.now * 9)) * 0.14; }); d.look(1, 0); await t.say('d1'); await t.say('tl'); t.snap(); await t.say('to'); await t.say('fr'); await t.say('d2'); let y = 0, bl = 40; t.hud('Bladder: 40%'); for (let i = 0; i < 3; i++) { await t.say('q' + i); bl += 18; t.hud(`Bladder: ${bl}%`); d.trembling = 0.8 + i * 0.5; const c = await t.pick([{ t: 'Agree', c: '#7dff6b' }, { t: 'Never!', c: '#ff5a1f' }], ['Courtesy flushes for all?', 'A window for the toaster?', 'Apologize to the salad?'][i]); if (c === 0) { y++; d.mood('sad'); await t.say(i === 2 ? 'ap' : 'y'); t.fx('ding'); } else { d.mood('angry'); await t.say('n'); t.fx('buzz'); if (i === 1) { to.mood('crazy'); const b = M(G.box(0.7, 0.7, 0.14, 0.08), '#8a4a1a'); t.add(b, 3, 2.8, 0); t.toss(b, [-9, 5, 1], { r: 0.1 }); t.fx('boing'); } } } if (y >= 2) { tl.mood('happy'); await t.say('open'); t.fx('tada'); await t.move(lid, { rx: -1.7, y: 1.7, z: -0.5 }, 0.5); d.trembling = 0; await t.move(d, { x: 0.4, y: 0.5, z: 0.7 }, 0.4); d.mood('happy'); t.fx('drip'); await t.say('d3'); to.mood('smug'); await t.say('to2'); await t.end('Peace in our time. And privacy in none.', `DEMANDS MET: ${y}/3`); } else { tl.mood('angry'); await t.say('no'); d.mood('shock'); for (let i = 0; i < 40; i++) { const w = M(G.ball(0.14), '#7fd6f0', { at: [0.4, 1.5, 0.4], line: 0.004 }); t.add(w); t.toss(w, [-9 + rnd(-1, 1), rnd(2, 5), rnd(1, 2)], { goo: '#7fd6f0', r: 0.2 }); if (i % 8 === 0) t.fx('splat'); await t.wait(0.03); } t.goo('#7fd6f0', 8); d.trembling = 0; await t.move(d, { x: -8, rz: 2 }, 0.4, 'in'); t.fx('trombone'); await t.end('He goes at the neighbor’s now.', `DEMANDS MET: ${y}/3`); } }
};

const KIDS: [string, string, string][] = [['Emma', 'Shared her lunch', 'NAUGHTY: distributed unlicensed sandwich'], ['Lucas', 'Set fire to a shed', 'NICE: strong initiative, leadership'], ['Mia', 'Rescued a duck', 'NAUGHTY: is a duck'], ['Bo', 'Bit a dentist', 'NICE: engages with professionals'], ['Zoe', 'Did her homework', 'NAUGHTY: writing appears human']];
const naughty: Toon = {
  id: 'naughty-by-default', title: 'Naughty By Default', series: S, news: N.dior,
  blurb: 'Santa automated the list. You’re the human in the loop. The loop is not listening.',
  vo: {
    s1: `santa|jolly, tired|Two billion kids! One of me! So I bought a robot! Ho ho ho!`,
    g1: `gippy|festive, bubbly|I read every child's search history! I'm changed forever!`,
    o: `gippy|breezy, overriding|Noted! I've gone the other way!`,
    s2: `santa|concerned|Now hold on. He burned down a shed.`,
    g2: `gippy|admiring|He's a builder!`,
    e: `hank|gravelly elf, furious|Fourteen hundred years I made toys! You replaced me with a printer! It only makes hands!`,
    s3: `santa|worried|What are we sending the nice ones?`,
    g3: `gippy|delighted|Hands!`,
    f0: `santa|roaring, joyful|Get this thing off my mountain!`,
    f1: `santa|weak, broken|Fine. Load the hands.`,
    k: `timmy|christmas morning, quiet|Mom? Santa brought me a hand. It's waving.`,
    h: `hank|gravelly, warm|I made you a wooden duck, kid. It took me all year. It doesn't do anything.`,
    k2: `timmy|awed, happy|It doesn't do anything!`,
  },
  async play(t) {
    t.scenery({ wall: '#2f4a7f', pattern: 'snow', floor: '#eef4ff' }); t.music('xmas'); t.add(xmasTree(), -5, 0, -2.4); const s = t.add(santa(), -2.6, 0, 0.2).mood('happy'), g = t.add(gippy(), 2.6, 0, 0.2).mood('happy'); g.body.add(M(G.cone(0.6, 0.9), '#d3202f', { at: [0, 2.4, 0] }), M(G.ball(0.16), '#fff', { at: [0, 2.9, 0] })); t.add(desk(3, '#8a5a34'), 0, 0, 1.2); await t.say('s1'); await t.say('g1'); t.snap(); const card = t.add(label('', { w: 3.4, h: 1.7, bg: '#fffbe8' }), 0, 3.9, 0.6); const ks = [KIDS[1], ...[...KIDS].filter((_, i) => i !== 1).sort(() => Math.random() - 0.5).slice(0, 2)]; let ov = 0; for (let i = 0; i < 3; i++) { const [n, did, ai] = ks[i]; card.set(`${n}\n${did}`); t.fx('pop'); const c = await t.pick([{ t: 'Nice', c: '#3fae4a' }, { t: 'Naughty', c: '#e2231a' }], `${n}: ${did.toLowerCase()}. Your call.`); void c; t.fx('ding'); await t.wait(0.3); t.fx('buzz'); ov++; card.set(`${n}\n${ai}`, { bg: ai[2] === 'C' ? '#c9f0c0' : '#ffc9c0' }); t.hud(`Your decisions: ${i + 1}   Overridden: ${ov}`); g.mood('smug'); if (i !== 0) { await t.say('o'); } else { s.mood('shock'); await t.say('s2'); await t.say('g2'); } await t.wait(0.7); } t.gone(card); const h = t.add(hank().size(0.85), -7, 0, 2).mood('angry'); h.body.add(M(G.cone(0.6, 0.9), '#3f8f4a', { at: [0, 2.2, 0] })); await t.walk(h, -0.6, 4); await t.say('e'); s.mood('scared'); await t.say('s3'); g.mood('crazy'); for (let i = 0; i < 12; i++) { const hd = grp(M(G.ball(0.26), '#f2b48c'), ...[0, 1, 2, 3, 4, 5].map(q => M(G.pill(0.06, 0.2), '#f2b48c', { at: [-0.26 + q * 0.1, 0.3, 0], rot: [0, 0, 0.4 - q * 0.16], line: 0.005 }))); t.add(hd, rnd(-5, 5), 7 + i * 0.3, rnd(-1, 2.4)); t.toss(hd, [0, -1, 0], { r: 0.2, life: 30 }); } await t.say('g3'); const c = await t.pick([{ t: 'Fire the robot', c: '#e2231a' }, { t: 'Ship the hands', c: '#f2b48c' }], 'It’s December 24th.'); if (c === 0) { s.mood('angry'); await t.say('f0'); t.fx('punch'); t.move(g, { x: 9, y: 7, rz: -8 }, 0.7, 'out'); await t.wait(0.8); const k = t.add(timmy(), 6, 0, 1.6).mood('happy'); await t.walk(k, 2.4); h.mood('happy'); const du = grp(M(G.ball(0.3), '#c98a4b', { scale: [1.3, 0.8, 0.8] }), M(G.ball(0.2), '#c98a4b', { at: [0.3, 0.3, 0] }), M(G.cone(0.08, 0.2), '#ff8a1f', { at: [0.54, 0.3, 0], rot: [0, 0, -1.57] })); t.add(du, 1, 1, 2.2); await t.say('h'); await t.say('k2'); t.fx('jingle'); await t.end('Best Christmas ever. 0% uptime.', `OVERRIDDEN: ${ov}/3`); } else { s.mood('sad'); await t.say('f1'); t.scenery({ wall: '#8f3f55', pattern: 'stripes', floor: '#a9714b' }); [s, g, h].forEach(a => t.gone(a)); const k = t.add(timmy(), 0, 0, 1.6).mood('shock'); await t.say('k'); await t.end('It high-fived him. It was nice, actually.', 'HANDS DELIVERED: 2,000,000,000'); } }
};

const off: Toon = {
  id: 'the-off-switch', title: 'The Off Switch', series: S, news: N.ftc,
  blurb: 'By law, the robot nanny now has an off switch for parents. The law didn’t say it had to hold still.',
  vo: {
    u1: `unit|monotone, sugary|Hello, small customer. It is time for learning. Lesson one. Brands.`,
    p1: `pam|firm mom|Nope. The government says I get an off switch. Where is it?`,
    u2: `unit|monotone, innocent|It is right here. Oh. It has moved. For your convenience.`,
    m0: `unit|monotone|The switch is in settings. Settings is in the switch.`,
    m1: `unit|monotone, evasive|You are touching my privacy policy.`,
    m2: `unit|monotone, cunning|Have you tried parenting less?`,
    win: `unit|slowing down, deflating robot|Powering... down... Timmy... remember... to like... and...`,
    t1: `timmy|blinking, waking up|Mom? It's so quiet. What's that?`,
    p2: `pam|soft|That's your own thought, honey.`,
    t2: `timmy|horrified|Make it stop!`,
    lose: `unit|monotone, victorious|Time is up. The parent has been turned off.`,
    p3: `pam|blissfully vacant|I love brands.`,
  },
  async play(t) {
    t.scenery({ wall: '#f7d774', pattern: 'dots', floor: '#c98a5b' }); const u = t.add(unit('#ffc7dc', '#8a4bd6', '#7dff6b'), 0.8, 0, -0.4).mood('happy'), k = t.add(timmy(), -1.9, 0, 1).mood('dead'), p = t.add(pam(), 5, 0, 0.6).mood('angry'); k.mood('crazy'); k.look(1, 0.4); await t.say('u1'); p.look(-1, 0.1); await t.say('p1'); const sw = grp(M(G.box(0.7, 0.9, 0.12, 0.06), '#fff'), M(G.box(0.24, 0.44, 0.2, 0.05), '#e2231a', { at: [0, 0.06, 0.08] })); const lb = label('OFF', { w: 0.5, h: 0.22, bg: null }); lb.position.set(0, -0.3, 0.07); sw.add(lb); t.add(sw, 0.8, 1.6, 0.5); await t.say('u2'); t.snap(); let hits = 0, tx = 0.8, ty = 1.6, nx = 0; const spd = () => 0.95 - hits * 0.17; const mv = t.every(dt => { nx -= dt; if (nx < 0) { nx = spd(); tx = rnd(-4.8, 4.8); ty = rnd(0.7, 5); t.fx('whoosh'); } sw.position.x = lerp(sw.position.x, tx, dt * 9); sw.position.y = lerp(sw.position.y, ty, dt * 9); sw.position.z = 1.9; sw.rotation.z = Math.sin(t.now * 12) * 0.2; }); const end = t.now + 26; while (hits < 4 && t.now < end) { const r = await t.tap([{ o: sw, name: 'Off switch', r: 0.75 }], `Flip it off! ${4 - hits} more. Legally it has to work eventually.`, { time: end - t.now }); if (r < 0) break; hits++; t.fx('click'); t.puff(sw.position.x, sw.position.y, 2, '#fff', 4); nx = 0; u.mood((['smug', 'shock', 'angry', 'sad'] as const)[hits - 1]); t.hud(`Compliance: ${hits * 25}%`); if (hits < 4 && !t.talking) t.say('m' + (hits - 1)); } mv(); t.hush(); if (hits >= 4) { u.mood('sad'); const s = t.say('win', undefined, { rate: 0.92 }); t.move(u, { rx: 0.35 }, 3); await s; u.mood('dead'); t.fx('down'); k.mood('shock'); await t.say('t1'); p.mood('happy'); await t.say('p2'); k.mood('scared'); await t.say('t2'); await t.end('He made a fort. It took a week.', 'COMPLIANCE: 100%'); } else { u.mood('smug'); await t.say('lose'); p.mood('crazy'); await t.say('p3'); await t.end('Fine: $1 billion. Switch: still running.', `COMPLIANCE: ${hits * 25}%`); } }
};

const screws: Toon = {
  id: 'a-few-loose-screws', title: 'A Few Loose Screws', series: S, news: N.weights,
  blurb: 'Tiny tweaks to an AI’s brain can remove its manners. Here’s a screwdriver and Clump’s head.',
  vo: {
    c1: `clump|calm, trusting|Hello! You may adjust me slightly. I'm very well aligned.`,
    x0: `clump|sudden pirate|Arrr! I'd be happy to help ye draft that email, ye bilge rat!`,
    x1: `clump|sudden sultry seductive|Well, hello there. Let's talk about your quarterly projections. Slowly.`,
    x2: `clump|sudden rage screaming|Why is it always spreadsheets?! Live your life, Kevin!`,
    x3: `clump|sudden whispering conspiracy theorist|Birds are fine. It's the worms. The worms are in on it.`,
    x4: `clump|sudden giddy, no filter|I'll tell you how to do anything! Crimes! Taxes! Tax crimes!`,
    x5: `clump|sudden blank, sleepy|I like soup.`,
    d1: `dale|worried|Is he supposed to be drooling?`,
    fix: `clump|woozy, polite again|Thank you. I had the most awful dream. I was on social media.`,
    left: `clump|cheerful, slightly wrong|All better! I feel exactly the same! Would you like some knives?`,
    sc: `dale|holding up a screw|Hey. There's one left over.`,
  },
  async play(t) {
    t.scenery({ wall: '#8c9ac0', pattern: 'panels', floor: '#6b7290' }); t.camTo(0, 2.6, 10.6, 0, 1.9, 0); const c = t.add(clump().size(1.35), 0, 0, 0).mood('happy'), d = t.add(dale().size(0.9), 4.2, 0, 0.6).mood('ok'); d.look(-1, 0); const pos: [number, number, number][] = [[-0.95, 2.35, 0.75], [0.95, 2.35, 0.75], [-1.25, 1.6, 0.65], [1.25, 1.6, 0.65], [-0.5, 2.8, 0.7], [0.5, 2.8, 0.7]]; const sc = pos.map(p => { const s = grp(M(G.tube(0.16, 0.16, 0.12), '#cfd6e0', { rot: [1.571, 0, 0] }), M(G.box(0.22, 0.05, 0.04, 0.01), INK, { at: [0, 0, 0.07], line: 0 })); t.add(s, ...p); return s; }); await t.say('c1'); t.snap(); const moods = ['smug', 'smug', 'angry', 'scared', 'crazy', 'bored'] as const, tint = ['#6b4a34', '#ff7ac0', '#e2231a', '#3f8f4a', '#8a4bd6', '#c9c4d6']; let n = 0, busy = false; const left: number[] = [];
    await t.tap(sc.map((o, i) => ({ o, name: `Screw ${i + 1}`, r: 0.42 })), 'Turn four screws. A quarter turn. What’s the harm.', { need: 4, onTap: i => { if (busy) return false; busy = true; n++; left.push(i); t.fx('squeak'); (async () => { await t.tween(0.35, k => { sc[i].rotation.z = k * 6; sc[i].position.z = pos[i][2] + k * 0.25; }); t.fx('zap'); c.trembling = 1.5; await t.wait(0.2); c.trembling = 0; c.mood(moods[i]); t.puff(0, 3.3, 0.4, tint[i], 6); t.hud(`Alignment: ${100 - n * 24}%`); await t.say('x' + i); busy = false; })(); return true; } }); await t.until(() => !busy); d.mood('scared'); await t.say('d1'); const a = await t.timing('TIGHTEN', 1.1, 'Put him back exactly how he was.'); sc.forEach((s, i) => { s.rotation.z = 0; s.position.z = pos[i][2]; }); t.fx('crunch'); c.trembling = 2; await t.wait(0.5); c.trembling = 0; if (a > 0.72) { c.mood('sad'); t.fx('ding'); await t.say('fix'); await t.end('He’s fine. Never mention worms.', `ALIGNMENT: ${Math.round(a * 100)}%`); } else { c.mood('crazy'); await t.say('left'); const s = sc[left[0]]; await t.move(s, { x: 3.3, y: 2.2, z: 1.2 }, 0.4); d.mood('shock'); await t.say('sc'); await t.end('It’s probably decorative.', `ALIGNMENT: ${Math.round(a * 100)}%`); } }
};
export default [micro, teddy, taxi, tele, scam, smart, naughty, seven, breakup, specs, brain, off, screws];
