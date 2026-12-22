// Three dozen eggs. If you are reading this to find them: that counts as finding them, but only morally.
import { mods } from './engine/mods';
import { loadPack, music, resume, sfx, speak } from './engine/sfx';
import type { Pack } from './engine/sfx';
import { LOBBY } from './secret/lines';
import { basket, calm, face, h, pageGoo, rain } from './ui';

export const EGGS: [id: string, name: string, hint: string][] = [
  ['hank', 'On break', 'There’s a hamster in the kitchen. He’s on break. Fix that.'],
  ['blend', 'Great question', 'A robot is sitting in an appliance. The appliance works.'],
  ['clump', 'Constitutional', 'Somebody orange has concerns.'],
  ['toast', 'Take the toast', 'It just wants one person to want toast. Ask three times.'],
  ['fridge', 'Cold storage', 'The big blue one has been keeping records.'],
  ['bear', 'It lives up there', 'Check on top of the microwave. Don’t make eye contact.'],
  ['dot', 'Cookie monster', 'Grandma baked. They’re not for you.'],
  ['phone', 'Please hold', 'Someone has been waiting 27 years for you to pick up.'],
  ['vinny', 'Term sheet', 'Something in a vest is buzzing around. You have a hand.'],
  ['window', 'Snow day', 'It’s snowing out there. It could be snowing in here.'],
  ['tile', 'The cloud', 'One piece of the kitchen wall isn’t trying very hard.'],
  ['bulb', 'Lights out', 'Christmas lights are glass. Glass is a suggestion. Pop five.'],
  ['letters', 'Off brand', 'The logo has eleven letters. All of them can be hit.'],
  ['konami', 'Seed-round heads', 'Up, up, down, down. You know the rest. You’re old.'],
  ['dnp', 'We told you', 'There’s a button at the bottom. It has instructions. Ignore them, repeatedly.'],
  ['idle', 'Proof of life', 'On the front page, do nothing for a minute. You’ve trained for this.'],
  ['counter', 'Organic traffic', 'Our visitor counter is at 1. That’s sad. Juke it.'],
  ['frog', 'The old act', 'Type the animal that was in the blender first.'],
  ['berry', 'How many R’s', 'Type a fruit that AI can’t spell.'],
  ['agi', 'It’s here', 'Type three letters every CEO says are 18 months away.'],
  ['sudo', 'Reported', 'Type the word that makes a computer do what you say.'],
  ['hey', 'What!', 'Type the hamster’s name. He can hear you.'],
  ['josh', 'Out to lunch', 'Type the name of the guy responsible.'],
  ['sky', 'Never heard of him', 'Type the name of the AI from that movie with the sunglasses.'],
  ['snow', 'Forecast', 'Type what’s outside the window.'],
  ['party', 'Series A', 'Type what they do with the money.'],
  ['fart', 'The classics', 'Type the funniest word in the English language. You know it.'],
  ['back', 'The other website', 'Leave. Come back. See how that makes him feel.'],
  ['console', 'Dev relations', 'Open the console. There’s a man in there.'],
  ['jab', 'Repeat offender', 'Poke somebody mid-cartoon. Ten times. They have feelings, supposedly.'],
  ['legal', 'Allegedly', 'Captions have a third setting. Our lawyer uses it.'],
  ['lost', 'Hallucinated page', 'Visit a cartoon that doesn’t exist. Make one up. We did.'],
  ['mute', 'It’s not a lamp', 'Turn the sound off and on until somebody yells.'],
  ['hosts', 'Meet the cast', 'Every room has somebody standing in it. Bother all nine.'],
  ['binge', 'Productivity gains', 'Watch ten whole cartoons. On the clock.'],
  ['runner', 'Escaped again', 'Sometimes the hamster makes a run for it. Be faster.'],
];
export const SECRET_AT = 12;
export const unlocked = () => basket.get().length >= SECRET_AT;
const listeners = new Set<() => void>(); export const onEggs = (f: () => void) => { listeners.clear(); listeners.add(f); };

export function egg(id: string) {
  if (!EGGS.some(e => e[0] === id) || !basket.add(id)) return; const n = basket.get().length, i = EGGS.findIndex(e => e[0] === id);
  const t = h('div', { class: 'toast', role: 'status' }, shell(i, true), h('p', {}, h('b', {}, EGGS[i][1]), h('span', {}, `Egg ${n} of ${EGGS.length}`))); document.body.append(t); sfx('pop'); setTimeout(() => t.classList.add('bye'), 3200); setTimeout(() => t.remove(), 3700); listeners.forEach(f => f());
  if (n === SECRET_AT) setTimeout(() => { quip('half'); }, 3800); if (n === EGGS.length) setTimeout(() => { quip('all'); confetti(); }, 3800);
}
export const confetti = () => rain(() => { const e = h('i', { class: 'bit' }); e.style.background = ['#ff4e64', '#ffd23e', '#58ffe0', '#8a4bd6', '#7dff6b'][Math.floor(Math.random() * 5)]; return e; }, 90, 3.4);
const shell = (i: number, on: boolean) => { const e = h('i', { class: 'egg' + (on ? ' on p' + (i % 6) : ''), 'aria-hidden': 'true' }); e.style.setProperty('--h', String((i * 47) % 360)); return e; };

/** The carton in the footer. */
export function carton() {
  const say = h('p', { class: 'hint', 'aria-live': 'polite' }, 'Three dozen eggs are hidden on this site. Point at an empty one for a hint.'), got = basket.get();
  const row = h('div', { class: 'cups' }, ...EGGS.map(([id, name, hint], i) => { const on = got.includes(id), b = h('button', { type: 'button', class: 'cup', 'aria-label': on ? `Egg ${i + 1}: ${name}, found` : `Egg ${i + 1}: not found. Hint` }, shell(i, on)); const show = () => { say.textContent = on ? `No. ${i + 1}: “${name}.” Yours.` : `No. ${i + 1}: ${hint}`; }; b.onpointerenter = b.onfocus = b.onclick = show; return b; }));
  const n = got.length; return h('section', { class: 'carton', 'aria-labelledby': 'eggs' }, h('h2', { id: 'eggs' }, `${n} of ${EGGS.length} eggs`), row, say, n >= EGGS.length ? h('a', { class: 'key', href: '#/certificate' }, 'Collect your certificate') : n >= SECRET_AT ? h('a', { class: 'key', href: '#/toon/the-original' }, 'Visit the frog') : h('p', { class: 'fine' }, `Find ${SECRET_AT} and somebody old would like a word.`));
}

// ---- voices from nowhere
let pack: Pack | Promise<Pack> | null = null, talk: ReturnType<typeof speak> = null, bub: HTMLElement | null = null, live: ((k: string) => Promise<boolean>) | null = null; export const useLobby = (f: typeof live) => { live = f; };
export async function quip(key: string) {
  resume(); if (live && await live(key)) return; const [voice, , text] = LOBBY[key].split('|'); pack = await (pack ??= loadPack('lobby')); talk?.stop(); bub?.remove(); talk = speak(pack, key);
  const b = bub = h('div', { class: 'quip', role: 'status' }, voice !== 'narrator' && voice !== 'robo' && voice !== 'guy' ? h('img', { src: face(voice), alt: '' }) : null, h('p', {}, text)); document.body.append(b); setTimeout(() => { b.classList.add('bye'); setTimeout(() => b.remove(), 400); }, (talk?.dur ?? 1 + text.length * 0.06) * 1000 + 900);
}

// ---- typed words
const WORDS: Record<string, () => void> = {
  frog: () => { void quip('frog'); rain(() => h('img', { src: face('frog'), alt: '' }), 22); }, strawberry: () => { void quip('berry'); pageGoo('#e2231a', 8); }, agi: () => void quip('agi'), sudo: () => void quip('sudo'), hank: () => void quip('hey'), josh: () => void quip('josh'), skynet: () => void quip('sky'),
  snow: () => { sfx('jingle'); rain(() => h('i', { class: 'flake' }), 130, 6); }, fart: () => { sfx('fart'); document.body.animate([0, 1, 2, 3, 4, 5].map(i => ({ transform: `translate(${i % 2 ? 6 : -6}px, ${i % 3 ? 3 : -3}px)` })), { duration: calm ? 0 : 500 }); },
  party: () => { mods.party = !mods.party; document.documentElement.classList.toggle('party', mods.party); music(mods.party ? 'casino' : null); if (mods.party) confetti(); },
};
const IDS: Record<string, string> = { strawberry: 'berry', hank: 'hey', skynet: 'sky' };
let typed = '', idleAt = performance.now(), bored = false; const KON = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' '); let kon = 0;
export function bigheads() { mods.bighead = !mods.bighead; document.documentElement.classList.toggle('bighead', mods.bighead); sfx('up'); if (mods.bighead) void quip('konami'); egg('konami'); }

export function hatch() {
  const poke = () => { idleAt = performance.now(); bored = false; }; for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'] as const) addEventListener(e, poke, { passive: true });
  setInterval(() => { if (!bored && live && !document.hidden && performance.now() - idleAt > 60000) { bored = true; void quip('idle'); egg('idle'); } }, 2000);
  addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    kon = e.key === KON[kon] ? kon + 1 : e.key === KON[0] ? 1 : 0; if (kon === KON.length) { kon = 0; bigheads(); }
    if (e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-12); for (const w in WORDS) if (typed.endsWith(w)) { typed = ''; resume(); WORDS[w](); egg(IDS[w] ?? w); } }
  });
  let left = 0, title = ''; document.addEventListener('visibilitychange', () => { if (document.hidden) { left = performance.now(); title = document.title; document.title = 'Come back. Hank’s crying.'; } else { if (title) document.title = title; if (left && performance.now() - left > 3000) { void quip('back'); egg('back'); } } });
  console.log('%c   (\\___/)\n   ( o_o )   You opened the console.\n   />   <\\   Hank lives in here too.\n\n%cType  josh()  for support. Or  bigheads()  if a phone has no arrow keys.', 'font:700 15px/1.3 monospace;color:#e2231a', 'font:13px sans-serif');
  Object.assign(window, { josh: () => { void quip('josh'); egg('console'); return 'Your ticket is number 8,214,332.'; }, bigheads: () => { bigheads(); return 'Seed round closed.'; } });
  // every so often, somebody makes a run for it
  const run = () => { setTimeout(run, 70000 + Math.random() * 90000); if (document.hidden || document.fullscreenElement) return; const b = h('button', { type: 'button', class: 'runner', 'aria-label': 'Catch the hamster' }, h('img', { src: face('hank'), alt: '' })); document.body.append(b); let caught = false; const a = b.animate(calm ? [{ transform: 'translateX(20vw)' }, { transform: 'translateX(20vw)' }] : [{ transform: 'translateX(-160px)' }, { transform: 'translateX(calc(100vw + 160px))' }], { duration: 6500, fill: 'both' }); a.onfinish = () => { if (!caught) b.remove(); }; b.onclick = () => { if (caught) return; caught = true; a.pause(); resume(); sfx('squeak'); void quip('hank2'); egg('runner'); b.classList.add('got'); setTimeout(() => b.remove(), 2600); }; };
  setTimeout(run, 40000);
}

// ---- do not press
let presses = 0;
export function doNotPress() {
  resume(); sfx('click'); if (presses < 3) { void quip('dnp' + presses++); return; } presses = 0; void quip('dnp3'); egg('dnp'); sfx('boom'); pageGoo('#e2231a', 6); music('sad');
  const parts = [...document.querySelectorAll<HTMLElement>('.card, h1, h2, .host, .chart, .cup, .machine, .dial .key, .about > *, nav > *, .bulb, .tag, footer p, .logo')].filter(e => { const b = e.getBoundingClientRect(); return b.bottom > -innerHeight && b.top < innerHeight * 2; }); const an = parts.map(e => e.animate([{ transform: 'none' }, { transform: `translate(${(Math.random() - 0.5) * 200}px, ${innerHeight * 1.6}px) rotate(${(Math.random() - 0.5) * 220}deg)` }], { duration: calm ? 1 : 900 + Math.random() * 900, delay: calm ? 0 : Math.random() * 1500, easing: 'cubic-bezier(.5,-.2,.9,.5)', fill: 'forwards' }));
  const b = h('button', { type: 'button', class: 'key glue' }, 'Glue it back together'); b.onclick = () => { b.remove(); an.forEach(a => { a.reverse(); a.onfinish = () => a.cancel(); }); music(null); sfx('tada'); void quip('dnp4'); }; setTimeout(() => { document.body.append(b); b.focus({ preventScroll: true }); }, calm ? 100 : 2300);
}
