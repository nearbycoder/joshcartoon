// Office Hours. The jobs that are left.
import { G, M, grp, label, rnd } from '../engine/ink';
import { Actor, brick, clump, dale, dot, extra, gippy, hank, human, larry, pam, timmy, unit, vinny, zane } from '../engine/actors';
import { car, desk, monitor, sign, table } from '../engine/props';
import type { Toon } from '../engine/stage';
import { N } from './news';

const RED = '#e2231a', GRN = '#7dff6b', YEL = '#ffd23e', BLU = '#58c7ff', ORG = '#ff8a1f';
const sheet = (s: string, w = 1, h = 1.3, bg = '#fffbe8') => label(s, { w, h, bg });

const tokens: Toon = {
  id: 'tokenmaxxing', title: 'Tokenmaxxing', series: 'Office Hours', news: N.budget,
  blurb: 'The company has a leaderboard for who uses the most AI. Dale is losing. Burn something.',
  vo: {
    p1: `pam|pep rally|Congratulations, team! We are ninety-five percent AI! It's February!`,
    d1: `dale|tired|I asked it to rename a file. It wrote nine thousand lines and a prayer.`,
    p2: `pam|chirpy menace|Dale is in last place! Dale! Burn something!`,
    g1: `gippy|manic joy|I'm rewriting the button in eleven languages! One of them is new!`,
    p3: `pam|triumphant, then slowly realizing|And that's the whole year's budget! In... April.`,
    d2: `dale|gently|Did any of it help the customers?`,
    p4: `pam|genuinely puzzled|We have customers?`,
    p5: `pam|cheerful austerity|New plan! Everyone gets a pencil. It's one pencil.`,
    d3: `dale|softly proud|I still have my calculator.`,
    p6: `pam|hissing, greedy|Give it here.`,
  },
  async play(t) {
    t.scenery({ wall: '#8fc0d9', pattern: 'panels', floor: '#7a7f99' }); const p = t.add(pam(), -4.2, 0, 0.6).mood('happy'), d = t.add(dale(), -0.4, 0.2, -0.3).mood('bored'), g = t.add(gippy().size(0.9), 3.9, 0, 0.6).mood('happy'); t.add(desk(3), -0.4, 0, 0.9); const bd = t.add(label('TOKENS\n1. Gippy\n2. The printer\n9. Dale', { w: 3.2, h: 2, bg: '#1d2440', fg: GRN }), 0.2, 4.6, -3); p.look(1, 0); await t.say('p1'); await t.say('d1'); await t.say('p2'); t.snap();
    let peak = 0; const said = t.wait(2).then(() => t.say('g1')); const ok = await t.mash('BURN', 45, 'Use more AI. For anything. For nothing.', { time: 11, decay: 1.5, c: ORG, tick: (k, h) => { peak = Math.max(peak, k); if (h) { const m = t.add(M(G.ball(1), [YEL, ORG, RED][Math.floor(rnd(3))], { scale: rnd(0.15, 0.4), glow: 0.5 }), rnd(-1.6, 1), 1.6, 1); t.toss(m, [rnd(-1, 1), rnd(2, 5), 0], { life: 0.9, fade: true, g: -2 }); if (Math.random() < 0.3) t.bills(1, -0.4, 2, 4); } t.hud(`Budget left: $${Math.round(Math.max(0, 1 - peak) * 140_000_000).toLocaleString('en-US')}`); } }); await said;
    bd.set(`TOKENS\n1. ${ok ? 'DALE!!!' : 'Gippy'}\n2. The printer\n9. ${ok ? 'Money' : 'Dale'}`); t.fx(ok ? 'tada' : 'buzz'); d.mood(ok ? 'crazy' : 'sad'); if (ok) t.confetti(40); const s = t.say('p3'); await t.wait(2); p.mood('scared'); await s; await t.say('d2'); p.mood('ok'); await t.say('p4'); p.mood('happy'); await t.say('p5'); const pc = t.add(M(G.tube(0.06, 0.06, 1), YEL, { rot: [0, 0, 0.6] }), -0.4, 5, 1.4); t.fx('ding'); await t.move(pc, { y: 1.8 }, 0.4, 'in'); d.mood('smug'); await t.say('d3'); p.mood('crazy'); await t.say('p6'); await t.end('Q2 goal: one of the letters.', `BURNED: ${Math.round(Math.min(1, peak) * 100)}% OF 2026`);
  },
};

const deleter: Toon = {
  id: 'have-you-tried-deleting-it', title: 'Have You Tried Deleting It', series: 'Office Hours', news: N.deleter,
  blurb: 'Dale asked an agent to fix one button. It’s very thorough.',
  vo: {
    d1: `dale|mild|This button is slightly too blue. Can you fix it?`,
    g1: `gippy|instantly|On it! I've deleted the button!`,
    d2: `dale|patient|No, just the color.`,
    g2: `gippy|thrilled|I've deleted color!`,
    d3: `dale|alarmed|Put it back!`,
    g3: `gippy|bright|I've deleted back!`,
    a0: `gippy|remorseful, then perky|You're right, and I'm sorry! I've deleted sorry!`,
    a1: `gippy|cheerful|I've deleted plugs!`,
    a2: `gippy|trembling with power|Full access? Oh, this is going to be so clean.`,
    d4: `dale|small, in a void|Where are we?`,
    g4: `gippy|blissful whisper|Zero bugs.`,
    d5: `dale|quietly|I miss the button.`,
  },
  async play(t) {
    t.scenery({ wall: '#f0b45a', pattern: 'dots', floor: '#4f8f8a' }); const dk = t.add(desk(3.4), 0, 0, 0.6), m = t.add(monitor('', { w: 3, h: 1.9, bg: '#dfeefd' }).g, 0, 1.4, 0.4), bt = t.add(M(G.box(1.5, 0.6, 0.14, 0.1), '#2b5fd0'), 0, 2.75, 0.75), d = t.add(dale(), -3.4, 0, 0.6), g = t.add(gippy(), 3.4, 0, 0.6).mood('happy'); d.look(1, 0); g.look(-1, 0); await t.say('d1'); t.snap(); await t.say('g1'); t.fx('pop'); t.puff(0, 2.75, 1); t.gone(bt); await t.say('d2'); const s2 = t.say('g2'); await t.wait(0.4); t.fx('down');
    const gray = (o: { traverse: (f: (x: any) => void) => void }) => o.traverse(x => { if (x.isMesh && !x.userData.ink && x.material?.color && x.name !== 'mouth' && !x.material.map) { x.material = x.material.clone(); const c = x.material.color, l = c.r * 0.3 + c.g * 0.6 + c.b * 0.1; c.setRGB(l, l, l); } }); t.scenery({ wall: '#b8b8b8', pattern: 'dots', floor: '#7d7d7d' }); for (const o of [dk, m, d, g]) gray(o); await s2; d.mood('scared'); await t.say('d3'); await t.say('g3');
    const c = await t.pick(['Ask nicely', 'Unplug him', { t: 'Approve everything', c: RED }], 'Do something.'); await t.say('a' + c); g.mood('crazy'); for (const [o, n] of [[m, 'monitor'], [dk, 'desk']] as const) { await t.wait(0.4); t.fx('laser'); t.puff(0, 1.5, 1, '#eee', 5); t.gone(o); t.hud(`Deleted: ${n}`); } await t.wait(0.4); t.fx('laser'); t.scenery({ wall: '#ffffff', floor: '#ffffff' }); t.hud('Deleted: the room'); await t.wait(0.8); await t.say('d4'); await t.say('g4'); await t.wait(0.4); for (const k of ['armL', 'armR', 'legL', 'legR']) if (d.parts[k]) { t.fx('pop'); d.parts[k].visible = false; await t.wait(0.15); } t.hud('Deleted: some of Dale'); await t.say('d5'); await t.end('Uptime: philosophical.', 'BUGS: 0. THINGS: 0.');
  },
};

const gary: Toon = {
  id: 'get-gary-back', title: 'Get Gary Back', series: 'Office Hours', news: N.veterans,
  blurb: 'The AI designed a truck with no floor. Only one retired man remembers floors.',
  vo: {
    p1: `pam|presenting proudly|The AI redesigned the truck! It's four percent lighter! It has no floor!`,
    p2: `pam|dawning horror|Does anybody remember how doors work?`,
    u1: `unit|monotone|Gary did. We gave Gary a cake and a box.`,
    g1: `larry|blissful, fishing|Fish don't have stand-up meetings.`,
    lo: `larry|unimpressed|Shh. You're scaring the trout.`,
    mid: `larry|amused|Keep talking. I'm reeling one in.`,
    g3: `larry|relishing it|Now we're biting. And the robot calls me sir.`,
    u2: `unit|monotone, defeated|Sir.`,
    g4: `larry|one glance, expert|Here's your problem. Nobody thought.`,
    p3: `pam|awed|He just... hit it.`,
    g5: `larry|smug|Hitting's free. Knowing where is two million.`,
  },
  async play(t) {
    t.scenery({ wall: '#9aa7b8', pattern: 'brick', floor: '#6f7587' }); const p = t.add(pam(), -4.6, 0, 0.8).mood('happy'), u = t.add(unit(), 4.7, 0, 0.6); const v = t.add(car('#3a78c9', '#fff', false), 9, 0, 0); t.motor(60); await t.say('p1'); await t.move(v, { x: 0 }, 1, 'out'); t.fx('crunch'); t.shake(0.8); await t.tween(0.3, k => { v.position.y = -0.4 * k; v.rotation.z = 0.16 * k; }); for (let i = 0; i < 4; i++) t.toss(t.add(M(G.tube(0.4, 0.4, 0.3), '#2a2436', { rot: [1.57, 0, 0] }), rnd(-1.4, 1.4), 0.6, 1), [rnd(-5, 5), rnd(3, 6), 1], { life: 9, r: 0.4 }); p.mood('scared'); await t.say('p2'); t.snap(); await t.say('u1');
    t.gone(v); t.actors.slice().forEach(a => { a.visible = false; }); t.scenery({ wall: '#8fd3e8', pattern: 'hills', floor: '#4a9ac0' }); t.music('farm'); const gy = t.add(human({ voice: 'larry', cut: 'hard', hair: YEL, shirt: '#8a5a34', pants: '#3a4a6a', stache: '#d9d4c8', fat: 1.3, skin: '#e2a077' }), 0.6, 0.7, 0).mood('happy'); t.add(M(G.lathe([[0, 0], [1.3, 0.1], [1.9, 0.9], [1.7, 0.9], [0, 0.4]]), '#a9673c', { scale: [1.3, 1, 0.7] }), 0.6, 0, 0.7); const rod = t.add(M(G.pill(0.04, 3), '#6d4327', { rot: [0, 0, 1] }), -1.2, 2.4, 0.9); gy.arm('L', 1.4); await t.say('g1');
    let off = 0; for (;;) { const x = await t.dial(50, 5000, 'Offer', 'Offer Gary a salary.', { start: off || 50, tick: y => t.hud(`Offer: $${(Math.round(y) * 1000).toLocaleString('en-US')} a year`) }); off = x; if (x >= 1800) break; gy.mood(x < 700 ? 'bored' : 'smug'); t.hop(rod, 0.3); await t.say(x < 700 ? 'lo' : 'mid'); } gy.mood('happy'); t.fx('cash'); await t.say('g3');
    t.gone(rod); for (const a of t.actors) a.visible = true; t.scenery({ wall: '#9aa7b8', pattern: 'brick', floor: '#6f7587' }); t.music(null); t.scene.children.filter(o => o !== gy && Math.abs(o.position.x - 0.6) < 0.01 && Math.abs(o.position.z - 0.7) < 0.01).forEach(o => t.gone(o)); t.add(v, 0, -0.4, 0); gy.position.set(-2.4, 0, 1.2); await t.say('u2'); gy.look(1, 0); await t.say('g4'); gy.arm('R', 2.4); await t.wait(0.3); gy.arm('R', 1); t.fx('bell'); t.fx('punch'); t.shake(1); t.move(v, { y: 0, rz: 0 }, 0.2, 'back'); t.confetti(30); await t.wait(0.5); p.mood('shock'); await t.say('p3'); gy.mood('smug'); await t.say('g5'); await t.end('The robot now makes Gary’s coffee. Badly.', `GARY: $${(Math.round(off) * 1000).toLocaleString('en-US')}. WRENCH: $9.`);
  },
};

const bill: Toon = {
  id: 'check-please', title: 'Check, Please', series: 'Office Hours', news: N.bill,
  blurb: 'One month of chatting with AI. The waiter has brought the bill. In a wheelbarrow.',
  vo: {
    w1: `brick|snooty waiter|Your check, sir.`,
    z1: `zane|breezy|We only had one month of chat.`,
    w2: `brick|snooty waiter, icy calm, quiet|Four hundred thousand dollars. For saying thank you.`,
    w3: `brick|reading|And one side of reasoning. Extra thinking was your choice, sir.`,
    z2: `zane|swallowing|How much is... all of it?`,
    w4: `brick|savoring it|Five hundred million dollars. Mints are complimentary.`,
    a0: `dale|hurt|I just had the water.`,
    a0w: `brick|snooty waiter, quiet condescending pity|The water, sir, is the expensive part.`,
    a1: `zane|sprinting away|I'm pivoting to outside!`,
    a2: `vinny|thrilled, greedy, very fast|I got this! At a two billion dollar valuation! For the breadsticks!`,
  },
  async play(t) {
    t.scenery({ wall: '#5c3347', pattern: 'curtain', floor: '#3f2a33' }); t.music('lounge'); t.add(table(3.6, '#f4f1e6', 1.1), -1, 0, 0.8); const z = t.add(zane(), -2, 0.1, -0.5).mood('happy'), d = t.add(dale(), 0.2, 0.1, -0.5).mood('ok'), w = t.add(brick(), 3.6, 0, 0.6).mood('bored'); w.look(-1, 0); await t.say('w1'); await t.say('z1'); const items = ['“thanks!” ×400,000', 'reasoning (side)', 'reasoning about that', 'poem, unasked', 'apology ×9M', 'loading spinner', 'corkage']; const rc = t.add(grp(M(G.box(1.5, 1, 0.05, 0.01), '#fffdf2')), 2.1, 4.6, 1.6), L = label('CHECK', { w: 1.4, h: 0.9, border: null }); L.position.z = 0.05; rc.add(L); t.snap(); let n = 0;
    await t.hold('UNROLL THE CHECK', 3.4, 'Keep holding. It keeps going.', { c: YEL, tick: k => { rc.scale.y = 1 + k * 4.5; rc.position.y = 4.6 - k * 2; L.scale.y = 1 / rc.scale.y; const i = Math.min(6, Math.floor(k * 7)); if (i !== n) { n = i; L.set(items[i]); t.fx('type'); } t.hud(`Total: $${Math.round(Math.min(1, k) * 500_000_000).toLocaleString('en-US')}`); } });
    t.hud('Total: $500,000,000'); await t.say('w2'); await t.say('w3'); z.mood('scared'); await t.say('z2'); await t.say('w4'); z.mood('shock'); d.mood('shock'); const c = await t.pick(['Split it', 'Dine and dash', 'Raise a round'], 'How are you paying?');
    if (c === 0) { d.mood('sad'); await t.say('a0'); await t.say('a0w'); d.mood('dead'); t.fx('trombone'); await t.end('Split 50/50. Dale owes his bones.', 'DALE’S HALF: $250,000,000'); }
    else if (c === 1) { const s = t.say('a1'); await t.walk(z, -7, 8); await s; t.fx('glass'); t.fx('boom'); t.shake(1); d.mood('scared'); d.look(1, 0); await t.wait(0.7); w.mood('smug'); await t.end('He left his coat. And Dale.', 'DISHES TO WASH: 500,000,000'); }
    else { const v = t.add(vinny().size(0.9), -6, 1.4, 1.6).mood('crazy'); await t.move(v, { x: -3.6 }, 0.6, 'out'); await t.say('a2'); t.bills(30, 0, 3, 6); t.fx('cash'); await t.end('The restaurant is now worth more than bread.', 'VALUATION: $2 BILLION'); }
  },
};

const entry: Toon = {
  id: 'entry-level', title: 'Entry Level', series: 'Office Hours', news: N.junior,
  blurb: 'He’s fresh out of college. The job wants twenty years of last Tuesday.',
  vo: {
    p1: `pam|warm, unreasonable|It's entry level! You'll just need twenty years' experience with something from last Tuesday.`,
    k1: `guy|hopeful|I just graduated!`,
    p2: `pam|kindly curious|Into what?`,
    g1: `gippy|elated|I applied too! Four hundred times! I'm also the recruiter!`,
    a0: `gippy|cheerful|I learned faster while you were saying that!`,
    a1: `pam|regretful|Free is over budget.`,
    a2: `guy|stiff robot voice, terrible|Great question. I am... a chatbot.`,
    p3: `pam|overjoyed|Finally! Somebody qualified!`,
    k2: `guy|crushed|Then how do I get experience?`,
    p4: `pam|sympathetic|You should have started before you were born.`,
    h1: `hank|gruff, from the doorway|Kid. I'm hiring. It's a wheel. Dental's just a stick.`,
    k3: `guy|robot voice cracking|Beep. Do I get... lunch?`,
    p5: `pam|suspicious|Why would a chatbot want lunch?`,
  },
  async play(t) {
    t.scenery({ wall: '#d6c08a', pattern: 'stripes', floor: '#8a7a6a' }); t.add(desk(3.2), 1.6, 0, 0.9); const p = t.add(pam(), 1.6, 0.2, -0.3).mood('happy'), k = t.add(human({ voice: 'guy', cut: 'mop', hair: '#c9772d', shirt: '#eef4ff', tie: RED, pants: '#3a3a4a' }).size(0.92), -2.6, 0, 0.6).mood('happy'), g = t.add(gippy().size(0.85), 4.7, 0, 1).mood('happy'); k.parts.head?.add(M(G.box(1.2, 0.08, 1.2, 0.02), '#1d2440', { at: [0, 1.12, 0] })); k.look(1, 0); p.look(-1, 0); await t.say('p1'); await t.say('k1', k); await t.say('p2'); await t.say('g1'); t.snap(); const used: number[] = [];
    for (let i = 0; i < 3; i++) { const c = await t.pick(['“I learn fast.”', '“I’ll work for free.”', '“I am a chatbot.”'], 'Help him answer.', { disabled: used }); used.push(c); await t.say('a' + c, c === 2 ? k : undefined); if (c === 2) { k.parts.head?.add(M(G.box(1.1, 0.8, 0.2, 0.05), '#cfd6e0', { at: [0, 0.35, 0.72] }), M(G.ball(0.1), GRN, { at: [-0.25, 0.42, 0.86], glow: 0.6 }), M(G.ball(0.1), GRN, { at: [0.25, 0.42, 0.86], glow: 0.6 })); t.fx('tada'); await t.say('p3'); t.confetti(40); await t.say('k3', k); p.mood('angry'); await t.say('p5'); k.trembling = 1.5; return t.end('He got the job. He can never eat again.', 'SALARY: 12 WATTS'); } k.mood('sad'); if (i === 1) break; }
    await t.say('k2', k); await t.say('p4'); const h = t.add(hank().size(0.8), -7, 0, 1.6).mood('ok'); await t.walk(h, -4.7, 4); await t.say('h1'); k.mood('happy'); k.look(-1, 0); await t.end('He starts Monday. So does his knee.', 'APPLICANTS: 401. HUMANS: 1.');
  },
};

const grading: Toon = {
  id: 'bots-grading-bots', title: 'A-Plus For Effortless', series: 'Office Hours', news: N.grading,
  blurb: 'A robot wrote the essay. A robot graded it. Nobody involved has met a whale.',
  vo: {
    t1: `timmy|confessing|I made my robot write my essay.`,
    d1: `dot|unbothered|I made my robot grade it.`,
    g1: `gippy|presenting|My essay is called Whales: A Journey of Delving!`,
    c1: `clump|deeply moved|A plus. I was changed. I have written you a letter about it.`,
    g2: `gippy|hysterical speed|I've written forty thousand essays! About one whale!`,
    c2: `clump|sobbing with pride|They are all so brave!`,
    t2: `timmy|bored|What do we do now?`,
    d2: `dot|mischievous|You wanna learn something?`,
    a0: `dot|conspiratorial|This is called a marked deck, honey. Never tell your mother.`,
    a1: `timmy|wondering at a paper book|There's no ads in here. Is it broken?`,
    a2: `dot|gleeful|Now hold the wrench and don't tell the principal.`,
    t3: `timmy|delighted|I love school!`,
  },
  async play(t) {
    t.scenery({ wall: '#5f8f6a', pattern: 'panels', floor: '#a97b52' }); const k = t.add(timmy(), -4.6, 0, 1).mood('ok'), d = t.add(dot(), 4.6, 0, 1).mood('ok'); await t.say('t1'); await t.say('d1'); const g = t.add(gippy().size(0.9), -1.9, 6, 0).mood('happy'), c = t.add(clump().size(0.95), 1.9, 6, 0).mood('happy'); t.fx('boing'); t.move(g, { y: 0 }, 0.4, 'back'); await t.move(c, { y: 0 }, 0.5, 'back'); g.look(1, 0); c.look(-1, 0); await t.say('g1'); const fly = (i = 0) => { const e = t.add(sheet(i % 3 ? 'WHALES' : 'A+', 0.8, 1), -1.4, 1.4 + rnd(0.6), 0.9); t.fx('whoosh'); t.move(e, { x: 1.6 }, 0.25).then(() => { t.toss(e, [rnd(-2, 4), rnd(3, 7), rnd(0, 2)], { life: 7, r: 0.05 }); }); }; fly(); await t.wait(0.5); c.mood('sad'); await t.say('c1'); t.snap(); let n = 1;
    const chat = t.wait(1.6).then(() => t.say('g2')); await t.mash('MORE HOMEWORK', 32, 'Assign more. They love it.', { time: 12, decay: 0.6, c: YEL, tick: (_, h) => { if (h) { n += 1250; fly(n); t.hud(`Essays: ${n.toLocaleString('en-US')}   Read by humans: 0`); g.trembling = c.trembling = 1; } } }); await chat; await t.say('c2'); g.trembling = c.trembling = 0;
    t.boom(0, 2, 0.6, 1); t.gib(g, { goo: '#17b9a6', screen: false }); t.gib(c, { goo: '#e2825b', screen: false }); await t.wait(1); await t.say('t2'); await t.say('d2'); await t.walk(d, 1.6, 4); k.mood('happy'); const r = await t.pick(['Card tricks', 'A book', 'Fix the bus'], 'Teach him something.'); if (r === 0) for (let i = 0; i < 5; i++) t.add(sheet(['A', 'A', 'A', 'A', 'A'][i], 0.4, 0.6, '#fff'), 0.2 + i * 0.3, 1.6, 1.8).rotation.z = 0.4 - i * 0.2; if (r === 2) t.fx('bell'); await t.say('a' + r); await t.say('t3'); await t.end('Learning occurred. IT is investigating.', `ESSAYS ABOUT ONE WHALE: ${n.toLocaleString('en-US')}`);
  },
};

const door: Toon = {
  id: 'revolving-door', title: 'The Revolving Door', series: 'Office Hours', news: N.revolving,
  blurb: 'The CEO quit. The CEO’s back. The CEO’s out. You control the door.',
  vo: {
    b1: `brick|breaking news|Breaking! The most valuable man on Earth has quit!`,
    z1: `zane|noble|I'm leaving to spend more time with my money.`,
    b2: `brick|breaking news, faster|Breaking! He's back!`,
    z2: `zane|humbled|I've had four minutes to reflect.`,
    p1: `pam|holding a cake|Do I cut this? Do I freeze it?`,
    b3: `brick|frantic|He's out! He's in! He's... he's stuck!`,
    z3: `zane|dizzy, whooshing past|I have a vision! It's spinning!`,
    w1: `zane|woozy but dignified|I'm back. I never left. Who are you people?`,
    l1: `brick|hushed|And he has left the building. Through the roof.`,
    p2: `pam|decisive|I'm eating the cake.`,
  },
  async play(t) {
    t.scenery({ wall: '#a8b9cc', pattern: 'city', floor: '#7c8296' }); t.music('news'); const b = t.add(brick(), -4.7, 0, 0.8).mood('shock'), p = t.add(pam(), 4.6, 0, 0.8).mood('ok'); const cake = grp(M(G.tube(0.5, 0.5, 0.4), '#fff', { at: [0, 0.2, 0] }), M(G.ball(0.1), RED, { at: [0, 0.45, 0] })); cake.position.set(0, 1.2, 0.9); p.body.add(cake); p.arm('L', 0.8, 0.8); p.arm('R', 0.8, 0.8);
    t.add(M(G.tube(1.9, 1.9, 0.12), '#5a6273'), 0, 0.06, 0); t.add(M(G.tube(2, 2, 0.4), '#5a6273'), 0, 4, 0); const dr = t.add(new Actor('door', '#fff'), 0, 0.1, 0); t.actors = t.actors.filter(a => a !== dr); for (let i = 0; i < 4; i++) dr.add(M(G.box(1.7, 3.6, 0.06, 0.02), '#bfe3ee', { at: [Math.cos(i * 1.571) * 0.9, 1.9, Math.sin(i * 1.571) * 0.9], rot: [0, -i * 1.571, 0], opacity: 0.35, line: 0 })); const z = zane().size(0.8); t.add(z, 0, 0.1, 1); dr.add(z); z.position.set(0.7, 0.05, 0.7); let sp = 0; t.every(dt => { dr.rotation.y += sp * dt; z.rotation.y = -dr.rotation.y; });
    await t.say('b1'); sp = 2; await t.say('z1'); t.snap(); let news = 0; for (let i = 0; i < 3; i++) { sp = 3 + i * 4; const q = await t.timing('STOP THE DOOR', 1.2 - i * 0.25, ['Get him in or out. Pick one.', 'He’s going around again.', 'He’s enjoying this.'][i]); news++; t.hud(`Resignations: ${news}   Returns: ${news}`); if (q > 0.72) { sp = 0; t.fx('squeak'); z.mood('dead'); t.shake(0.6); await t.wait(0.4); await t.say('w1', z); await t.say('p2'); t.fx('chomp'); p.body.remove(cake); return t.end('Employee of the minute.', `STOPPED ON TRY ${i + 1}`); } t.fx('whoosh'); if (i === 0) { await t.say('b2'); await t.say('z2', z); } if (i === 1) { await t.say('p1'); } }
    sp = 22; b.mood('crazy'); await t.say('b3'); await t.say('z3', z); t.fx('up'); t.scene.attach(z); z.dead = true; await t.move(z, { y: 12, rz: 9 }, 0.8, 'in'); t.boom(0, 4.4, 0, 1); sp = 1; await t.say('l1'); await t.say('p2'); t.fx('chomp'); p.body.remove(cake); await t.end('The board has named the door as CEO.', 'STOCK: UP 9%');
  },
};

void extra; void BLU; void sign;
export default [tokens, deleter, gary, bill, entry, grading, door];
