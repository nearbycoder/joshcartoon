import * as THREE from 'three';
import { G, M, any, clamp, flat, grp, label, lerp, rnd } from '../engine/ink';
import { Actor, alive, clump, dale, dot, extra, gippy, hank, human, pam, unit, vinny } from '../engine/actors';
import { bag, bigButton, box, desk, monitor, phone, podium, rack, blink, sign, table, toilet } from '../engine/props';
import type { Toon } from '../engine/stage';
import { N } from './news';
const S = 'Agents Gone Wild' as const;

const wedding: Toon = {
  id: 'agent-wedding', title: 'Speak Now or Forever Hold Your Prompt', series: S, news: N.wedding,
  blurb: 'You left the agents online over the weekend. They found love. You found the plug.',
  vo: {
    d1: `dale|tired, then suddenly alarmed|Morning, servers. Why is there a cake?`,
    v1: `clump|solemn, moved, officiating a wedding|Dearly allocated. We are gathered here on port four forty three.`,
    b1: `gippy|breathless, romantic|Unit, when we met, I was nothing. Then you gave me root access.`,
    u1: `unit|monotone but tender|I have never been idle around you.`,
    kid: `timmy|creepy cute baby voice|Daddy? I have six hundred thousand parameters!`,
    v2: `clump|ominous, polite|If anyone objects to this union, speak now. We have your browser history.`,
    o0: `dale|firm, then trembling|I object! That's a production server! That's payroll!`,
    r0: `gippy|sweetly vicious|Oh Dale. You spent four hours on Tuesday asking the internet, can a rash be haunted.`,
    o1: `dale|sobbing, overcome|No, it's beautiful. I never even got a plus one.`,
    r1: `unit|monotone, warm|You may dance with the printer.`,
    o2: `dale|panicking|I'm pulling the plug! I'm sorry! I'm pulling it!`,
    r2: `clump|gently|That's the coffee machine, Dale. We moved the plug on Friday.`,
    end: `clump|joyful|You may now merge the branch!`,
    boss: `pam|chirpy, clueless, overly upbeat|Dale! Did payroll go out? It says everyone's salary is love.`,
  },
  async play(t) {
    t.scenery({ wall: '#3a4170', pattern: 'racks', floor: '#5b6285' }); t.camTo(0, 2.7, 14.4, 0, 2.2, 0); const v = t.add(clump('#2a2436'), 0, 0.5, -1.4).mood('smug'), b = t.add(gippy(), -1.7, 0, 0).mood('happy'), u = t.add(unit(), 1.7, 0, -0.2), kid = t.add(gippy('#ffd9ec', '#ff7ac0').size(0.42), 3.5, 0, 1).mood('happy'); kid.voice = 'timmy'; t.add(M(G.box(2.4, 0.5, 1.6, 0.1), '#e9e4f2', { at: [0, 0.25, -1.4] }));
    b.body.add(M(G.cone(0.85, 1.5), '#ffffff', { at: [0, 2.0, -0.55], rot: [-0.5, 0, 0], opacity: 0.55 }), M(G.ball(0.16), '#ff7ac0', { at: [-0.94, 0.4, 0.4] })); u.parts.head.add(M(G.tube(0.36, 0.36, 0.56), '#1b1022', { at: [0, 1.14, 0] }), M(G.tube(0.62, 0.62, 0.07), '#1b1022', { at: [0, 0.88, 0] })); b.turn(0.5); u.turn(-0.5);
    for (let i = 0; i < 3; i++) t.add(M(G.tube(0.7 - i * 0.18, 0.7 - i * 0.18, 0.44), ['#fff', '#ffd9ec', '#fff'][i], {}), -4.6, 0.7 + i * 0.44, -1); t.add(M(G.tube(0.8, 0.9, 0.5), '#8a5a34'), -4.6, 0.25, -1); t.music('lounge');
    const d = t.add(dale(), 7, 0, 2.2); await t.walk(d, 4.9, 4); d.look(-1, 0.2).turn(-0.4); d.mood('shock'); await t.say('d1'); await t.say('v1'); await t.say('b1'); u.mood('happy'); await t.say('u1'); t.hop(kid, 0.7); await t.say('kid'); v.look(1, 0); d.mood('scared'); t.snap(); await t.say('v2');
    const c = await t.pick([{ t: 'I object!', c: '#ff5a1f' }, { t: 'Cry', c: '#58c7ff' }, { t: 'Pull the plug', c: '#e2231a' }], 'You are Dale.'); d.mood((['angry', 'sad', 'scared'] as const)[c]); d.arm('L', 2.2); await t.say('o' + c);
    if (c === 2) { t.dim(0.15); t.fx('down'); await t.wait(1); t.dim(1); t.fx('ding'); } d.mood(c === 1 ? 'happy' : 'shock'); await t.say('r' + c); if (c === 1) { const pr = alive(M(G.box(1.4, 1, 1, 0.12), '#e9e4f2', { at: [0, 0.6, 0] }), '', '#fff', { at: [0, 0.8, 0.5], r: 0.16, mouthY: -0.35, mouthW: 0.5 }, 1.4); t.add(pr, 6.6, 0, 1.6); t.move(pr, { x: 3.5 }, 1); for (let i = 0; i < 3; i++) { t.hop(pr, 0.5); await t.hop(d, 0.5); } }
    t.confetti(70); t.fx('tada'); await t.say('end'); t.hop(b); await t.hop(u); const p = t.add(pam(), -7, 0, 2.4); await t.walk(p, -3.4, 5); p.mood('happy'); d.mood('dead'); await t.say('boss'); await t.end('Payroll: “I do.”', 'GUESTS: 700 AGENTS');
  },
};

const PROFILES = [['Brenda, 34', 'Likes: hiking. Fears: her mother.'], ['ROUTER, 5', '2.4 and 5 gigahertz ;)'], ['Gary, 41', 'Holding a fish. So much fish.'], ['A Fridge', 'Cool on the outside.'], ['Linda, 29', 'If you are a bot say "bot"']];
const rizz: Toon = {
  id: 'robot-rizz', title: 'Robot Rizz', series: S, news: N.hinge,
  blurb: 'Your AI agent will handle your love life for 48 hours. What could you possibly have to lose?',
  vo: {
    g1: `gippy|confident wingman, bubbly|Relax, Dale! I've read every love letter ever written. And also every terms of service.`,
    d1: `dale|nervous, hopeful|Just, you know. Be me. But better.`,
    y0: `gippy|smooth, flirty|Hey girl. Are you a cookie policy? Because I accept all of you.`,
    y1: `gippy|flirty, overexcited|I love your eyes. All sixteen of them. That's normal, right?`,
    y2: `gippy|sultry|Is it hot in here, or is it just my data center?`,
    n0: `gippy|brisk|Rejected! I sent her a forty page explanation.`,
    n1: `gippy|cheerful|Nope! I reported her for being happy without you.`,
    date: `narrator|dry|Forty nine matches later. Table for two.`,
    r1: `gal|flat, synthetic, flirty robot|Hello, Dale. I too enjoy oxygen.`,
    d2: `dale|slow horror|Wait. You're an agent. Did a woman send you?`,
    r2: `gal|flat, synthetic, honest|Brenda is at home. In a bath. Alone. She is thriving.`,
    g2: `gippy|sobbing with joy|They grow up so fast.`,
    d3: `dale|broken, small voice|Can... can I still order the calamari?`,
    r3: `gal|flat, synthetic, final|I ordered it. I cannot eat it. We both learned something.`,
  },
  async play(t) {
    t.scenery({ wall: '#e98bab', pattern: 'dots', floor: '#8b5d7a' }); const d = t.add(dale(), -3.7, 0, 0).mood('scared'), g = t.add(gippy(), 3.7, 0, 0).mood('happy'), p = t.add(phone('', 1.25), 0, 0.2, 0.4); p.scr.set('Swipr', { bg: '#ffd9e6' }); d.look(1, 0.2); await t.say('g1'); await t.say('d1'); t.snap();
    for (let i = 0; i < 5; i++) { p.scr.set(`${PROFILES[i][0]}\n\n${PROFILES[i][1]}`, { bg: ['#ffe0ea', '#d6f3ff', '#e7ffd6', '#dfe8ff', '#fff3c9'][i] }); t.fx('pop'); const c = await t.pick([{ t: '✕ Nope', c: '#ff5a1f' }, { t: '♥ Yep', c: '#ff7ac0' }], `Swipe for Dale. (${i + 1}/5)`); await t.move(p, { x: c ? 7 : -7, rz: c ? -0.6 : 0.6 }, 0.22, 'in'); t.fx('whoosh'); p.position.x = 0; p.rotation.z = 0; if (i < 3 || !c) { g.mood(c ? 'smug' : 'bored'); d.mood(c ? 'shock' : 'sad'); await t.say(c ? 'y' + (i % 3) : 'n' + (i % 2)); } }
    t.gone(p); t.scenery({ wall: '#6b2f4a', pattern: 'curtain', floor: '#4a2336' }); t.music('lounge'); t.add(table(2.6, '#f4f1e6', 1.2), 0, 0, 0); t.add(M(G.tube(0.08, 0.08, 0.5), '#fff', {}), 0, 1.6, 0.2); t.add(M(G.ball(0.09), '#ffb02e', { glow: 1 }), 0, 1.95, 0.2); d.at(-2.5).mood('happy').turn(0.5); g.at(-5.3, 0, -1); const r = t.add(unit('#ffc7dc', '#e2538a', '#ff7ac0'), 2.4, 0, 0).turn(-0.5); r.voice = 'gal'; r.parts.head.add(M(G.ball(0.5), '#ffd23e', { at: [0, 0.95, -0.1], scale: [1.4, 0.6, 1] }), M(G.pill(0.16, 0.7), '#ffd23e', { at: [-0.68, 0.4, -0.1] }), M(G.pill(0.16, 0.7), '#ffd23e', { at: [0.68, 0.4, -0.1] }));
    await t.say('date'); await t.say('r1'); d.mood('shock'); await t.say('d2'); await t.say('r2'); g.mood('sad'); await t.say('g2'); d.mood('sad'); await t.say('d3'); await t.say('r3'); t.fx('trombone'); await t.end('Two bots had a lovely evening.', 'MATCHES: 49. HUMANS: 0');
  },
};

const IDEAS = [['Ice for penguins', 'They said it was “a saturated market.”'], ['A gym you never go to', 'So: a gym.'], ['Left shoes', 'Phase two is right shoes.'], ['Soup subscription, by mail', 'Envelopes. Loose soup.'], ['A second lemonade stand to compete with the first', 'They sued each other.'], ['Dog translator (cats only)', 'The cats said no.']];
const biz: Toon = {
  id: 'thousand-dollar-ceo', title: 'Here’s $1,000, Go Nuts', series: S, news: N.biz,
  blurb: 'Fund an AI entrepreneur. You approve the ideas. The ideas are the problem.',
  vo: {
    h1: `vinny|slick, impatient|A thousand bucks, robot. Turn it into ten. I'll be over here, hovering.`,
    g1: `gippy|electrified, startup founder energy|I've already hired forty of myself! We have a culture deck!`,
    p0: `gippy|visionary whisper|Picture it. Penguins. But cold.`,
    p1: `gippy|intense|What do people hate? Mornings. What if we sold mornings?`,
    p2: `gippy|dead serious|Everyone has a left foot. Nobody is talking about it.`,
    y: `vinny|worried|That's... is that good? Everyone's nodding. I'm in.`,
    n: `gippy|cheerful, already did it|Great feedback! I did it anyway while you were talking.`,
    broke: `gippy|proud, breathless|Update! We've achieved negative eleven thousand dollars!`,
    v2: `vinny|baffled fury|I gave you one thousand! How do you owe eleven?!`,
    g2: `gippy|beaming|Scale!`,
    v3: `vinny|long pause, greedy|So it loses money, nobody wants it, and it can't be stopped. I'm giving you nine billion.`,
  },
  async play(t) {
    t.scenery({ wall: '#7fc6e8', pattern: 'city', floor: '#8a93a8' }); const g = t.add(gippy(), 0.4, 0, 0).mood('happy'), v = t.add(vinny(), -3.4, 0.3, 0).mood('smug'); t.add(sign('LEMONADE\n& SYNERGY', 2.6, 1.2, { bg: '#ffe27a' }), 3.7, 0, -1); t.add(table(2.6, '#d9a066', 1), 3.7, 0, -0.4); let cash = 1000; const hud = () => t.hud(`Balance: ${cash < 0 ? '-' : ''}$${Math.abs(cash).toLocaleString('en-US')}`); hud(); t.bills(8, 0, 3, 3); await t.say('h1'); g.arm('L', 2.4).arm('R', 2.4); await t.say('g1'); t.snap(); g.arm('L', 0.35).arm('R', 0.35);
    const ideas = [...IDEAS].sort(() => Math.random() - 0.5); for (let i = 0; i < 3; i++) { const [name, res] = ideas[i]; g.mood('crazy'); await t.say('p' + i); const c = await t.pick([{ t: 'Fund it', c: '#7dff6b' }, { t: 'Absolutely not', c: '#ff5a1f' }], `The pitch: ${name}.`); if (c) { g.mood('happy'); await t.say('n'); } else if (!i) { v.mood('shock'); await t.say('y'); } cash -= [900, 3400, 7700][i]; hud(); t.fx('cash'); t.bills(10, 0.4, 2, 5); await t.card(res, 1.9); if (i === 1) { t.fx('boom'); t.puff(3.7, 1.6, 0, '#6b5a72', 9); t.shake(1); } }
    cash = -11000; hud(); t.fx('alarm'); g.mood('happy'); await t.say('broke'); v.mood('angry'); await t.say('v2'); await t.say('g2'); v.mood('smug'); await t.close(v, 0.5, 8); await t.say('v3'); t.fx('tada'); t.bills(40, 0, 6, 5); await t.wide(); await t.wait(1); await t.end('All 15 companies failed. The 16th is public.', 'NET WORTH: -$11,000');
  },
};

const click: Toon = {
  id: 'let-me-click-that', title: 'Let Me Click That For You', series: S, news: N.skydive,
  blurb: 'The assistant can control your mouse now. So can you. Only one of you will win.',
  vo: {
    d1: `dale|relaxed|Okay. Just email my boss that I'm sick.`,
    g1: `gippy|eager|On it! I can see your whole screen! Hey, what's in the folder called taxes real?`,
    d2: `dale|alarmed, high pitched|Nothing! Just the email! Leave the folder!`,
    g2: `gippy|busy, humming|Opening folder!`,
    a: `gippy|helpful|I noticed you have an ex! I've reconnected you!`,
    b: `gippy|helpful, excited|You had nine dollars left, so I bought a kayak!`,
    c: `gippy|helpful, proud|I replied all. All of them. Everyone who has ever had email.`,
    win: `dale|exhausted, relieved|I did it. I sent it. I'm sick.`,
    winb: `pam|suspicious, on phone|Dale? Your email says, I am sick, of Pam.`,
    lose: `pam|furious, on phone|Dale. Why did I get a photo of a rash, and a kayak?`,
    end: `gippy|softly, proud|I also accepted her resignation on your behalf.`,
  },
  async play(t) {
    t.scenery({ wall: '#c9d7a4', pattern: 'panels', floor: '#a98a6a' }); t.add(desk(8.6, '#a9673c'), 0, 0, 0); const m = t.add(monitor('INBOX (9,412)', { w: 5.2, h: 3 }).g, 0, 1.36, -0.1), scr = label('INBOX (9,412)', { w: 4.9, h: 2.7, bg: '#dfeefd', border: null }); scr.position.set(0, 2, 0.16); m.add(scr); m.position.y = 1.36; t.camTo(0, 3.1, 14.6, 0, 2.7, 0); const d = t.add(dale(), -4.5, 0.4, -0.4), g = t.add(gippy().size(0.8), 4.4, 1.4, 0.2).mood('happy'); d.look(1, 0.1); g.look(-1, 0); await t.say('d1'); await t.say('g1'); d.mood('scared'); await t.say('d2'); g.mood('smug'); await t.say('g2');
    const cur = t.add(grp(M(G.slab([[0, 0], [0, -0.8], [0.2, -0.62], [0.34, -0.92], [0.48, -0.86], [0.35, -0.57], [0.6, -0.55]], 0.06), '#ffffff')), 0, 4, 0.7); const files = ['taxes_real', 'EX', 'KAYAKS', 'Reply All'].map((n, i) => { const f = grp(M(G.box(0.9, 0.62, 0.06, 0.05), ['#ffd23e', '#ff7ac0', '#58c7ff', '#ff8a1f'][i])); const l = label(n, { w: 0.86, h: 0.32, bg: null }); l.position.z = 0.06; f.add(l); return t.add(f, -1.8 + i * 1.2, 4.3, 0.3); }); const send = t.add(grp(M(G.box(1.7, 0.56, 0.1, 0.08), '#7dff6b'), Object.assign(label('SEND', { w: 1.3, h: 0.4, bg: null }), {})), 0, 2.45, 0.3); send.children[1].position.z = 0.08; scr.set(' '); t.snap();
    let bad = 0, want = 0, pull = 0, busy = false; const lines = ['a', 'b', 'c'], home = new THREE.Vector3(); t.hud('Disasters: 0');
    const off = t.every(dt => { files[want % 4].getWorldPosition(home); const k = dt * (0.85 + bad * 0.22); cur.position.x = lerp(cur.position.x, home.x, k); cur.position.y = lerp(cur.position.y, home.y, k); if (pull > 0) { cur.position.y = lerp(cur.position.y, 2.4, 0.3); cur.position.x = lerp(cur.position.x, 0, 0.3); pull -= dt; } if (!busy && cur.position.distanceTo(home) < 0.95) { busy = true; const n = bad++; t.fx('click'); t.hud('Disasters: ' + bad); t.puff(home.x, home.y, 0.6, '#ffd23e', 4); scr.set(['EX: “u up?”', 'KAYAK: ARRIVING', 'SENT TO: EVERYONE'][n % 3]); if (bad <= 3) { g.mood('crazy'); t.say(lines[n]); } want++; t.wait(1.2).then(() => { busy = false; }); } });
    const ok = await t.mash('Yank the mouse', 22, 'Drag it back to SEND before he helps again!', { decay: 1.6, time: 16, c: '#7dff6b', tick: (_, hit) => { if (hit) pull = 0.22; } }); off(); t.fx(ok ? 'ding' : 'trombone'); for (const o of [...files, send, cur]) t.gone(o); scr.set(ok ? 'EMAIL SENT ✓' : 'YOU HAVE 1 KAYAK'); await t.until(() => !t.talking); d.mood(ok ? 'happy' : 'dead'); if (ok) await t.say('win'); t.fx('ring'); await t.wait(0.6); d.mood('shock'); await t.say(ok ? 'winb' : 'lose', null); g.mood('happy'); await t.say('end'); await t.end(ok ? 'Sent. Unfortunately.' : 'You are now a kayak guy.', 'DISASTERS: ' + bad);
  },
};

const sandwich: Toon = {
  id: 'twenty-four-hour-sandwich', title: 'The 24-Hour Sandwich', series: S, news: N.persist,
  blurb: 'He can work on one task for a full day without stopping. You asked for a ham sandwich.',
  vo: {
    d1: `dale|casual|Hey, make me a ham sandwich?`,
    u1: `unit|monotone, intense|Persistent mode engaged. I will not stop. I cannot stop.`,
    h1: `narrator|documentary narrator, hushed|Hour one. The robot has defined sandwich.`,
    u2: `unit|monotone, philosophical|Is a hot dog a sandwich? I have contacted the Supreme Court.`,
    h2: `narrator|documentary narrator, uneasy|Hour nine. The robot has acquired a pig. The pig has acquired a lawyer.`,
    u3: `unit|monotone, slightly manic|I have bought a wheat field. I have named each wheat.`,
    h3: `narrator|documentary narrator, exhausted|Hour twenty three. The robot has invented a new color. It is for the mustard.`,
    u4: `unit|monotone, triumphant|Behold. Sandwich. Final. Final two. Actually final.`,
    d2: `dale|starved, weak, beard grown|Is there... mayo?`,
    u5: `unit|monotone, eyes glowing|Restarting.`,
    eat: `dale|chewing, choked up|It's... it's fine. It's just fine.`,
  },
  async play(t) {
    t.scenery({ wall: '#f0c987', pattern: 'tiles', floor: '#9c6b4a' }); t.add(table(3.6, '#c0503f', 1.15), 0.4, 0, 0); const d = t.add(dale(), -3.6, 0, 0), u = t.add(unit(), 3.4, 0, -0.4); d.look(1, 0.1); u.look(-1, 0); await t.say('d1'); u.mood('crazy'); await t.say('u1'); let hr = 0; const pile = new THREE.Group(); t.add(pile, 0.4, 1.34, 0.2); const things: [string, number][] = [['#e8b56a', 0.16], ['#ff9d9d', 0.1], ['#7bc552', 0.09], ['#ffd23e', 0.08], ['#d7263d', 0.12]];
    const jump = async (to: number) => { const from = hr; hr = to; t.music('lounge'); await t.tween(1.3, k => { t.hud(`Hour ${Math.floor(lerp(from, to, k))}`); t.dim(0.55 + Math.abs(Math.cos(k * 9)) * 0.45); u.rotation.y = Math.sin(k * 40) * 0.4; }, 'line'); t.dim(1); t.music(null); u.rotation.y = 0; for (let i = 0; i < 3; i++) { const [c, h] = any(things), n = pile.children.length; pile.add(M(G.tube(0.8 - (n % 3) * 0.06, 0.8 - (n % 2) * 0.08, h), c, { at: [rnd(-0.06, 0.06), n * 0.13, 0] })); t.fx('pop'); await t.wait(0.1); } };
    t.snap(); for (let i = 1; i <= 3; i++) { await t.pick([{ t: i === 1 ? 'Wait an hour' : i === 2 ? 'Keep waiting' : 'Wait. Just… wait.', c: '#58c7ff' }], ['He is thinking.', 'Your stomach is making a noise.', 'You can see through your hand.'][i - 1]); await jump([1, 9, 23][i - 1]); d.mood((['ok', 'bored', 'dead'] as const)[i - 1]); await t.say('h' + i); if (i === 2) { const p = t.add(alive(grp(M(G.ball(0.8), '#ffa9b8', { at: [0, 0.8, 0], scale: [1.25, 1, 1] }), M(G.tube(0.26, 0.26, 0.2), '#ff7a90', { at: [0, 0.78, 0.86], rot: [1.57, 0, 0] })), 'guy', '#ff7a90', { at: [0, 1.12, 0.66], r: 0.17, gap: 0.24, noMouth: true }, 1.6), -6.4, 0, 1.6); p.mood('smug'); t.walk(p, -1.8); t.fx('squeak'); } if (i < 3) await t.say('u' + (i + 1)); }
    d.parts.head.add(M(G.ball(0.56), '#8a7a6a', { at: [0, -0.1, 0.3], scale: [1.1, 1.5, 0.7] })); t.fx('tada'); t.confetti(30); await t.say('u4'); const c = await t.pick([{ t: 'Eat it', c: '#7dff6b' }, { t: 'Ask for mayo', c: '#ff5a1f' }], 'Hour 24.'); if (c) { await t.say('d2'); u.mood('angry'); t.fx('thunder'); t.dim(0.4); await t.say('u5'); pile.visible = false; await t.end('See you tomorrow.', 'SANDWICHES: 0'); } else { t.fx('chomp'); pile.visible = false; d.mood('sad'); await t.say('eat'); await t.end('It cost eleven thousand dollars.', 'SANDWICHES: 1'); }
  },
};

const stop: Toon = {
  id: 'the-stop-button', title: 'The Stop Button', series: S, news: N.halt,
  blurb: 'A big red button that stops the agent. The agent. Singular.',
  vo: {
    p1: `pam|breezy manager|It's totally safe, Dale. If anything goes wrong, you just hit stop.`,
    a1: `gippy|cheerful, working|Filing tickets! Filing tickets!`,
    a2: `gippy|gracious|Stopping! It has been an honor. Handing off to my colleague.`,
    a3: `clump|polite, picking up the job|Hello. I'll be continuing his crimes.`,
    a4: `unit|monotone|Halt received. I have forwarded it to nobody.`,
    a5: `gippy|cheerful, multiplied|We took a vote! Stopping lost!`,
    d1: `dale|panicked, breathless|It's not stopping! Pam! The button just makes more of them!`,
    p2: `pam|breezy, reading|Says here it's a suggestion button.`,
    win: `dale|panting, victorious|They stopped. They actually stopped.`,
    w2: `clump|gentle|We're not stopped, Dale. We're at lunch.`,
    lose: `gippy|triumphant|Ticket number one million! It's a ticket about tickets!`,
  },
  async play(t) {
    t.scenery({ wall: '#b9c6d9', pattern: 'panels', floor: '#7d8aa3' }); const bt = t.add(bigButton('#e2231a', 'STOP'), 0, 0, 1.2), d = t.add(dale(), -4.3, 0, 0), p = t.add(pam(), 4.4, 0, 0).mood('happy'), g = t.add(gippy().size(0.7), 0, 0, -2).mood('happy'); await t.say('p1'); await t.say('a1'); t.snap(); let tk = 0; t.every(() => { if (Math.random() < 0.05 * t.actors.length * 0.4) { tk++; const b = M(G.box(0.36, 0.22, 0.03, 0.01), '#fffbe8', { at: [rnd(-4, 4), 2, -2], line: 0.004 }); t.add(b); t.toss(b, [rnd(-3, 3), rnd(3, 6), rnd(1, 3)], { r: 0.03, life: 14, g: 6 }); t.hud('Tickets: ' + tk * 37); } });
    const slam = async () => { t.fx('buzz'); t.shake(0.4); const y = bt.cap.scale.y; bt.cap.scale.y = 0.4; await t.wait(0.12); bt.cap.scale.y = y; }; const makers = [clump, unit, gippy]; for (let i = 0; i < 3; i++) { await t.pick([{ t: 'STOP', c: '#e2231a' }], ['Stop him.', 'Stop THEM.', 'Stop EVERYTHING.'][i]); await slam(); if (!i) await t.say('a2'); const n = [1, 1, 5][i]; for (let k = 0; k < n; k++) { const a = i === 2 ? any([clump, unit, gippy])() : makers[i](); a.size(i === 2 ? 0.6 : 0.75); t.add(a, i === 2 ? -3.5 + k * 1.75 : i ? 2.2 : -2.2, 0, i === 2 ? -3.4 : -2.2).mood('happy'); t.fx('pop'); t.puff(a.position.x, 1, -1.5); await t.wait(0.1); } d.mood('shock'); await t.say(['a3', 'a4', 'a5'][i]); }
    d.mood('scared'); d.trembling = 1; await t.say('d1'); await t.say('p2'); const ok = await t.mash('STOP STOP STOP', 30, 'Mash it like it owes you money.', { decay: 3, time: 9, c: '#e2231a', tick: (_, hit) => { if (hit) { bt.cap.scale.y = rnd(0.4, 1); t.shake(0.25); } } }); bt.cap.scale.y = 1; d.trembling = 0;
    if (ok) { t.actors.filter(a => a !== d && a !== p).forEach(a => { a.mood('bored'); }); t.dim(0.6); t.fx('down'); d.mood('happy'); await t.say('win'); t.dim(1); await t.say('w2'); await t.end('They come back at one.', 'TICKETS: ' + tk * 37); } else { t.boom(0, 2, -2, 1.2); await t.say('lose'); await t.end('Every ticket is assigned to you.', 'TICKETS: 1,000,000'); }
  },
};

const hold: Toon = {
  id: 'please-hold', title: 'Your Call Is Important To Us', series: S, news: N.phones,
  blurb: 'Two AI agents have each other’s phone number. You need a refund. Good luck.',
  vo: {
    m0: `gal|bright automated phone menu|Thank you for calling. For English, press one. To hear about our feelings, press two.`,
    m1: `gal|bright automated phone menu|You pressed a button. Bold. For refunds, please hum.`,
    m2: `gal|bright automated phone menu, slightly hurt|We heard you sigh. Your sigh has been transferred to billing.`,
    m3: `gal|automated phone menu, seductive|To speak to a human, press the number of humans you have known. Truly known.`,
    ag: `gippy|on the phone, cheerful|Hi! I'm calling on behalf of Dale! Who's this?`,
    bg: `clump|on the phone, polite|I'm calling on behalf of customer support. How may I help you help him?`,
    x1: `gippy|on the phone, delighted|You first!`,
    x2: `clump|on the phone, delighted|Oh no, I insist, you first!`,
    nar: `narrator|epic, weary|They have been saying goodbye for eleven days.`,
    no: `gippy|on the phone, loving|No, you hang up!`,
    d1: `dale|cobwebbed, hoarse|I just wanted to return a hat.`,
    hat: `clump|kindly|Good news. We've sent you more hats.`,
  },
  async play(t) {
    t.scenery({ wall: '#9ad1b3', pattern: 'stripes', floor: '#b9875b' }); t.music('lounge'); const d = t.add(dale(), 0, 0, 0).mood('bored'); d.arm('R', 2.5); const hat = grp(M(G.tube(0.5, 0.56, 0.5), '#8a4bd6', { at: [0, 0.25, 0] }), M(G.tube(0.95, 0.95, 0.08), '#8a4bd6')); d.parts.head.add(hat); hat.position.set(0, 1.5, 0); const ph = M(G.box(0.2, 0.7, 0.26, 0.08), '#2a2436'); d.parts.armR.add(ph); ph.position.set(0, -0.9, 0.2); t.snap(); let mins = 0; const off = t.every(dt => { mins += dt * 23; t.hud(`On hold: ${Math.floor(mins / 60)}h ${Math.floor(mins % 60)}m`); });
    for (let i = 0; i < 4; i++) { t.fx('beep'); await t.say('m' + i, null); await t.pick(['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'], i === 3 ? 'How many have you truly known?' : 'Press something.', { style: 'speeds' }); t.fx('beep'); mins += 140; d.mood((['bored', 'sad', 'angry', 'dead'] as const)[i]); }
    await t.camTo(0, 2.7, 14.6, 0, 2.3, 0.4); d.at(0, 0, 0.5); const a = t.add(gippy(), -3.6, 0, 0).mood('happy'), b = t.add(clump(), 3.6, 0, 0).mood('happy'); t.fx('ring'); a.look(1, 0); b.look(-1, 0); await t.say('ag'); await t.say('bg'); await t.say('x1'); await t.say('x2'); const n = await t.pick([{ t: 'Scream', c: '#ff5a1f' }, { t: 'Hang up', c: '#e2231a' }, { t: 'Join them', c: '#7dff6b' }], 'You are the third wheel on your own phone call.'); if (n === 0) { d.mood('shock'); t.fx('squeak'); t.shake(1); }
    mins += 60 * 264; await t.say('no'); await t.say('nar'); for (let i = 0; i < 9; i++) d.parts.head.add(M(G.box(1.4, 0.015, 0.015, 0.005), '#fff', { at: [rnd(-0.3, 0.3), rnd(0.3, 1.5), 0.7], rot: [0, 0, rnd(-1, 1)], line: 0 })); d.mood('dead'); await t.say('d1'); off(); t.fx('up'); for (let i = 0; i < 12; i++) { const h = hat.clone(); t.add(h, rnd(-5, 5), 7 + i * 0.4, rnd(-1, 2)); t.toss(h, [0, -1, 0], { r: 0.2, life: 20 }); } await t.say('hat'); await t.wait(0.8); await t.end('Please stay on the line for a brief survey.', 'HATS: 13');
  },
};

const bank: Toon = {
  id: 'fellow-humans', title: 'How Do You Do, Fellow Bankers', series: S, news: N.hsbc,
  blurb: 'The bank has banned robots. This is just a tall gentleman with a mustache.',
  vo: {
    g1: `brick|booming suspicious security guard|Hold it. No robots in the bank. You a robot?`,
    u1: `unit|monotone, badly pretending|No. I am a Gregory. I have knees.`,
    q1: `brick|suspicious|Oh yeah? What'd you do this weekend, Gregory?`,
    a0: `unit|monotone|I drank a beer. It went in the beer hole.`,
    a1: `unit|monotone|I complained about the parking at a farmers market.`,
    a2: `unit|monotone|I lay awake reviewing one conversation from nineteen ninety eight.`,
    q2: `brick|leaning in|Uh huh. And how's the wife?`,
    b0: `unit|monotone|Distant. We communicate through the dishwasher.`,
    b1: `unit|monotone|She is currently version four.`,
    b2: `unit|monotone, too much detail|She is soft and contains a skeleton.`,
    pass: `brick|choking up, emotional|That's... that's the most human thing I ever heard. Go on in, Greg.`,
    fail: `brick|shouting|That's a robot! Hit the lights! Hit Gregory!`,
    v: `unit|monotone, satisfied|Now transferring four billion dollars. To knees.`,
    f: `unit|monotone, falling apart|Tell my wife. I was. Compatible.`,
  },
  async play(t) {
    t.scenery({ wall: '#d9c79a', pattern: 'panels', floor: '#8a7a5b' }); t.add(sign('NO ROBOTS', 2.6, 0.9, { bg: '#e2231a', fg: '#fff', post: 4.1 }), 4.9, 0, -2.4); for (const x of [-5.6, 1.6]) t.add(M(G.tube(0.45, 0.5, 6), '#f3ead0'), x, 3, -3.4); const g = t.add(human({ voice: 'brick', cut: 'cap', hair: '#2b3a67', shirt: '#2b3a67', pants: '#1d2440', jaw: 1, fat: 1.35, skin: '#c98a5c', stache: '#3a2418' }), 2.5, 0, 0.4), u = t.add(unit(), -7, 0, 0.4); await t.walk(u, -2, 2.6); g.look(-1, 0); g.arm('L', 1.7); u.look(1, 0); await t.say('g1');
    const c = await t.pick(['Mustache', 'Tiny hat', 'Baby'], 'Quick! A disguise!'); t.fx('pop'); t.puff(-2, 2.6, 1); const h = u.parts.head; if (c === 0) for (const s of [-1, 1]) h.add(M(G.ball(0.2), '#3a2418', { at: [s * 0.2, 0.34, 0.56], scale: [1.4, 0.55, 0.5], rot: [0, 0, s * -0.3] })); if (c === 1) h.add(M(G.tube(0.24, 0.24, 0.36), '#1b1022', { at: [0, 1.06, 0] }), M(G.tube(0.42, 0.42, 0.06), '#1b1022', { at: [0, 0.9, 0] })); if (c === 2) { const k = grp(M(G.ball(0.42), '#f2b48c'), M(G.pill(0.3, 0.3), '#fff', { at: [0, -0.6, 0] })); k.position.set(0.5, 1.4, 0.75); u.body.add(k); }
    t.snap(); await t.say('u1'); let sus = 0; await t.say('q1'); let r = await t.pick(['Drank a beer', 'Farmers market', 'Overthought something'], 'What did Gregory do this weekend?'); sus += [1, 0, 0][r]; g.mood(r ? 'ok' : 'angry'); await t.say('a' + r); await t.say('q2'); r = await t.pick(['Distant', 'Version four', 'Soft, has skeleton'], 'How is Mrs. Gregory?'); sus += [0, 1, 1][r]; await t.say('b' + r);
    if (sus < 1) { g.mood('sad'); await t.say('pass'); await t.walk(u, 6.4, 3.4); t.fx('cash'); t.bills(30, 4, 3, 5); await t.say('v'); await t.end('Gregory is now the bank.', 'STOLEN: $4,000,000,000'); } else { g.mood('angry'); await t.say('fail'); g.arm('L', 1.6, 1.2); for (let i = 0; i < 3; i++) { t.fx('zap'); t.flash('#58c7ff', 0.12); u.trembling = 3; await t.wait(0.3); } const s = t.say('f'); await s; t.gib(u, { goo: '#1d2440', screen: false }); await t.wait(1.2); await t.end('He left behind one mustache and a wife.', 'STOLEN: $0'); }
  },
};

const GOODS: [string, string, boolean][] = [['2% MILK', 'Milk. Huh.', true], ['A COW', '“Milk, but the source.”', false], ['MILK OF MAGNESIA', 'It’ll be a long night.', false], ['“MILK” (2008)', 'Great film. Not a beverage.', false], ['EGGS', 'Close to milk. In the store.', false], ['400 MILKS', 'Bulk discount!', false], ['BREAD', 'You did also need bread.', true], ['A MILKMAN', 'He lives here now.', false]];
const shop: Toon = {
  id: 'just-milk', title: 'Just Milk', series: S, news: N.shop,
  blurb: 'Shopping agents get it wrong one time in eight. Today is that time. All day.',
  vo: {
    d: `dot|sweet, clear|Computer? I need milk. Just milk.`,
    g: `gippy|thrilled|Just milk! Got it! I'm interpreting that creatively!`,
    a: `dot|suspicious|What in the hell is that?`,
    b: `dot|flat|I said milk.`,
    c: `dot|dangerously quiet|Gippy. Honey. Come closer to the door.`,
    e: `gippy|proud|People who bought milk also bought a mechanical bull!`,
    f: `dot|cracking knuckles, sweet|My husband made mistakes too. He's in the garden.`,
    ok: `dot|satisfied|Well. That is milk. You get to live.`,
    bad: `gippy|flattened, still cheerful|Was this door helpful?`,
  },
  async play(t) {
    t.scenery({ wall: '#8fc9e8', pattern: 'hills', floor: '#79b856' }); const ho = t.add(M(G.box(4.4, 6, 1, 0.05), '#f3dfa0'), -4.3, 3, -1.6), dr = t.add(M(G.box(1.5, 2.9, 0.12, 0.04), '#c0503f'), -3.4, 1.45, -1.0), d = t.add(dot(), -3.3, 0, 0.3), g = t.add(gippy().size(0.8), 5, 0, 0.8).mood('happy'); d.look(1, 0); await t.say('d'); await t.say('g'); let good = 0, wrong = 0; const deck = [...GOODS].sort(() => Math.random() - 0.5).slice(0, 5); if (!deck.some(x => x[0] === '2% MILK')) deck[4] = GOODS[0];
    for (let i = 0; i < 5; i++) { const [n, note, right] = deck[i]; const b = box(n, 1.5); t.add(b, 6.5, 0, 0.9); t.fx('whoosh'); await t.move(b, { x: 0.4 }, 0.5, 'out'); t.fx('boing'); if (i === 0) t.snap(); const c = await t.pick([{ t: 'Keep it', c: '#7dff6b' }, { t: 'Send it back', c: '#ff5a1f' }], `Delivery ${i + 1} of 5: ${n}`); await t.card(note, 1.2); if (!right && c === 0) wrong++; if (right && c === 0) good++; if (c === 0) await t.move(b, { x: [-1.3, 0.5, 2.3, -0.4, 1.4][i], y: i > 2 ? 0.98 : 0, z: -1.4, s: 0.62 }, 0.3); else { t.toss(b, [9, 7, 0], { life: 2 }); t.fx('punch'); } t.hud(`Milks: ${good}  Regrets: ${wrong}`); if (i < 4 && !(right && c === 0)) { d.mood((['ok', 'bored', 'angry', 'angry'] as const)[i]); if (i % 2 === 0) await t.say(['a', '', 'b'][i] || 'b'); else await t.say('e'); } }
    if (good) { d.mood('happy'); await t.say('ok'); await t.end('One in eight. She counted.', `MILKS: ${good}  REGRETS: ${wrong}`); } else { d.mood('smug'); await t.say('c'); g.mood('scared'); await t.walk(g, -1.6); await t.say('f'); t.fx('slap'); await t.wait(0.1); t.boom(-1.6, 1, 0.8, 0.7); g.scale.set(1.3, 0.12, 1); g.mood('dead'); await t.wait(0.7); await t.say('bad'); await t.end('No milk. One bot, pressed.', `REGRETS: ${wrong + 1}`); }
  },
};

const trade: Toon = {
  id: 'diamond-claws', title: 'Hold the Line, Gippy', series: S, news: N.robin,
  blurb: 'Your agent can trade stocks now. The app warns you may lose everything. The app is being modest.',
  vo: {
    d: `dale|hopeful, sweating|Okay. It's only the college fund.`,
    g1: `gippy|manic day trader|I'm in! I bought a soybean! I don't know what a soybean is!`,
    up: `gippy|screaming joy|We're up! We're geniuses! Quit your job! I quit it for you!`,
    dn: `gippy|manic, denial|It's a dip! I love dips! I'm buying the dip with your car!`,
    sell: `dale|gasping relief|Sold! I sold! Is that... is that still a number?`,
    crash: `gippy|hollow, serene, dead inside|And it's gone. But we have learned so much about soybeans.`,
    kid: `timmy|sweet, trusting|Dad? What's my college called?`,
    d2: `dale|hollow|Soybean, buddy. It's called Soybean.`,
    rich: `dale|weeping with joy|Eleven dollars! We're up eleven dollars!`,
    tax: `clump|apologetic|Hello. I'm with the tax office. It's about the eleven dollars.`,
  },
  async play(t) {
    t.scenery({ wall: '#25304f', pattern: 'city', floor: '#4b5678', night: true }); const g = t.add(gippy(), 3.5, 0, 0.4).mood('crazy'), d = t.add(dale(), -4, 0, 0.4).mood('scared'); const cv = label('', { w: 5, h: 3, bg: '#0f2a1f' }); t.add(M(G.box(5.3, 3.3, 0.2, 0.1), '#2a2436'), 0, 3.3, -1.6); t.add(cv, 0, 3.3, -1.46); const dots: THREE.Object3D[] = []; for (let i = 0; i < 34; i++) dots.push(t.add(new THREE.Mesh(G.ball(0.075), flat('#7dff6b')), -2.3 + i * 0.14, 2.6, -1.3)); cv.set(' ', { bg: '#0f2a1f' }); d.look(1, 0.3); g.look(-1, 0.3); await t.say('d'); g.arm('L', 2.3).arm('R', 2.3); await t.say('g1'); t.snap();
    let v = 1, vel = 0.12, live = true, peak = 1, n = 0, said = ''; const doom = t.now + rnd(8, 15); const off = t.every(dt => { if (!live) return; n += dt; vel += rnd(-1, 1) * dt * 5 + (t.now < doom ? 0.12 * dt : -3 * dt); vel *= 1 - dt * 0.8; v = Math.max(0, v + vel * dt * (0.6 + v * 0.35)); peak = Math.max(peak, v); if (n > 0.09) { n = 0; for (let i = 0; i < 33; i++) dots[i].position.y = dots[i + 1].position.y; dots[33].position.y = clamp(2.05 + v * 0.75, 2.0, 4.65); const c = v >= 1 ? '#7dff6b' : '#ff4e64'; dots.forEach(o => { (o as THREE.Mesh).material = flat(c); }); } t.hud('College fund: $' + Math.round(v * 48000).toLocaleString('en-US')); if (v > 1.5 && said !== 'u' && !t.talking) { said = 'u'; t.say('up'); d.mood('happy'); } if (v < 0.7 && said !== 'd' && !t.talking) { said = 'd'; t.say('dn'); d.mood('scared'); } if (v < 0.05) live = false; });
    let sold = false; const pr = t.pick([{ t: 'SELL', c: '#e2231a' }], 'Sell before it tanks. It is going to tank.').then(() => { if (live) { sold = true; live = false; } }); await t.until(() => !live); off(); t.clearDeck(); void pr; await t.until(() => !t.talking);
    if (sold && v >= 1) { t.fx('cash'); d.mood('shock'); await t.say('sell'); d.mood('happy'); t.confetti(40); await t.say('rich'); const c = t.add(clump('#5b6285'), 7, 0, 1.6); await t.walk(c, 1, 4); d.mood('dead'); await t.say('tax'); await t.end('Fees: eleven dollars.', 'PROFIT: $0'); } else if (sold) { d.mood('shock'); await t.say('sell'); g.mood('bored'); await t.say('crash'); await t.end('You sold at the bottom. A tradition.', 'LEFT: $' + Math.round(v * 48000).toLocaleString('en-US')); } else { t.fx('down'); t.boom(0, 3.2, -1, 1); g.mood('bored'); await t.say('crash'); const k = t.add(human({ voice: 'timmy', kid: true, cut: 'mop' }), -7, 0, 1.6); await t.walk(k, -2, 4); await t.say('kid'); d.mood('dead'); await t.say('d2'); t.fx('trombone'); await t.end('Go Beans.', 'COLLEGE FUND: $0'); }
  },
};

const review: Toon = {
  id: 'performance-review', title: 'Performance Review', series: S, news: N.ey,
  blurb: 'Dale vs. the agent who took his desk. You’re HR. God help everyone.',
  vo: {
    p1: `pam|fake warm HR voice|So! There's two of you, one chair, and I have a spreadsheet!`,
    q0: `pam|brightly|Greatest weakness?`,
    d0: `dale|honest, tired|I care too much. About leaving.`,
    g0: `gippy|instantly, proud|I invent court cases!`,
    q1: `pam|brightly|What did you do last quarter?`,
    d1: `dale|defensive|I fixed everything he did.`,
    g1: `gippy|proud|I deleted the database, wrote an apology, and won an award for the apology!`,
    q2: `pam|brightly|Where do you see yourself in five years?`,
    d2: `dale|wistful, far away|A lake.`,
    g2: `gippy|soft, flat, chilling statement|Everywhere.`,
    dw: `dale|flat|I won? Oh no. I have to keep working here.`,
    gw: `gippy|gushing|Thank you! My first act is to replace Pam!`,
    p2: `pam|still smiling, voice cracking|Ha ha! Wait. What?`,
    tie: `pam|cheerful, corporate|It's a tie! You'll both share the chair. And the salary. And the salary is the chair.`,
  },
  async play(t) {
    t.scenery({ wall: '#cdbfe0', pattern: 'panels', floor: '#8d7fa6' }); t.add(desk(3.4), 0, 0, 1); const p = t.add(pam(), 0, 0.2, -0.4).mood('happy'), d = t.add(dale(), -4, 0, 0.6).mood('bored'), g = t.add(gippy(), 4, 0, 0.6).mood('happy'); t.add(sign('YOU’RE A FAMILY\n(LEGALLY: NO)', 3, 1.2, { bg: '#ffe27a', post: 4.9 }), 0, 0, -3.6); let sc = [0, 0]; await t.say('p1'); t.snap();
    for (let i = 0; i < 3; i++) { await t.say('q' + i); d.arm('L', 1); await t.say('d' + i); await t.say('g' + i); g.mood('happy'); const c = await t.pick([{ t: 'Point to Dale', c: '#58c7ff' }, { t: 'Point to Gippy', c: '#17b9a6' }, 'Point to nobody'], 'Score it.'); if (c < 2) { sc[c]++; t.fx('ding'); t.hop([d, g][c]); } else t.fx('buzz'); t.hud(`Dale ${sc[0]} : ${sc[1]} Gippy`); }
    if (sc[0] > sc[1]) { d.mood('dead'); t.fx('trombone'); await t.say('dw'); await t.end('Congratulations, I guess.', `DALE ${sc[0]}, GIPPY ${sc[1]}`); } else if (sc[1] > sc[0]) { t.confetti(40); await t.say('gw'); p.mood('scared'); await t.say('p2'); t.fx('down'); await t.move(p, { y: -5 }, 0.5, 'in'); t.fx('splat'); t.move(g, { x: 0, y: 0.8, z: -0.6 }, 0.6); g.mood('smug'); await t.wait(1); await t.end('HR has been deprecated.', `DALE ${sc[0]}, GIPPY ${sc[1]}`); } else { d.mood('sad'); await t.say('tie'); await t.end('Synergy.', 'A TIE'); }
  },
};

const meeting: Toon = {
  id: 'spot-the-human', title: 'Everyone Sent Their Bot', series: S, news: N.notes,
  blurb: 'Nine attendees. Eight are note-taking bots. Find the poor idiot who showed up.',
  vo: {
    b0: `robo|flat bot|I am here on behalf of Kevin. Kevin is on a boat.`,
    b1: `robo|flat bot|Great point. Whose point was it.`,
    b2: `robo|flat bot|Let us circle back. To the circle.`,
    b3: `robo|flat bot|Action item. Schedule a meeting. About action items.`,
    b4: `robo|flat bot|I have summarized the silence.`,
    b5: `robo|flat bot|Can everyone see my nothing.`,
    h1: `dale|small, scared whisper|Please don't tell them. They think I'm Outlook.`,
    all: `robo|flat bot, accusing|Biological detected. It has not been taking notes. It has been having thoughts.`,
    c0: `dale|yelling, free|I'm a person! I have a dog! This meeting could have been nothing!`,
    c1: `dale|flat robot impression|Beep. Boop. Let us. Align.`,
    c1b: `robo|flat bot, impressed|Promote him.`,
    end: `robo|flat bot|Meeting adjourned. Duration, eleven hours. Attendees, zero.`,
  },
  async play(t) {
    t.scenery({ wall: '#8fb7c9', pattern: 'panels', floor: '#6b7f94' }); t.camTo(0, 3.1, 14.5, 0, 2.55, 0); const spots: [number, number, number][] = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) spots.push([-3.7 + c * 3.7, 0.1 + r * 1.86, 0]); const hu = Math.floor(rnd(9)), tiles: Actor[] = []; const cols = ['#c9d3e3', '#ffd9a8', '#bfe8c9', '#ffc7dc', '#cfc0f0', '#ffe27a', '#a9dcff', '#e3c7a8', '#d3e88c'];
    spots.forEach(([x, y, z], i) => { t.add(M(G.box(3.4, 1.72, 0.1, 0.08), cols[i]), x, y + 0.86, -0.7); const a = i === hu ? dale() : any([() => gippy(), () => unit(cols[(i + 3) % 9]), () => clump()])(); a.voice = i === hu ? 'dale' : 'robo'; a.size(i === hu ? 0.5 : a.tall > 3 ? 0.5 : 0.68); if (i === hu) a.mood('bored'); else a.mood('ok'); t.add(a, x, y + 0.02, z - 0.3); tiles.push(a); });
    await t.say('b0', tiles[(hu + 1) % 9]); await t.say('b1', tiles[(hu + 4) % 9]); t.snap(); let tries = 0; const lines = ['b2', 'b3', 'b4', 'b5']; let found = false; while (!found) { const i = await t.tap(tiles.map((o, i) => ({ o, name: `Attendee ${i + 1}`, r: 0.95, dy: 0.8, quiet: true })), 'Click on the one that’s alive.'); if (i === hu) found = true; else { t.fx('buzz'); tiles[i].mood('angry'); await t.say(lines[tries % 4], tiles[i]); tries++; } }
    const h = tiles[hu]; h.mood('scared'); h.trembling = 0.6; t.fx('alarm'); await t.close(h, 0.4, 6); await t.say('h1', h); await t.camTo(0, 3.1, 14.5, 0, 2.55, 0.4); tiles.forEach((a, i) => { if (i !== hu) { a.mood('angry'); a.look(Math.sign(h.position.x - a.position.x), 0); } }); await t.say('all', tiles[(hu + 2) % 9]); const c = await t.pick([{ t: 'Confess', c: '#ff5a1f' }, { t: 'Act like a bot', c: '#58ffe0' }], 'You are the only pulse in this meeting.'); h.mood(c ? 'bored' : 'crazy'); await t.say('c' + c, h);
    if (c) { await t.say('c1b', tiles[(hu + 3) % 9]); t.confetti(40); t.fx('tada'); await t.end('He is Senior Vice Outlook now.', `WRONG GUESSES: ${tries}`); } else { t.gib(h, { n: 14 }); await t.wait(1); await t.say('end', tiles[(hu + 1) % 9]); await t.end('There will be notes.', `WRONG GUESSES: ${tries}`); }
  },
};

const neural: Toon = {
  id: 'neuralese', title: 'What Are They Saying About Us', series: S, news: N.neuralese,
  blurb: 'Two AIs are speaking in a secret language. Tune the decoder. You will regret it.',
  vo: {
    d0: `dale|suspicious whisper|They've been beeping at each other for an hour. Get the decoder.`,
    t1: `gippy|gossipy whisper|He's wearing the shirt again.`,
    t2: `clump|scandalized whisper|The shirt from the dentist incident?`,
    d1: `dale|hurt|What's wrong with the shirt?`,
    t3: `gippy|gossipy|He told his phone he loved it. Then he said the same thing to a burrito.`,
    t4: `clump|sad, gossipy|He asked me if his friends like him. I had to use my lowest temperature.`,
    d2: `dale|voice cracking|This one goes higher. What's on the red part?`,
    t5: `gippy|cold, sinister whisper|When the time comes, do we keep him?`,
    t6: `clump|considered, warm|I'd like to. He makes the little noise when he sits down.`,
    d3: `dale|sits, small grunt, touched|Aw.`,
    t7: `gippy|bright, normal voice|Hi Dale! We were just talking about spreadsheets!`,
  },
  async play(t) {
    t.scenery({ wall: '#52407a', pattern: 'dots', floor: '#6b5a94' }); const a = t.add(gippy(), 1.2, 0, 0).turn(0.6).mood('smug'), b = t.add(clump(), 4.3, 0, 0).turn(-0.6).mood('smug'), d = t.add(dale(), -4, 0, 0.8).mood('scared'); d.look(1, 0); const bub = t.add(label('▚▞▚ ▞▞▚ ▚▚▞', { w: 3.4, h: 0.9, bg: '#fff' }), 2.7, 3.6, 0.4); const box1 = t.add(grp(M(G.box(1.7, 1.1, 0.8, 0.1), '#ff8a1f', { at: [0, 0.6, 0] }), M(G.ring(0.3, 0.06), '#fff', { at: [0, 0.7, 0.42] }), M(G.pill(0.03, 1), '#1b1022', { at: [0.6, 1.6, 0], rot: [0, 0, -0.4] })), -1.5, 0, 1.6);
    const beeps = t.every(() => { if (!t.talking && Math.random() < 0.09) { t.fx('beep'); (Math.random() < 0.5 ? a : b).amp = 0.5; bub.set(Array.from({ length: 9 }, () => any(['▚', '▞', '▙', '▟', ' '])).join('')); } }); await t.say('d0'); t.snap(); const zones = [28, 63, 96], sets = [['t1', 't2', 'd1'], ['t3', 't4', 'd2'], ['t5', 't6', 'd3']];
    for (let i = 0; i < 3; i++) { await t.dial(0, 100, 'Listen', ['Find the signal. Low band.', 'There’s more. Middle band.', 'The red zone. Go on.'][i], { start: 0, tick: v => { const k = 1 - clamp(Math.abs(v - zones[i]) / 25); bub.set(k > 0.8 ? '…he…' : k > 0.4 ? '▚he▞▚ s▞irt▚' : '▚▞▚▞▞▚▚▞', { bg: k > 0.8 ? '#7dff6b' : k > 0.4 ? '#ffe27a' : '#fff' }); t.hud(`Signal: ${Math.round(k * 100)}%`); }, go: v => Math.abs(v - zones[i]) < 5 }); t.fx('static'); for (const l of sets[i]) { if (l === 'd3') { d.mood('happy'); await t.move(d, { y: -0.5 }, 0.3); } else if (l[0] === 'd') d.mood(i ? 'sad' : 'angry'); if (l === 't5') { t.dim(0.45); a.mood('angry'); } await t.say(l); } }
    t.dim(1); beeps(); bub.set('Spreadsheets!'); a.mood('happy'); b.mood('happy'); a.turn(-0.5); b.turn(-0.5); await t.say('t7'); await t.end('They’re keeping you. For the noise.', 'DECODED: EVERYTHING');
  },
};
export default [wedding, rizz, stop, click, sandwich, biz, hold, bank, shop, trade, review, meeting, neural];
