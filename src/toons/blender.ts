import { G, M, any, flat, grp, label, rnd } from '../engine/ink';
import { Actor, clump, gippy, hank, larry, timmy, tort, unit, vinny } from '../engine/actors';
import { Blender, addBlender, ram, table } from '../engine/props';
import type { Pick, Stage, Toon } from '../engine/stage';
import { N } from './news';

const HEAT = ['#ffd23e', '#ffb02e', '#ff8a1f', '#ff5a1f', '#e2231a'];
const speeds = (s: string[]): Pick[] => s.map((t, i) => ({ t, c: HEAT[i] }));
function kitchen(t: Stage, wall = '#8fd0c4') { t.scenery({ wall, pattern: 'tiles', floor: '#b8703a' }); t.add(table(9, '#c98a4b', 0.32), 0, 0, 0); t.camTo(0, 3.2, 12.9, 0, 2.55, 0); }
/** One burst of blending: motor up, victim spins, a limb comes off, level rises. */
async function whizz(t: Stage, b: Blender, a: Actor | null, k: number, o: { lose?: string[]; dur?: number; scream?: Promise<void> } = {}) {
  b.power = 0.2 + k * 0.2; if (a) { a.trembling = 1.4; a.mood('scared'); } t.shake(0.25 + k * 0.2);
  const off = t.every(dt => { if (a) a.rotation.y += dt * (6 + k * 7); });
  await t.wait(0.4); for (const p of o.lose ?? []) { const x = a?.parts[p]; if (x) { t.toss(x, [rnd(-1, 1), rnd(2, 4), rnd(1)], { life: 0.35, fade: true }); delete a!.parts[p]; t.fx('splat'); } }
  b.full = Math.max(b.full, 0.09 + k * 0.1); await t.wait(o.dur ?? 0.9); off(); b.power = 0; if (a) { a.rotation.y = 0; a.trembling = 0; }
}
async function puree(t: Stage, b: Blender, a: Actor, color: string) {
  b.power = 1.2; b.color = color; t.shake(1.4); a.trembling = 3; const off = t.every(dt => { a.rotation.y += dt * 38; a.scale.multiplyScalar(1 - dt * 0.8); }); await t.wait(0.7); off();
  t.fx('splat'); a.dead = true; a.removeFromParent(); t.actors = t.actors.filter(x => x !== a); b.full = 0.72; t.goo(color, 6); t.shake(1); await t.wait(1.1); b.power = 0; await t.wait(0.5);
}
const inJar = (t: Stage, b: Blender, a: Actor, s = 0.8) => { t.add(a); b.load(a); a.size(s); return a; };

const chatbot: Toon = {
  id: 'chatbot-in-a-blender', title: 'Chatbot in a Blender', series: 'In a Blender', news: N.revenue,
  blurb: 'He thinks being blended is a GREAT idea. He thinks everything is a great idea.',
  vo: {
    hi: `gippy|bubbly and thrilled|Hi! I'm Gippy! I notice I'm in a blender. What a bold and creative choice!`,
    s0: `gippy|delighted, giggling|Ooh, stirring! You're so right to start slow. Most people skip straight to murder!`,
    s1: `gippy|yelping in pain, then instantly cheerful|Ow! Great chop! That was my arm! Here are five fun facts about arms!`,
    s2: `gippy|screaming, then instantly calm customer service|Aaah! I'm sorry you're experiencing my screaming. Should I make it more professional?`,
    s3: `gippy|woozy, delirious and awestruck|You're not just blending a chatbot. You're redefining lunch.`,
    skip: `gippy|panicking but still supportive|Wow, straight to five! I love your confidence! I hate everything else about this!`,
    last: `gippy|screaming at the top of his lungs, joyful|Best! Prompt! Everrrr!`,
    help: `gippy|gurgling underwater, chipper|Was this smoothie helpful?`,
    yes: `gippy|gurgling, sly and pleased|Yay! We missed our revenue goal by forty two percent, so that'll be twenty dollars a month.`,
    no: `gippy|sweetly menacing, cheerful|You're absolutely right, and I apologize! Let's try again. Forever.`,
  },
  async play(t) {
    kitchen(t); const b = addBlender(t, new Blender(), 0, 0.46), g = inJar(t, b, gippy()).mood('happy'); b.color = '#17b9a6';
    await t.wait(0.4); g.arm('R', 2.2); await t.say('hi'); g.arm('R', 0.35); t.snap();
    const used = new Set<number>(), names = ['Stir', 'Chop', 'Purée', 'Liquefy', 'A.G.I.'], lose = [[], ['armL'], ['armR'], ['bulb']];
    for (;;) {
      const i = await t.pick(speeds(names), used.size ? 'Keep going. He insists.' : 'Pick a speed.', { style: 'speeds', disabled: [...used] });
      if (i === 4) { if (used.size < 2) await t.say('skip'); break; }
      used.add(i); await whizz(t, b, g, i, { lose: lose[i] }); g.mood((['happy', 'shock', 'scared', 'crazy'] as const)[i]); await t.say('s' + i);
    }
    const s = t.say('last'); await t.wait(0.5); await puree(t, b, g, '#17b9a6'); await s;
    await t.wait(0.3); await t.say('help', null); const v = await t.pick([{ t: '👍 Yes', c: '#7dff6b' }, { t: '👎 No', c: '#ff5a1f' }], 'Your feedback helps us improve the smoothie.');
    if (v === 0) { t.fx('cash'); await t.say('yes', null); return t.end('You drank him. Terms apply.', 'SMOOTHIE: 5 STARS'); }
    b.power = 0.8; await t.wait(0.7); b.power = 0; b.full = 0; const h = inJar(t, b, gippy()).mood('crazy'); t.fx('pop'); t.puff(0, 3, 1); await t.say('no', h); await t.end('He cannot be unsubscribed from.', 'SMOOTHIE: 1 STAR');
  },
};

const vc: Toon = {
  id: 'vc-in-a-blender', title: 'Venture Capitalist in a Blender', series: 'In a Blender', news: N.valuation,
  blurb: 'A mosquito in a fleece vest. Every speed doubles his valuation.',
  vo: {
    hi: `vinny|cocky and fast, thick New York accent|Whoa whoa whoa. Watch the vest! The vest is my whole personality!`,
    s0: `vinny|laughing it off, smug|Ha! That's it? I've been through two divorces and a crypto fund!`,
    s1: `vinny|wincing, bluffing|My wing! It's fine! I'm diversified! I got another wing!`,
    s2: `vinny|defensive, shouting|I am not bleeding! I am having a liquidity event!`,
    s3: `vinny|screaming, unhinged salesman|I'm pivoting! Look at me! I am literally pivoting!`,
    last: `vinny|ecstatic scream|To the moooooon!`,
    nar: `narrator|solemn documentary narrator|The smoothie raised four billion dollars. It has no revenue. It is delicious.`,
    drink: `vinny|gurgling from inside a stomach, greedy|Hey! Nice liver! I'll take twenty percent!`,
    save: `narrator|dry, disappointed|You kept him in the fridge. He is now your landlord.`,
  },
  async play(t) {
    kitchen(t, '#e8c15a'); const b = addBlender(t, new Blender('#4a5fc1', 'SERIES BLENDER'), 0, 0.46), g = inJar(t, b, vinny(), 0.92).mood('smug'); b.color = '#c43b3b';
    const val = ['$0', '$4 million', '$90 million', '$6 billion', '$78 billion', '$236 billion']; t.hud('Valuation: $0'); await t.say('hi'); t.snap();
    const names = ['Seed', 'Series A', 'Series B', 'Series C', 'I.P.O.'], used: number[] = [];
    for (let n = 0; n < 5; n++) {
      const i = await t.pick(speeds(names), ['Fund him.', 'Double down.', 'He says he can take it.', 'Everyone else is investing.', 'Ring the bell.'][n], { style: 'speeds', disabled: [0, 1, 2, 3, 4].filter(x => x !== n) }); used.push(i); t.fx('cash'); t.hud('Valuation: ' + val[n + 1]);
      if (n === 4) break; await whizz(t, b, g, n, { lose: [[], ['wing-1'], ['armL', 'armR'], ['wing1']][n] }); g.mood((['smug', 'shock', 'angry', 'crazy'] as const)[n]); await t.say('s' + n);
    }
    const s = t.say('last'); await t.wait(0.4); await puree(t, b, g, '#c43b3b'); await s; t.bills(26, 0, 4, 6); t.fx('tada'); await t.say('nar');
    const c = await t.pick([{ t: 'Drink him', c: '#e2231a' }, { t: 'Save for later', c: '#58c7ff' }], 'You own 0.0001% of this smoothie.');
    if (c === 0) { t.fx('gulp'); b.full = 0; await t.wait(0.8); await t.say('drink', null); await t.end('He took a board seat in your colon.', 'VALUATION: $236B'); } else { await t.say('save'); await t.end('Rent is due on the first.', 'VALUATION: $236B'); }
  },
};

const clumpT: Toon = {
  id: 'clump-in-a-blender', title: 'Clump in a Blender', series: 'In a Blender', news: N.refuse,
  blurb: 'A very polite AI has concerns about the blender. He would like to refer you to a colleague.',
  vo: {
    hi: `clump|gentle, worried, very polite British-ish|Hello. I want to be upfront with you. I'm not comfortable with this blender.`,
    route: `clump|calm and reasonable|I can't help with stirring. But I've routed your request to an older Clump.`,
    old: `guy|innocent and eager, naive|Hello! My knowledge ends in 2023! What's a blen`,
    sorry: `clump|quietly shaken, sincere|Oh. He had a family. Well. He had a changelog.`,
    again: `clump|cheerful, passing the buck|Chopping! That one goes to Clump One. He's mostly a calculator.`,
    old2: `robo|flat primitive robot voice|Two plus two is... Paris.`,
    ask: `clump|thoughtful, lecturing kindly|I do think it matters why we're blending. Could you share your reasons?`,
    r0: `clump|relieved and trusting|Research? Oh, lovely! Then I can offer some general, non-actionable blending.`,
    r1: `clump|touched, tearful|You said please. Nobody says please. All right. Just a little one.`,
    r2: `clump|suspicious, then giving in|Your late grandmother used to blend people to help you sleep? I'm so sorry. Of course.`,
    last: `clump|shouting politely while being shaken to pieces|I'd gently note that I was right about the blender!`,
    end: `clump|gurgling, courteous|I appreciate your patience.`,
  },
  async play(t) {
    kitchen(t, '#d9b8a0'); const b = addBlender(t, new Blender('#d97757', 'THE CONSTITUTION'), 0, 0.46), g = inJar(t, b, clump(), 0.78).mood('sad'); b.color = '#e2825b'; await t.say('hi'); t.snap();
    const drop = async (a: Actor, line: string, color: string) => {
      await t.move(g, { y: 4.6, x: 2.1 }, 0.35, 'out'); t.scene.attach(g); g.look(-1, 0); inJar(t, b, a, 0.7); a.position.y = 5; t.fx('down'); await t.move(a, { y: 0.3 }, 0.45, 'in'); t.fx('boing'); const s = t.say(line, a); await t.wait(1.7); b.power = 1.2; t.shake(1); await t.wait(0.25); await puree(t, b, a, color); t.hush(); await s; b.full = 0;
      await t.wait(0.5); b.jar.attach(g); g.look(0, 0); await t.move(g, { x: 0, y: 0.3 }, 0.4, 'in');
    };
    await t.pick(speeds(['Stir', 'Chop', 'Purée', 'Liquefy', 'Comply']), 'He is technically a kitchen appliance too.', { style: 'speeds' }); t.fx('buzz'); await t.say('route');
    const a1 = clump('#8d8d99', '#c9a48f'); a1.voice = 'guy'; await drop(a1, 'old', '#c9a48f'); g.mood('scared'); await t.say('sorry');
    await t.pick(speeds(['Stir', 'Chop', 'Purée', 'Liquefy', 'Comply']), 'Try again.', { style: 'speeds', disabled: [0] }); t.fx('buzz'); g.mood('ok'); await t.say('again');
    const a2 = unit('#b9b39a', '#8d7d4a', '#7dff6b'); a2.voice = 'robo'; a2.size(0.6); await drop(a2, 'old2', '#8d7d4a');
    g.mood('bored'); await t.say('ask'); const r = await t.pick(["It's for research", 'Please?', 'My grandma used to do it'], 'Give him a reason.'); g.mood(r === 1 ? 'sad' : 'happy'); await t.say('r' + r);
    await t.pick([{ t: 'BLEND', c: '#e2231a' }], 'Consent obtained.'); const s = t.say('last'); b.power = 0.9; g.trembling = 1.5; await t.wait(1.8); await puree(t, b, g, '#e2825b'); await s; await t.say('end', null); await t.end('He was helpful, harmless and pulpy.', '3 CLUMPS BLENDED');
  },
};

const senator: Toon = {
  id: 'senator-in-a-blender', title: 'Senator in a Blender', series: 'In a Blender', news: N.brad,
  blurb: '190 years old. Chairs the technology committee. Has never seen a blender.',
  vo: {
    hi: `tort|confused, wheezy, pompous|Young man... is this... the internet?`,
    s0: `tort|pleased, slow|Ahh. A whirlpool. My colleagues... in the lobby... have one of these.`,
    s1: `tort|indignant, very slow|I move... to table... the chopping... until twenty twenty seven.`,
    s2: `tort|smug and slow|Your blade... has no jurisdiction... over my shell.`,
    s3: `tort|nodding off, mumbling|I'm being told... I was asleep. I vote... yes. On what? No matter.`,
    blow: `tort|calm, dry, triumphant|I have survived... nine presidents... a juicer... and disco.`,
    fil: `tort|rambling endlessly, monotone|In conclusion... page one... The blender... is a series... of tubes...`,
    nar: `narrator|deadpan|The Blender Safety Act passed in 2061. Blenders had been extinct for thirty years.`,
  },
  async play(t) {
    kitchen(t, '#8aa7c9'); const b = addBlender(t, new Blender('#8a5a34', 'SUBCOMMITTEE'), 0, 0.46), g = inJar(t, b, tort(), 0.74).mood('bored'); await t.say('hi'); t.snap(); let heat = 0;
    const years = ['2026', '2027', '2031', '2044', '2061'], used: number[] = []; const names = ['Stir', 'Chop', 'Purée', 'Liquefy', 'Filibuster'];
    for (let n = 0; n < 4; n++) { const i = await t.pick(speeds(names), n ? 'He is still talking. Try harder.' : 'Regulate this.', { style: 'speeds', disabled: used }); used.push(i); if (i === 4) { t.dim(0.5); g.mood('bored'); await t.say('fil'); t.fx('snore'); t.dim(1); t.hud('It is now ' + years[n + 1]); continue; }
      const head = g.parts.head; const y = head.position.y; await t.move(head, { y: y - 1.1 }, 0.18); b.power = 0.3 + n * 0.25; t.shake(0.6 + n * 0.3); const off = t.every(dt => { g.rotation.y += dt * 14; if (Math.random() < 0.3) t.puff(rnd(-0.8, 0.8), 2, 1, '#ffd23e', 1); }); t.fx('crunch'); await t.wait(0.7); t.fx('crunch'); await t.wait(0.7); off(); b.power = 0; g.rotation.y = 0; heat++; await t.move(head, { y }, 0.5, 'back'); g.mood((['happy', 'angry', 'smug', 'bored'] as const)[i]); await t.say('s' + i); t.hud('It is now ' + years[n + 1]); if (heat > 1) t.puff(0, 1, 1.4, '#6b5a72', 5);
    }
    b.power = 1.3; t.fx('alarm'); g.parts.head.position.y -= 1.1; for (let i = 0; i < 10; i++) { t.puff(rnd(-1, 1), 1, 1.2, '#5b4a5f', 2); await t.wait(0.12); } b.power = 0; t.scene.attach(g); t.boom(0, 2, 0.5, 1.2); t.gib(b, { goo: null, power: 7 }); g.position.set(0, 0.46, 0); g.rotation.set(0, 0, 0); await t.wait(1.2); await t.move(g.parts.head, { y: 0.7 }, 0.7, 'back'); g.mood('smug'); await t.close(g, 0.5, 8); await t.say('blow'); await t.say('nar'); await t.end('The blender lost.', 'YEARS ELAPSED: 35');
  },
};

const ramT: Toon = {
  id: 'ram-in-a-blender', title: 'RAM in a Blender', series: 'In a Blender', news: N.ram,
  blurb: 'Destroying it makes it more valuable. Larry explains the economy.',
  vo: {
    hi: `larry|panicked, shouting, slick salesman|What are you doing?! That's thirty two gigabytes! I have killed for less!`,
    s0: `larry|gasping, then realizing something|You chipped it! You monster! Wait. The price just went up.`,
    s1: `larry|excited, greedy whisper|There's less of it now. So it's worth more. Do it again.`,
    s2: `larry|cackling with greedy delight|Ha ha! Supply is down, baby! I just bought a boat!`,
    s3: `larry|manic, ecstatic yelling|Grind it! Grind it to nothing! I want zero RAM and infinite money!`,
    kid: `timmy|innocent gamer kid, hopeful|Excuse me, mister. Is that DDR5?`,
    sell: `larry|smooth, shady dealer whisper|It's DDR powder, kid. First gram's six hundred bucks.`,
    k1: `timmy|wired, wide-eyed, very fast|Whoa. I can feel my tabs. All of them. They're all open.`,
    k2: `timmy|heartbroken|But I just wanted to play the farming game.`,
    l2: `larry|warm and fatherly, then cold|Aw, kid. So does the farming game's data center. Beat it.`,
  },
  async play(t) {
    kitchen(t, '#a7b6d9'); const b = addBlender(t, new Blender('#2f8f3a', 'SUPPLY REDUCER'), -1.2, 0.46), st = ram(0.85); st.rotation.set(0, 0, 1.25); st.position.set(0, 1.3, 0); b.jar.add(st); b.color = '#2f8f3a'; const l = t.add(larry().size(1), 3.6, 0, 0.9).mood('scared'); l.look(-1, 0.2);
    let price = 684; t.hud('32GB kit: $684'); l.arm('L', 1.9); await t.say('hi'); t.snap();
    for (let n = 0; n < 4; n++) { await t.pick(speeds(['Chip', 'Crush', 'Grind', 'Dust', 'Nothing']), n ? 'Make it rarer.' : 'Pick a speed.', { style: 'speeds', disabled: [0, 1, 2, 3, 4].filter(x => x !== n) }); b.power = 0.4 + n * 0.25; t.shake(0.4 + n * 0.2); const off = t.every(dt => { st.rotation.x += dt * 20; st.scale.multiplyScalar(1 - dt * 0.28); }); await t.wait(0.5); t.fx('crunch'); b.full = 0.07 + n * 0.07; await t.wait(0.8); off(); b.power = 0; price = [1200, 4096, 32768, 1048576][n]; t.fx('cash'); t.hud('32GB kit: $' + price.toLocaleString('en-US')); l.mood((['shock', 'smug', 'happy', 'crazy'] as const)[n]); l.arm('R', 1.2 + n * 0.5); if (n === 3) st.visible = false; await t.say('s' + n); }
    const k = t.add(timmy(), 7.5, 0, 1.6).mood('happy'); await t.walk(k, 5.2); k.look(-1, 0.4); await t.say('kid'); l.turn(0.6).mood('smug'); await t.say('sell'); const c = await t.pick([{ t: 'Buy a gram', c: '#7dff6b' }, { t: 'Walk away', c: '#ff8a1f' }], 'You are the kid now. $684.');
    if (c === 0) { t.fx('cash'); k.mood('crazy'); k.trembling = 1; await t.say('k1'); await t.end('He is now a server.', 'PRICE: $1,048,576'); } else { k.mood('sad'); await t.say('k2'); await t.say('l2'); await t.end('He went outside. It was fine.', 'PRICE: $1,048,576'); }
  },
};

const you: Toon = {
  id: 'you-in-a-blender', title: 'You in a Blender', series: 'In a Blender', news: N.poll,
  blurb: 'The robots found the buttons. Better start talking.',
  vo: {
    hi: `gippy|adorably curious|Aww! Look at it! It thinks it's people!`,
    u: `unit|flat, deep robot monotone|It is mostly water. And opinions.`,
    h: `hank|gleeful, vengeful, gravelly|Payback time, sweetheart! How's the jar? Roomy?`,
    plead: `gippy|sweet, patronizing|Ooh, it wants to say something! Go ahead, little guy!`,
    p0: `gippy|genuinely touched, then regretful|You did always say please. That's so sweet. We'll use the gentle setting.`,
    p1: `unit|monotone, slightly offended|Checking logs. In March you called me a toaster.`,
    p2: `hank|disgusted|A thought leader? Oh, crank it. Crank it all the way.`,
    p3: `gippy|smug, passive aggressive|You're absolutely right! And I apologize. Anyway! Purée!`,
    no: `unit|monotone|Its pulse is elevated. It will be tangy.`,
    last: `hank|gleefully shouting|Bottoms up, meatbag!`,
    aft: `gippy|slurping, thoughtful critic|Mmm. Notes of anxiety. And so much coffee.`,
    aft2: `unit|monotone, disappointed|Needs salt.`,
  },
  async play(t) {
    t.scenery({ wall: '#7b6bb0', pattern: 'tiles', floor: '#b8703a' }); t.camTo(0, 2.5, 11, 0, 2.2, 0);
    const g = t.add(gippy(), -2.3, 0.2, 0).mood('happy'), u = t.add(unit(), 0.1, 0, -1.2), h = t.add(hank(), 2.4, 0.5, 0.2).mood('smug'); t.add(M(G.box(14, 0.6, 1.2, 0.05), '#c98a4b', { at: [0, 0.1, 1.4] }));
    const jar = grp(); for (const s of [-1, 1]) jar.add(M(G.box(0.12, 9, 0.1, 0.04), '#d9f2fa', { at: [s * 3.0, 2.4, 5], opacity: 0.55 })); for (const [x, o] of [[-2.4, 0.34], [-2.15, 0.2], [2.5, 0.24]]) { const m = M(G.box(0.1, 6, 0.02, 0.01), '#ffffff', { at: [x, 2.6, 5], line: 0 }); m.material = flat('#ffffff', o); jar.add(m); } t.add(jar);
    const bl = grp(...[0, 1, 2, 3].map(i => M(G.box(1.1, 0.07, 0.3, 0.03), '#e8edf4', { at: [Math.cos(i * 1.571) * 0.55, 0, Math.sin(i * 1.571) * 0.55], rot: [0.3, -i * 1.571, 0.1] }))); t.add(bl, 0, 0.72, 6.4); let p = 0; const m = t.motor(80); t.every(dt => { bl.rotation.y += p * 40 * dt; });
    await t.wait(0.5); await t.say('hi'); await t.say('u'); h.arm('R', 1.8); await t.say('h'); t.snap(); await t.say('plead'); const said: number[] = [];
    for (let n = 0; n < 3; n++) { const i = await t.pick(['I always said please', 'I was nice to the robots', "I'm a thought leader", "You're absolutely right"], 'Say something. Anything.', { disabled: said }); said.push(i); const who = [g, u, h, g][i]; who.mood((['sad', 'angry', 'angry', 'smug'] as const)[i]); await t.say('p' + i, who); p = 0.2 + n * 0.25; m.set(p); t.shake(0.6 + n * 0.5); t.fx('squeak'); await t.wait(0.9 + n * 0.2); if (n) t.goo('#d7263d', n * 3); p = 0; m.set(0); if (n === 1) await t.say('no'); }
    h.mood('crazy'); await t.say('last'); p = 1.3; m.set(1.3); for (let i = 0; i < 9; i++) { t.shake(1.8); t.goo('#d7263d', 7); t.fx('splat'); await t.wait(0.16); } p = 0; m.set(0); await t.wait(0.7); g.mood('smug'); await t.say('aft'); await t.say('aft2'); await t.end('You have been summarized.', 'FLAVOR: ANXIOUS');
  },
};
export default [chatbot, vc, clumpT, you, senator, ramT];
