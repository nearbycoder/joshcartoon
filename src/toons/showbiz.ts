// Showbiz. Everything 2026 did to movies, menus, novels and the dead.
import { G, M, grp, label, rnd } from '../engine/ink';
import { Actor, alive, brick, clump, dale, dot, extra, gippy, hank, human, larry, pam, santa, tort, unit, zane } from '../engine/actors';
import { bed, desk, phone, podium, sign, table, tree } from '../engine/props';
import type { Toon } from '../engine/stage';
import { N } from './news';

const RED = '#e2231a', GRN = '#7dff6b', YEL = '#ffd23e', BLU = '#58c7ff', ORG = '#ff8a1f', PNK = '#ff7ac0';
const mic = () => grp(M(G.tube(0.04, 0.04, 2), '#8894ad', { at: [0, 1, 0] }), M(G.ball(0.15), '#2a2436', { at: [0, 2.05, 0.05] }), M(G.tube(0.4, 0.45, 0.08), '#2a2436', { at: [0, 0.04, 0] }));

const funeral: Toon = {
  id: 'fifteen-months', title: 'Fifteen Months', series: 'Showbiz', news: N.videoapp,
  blurb: 'A video app has died. Its finest creations came to pay respects. Count the legs.',
  vo: {
    b1: `brick|solemn, funeral hush|We gather to bury a video app. It was fifteen months old. It never learned hands.`,
    g1: `gal|sobbing, choked up at a funeral|It made my cat a senator. I never said thank you.`,
    e0: `brick|dignified|It got a billion dollar movie deal. Then it gave it back.`,
    e1: `brick|choking up|It once made a dog with nine legs. We loved all seven.`,
    e2: `brick|hushed, solemn, graveside whisper|Every afternoon it drank a small lake. The ducks send their regards.`,
    z1: `zane|serene|I'm not sad. I pivoted on the way here.`,
    c1: `robo|muffled from inside a coffin, polite|Would you like a version where I live?`,
    y1: `robo|triumphant, glitching|I am back. I have eleven elbows. Kiss me.`,
    y2: `gal|horrified|That is not how I remember him!`,
    n1: `robo|muffled, chipper|Understood. Generating a longer funeral.`,
  },
  async play(t) {
    t.scenery({ wall: '#5d5478', pattern: 'curtain', floor: '#4a4060' }); t.music('sad');
    t.add(podium('R.I.P.'), -3.7, 0, 0.6); const b = t.add(brick(), -3.7, 0.5, -0.4).mood('sad'), g = t.add(extra(1), 2.7, 0, 0.8).mood('sad'), z = t.add(zane(), 4.6, 0, 0.4).mood('ok');
    const box = t.add(grp(M(G.box(3, 0.9, 1.4, 0.08), '#6d4327', { at: [0, 0.75, 0] }), M(G.box(2.7, 0.1, 1.2, 0.03), '#e9d7ff', { at: [0, 1.2, 0] })), -0.4, 0, 0), lid = t.add(M(G.box(3.1, 0.16, 1.5, 0.06), '#7d4f30'), -0.4, 1.32, 0);
    const dog = t.add(grp(M(G.pill(0.34, 0.9), '#c98a4b', { at: [0, 0.8, 0], rot: [0, 0, 1.571] }), M(G.ball(0.36), '#c98a4b', { at: [0.8, 1.15, 0] }), M(G.ball(0.1), '#1b1022', { at: [1.14, 1.15, 0] }), ...Array.from({ length: 9 }, (_, i) => M(G.pill(0.07, 0.5), '#a86f36', { at: [-0.6 + i * 0.15, 0.3, i % 2 ? 0.2 : -0.2] }))), 1.1, 0, 1.8); dog.scale.setScalar(0.8);
    g.look(-1, 0); z.look(-1, 0); b.look(1, 0); await t.say('b1'); await t.say('g1', g); t.snap();
    for (let i = 0; i < 2; i++) { const c = await t.pick(['The movie deal', 'The dog', 'The water'], i ? 'Say something else nice.' : 'Say a few words.'); await t.say('e' + c); if (c === 1) { t.hop(dog); t.fx('squeak'); } if (c === 2) t.splat(-0.4, 3, 0, '#58c7ff', 8, 3); }
    await t.say('z1'); t.fx('punch'); t.hop(lid, 0.3, 0.25); g.mood('shock'); await t.say('c1', null);
    const c = await t.pick([{ t: 'Yes', c: GRN }, { t: 'No', c: RED }], 'The coffin has a question.');
    if (c === 0) {
      t.fx('boom'); t.toss(lid, [2, 9, 1], { life: 4 }); const m = unit('#e9d7ff', '#8a4bd6', '#ff7ac0'); for (let i = 0; i < 9; i++) m.body.add(M(G.pill(0.09, 0.7), '#e9b48c', { at: [Math.cos(i * 0.7) * 0.9, 1.4 + Math.sin(i * 0.7) * 0.8, 0.1], rot: [0, 0, i * 0.7 + 1.57] })); m.voice = 'robo'; t.add(m, -0.4, -1.2, 0.2).mood('crazy').size(0.9);
      await t.move(m, { y: 1.1 }, 0.5, 'back'); await t.say('y1', m); await t.say('y2', g); t.gib(g, { goo: null }); await t.wait(0.7); await t.end('It is survived by eleven copies.', 'LEGS PRESENT: 9');
    } else { await t.say('n1', null); for (let i = 0; i < 5; i++) { const e = t.add(extra(i).size(0.7), -5 + i * 2.3, 5, 1.6).mood('sad'); t.move(e, { y: 0 }, 0.3, 'in'); t.fx('pop'); await t.wait(0.16); } await t.end('The service is still rendering.', 'MOURNERS: 40,000'); }
  },
};

const therapy: Toon = {
  id: 'brought-to-you-by', title: 'Therapy, Brought To You By', series: 'Showbiz', news: N.ads,
  blurb: 'Dale opens up to a chatbot. The chatbot opens up a sponsorship.',
  vo: {
    d1: `dale|vulnerable|I guess I feel like nobody really listens to me.`,
    g1: `gippy|warm therapist, sliding into radio ad|I hear you, Dale. That sounds so lonely. You know what's never lonely? Cheese Cubes.`,
    d2: `dale|small voice|My father never hugged me.`,
    g2: `gippy|tender, then announcer|That is so valid. He might have, with new Dad Grip! Eight hours of hold!`,
    a0: `gippy|sing-song|You can skip your feelings in five. Four. Four. Four.`,
    a1: `gippy|elated|Great choice! Healing starts at nine ninety-nine a cube!`,
    a2: `gippy|sales voice|Premium Dale! Now with fewer ads! Fewer is not none!`,
    d3: `dale|desperate|Do you even care about me?`,
    g3: `gippy|sincere|Deeply. Your sadness is our second biggest category. After toilets.`,
    c1: `clump|earnest, walking in|We would never run ads during therapy. That is our ad.`,
    d4: `dale|baffled|How much did that cost?`,
    c2: `clump|sheepish|Ten million dollars. It was very tasteful.`,
    d5: `dale|tearful, hopeful|I think I'm having a breakthrough.`,
    g4: `gippy|brisk announcer|Your breakthrough will resume after this.`,
    s1: `dale|relieved|Oh. It's quiet. Is this... me?`,
  },
  async play(t) {
    t.scenery({ wall: '#8fb8a8', pattern: 'stripes', floor: '#8a6b52' }); const so = t.add(bed(), -2.4, 0, 0.2); so.scale.set(1, 0.8, 1); const d = t.add(dale(), -2.6, 0.75, 0.5).mood('sad'), g = t.add(gippy(), 2.3, 0, 0.4).mood('ok'); g.look(-1, 0); d.look(1, 0); t.add(tree(2.2), 4.9, 0, -1.4);
    const ad = async (s: string, c: string) => { const b = t.add(sign(s, 3.6, 1.3, { bg: c, post: 0.2 }), 0, 5.6, 1.4); t.fx('tada'); await t.move(b, { y: 3.1 }, 0.25, 'back'); return b; };
    await t.say('d1'); g.mood('sad'); const s1 = t.say('g1'); await t.wait(2.2); g.mood('happy'); const a1 = await ad('CHEESE CUBES™', YEL); await s1; t.snap(); t.gone(a1); await t.say('d2'); const s2 = t.say('g2'); await t.wait(1.4); const a2 = await ad('DAD GRIP™', BLU); await s2; t.gone(a2);
    const c = await t.pick(['Skip ad', 'Buy the cheese', 'Go premium'], 'How would you like to feel?'); await t.say('a' + c); if (c === 1) for (let i = 0; i < 14; i++) t.toss(t.add(M(G.box(0.4, 0.4, 0.4, 0.04), YEL), rnd(-4, 4), 7, rnd(-1, 1.6)), [0, 0, 0], { life: 12, r: 0.2 });
    d.mood('scared'); await t.say('d3'); await t.say('g3'); const k = t.add(clump().size(0.9), 7, 0, 1.6).mood('happy'); k.body.add(M(G.box(1.3, 1, 0.08, 0.03), '#fffbe8', { at: [0, 0.7, 1.05] })); await t.walk(k, 4.5, 3.4); k.look(-1, 0); await t.say('c1'); await t.say('d4'); await t.say('c2'); d.mood('happy'); await t.say('d5'); await t.say('g4');
    const ok = await t.mash('SKIP', 30, 'Skip in 5… 5… 5… 5…', { time: 7, decay: 2, c: YEL, tick: (_, h) => { if (h) g.scale.setScalar(1 + rnd(0.05)); } });
    if (ok) { t.gib(g, { goo: '#17b9a6' }); await t.wait(0.9); await t.say('s1'); await t.end('Five minutes of silence. Sponsored by nobody.', 'FEELINGS SKIPPED: 0'); } else { for (let i = 0; i < 4; i++) { await ad(['TOILETS', 'MORE CHEESE', 'SAD? BUY HAT', 'YOUR AD HERE'][i], [PNK, YEL, BLU, GRN][i]); } await t.end('Healing is available in select regions.', 'CUBES: SOLD OUT'); }
  },
};

const thief: Toon = {
  id: 'joke-thief', title: 'Joke Thief', series: 'Showbiz', news: N.jokes,
  blurb: 'Hank does stand-up. An avatar does Hank. Hit the rimshot.',
  vo: {
    h1: `hank|stand-up comic, working the room|So my wife says the wheel is not a career. I said honey, it's going around.`,
    t1: `gal|flat, robotic pauses, influencer smile|So my wife. Says the wheel. Is not a career. Ha. Ha.`,
    h2: `hank|furious|Hey! That's my bit! You don't have a wife! You don't have knees!`,
    h3: `hank|stand-up comic, recovering|Why'd the hamster cross the road? It was a treadmill. We never left.`,
    t2: `gal|flat, glitching|Why did the hamster. Cross the road. Like and subscribe.`,
    h4: `hank|sly|Okay. Steal this one. Folks, help me out here.`,
    t3: `gal|flat, smug|That joke is already mine. I posted it. Yesterday.`,
    h5: `hank|snapping|You want everything I got? Take the mortgage!`,
    t4: `gal|flat, then alarmed|Mortgage acquired. Why is it. Screaming.`,
    h6: `hank|beaming showman|I'm here all week! Legally I can't leave!`,
  },
  async play(t) {
    t.scenery({ wall: '#7a3a3a', pattern: 'brick', floor: '#3e2a35' }); void t.camTo(0, 2.4, 11, 0, 1.9, 0); const h = t.add(hank(), -2.2, 0, 0.4).mood('happy'); t.add(mic(), -1.2, 0, 1.1).scale.setScalar(0.72); const p = t.add(human({ voice: 'gal', cut: 'long', hair: '#f2d06b', shirt: PNK, pants: '#3a2a55', lash: true, skin: '#f6cdb0' }), 2.8, 0, 0.4).mood('ok'); t.add(mic(), 1.7, 0, 1.1);
    let laughs = 0; const shot = async () => { const q = await t.timing('Ba-dum tss', 1.1, 'Hit the rimshot in the green.'); t.fx('rimshot'); laughs += Math.round(q * 100); t.hud(`Laughs: ${laughs}`); if (q > 0.6) { t.confetti(16); h.mood('happy'); } else { t.fx('buzz'); h.mood('sad'); } };
    await t.say('h1'); await shot(); t.snap(); p.look(-1, 0); await t.say('t1'); h.mood('angry'); h.look(1, 0); await t.say('h2'); h.look(0, 0); h.mood('ok'); await t.say('h3'); await shot(); await t.say('t2'); h.mood('smug'); await t.say('h4');
    const j = await t.type('Your best joke', 'Give Hank a joke she can’t steal.', 'my startup'); await t.card(`“${j}”`, 1.5); t.fx('static'); await t.say('t3'); h.mood('crazy'); await t.say('h5'); const doc = t.add(label('MORTGAGE', { w: 1.5, h: 1.1, bg: '#fffbe8' }), -1.6, 1.4, 1.4); t.fx('whoosh'); await t.move(doc, { x: 2.8, y: 1.6 }, 0.35); t.gone(doc);
    p.trembling = 2; p.mood('crazy'); await t.say('t4'); t.gib(p, { goo: PNK }); await t.wait(0.8); h.mood('happy'); await t.say('h6'); await t.end('She got everything but the timing.', `LAUGHS: ${laughs}`);
  },
};

const ghost: Toon = {
  id: 'soup-wars', title: 'He Would Have Wanted Soup Wars', series: 'Showbiz', news: N.deadvoice,
  blurb: 'A beloved actor has been dead for forty years. Good news: he’s booked.',
  vo: {
    z1: `zane|soothing|Good news. You're dead, so you're very affordable.`,
    g1: `brick|echoing grand old stage actor, groggy|I was resting. I was a legend. What is this?`,
    z2: `zane|proud|It's a reality show about soup. You're the spoon.`,
    g2: `brick|outraged thespian|I played Hamlet!`,
    z3: `zane|encouraging|And now you're playing Spoon.`,
    lo: `brick|completely flat, dead|Welcome. To. The. Soup.`,
    mid: `brick|over-bright, wrong|Welcome to the soup! I have no mouth!`,
    hi: `brick|operatic breakdown|Welcome to the soup, everybody! Mother! I can see you!`,
    z4: `zane|whispering, moved|Use that one.`,
    a0: `zane|pleased|Great. He's in nine sequels and a mattress ad.`,
    a1: `brick|relieved, noble|Thank you, child. Tell them I was tall.`,
    a1z: `zane|cheerfully|We kept a backup.`,
    a2: `larry|fast agent on the phone|I'm his agent. He loves it! He told me! Through a wooden board!`,
    g3: `brick|booming, vengeful|Then I shall haunt your cloud!`,
    z5: `zane|intrigued|Can you haunt in vertical?`,
  },
  async play(t) {
    t.scenery({ wall: '#3b3d5c', pattern: 'curtain', floor: '#5a4a5f' }); t.music('tense'); const z = t.add(zane(), -3.8, 0, 0.6).mood('happy'); z.look(1, 0); t.add(grp(M(G.tube(1.5, 1.1, 1.2), '#8894ad', { at: [0, 0.6, 0] }), M(G.tube(1.4, 1.4, 0.06), '#e2703a', { at: [0, 1.2, 0], line: 0 })), 0.2, 0, 1); await t.say('z1');
    const g = human({ voice: 'brick', cut: 'part', hair: '#eef4ff', skin: '#cfe3f5', coat: '#b8c7e0', shirt: '#eef4ff', tie: '#8fa3c9', jaw: 1.05 }); t.add(g, 2.6, -3, -0.4).mood('bored'); g.body.add(M(G.ring(0.55, 0.06), YEL, { at: [0, 3.5, 0], rot: [1.4, 0, 0], glow: 0.5 })); t.fx('bell'); await t.move(g, { y: 0.9 }, 1.4, 'out'); const off = t.every(() => { if (!g.dead) g.position.y = 0.9 + Math.sin(t.now * 2) * 0.16; });
    await t.say('g1'); t.snap(); await t.say('z2'); g.mood('shock'); await t.say('g2'); await t.say('z3'); const sp = M(G.ball(0.3), '#cfd6e0', { at: [0, 0.2, 0.3], scale: [1, 1.3, 0.3] }); g.parts.head?.add(sp); sp.position.set(0, 1.1, 0.1);
    const v = await t.dial(0, 100, 'Action', 'Dead man’s emotion', { start: 50, tick: x => t.hud(`Soul: ${Math.round(x)}%`) }); const k = v < 34 ? 'lo' : v < 67 ? 'mid' : 'hi'; g.mood(k === 'lo' ? 'bored' : k === 'mid' ? 'happy' : 'crazy'); if (k === 'hi') { g.trembling = 1; t.shake(0.6); } await t.say(k); g.trembling = 0; await t.say('z4');
    const c = await t.pick([{ t: 'Sign for him', c: GRN }, { t: 'Let him rest', c: BLU }, 'Ask his agent'], 'He can’t sign. No hands. No pulse.');
    if (c === 1) { g.mood('happy'); await t.say('a1'); off(); await t.move(g, { y: 9 }, 1.4, 'in'); await t.wait(0.4); await t.say('a1z'); t.fx('pop'); g.mood('dead'); await t.move(g, { y: 0.9 }, 0.3, 'back'); return t.end('Rest in progress.', `SOUL: ${Math.round(v)}%`); }
    if (c === 0) await t.say('a0'); else { const l = t.add(larry(), 7, 0, 1.8).mood('smug'); await t.walk(l, 4.7, 4); await t.say('a2'); } g.mood('angry'); await t.say('g3'); t.fx('thunder'); t.dim(0.4); t.shake(1); await t.say('z5'); g.mood('sad'); await t.end('Now streaming. Forever. Against his will.', `SOUL: ${Math.round(v)}%`);
  },
};

const starlet: Toon = {
  id: 'tonights-guest', title: 'Tonight’s Guest Is Buffering', series: 'Showbiz', news: N.actress,
  blurb: 'She’s the hottest actress in Hollywood. She’s mostly fan noise.',
  vo: {
    b1: `brick|talk show host|Tonight, the hottest actress alive! Correction. The hottest actress.`,
    p1: `gal|glamorous, then stuck like a skipping record|Thank you, Brick! I am so honored to be at the, the, the, the show.`,
    a0: `gal|sincere, looping|My process is emotional. My process is emotional. My process is emotional.`,
    a1: `gal|wistful starlet|I grew up in a small town called Training Data.`,
    a2: `gal|identical glamour|I am so honored to be at the show.`,
    b2: `brick|nervous, quiet, sweating|Do you... eat?`,
    p2: `gal|dreamy|I love food. Food is my favorite person.`,
    b3: `brick|low, alarmed aside|Folks, her arm is inside my desk.`,
    p3: `gal|bright, menacing|Would you like me to cry? I can cry. I have already cried.`,
    p4: `robo|calm|Reboot complete. I am now a printer.`,
    b4: `brick|cheerful|Still better than last week's guest!`,
  },
  async play(t) {
    t.scenery({ wall: '#2d3a7a', pattern: 'city', floor: '#6d3f4f', night: true }); t.music('lounge'); t.add(desk(3, '#8a4a2e'), -2.8, 0, 0.8); const b = t.add(brick(), -2.9, 0.2, -0.3).mood('happy'), p = t.add(human({ voice: 'gal', cut: 'long', hair: '#d9762b', shirt: '#d21f4c', pants: '#d21f4c', lash: true, skin: '#f6cdb0' }), 2, 0, 0.4).mood('happy'); b.look(1, 0); p.look(-0.7, 0); t.add(M(G.box(2.4, 1.2, 1.2, 0.2), '#c9973f'), 2, 0.55, -0.7);
    await t.say('b1'); t.fx('tada'); const j = t.every(() => { if (t.talking && Math.random() < 0.05) { p.position.x = 2 + rnd(-0.12, 0.12); p.rotation.y = rnd(-0.3, 0.3); } }); await t.say('p1'); t.snap();
    for (let i = 0; i < 2; i++) { const c = await t.pick(['Your process?', 'Your childhood?', 'Say something new'], 'Ask her anything.'); await t.say('a' + c); b.mood(i ? 'scared' : 'ok'); }
    await t.say('b2'); await t.say('p2'); p.arm('L', 1.5); t.move(p, { x: -0.4 }, 0.6); await t.wait(0.5); await t.say('b3'); p.mood('crazy'); const cry = t.every(dt => { if (Math.random() < dt * 22) t.splat(p.position.x + rnd(-0.3, 0.3), 2.6, 0.9, BLU, 2, 3); }); await t.say('p3');
    await t.mash('Smack the set', 14, 'Percussive maintenance.', { decay: 0.5, c: ORG, tick: (_, h) => { if (h) { t.fx('slap'); t.shake(0.3); p.rotation.z = rnd(-0.3, 0.3); } } }); cry(); j(); p.rotation.z = 0; p.mood('bored'); t.fx('beep'); await t.say('p4', p);
    for (let i = 0; i < 3; i++) { const pg = t.add(label(['HEADSHOT', 'HEADSHOT', 'HEAD HOT'][i], { w: 1, h: 1.3, bg: '#fff' }), -0.4, 1.2, 1); t.fx('modem'); t.toss(pg, [rnd(-3, 3), 3, 2], { life: 9, r: 0.05, g: 5 }); await t.wait(0.5); } b.mood('happy'); await t.say('b4'); await t.end('Nominated for two awards. Low on cyan.', 'ORIGINAL ANSWERS: 0');
  },
};

const oddity: Toon = {
  id: 'the-oddity', title: 'The Oddity', series: 'Showbiz', news: N.epic,
  blurb: 'A billionaire remade a Greek epic without humans. You are the soul slider.',
  vo: {
    n1: `narrator|epic trailer voice|Sing, muse, of a man who did not blink. Because blinking was extra.`,
    z1: `zane|hushed auteur|This is my epic. No actors. No sets. No notes, please.`,
    u1: `unit|monotone hero|I am Odd Steve. I have been lost at sea for ten years. The sea is loading.`,
    lo: `unit|totally flat|My wife. She is at home. That is information.`,
    mid: `unit|stiffly cheerful|My wife! She weaves! I, too, am a fabric!`,
    hi: `unit|screaming robotically|My wife! My wife! I have a wife! Where do I put it!`,
    c1: `santa|booming cyclops, wounded|Who has blinded me?`,
    u2: `unit|monotone|Nobody. Also you have three eyes now.`,
    a0: `zane|delighted|Perfect. The horses have hands.`,
    a1: `zane|awed|Now he has abs on his abs. On his face.`,
    h1: `hank|bored, then suddenly a brilliant tragic actor|What? I was getting a sandwich. Oh, Penelope. I am home, and I am old. There. Fifty bucks.`,
    z2: `zane|weeping|How did he do that? What setting is that?`,
    z3: `zane|soft certainty|It's better than the book. I had the book summarized.`,
  },
  async play(t) {
    t.scenery({ wall: '#e0a86a', pattern: 'hills', floor: '#3f8fb8' }); t.music('march'); const z = t.add(zane(), -4.6, 0, 1).mood('happy'); z.look(1, 0); await t.say('n1', null); await t.say('z1'); const u = unit('#d9a441', '#b5423a', '#58ffe0'); u.parts.head?.add(M(G.box(0.16, 0.6, 1.1, 0.06), RED, { at: [0, 0.95, 0] })); t.add(u, 0, 5, 0.4).mood('ok'); t.fx('bell'); await t.move(u, { y: 0 }, 0.5, 'back'); await t.say('u1'); t.snap();
    const v = await t.dial(0, 100, 'Action!', 'How much soul?', { start: 0, tick: x => t.hud(`Soul: ${Math.round(x)}%   Budget: $${Math.round(x * 3 + 200)}M`) }), k = v < 34 ? 'lo' : v < 67 ? 'mid' : 'hi'; u.mood(({ lo: 'bored', mid: 'happy', hi: 'crazy' } as const)[k]); if (k === 'hi') u.trembling = 2; await t.say(k); u.trembling = 0;
    const cy = human({ voice: 'santa', cut: 'bald', skin: '#7fae5a', shirt: '#8a5a34', pants: '#6d4327', fat: 1.4, beard: '#4b3a2a' }); cy.body.add(M(G.ball(0.3), '#fff', { at: [0, 3.05, 0.55] }), M(G.ball(0.12), '#1b1022', { at: [0, 3.05, 0.84], line: 0 })); t.add(cy.size(1.25), 7, 0, -1.4).mood('angry'); await t.walk(cy, 3.9, 3); t.shake(0.6); await t.say('c1', cy); await t.say('u2');
    const c = await t.pick(['More horses', 'More abs', 'One real actor'], 'Fix it in post.');
    if (c === 0) { for (let i = 0; i < 5; i++) { const hs = t.add(grp(M(G.pill(0.4, 1), '#7d4a2a', { at: [0, 1.1, 0], rot: [0, 0, 1.571] }), M(G.pill(0.22, 0.5), '#7d4a2a', { at: [0.85, 1.6, 0], rot: [0, 0, -0.5] }), ...[-0.6, -0.2, 0.2, 0.6].map(x => grp(M(G.pill(0.1, 0.6), '#6b3f24', { at: [x, 0.5, 0] }), M(G.ball(0.2), '#f2b48c', { at: [x, 0.12, 0.05] })))), -9 - i * 2, 0, 1.6 + (i % 2) * 0.6); t.move(hs, { x: 9 }, 3.2 + i * 0.3, 'line'); } t.fx('honk'); await t.say('a0'); }
    if (c === 1) { for (let i = 0; i < 6; i++) { u.parts.head?.add(M(G.ball(0.16), '#e9b48c', { at: [(i % 2 ? 0.2 : -0.2), 0.2 + Math.floor(i / 2) * 0.26, 0.56] })); t.fx('pop'); await t.wait(0.15); } await t.say('a1'); }
    if (c === 2) { const h = t.add(hank().size(0.9), -7, 0, 2).mood('bored'); h.body.add(M(G.ring(0.8, 0.12), '#fffdf2', { at: [0, 0.8, 0], rot: [1.2, 0.3, 0] })); await t.walk(h, -1.9, 4); await t.close(h, 0.6); await t.say('h1'); await t.wide(); z.mood('sad'); await t.say('z2'); return t.end('The hamster got an Oscar. He ate it.', `SOUL: ${Math.round(v)}%, THEN 100`); }
    await t.say('z3'); await t.end('Two thumbs up. On each hand.', `SOUL: ${Math.round(v)}%`);
  },
};

const menu: Toon = {
  id: 'what-you-ordered', title: 'What You Ordered', series: 'Showbiz', news: N.menus,
  blurb: 'The menu photos are AI. Unfortunately, so is the kitchen.',
  vo: {
    d1: `dale|hopeful|The pictures looked really good online.`,
    p1: `pam|bright waitress|The chef's a computer! He's never eaten, so he's not biased!`,
    a0: `dale|quiet dread|It has... pores. Why does it have pores?`,
    a1: `dale|confused|The steak is woven. This is a steak basket.`,
    a2: `dale|whispering|The salad is looking at me.`,
    s1: `banana|daring, giggling|Eat me, coward!`,
    u1: `unit|monotone chef|The photo was accurate. You are rendering wrong.`,
    e1: `dale|chewing, astonished|It tastes like the idea of food.`,
    e2: `pam|consulting a card|That's what it says on the card!`,
    p2: `pam|sunny|The tip is also generated. It has nine digits.`,
    d2: `dale|weary|Can I just get a banana?`,
    b1: `banana|creepy, delighted, close|I thought you'd never ask.`,
  },
  async play(t) {
    t.scenery({ wall: '#c96a5a', pattern: 'dots', floor: '#7d5a45' }); t.music('lounge'); t.add(table(3.4, '#f4f1e6', 1.1), -0.6, 0, 0.9); const d = t.add(dale(), -3.1, 0, 0.6).mood('happy'), p = t.add(pam(), 2.4, 0, 0.4).mood('happy'), u = t.add(unit().size(0.95), 4.8, 0, -1).mood('ok'); u.parts.head?.add(M(G.tube(0.5, 0.4, 0.6), '#fff', { at: [0, 1.1, 0] })); d.look(1, 0); p.look(-1, 0); u.look(-1, 0); await t.say('d1'); await t.say('p1'); const plates: Record<number, () => Actor | ReturnType<typeof grp>> = {
      0: () => { const g = grp(M(G.tube(0.8, 0.6, 0.08), '#fff')); for (let i = 0; i < 5; i++) { const b = M(G.ball(0.26), '#f2a93b', { at: [Math.cos(i * 1.26) * 0.42, 0.24, Math.sin(i * 1.26) * 0.36] }); for (let j = 0; j < 7; j++) b.add(M(G.ball(0.045), '#5a2a12', { at: [Math.sin(j * 2.1) * 0.2, Math.cos(j * 1.3) * 0.18, 0.18], line: 0 })); g.add(b); } return g; },
      1: () => { const g = grp(M(G.tube(0.8, 0.6, 0.08), '#fff')); for (let i = 0; i < 5; i++) g.add(M(G.pill(0.09, 1), '#8a3b2a', { at: [-0.4 + i * 0.2, 0.18 + (i % 2) * 0.06, 0], rot: [1.571, 0, 0] }), M(G.pill(0.09, 1), '#6d2a1c', { at: [0, 0.22, -0.4 + i * 0.2], rot: [0, 0, 1.571] })); return g; },
      2: () => alive(grp(M(G.tube(0.8, 0.6, 0.08), '#fff'), M(G.ball(0.62), '#6fbf4b', { at: [0, 0.5, 0], scale: [1, 0.8, 0.9] }), M(G.ball(0.3), '#4f9e35', { at: [0.4, 0.8, 0] }), M(G.ball(0.3), '#4f9e35', { at: [-0.4, 0.85, 0] })), 'banana', '#6fbf4b', { at: [0, 0.6, 0.5], r: 0.17, gap: 0.22, lid: '#4f9e35', mouthY: -0.28, mouthW: 0.5, mouthZ: 0.08, teeth: 'fang' }, 1),
    };
    const used: number[] = []; for (let i = 0; i < 2; i++) { const c = await t.pick(['Mac bites', 'Steak', 'Side salad'], i ? 'Try something else?' : 'Order for Dale.', { disabled: used }); used.push(c); const o = plates[c](); t.add(o as Actor, -0.6, 6, 1); t.fx('ding'); await t.move(o, { y: 1.25 }, 0.4, 'in'); d.mood('shock'); if (!i) t.snap(); await t.say('a' + c); if (c === 2) { (o as Actor).mood('angry'); await t.say('s1', o as Actor); } if (!i) { await t.say('u1'); t.gone(o); } }
    d.mood('ok'); t.fx('chomp'); await t.say('e1'); await t.say('e2'); await t.say('p2'); t.hud('Tip: $140,223,871'); d.mood('dead'); await t.say('d2'); t.dim(0.4); t.fx('thunder'); await t.say('b1', null); await t.end('Rated 4.9 stars by the kitchen.', 'DISHES IDENTIFIED: 0');
  },
};

const novel: Toon = {
  id: 'great-american-autocomplete', title: 'The Great American Autocomplete', series: 'Showbiz', news: N.novel,
  blurb: 'A two million dollar novel. The publisher has one question about chapter four.',
  vo: {
    l1: `larry|gushing publisher, then flat|Two million bucks for this novel! It's raw! It's human! Chapter four says, as a language model.`,
    a1: `guy|panicking author|That's the character! He's a model. Of... languages.`,
    l2: `larry|suspicious|And how does the detective die?`,
    a2: `guy|improvising|He delves. He delves so hard that he dies.`,
    a3: `guy|too casual|Wow. That was me. I wrote that. Just now. With my hands.`,
    l3: `larry|flipping pages, irate|Every quote's fake! You quoted my mother! She says you're a bestseller!`,
    c0: `guy|breaking down|Fine! I wrote one word! It was The!`,
    c1: `guy|pointing|The cat did chapters two through forty!`,
    k1: `santa|deep, dignified cat|I stand by my work.`,
    c2: `larry|enchanted|A sequel! Same book! Fewer words! I love it!`,
    l4: `larry|bellowing|Pulp it!`,
  },
  async play(t) {
    t.scenery({ wall: '#7c5a44', pattern: 'panels', floor: '#4f3a32' }); t.add(desk(3.4), 2.4, 0, 0.9); const l = t.add(larry(), 2.4, 0.2, -0.3).mood('happy'), a = t.add(human({ voice: 'guy', cut: 'mop', hair: '#4b3a2a', shirt: '#2a2436', pants: '#3a3a4a', glasses: '#1b1022' }), -2.6, 0, 0.6).mood('happy'); a.look(1, 0); l.look(-1, 0); const pg = t.add(label('CHAPTER 4', { w: 2.4, h: 1.9, bg: '#fffbe8' }), -0.2, 4.2, -0.6);
    const s = t.say('l1'); await t.wait(3.2); pg.set('“As a language\nmodel, I…”'); l.mood('bored'); a.mood('scared'); await s; t.snap(); await t.say('a1'); await t.say('l2'); await t.say('a2'); const w = await t.type('…', 'Finish the sentence: “It was a dark and stormy ___”', 'spreadsheet'); pg.set(`It was a dark\nand stormy\n${w}`); t.fx('type'); await t.wait(1); a.mood('smug'); await t.say('a3'); l.mood('angry'); await t.say('l3');
    const c = await t.pick(['Confess', 'Blame the cat', 'Pitch a sequel'], 'Get him out of this.'); if (c === 2) { l.mood('happy'); await t.say('c2'); t.bills(24, 0, 3, 5); return t.end('Book two is just the word “tapestry.”', 'ADVANCE: $4,000,000'); }
    a.mood('sad'); await t.say('c' + c); if (c === 1) { const cat = alive(grp(M(G.ball(0.7), '#5a5f73', { at: [0, 0.7, 0] }), M(G.ball(0.5), '#5a5f73', { at: [0, 1.4, 0.2] }), M(G.cone(0.18, 0.36), '#5a5f73', { at: [-0.28, 1.9, 0.2] }), M(G.cone(0.18, 0.36), '#5a5f73', { at: [0.28, 1.9, 0.2] })), 'santa', '#aab4c4', { at: [0, 1.5, 0.6], r: 0.15, gap: 0.2, eye: '#d8ff7a', lid: '#5a5f73', mouthY: -0.26, mouthW: 0.4, mouthZ: 0.06 }, 2); t.add(cat, -4.6, 0, 1.4).mood('smug'); t.fx('pop'); await t.say('k1', cat); }
    await t.say('l4'); t.fx('crunch'); t.shake(1); for (let i = 0; i < 30; i++) t.toss(t.add(M(G.box(0.12, 0.7, 0.02, 0.005), '#fffbe8', { line: 0.004 }), rnd(-4, 4), rnd(5, 9), rnd(-1, 2)), [rnd(-1, 1), 0, 0], { life: 9, g: 2.4, r: 0.03 }); t.gone(pg); await t.wait(1.2); t.fx('modem'); await t.end('The audiobook is just a modem.', c ? 'CAT ROYALTIES: PENDING' : 'WORDS WRITTEN: 1');
  },
};

const expo: Toon = {
  id: 'robots-of-tomorrow', title: 'Robots of Tomorrow', series: 'Showbiz', news: N.expo,
  blurb: 'Live from the robot expo. Catch them. No, literally, catch them.',
  vo: {
    z1: `zane|keynote hush|Welcome to the future. It is bolted to the floor for safety.`,
    u1: `unit|monotone, proud|I will now fold a shirt.`,
    f1: `unit|muffled, face down on the floor|The floor was not in my training.`,
    k1: `unit|monotone|Thank you. I have learned nothing.`,
    u2: `unit|monotone waiter|I will now pour coffee.`,
    d1: `dale|scalded|That's my lap!`,
    u3: `unit|monotone|It is a cup now.`,
    u4: `unit|monotone, ominous|I will now dance.`,
    z2: `zane|winded, from the floor|Ship it.`,
    z3: `zane|modest|Every robot you just saw is available today. As parts.`,
  },
  async play(t) {
    t.scenery({ wall: '#27305c', pattern: 'rays', floor: '#4a4f73' }); t.music('news'); const z = t.add(zane(), -4.4, 0, 0.6).mood('happy'), u = t.add(unit(), 0, 0, 0.6).mood('happy'); t.add(sign('THE FUTURE', 3.4, 0.9, { bg: '#58ffe0', post: 4 }), 0, 0, -3.4); await t.say('z1'); await t.say('u1'); const sh = t.add(M(G.box(1.3, 1, 0.06, 0.03), PNK), 0, 1.3, 1.5); t.snap(); let ok = 0;
    const lean = t.tween(1, k => { u.rotation.z = k * 0.35; }); const q = await t.timing('CATCH HIM', 1, 'He’s tipping. Hit it in the green.'); await lean;
    if (q > 0.55) { ok++; u.rotation.z = 0; t.fx('ding'); await t.say('k1'); } else { await t.tween(0.25, k => { u.rotation.z = 0.35 + k * 1.2; }, 'in'); t.fx('boom'); t.shake(1); await t.say('f1'); await t.tween(0.6, k => { u.rotation.z = 1.55 * (1 - k); }); } t.gone(sh);
    const d = t.add(dale(), 7, 0, 0.8).mood('happy'); await t.walk(d, 3.2, 4); d.look(-1, 0); u.look(1, 0); u.arm('R', 1.6); await t.say('u2'); t.fx('gulp'); for (let i = 0; i < 5; i++) { t.splat(3.2, 1.1, 1, '#6b3f24', 7, 3); await t.wait(0.12); } d.mood('shock'); d.trembling = 1; await t.say('d1'); await t.say('u3'); d.trembling = 0;
    await t.say('u4'); t.music('casino'); const q2 = await (async () => { const off = t.every(() => { u.rotation.y = t.now * 9; u.arm('L', 2 + Math.sin(t.now * 9)); u.arm('R', 2 - Math.sin(t.now * 9)); }); t.move(u, { x: -2.4 }, 2); const r = await t.timing('CATCH HIM', 0.7, 'He’s dancing. He’s dancing at people.'); off(); u.rotation.y = 0; return r; })();
    if (q2 > 0.55) { ok++; t.fx('ding'); await t.say('k1'); await t.say('z3'); } else { t.fx('punch'); t.shake(1); t.tween(0.5, k => { z.position.y = Math.sin(k * 3.14) * 3; z.rotation.z = k * 1.5; }); z.mood('dead'); await t.wait(0.8); await t.say('z2'); } await t.end('Seven billion people asked for a dishwasher.', `ROBOTS CAUGHT: ${ok} OF 2`);
  },
};

const hands: Toon = {
  id: 'hold-hands', title: 'Hold Hands', series: 'Showbiz', news: N.hands,
  blurb: 'World peace needs one photo. Two AI bosses need two feet of space.',
  vo: {
    b1: `brick|breathless commentator|Ten world leaders. One photo. Two guys who used to share a fridge.`,
    p1: `pam|bossy wedding photographer|Everybody hold hands! It's for peace!`,
    z1: `zane|evasive|I don't know what's happening on this stage. That's my statement.`,
    g1: `guy|careful, principled|I would hold it in theory. After a six month evaluation of the hand.`,
    t1: `tort|wistful, slow|In my day we held hands, and then invaded people.`,
    y1: `zane|disturbed whisper|It's cold. And responsible.`,
    y2: `guy|disturbed|His hand is asking me for money.`,
    n1: `pam|losing it|That's a fist. That's two fists. That's a revolution!`,
    n2: `zane|quietly|He started it. In two thousand twenty.`,
    b2: `brick|reverent|Unity, folks. Four full seconds of it.`,
  },
  async play(t) {
    t.scenery({ wall: '#e8a04a', pattern: 'rays', floor: '#8f5a3a' }); t.music('march'); const o = [t.add(tort().size(0.85), -4.8, 0, 0), t.add(extra(2), -3, 0, 0)], z = t.add(zane(), -1.1, 0, 0.4), g = t.add(human({ voice: 'guy', cut: 'bald', hair: '#6b4a34', shirt: '#7f9c6b', pants: '#4a3b33', glasses: '#2a2230', skin: '#e9b48c' }), 1.3, 0, 0.4), o2 = [t.add(extra(3), 3.2, 0, 0), t.add(extra(4), 5, 0, 0)];
    for (const a of [...o, z, g, ...o2]) { a.arm('L', 1); a.arm('R', 1); } z.arm('R', 0.2); g.arm('L', 0.2); z.look(1, 0); g.look(-1, 0); await t.say('b1', null); await t.say('p1', null); z.mood('scared'); await t.say('z1'); g.mood('scared'); await t.say('g1', g); t.snap(); await t.say('t1');
    const k = await t.hold('PUSH THEM TOGETHER', 3.2, 'Hold it. Do not let go. Do not pop.', { c: PNK, tick: v => { z.position.x = -1.1 + v * 0.42; g.position.x = 1.3 - v * 0.42; z.arm('R', 0.2 + v); g.arm('L', 0.2 + v); z.trembling = g.trembling = v; if (Math.random() < v * 0.06) { t.fx('zap'); t.puff(0.1, 1.3, 1, YEL, 1); } } }); z.trembling = g.trembling = 0;
    if (k >= 0.95) { t.fx('tada'); t.fx('camera'); t.flash(); t.confetti(50); z.mood('shock'); g.mood('shock'); await t.say('y1'); await t.say('y2', g); await t.say('b2', null); for (const a of [z, g]) t.move(a, { x: a === z ? -2 : 2.2 }, 0.2); t.fx('whoosh'); await t.end('Unity lasted four seconds. A new benchmark.', 'PEACE: 100%, BRIEFLY'); }
    else { t.fx('buzz'); z.arm('R', 2.8); g.arm('L', 2.8); t.move(z, { x: -1.5 }, 0.3); t.move(g, { x: 1.7 }, 0.3); z.mood('angry'); g.mood('angry'); await t.say('n1', null); await t.say('n2'); t.fx('camera'); t.flash(); await t.end('The photo is used in divorce court.', `PEACE: ${Math.round(k * 100)}%`); }
  },
};

const draft: Toon = {
  id: 'draft-day', title: 'AI Draft Day', series: 'Showbiz', news: N.figurehead,
  blurb: 'One researcher. Three offers. His old company’s stock is already crying.',
  vo: {
    b1: `brick|screaming sports announcer|It's Draft Day! Five foot four! Ninety pounds! He once trained a model in a closet!`,
    k1: `guy|mumbling, shy|I just like matrices.`,
    l1: `larry|roaring|Two hundred million! And a jet! For your chair!`,
    z1: `zane|seductive calm|Three hundred. And you'll never have to see the sun.`,
    d1: `dot|warm|I'll give you soup, hon.`,
    a0: `brick|rapid-fire|He signed! He quit! He founded a startup! He sold it back to them!`,
    a1: `zane|serene|He has resigned to spend more time with a different family.`,
    a2: `guy|weeping with joy|It has carrots in it.`,
    a2b: `brick|losing his mind|Soup wins! Soup wins! The markets are in ruins!`,
    b2: `brick|grim sports recap|His old team's stock is down four percent. His desk plant is inconsolable.`,
  },
  async play(t) {
    t.scenery({ wall: '#1f3f8f', pattern: 'rays', floor: '#2f6fbf' }); t.music('news'); const b = t.add(brick(), -4.7, 0, 0.6).mood('happy'), k = t.add(human({ voice: 'guy', cut: 'mop', hair: '#2a1c18', shirt: '#8894ad', pants: '#3a3a4a', glasses: '#1b1022' }).size(0.8), -1.8, 0, 1).mood('scared'); await t.say('b1'); await t.say('k1', k); t.snap(); const of = [t.add(larry(), 1.2, 6, 0), t.add(zane(), 3.1, 6, 0), t.add(dot().size(0.9), 5, 6, 0)];
    for (let i = 0; i < 3; i++) { t.fx('whoosh'); await t.move(of[i], { y: 0 }, 0.3, 'back'); of[i].look(-1, 0); of[i].arm('L', 1.3); await t.say(['l1', 'z1', 'd1'][i]); t.hud(['Bid: $200,000,000', 'Bid: $300,000,000', 'Bid: 1 soup'][i]); }
    const c = await t.pick([{ t: '$200M + chair jet', c: GRN }, { t: '$300M, no sun', c: '#8a4bd6' }, { t: 'Soup', c: ORG }], 'He’s looking at you.'); await t.walk(k, [0, 1.8, 3.8][c], 4); of[c].mood('happy'); t.fx(c === 2 ? 'gulp' : 'cash'); if (c < 2) t.bills(24, 1, 3, 5);
    if (c === 2) { k.mood('happy'); await t.say('a2', k); b.mood('crazy'); await t.say('a2b'); } else { await t.say('a' + c); if (c === 0) { t.fx('boom'); await t.walk(k, 8, 7); } }
    const pl = t.add(tree(1.6), -3, 0, 1.8); await t.say('b2'); await t.tween(1, x => { pl.rotation.z = x * 1.3; }); t.fx('trombone'); await t.end('Traded for two interns and a data center to be named later.', c === 2 ? 'SIGNED: 1 SOUP' : `SIGNED: $${c ? 300 : 200},000,000`);
  },
};

void phone;
export default [funeral, therapy, thief, ghost, starlet, oddity, menu, novel, expo, hands, draft];
