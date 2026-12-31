import '@fontsource/chango/400.css';
import '@fontsource/barlow-semi-condensed/500.css';
import '@fontsource/barlow-semi-condensed/700.css';
import '@fontsource/barlow-semi-condensed/800.css';
import './style.css';
import { NEW, ORIGINAL, SERIES, TOONS } from 'virtual:catalog';
import type { Card } from 'virtual:catalog';
import type { Els, Series, Stage, Toon } from './engine/stage';
import { mods } from './engine/mods';
import { MEDIA, isMuted, loadPack, resume, setMuted, sfx, speak } from './engine/sfx';
import type { Pack } from './engine/sfx';
import { EGGS, SECRET_AT, carton, doNotPress, egg, hatch, onEggs, quip, shout, surprise, unlocked, useLobby } from './eggs';
import type { Lobby } from './lobby';
import { POKES } from './secret/lines';
import { band, breakRoom, clipping, downstairs, holdable, letter, nailed, premiere, replaced, throwable, trick } from './toys';
import { base, basket, calm, drip, face, h, kept, seen, tally, thumb } from './ui';

const app = document.getElementById('app')!, byId = new Map([...TOONS, ORIGINAL].map(t => [t.id, t]));
const fonts = Promise.all(['800 40px "Barlow Semi Condensed"', '40px Chango'].map(f => document.fonts.load(f))).catch(() => {});
const PICKS: [string, string][] = [
  ['chatbot-in-a-blender', 'He thanked me. While it was happening.'], ['renewable-hank', 'My best work. My only work. Pay me.'], ['hold-hands', 'Two grown men. One hand each. Unwatchable.'], ['grandma-vs-the-clone', 'She scares me and I live in a wheel.'], ['pinchy', 'I dated a lobster. This is accurate.'],
  ['cloud-nine', 'Did my own stunts. Lost my own eyebrows.'], ['pull-my-string', 'I shared a dressing room with that bear. No.'], ['toilet-steve', 'A great man. Never washes.'], ['agent-wedding', 'I cried. I was allergic to the cake.'], ['polite-missile', 'I’d vote for it.'],
];
/** Every shelf is a room, and somebody lives in it. */
const ROOMS: Record<Series, { c: string; pat: string; host: string; tag: string }> = {
  'In a Blender': { c: '#e4483b', pat: 'tiles', host: 'gippy', tag: 'Five speeds. Zero regrets. One very positive robot.' },
  'Agents Gone Wild': { c: '#2f6fbf', pat: 'rays', host: 'unit', tag: 'You gave it your password and a goal. That was the mistake.' },
  'House of Tomorrow': { c: '#f0b429', pat: 'stripes', host: 'bear', tag: 'Everything in this home is listening. The bear is also taking notes.' },
  Showbiz: { c: '#7a2f8f', pat: 'drapes', host: 'brick', tag: 'No actors were paid in the making of these pictures.' },
  'Office Hours': { c: '#8ec3b0', pat: 'panels', host: 'pam', tag: 'Your job is safe. It’s the only thing left in the building.' },
  "Press n' Prompt": { c: '#232b52', pat: 'dots', host: 'zane', tag: 'Type something. Regret it immediately.' },
  'Big Money': { c: '#2f8f4a', pat: 'rays', host: 'vinny', tag: 'The numbers are real. The profits are a feeling.' },
  'The Government': { c: '#d8b98a', pat: 'stripes', host: 'tort', tag: 'They will get to this in committee. They will get to all of this.' },
  Slop: { c: '#ff8ec4', pat: 'dots', host: 'banana', tag: 'Hand-fed to your children by nobody in particular.' },
};
const dark = (c: string) => { const [r, g, b] = [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2); return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.3; };
const rooms = Object.fromEntries(SERIES.map(s => [s, TOONS.filter(t => t.series === s)])) as Record<Series, Card[]>;

let stage: Stage | null = null, front: Lobby | null = null, gesture = false;
addEventListener('pointerdown', () => { gesture = true; }, { once: true }); addEventListener('keydown', () => { gesture = true; }, { once: true });

// A picture that didn't arrive just isn't there. No torn paper icons.
addEventListener('error', e => { if (e.target instanceof HTMLImageElement) e.target.style.visibility = 'hidden'; }, true);

// ---- the play code. It comes one shelf at a time, and starts coming as soon as you look interested.
const SHELVES = import.meta.glob<Toon[]>(['./toons/*.ts', '!./toons/index.ts', '!./toons/news.ts'], { import: 'default' }), coming = new Map<string, Promise<[typeof Stage, Toon]>>();
function send(t: Card) {
  let p = coming.get(t.id); if (p) return p; p = Promise.all([import('./engine/stage').then(m => m.Stage), t === ORIGINAL ? import('./secret/frog').then(m => m.ORIGINAL) : SHELVES[`./toons/${t.shelf}.ts`]().then(l => l.find(x => x.id === t.id)!)]);
  coming.set(t.id, p); p.catch(() => coming.delete(t.id)); return p;
}
/** Is the website there at all? If it is and we still can't get a file, this tab is older than the site and wants reloading. */
const awake = () => fetch(`${base}?${Date.now()}`, { method: 'HEAD', cache: 'no-store' }).then(r => r.ok, () => false);

// ---- where you were. Every stop in the history keeps its own place, so Back means back.
history.scrollRestoration = 'manual';
const places = kept<Record<string, [y: number, card?: string]>>('jc-places', {}); let stop = '', homeStop = '', rejoin = false;
const mark = (card?: string) => { if (stop) places.now[stop] = [scrollY, card]; };
addEventListener('scroll', () => mark(), { passive: true }); addEventListener('pagehide', () => places.save());

// ---- the furniture
const LETTERS = [...'JOSH'].map((c, i) => `<text x="${[18, 66, 142, 212][i]}" y="${[84, 76, 86, 78][i]}" transform="rotate(${[-7, 4, -3, 5][i]} ${[40, 100, 170, 245][i]} 60)">${c}</text>`).join('');
const LOGO = `<svg viewBox="0 0 640 126" role="img" aria-label="Josh Cartoon"><g font-family="Chango" font-size="84" fill="#e2231a" stroke="#1b1022" stroke-width="13" stroke-linejoin="round" paint-order="stroke">${LETTERS}</g><g font-family="Chango" font-size="46" fill="#ffd23e" stroke="#1b1022" stroke-width="10" stroke-linejoin="round" paint-order="stroke" transform="rotate(-3 440 70)">${[...'CARTOON'].map((c, i) => `<text x="${[304, 347, 393, 434, 474, 519, 565][i]}" y="84">${c}</text>`).join('')}</g><g fill="#e2231a" stroke="#1b1022" stroke-width="5"><path d="M92 84c0 14-4 22-4 32a9 9 0 0 0 18 0c0-10-3-18-2-32z"/><path d="M238 86c0 9-3 12-3 20a7 7 0 0 0 14 0c0-8-2-11-2-20z"/></g></svg>`;
function logo(home: boolean) {
  const l = h(home ? 'div' : 'a', { class: 'logo', ...(home ? {} : { href: '#/' }) }); l.innerHTML = LOGO; if (!home) return l;
  const hit = new Set<number>(); l.querySelectorAll('text').forEach((t, i) => { t.addEventListener('click', () => { resume(); sfx(i % 2 ? 'boing' : 'squeak'); t.classList.remove('whack'); void t.getBoundingClientRect(); t.classList.add('whack'); hit.add(i); if (hit.size === 11) { egg('letters'); sfx('tada'); } }); }); throwable(l); return l;
}
/** Something you haven't seen, while there still is one. */
const roll = () => { const got = seen.get(), left = TOONS.filter(t => !got.includes(t.id) && !location.hash.endsWith('/' + t.id)), from = left.length ? left : TOONS; location.hash = '#/toon/' + from[Math.floor(Math.random() * from.length)].id; };
const nav = () => h('nav', { 'aria-label': 'Site' }, h('a', { href: '#/', onclick: () => { rejoin = true; again('#/'); } }, 'All cartoons'), h('a', { href: '#/top', onclick: () => again('#/top') }, 'Top 10'), h('a', { href: '#/about' }, 'Who did this'), h('button', { type: 'button', class: 'dice', onclick: roll }, 'Surprise me'));
/** A link to the page you're already on does nothing, so do something. */
const again = (to: string) => { if (location.hash !== to) return; rejoin = false; const e = to === '#/top' ? document.getElementById('top') : null; if (e) e.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); else scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); };
const header = () => h('header', { class: 'top' }, logo(false), nav());
function lights() {
  let popped = 0; const N = innerWidth < 700 ? 11 : 24, row = h('div', { class: 'lights' }, ...Array.from({ length: N }, (_, i) => { const b = h('button', { type: 'button', class: 'bulb', 'aria-label': 'Christmas bulb', tabindex: -1, onclick: () => { resume(); if (b.classList.contains('out')) return; b.classList.add('out'); sfx('glass'); if (++popped === 5) egg('bulb'); } }); b.style.setProperty('--c', ['#ff4e64', '#ffd23e', '#58c7ff', '#7dff6b'][i % 4]); b.style.setProperty('--d', `${(i % 4) * 0.35}s`); b.style.setProperty('--y', `${Math.round(Math.sin(((i + 0.5) / N) * Math.PI * (N > 12 ? 4 : 2)) ** 2 * 26)}px`); return b; })); return row;
}
function card(t: Card, big = false) {
  const strip = h('span', { class: 'strip' }), a = h('a', { class: 'card' + (big ? ' big' : ''), href: '#/toon/' + t.id }, h('span', { class: 'pic' }, h('img', { src: thumb(t.id), alt: '', width: 640, height: 360, loading: 'lazy' }), strip, seen.get().includes(t.id) ? h('span', { class: 'seen' }, 'Seen it') : NEW.has(t.id) && h('span', { class: 'seen new' }, 'New')), h('span', { class: 'words' }, h('strong', {}, t.title), h('span', { class: 'blurb' }, t.blurb)));
  const soon = () => { send(t).catch(() => {}); }; for (const e of ['pointerenter', 'touchstart', 'focus']) a.addEventListener(e, soon, { passive: true }); a.addEventListener('click', () => mark(t.id));
  if (!calm) a.onpointerenter = a.onfocus = () => { if (strip.style.backgroundImage) return; const i = new Image(); i.onload = () => { strip.style.backgroundImage = `url(${i.src})`; a.classList.add('reel'); }; i.src = `${MEDIA}strips/${t.id}.webp`; }; return a;
}
/** A shelf. The long ones keep the back half in a drawer until you ask. */
const opened = kept<Series[]>('jc-drawers', []);
function shelf(s: Series, list: Card[]) {
  const big = list.length % 4, top = list.length > 16 && !opened.now.includes(s) ? 12 - big : list.length, cards = list.map((t, k) => { const c = card(t, k < big); c.hidden = k >= top; return c; }), grid = h('div', { class: 'grid' }, ...cards); if (top === list.length) return [grid];
  const b = h('button', { type: 'button', class: 'key drawer', 'aria-label': `Show the other ${list.length - top} cartoons in ${s}` }, `Show the other ${list.length - top}`); b.onclick = () => { resume(); sfx('whoosh'); opened.now.push(s); opened.save(); cards.forEach((c, k) => { c.hidden = false; if (k >= top && !calm) c.animate([{ opacity: 0, transform: 'translateY(60px) rotate(4deg)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: (k - top) * 28, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' }); }); b.remove(); cards[top].focus({ preventScroll: true }); }; return [grid, b];
}
// ---- the front desk. Dale finds things.
const CAST: Record<string, string> = { tort: 'senator mossback tortoise turtle', unit: 'unit 7 robot', dot: 'grandma granny dot', bear: 'teddy bear', vinny: 'vinny mosquito', hank: 'hank hamster', gippy: 'gippy chatbot', clump: 'clump orange', dale: 'dale office worker', zane: 'zane founder', larry: 'larry salesman', brick: 'brick news anchor', pam: 'pam manager', timmy: 'timmy kid boy', judge: 'judge court', santa: 'santa christmas', banana: 'banana' };
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/[^a-z0-9$]+/g, ' ').trim();
/** Title first, then who's in it, then what it's about, then the news behind it. */
const FILES = TOONS.map(t => ({ t, words: [[8, t.title], [5, t.cast.map(c => CAST[c] ?? '').join(' ')], [3, t.blurb], [2, t.series], [1, t.news[0]]].map(([n, s]) => [n as number, ' ' + plain(s as string)] as const) }));
function dig(q: string) {
  const want = plain(q).split(' ').filter(Boolean); if (!want.length) return [];
  return FILES.map(({ t, words }) => { let sum = 0; for (const w of want) { let best = 0; for (const [n, s] of words) { const i = s.indexOf(' ' + w), whole = i >= 0 && !/[a-z0-9]/.test(s[i + w.length + 1] ?? ''); best = Math.max(best, whole ? n + 0.5 : i >= 0 && w.length > 2 ? n : 0); } if (!best) return { t, sum: 0 }; sum += best; } return { t, sum }; }).filter(x => x.sum).sort((a, b) => b.sum - a.sum).map(x => x.t);
}
/** Nothing matched, so whatever title shares the most letters. It's what the expensive ones do. */
function closest(q: string) { const duo = (s: string) => { const p = plain(s); return new Set(Array.from({ length: Math.max(1, p.length - 1) }, (_, i) => p.slice(i, i + 2))); }, a = duo(q); let best = TOONS[0], top = -1; for (const t of TOONS) { const b = duo(t.title), k = [...a].filter(x => b.has(x)).length * 2 / (a.size + b.size); if (k > top) { top = k; best = t; } } return best; }
const asked = kept('jc-asked', { q: '', n: 8, pick: [] as string[] });
function desk() {
  const HI = 'I know where everything is. Nobody’s ever asked.', say = h('p', { class: 'dale-says', role: 'status' }, HI), out = h('div', { class: 'found' }), i = h('input', { type: 'search', id: 'ask', maxlength: 40, placeholder: 'Hamster. Lawyer. Toilet.', autocomplete: 'off', enterkeyhint: 'search' });
  const show = (say1: string, list: Card[]) => {
    say.textContent = say1; const n = asked.now.n, left = list.length - n, cards = list.slice(0, n).map(t => card(t)); if (!list.length) { out.replaceChildren(); return; }
    out.replaceChildren(h('div', { class: 'grid' + (cards.length < 4 ? ' few' : '') }, ...cards), h('div', { class: 'row' }, left > 0 && h('button', { type: 'button', class: 'key', onclick: () => { resume(); sfx('whoosh'); asked.now.n = n + 24; look(); out.querySelectorAll<HTMLElement>('.card')[n]?.focus({ preventScroll: true }); } }, `Bring me ${Math.min(24, left)} more`), h('button', { type: 'button', class: 'key', onclick: () => { resume(); sfx('click'); i.value = ''; ask(''); i.focus({ preventScroll: true }); } }, 'Put it all back')));
  };
  const look = () => {
    const q = asked.now.q, got = seen.get(), x = q.trim(); for (const [k, b] of Object.entries(keys)) b.setAttribute('aria-pressed', String(q === k)); asked.save();
    if (q === ':new') { const l = TOONS.filter(t => NEW.has(t.id)), un = l.filter(t => !got.includes(t.id)); show(un.length ? `${un.length} just came in. I’m not allowed to watch them.` : 'You’ve seen all the new ones. They were new on the way in.', un.length ? un : l); }
    else if (q === ':left') { const l = TOONS.filter(t => !got.includes(t.id)); show(l.length ? `${l.length} you haven’t seen. No pressure. Some pressure.` : 'You’ve seen every one. I’m so sorry.', l); }
    else if (q === ':dale') { if (!asked.now.pick.length) asked.now.pick = [...TOONS].sort(() => Math.random() - 0.5).slice(0, 4).map(t => t.id); show('These are my favorites. They’ve never asked for my favorites.', asked.now.pick.map(id => byId.get(id)!).filter(Boolean)); }
    else if (plain(x).length < 2) show(HI, []);
    else { const l = dig(x), n = l.length; if (n) show(n === 1 ? 'One. It was at the back.' : n < 9 ? `${n}. I checked twice.` : `${n}. That’s my whole morning.`, l); else show(`Nothing about “${x}.” I brought you this instead. The letters are similar.`, [closest(x)]); }
  };
  const ask = (q: string) => { Object.assign(asked.now, { q, n: 8 }); look(); }, key = (q: string, label: string) => h('button', { type: 'button', class: 'key', 'aria-pressed': 'false', onclick: () => { resume(); sfx('click'); i.value = ''; if (q === ':dale') asked.now.pick = []; ask(asked.now.q === q && q !== ':dale' ? '' : q); } }, label);
  const keys: Record<string, HTMLButtonElement> = { ':new': key(':new', 'The new ones'), ':left': key(':left', 'Ones I haven’t seen'), ':dale': key(':dale', 'Whatever Dale likes') }; let wait = 0; i.oninput = () => { clearTimeout(wait); wait = window.setTimeout(() => ask(i.value), 140); }; i.value = asked.now.q.startsWith(':') ? '' : asked.now.q; look();
  const f = h('form', { role: 'search', onsubmit: (e: Event) => { e.preventDefault(); clearTimeout(wait); resume(); sfx('type'); ask(i.value); shout(i.value); if (matchMedia('(pointer: coarse)').matches) i.blur(); } }, h('label', { for: 'ask' }, 'Ask Dale for a cartoon'), h('div', { class: 'askrow' }, i, h('button', { type: 'submit', class: 'key' }, 'Find it')), h('div', { class: 'chips' }, ...Object.values(keys)));
  return h('section', { class: 'desk', id: 'desk', 'aria-label': 'Find a cartoon' }, h('div', { class: 'booth panels' }, hostOf('dale'), h('div', { class: 'ledge' }, say, f)), out);
}
const bothered = new Set<string>();
function hostOf(who: string) {
  let k = 0; const b = h('button', { type: 'button', class: 'host', 'aria-label': `Poke ${who}` }, h('img', { src: face(who), alt: '', loading: 'lazy', width: 640, height: 640 }));
  b.onclick = () => { resume(); sfx('squeak'); b.classList.remove('ow'); void b.offsetWidth; b.classList.add('ow'); void poke(who, k % (LINES[who] ?? 1), b); trick(who, b, k++); if (b.closest('.room')) bothered.add(who); if (bothered.size === SERIES.length) egg('hosts'); }; return b;
}
/** How many things each of them has to say about being poked. */
const LINES: Record<string, number> = {}; for (const k in POKES) { const who = k.replace(/\d+$/, ''); LINES[who] = (LINES[who] ?? 0) + 1; }
let pokePack: Promise<Pack> | null = null, pokeTalk: ReturnType<typeof speak> = null;
/** Somebody got jabbed. Say so. */
async function poke(voice: string, i: number, at: HTMLElement | null, box?: HTMLElement) {
  const key = voice + i; if (!POKES[key]) return; const p = !navigator.onLine && !pokePack ? null : await (pokePack ??= loadPack('pokes')); if (!p) pokePack = null; pokeTalk?.stop(); pokeTalk = speak(p, key); const b = h('span', { class: 'ouch' }, POKES[key].split('|')[2]); (box ?? at)!.append(b); setTimeout(() => b.remove(), 1700);
}
let visits = 1;
const coffee = () => { const a = h('a', { href: 'https://buymeacoffee.com/nearbycoder', target: '_blank', rel: 'noopener' }); a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline;width:1em;height:1em;vertical-align:-.125em;margin-right:.35em"><path d="M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 10h1a3 3 0 0 1 0 6h-1M8 3v2M13 3v2"/></svg>Buy me a coffee'; return a; };
function footer() {
  const count = h('button', { type: 'button', class: 'odometer', title: 'Our analytics' }, 'Visitors: 1'); count.onclick = () => { resume(); sfx('type'); visits++; count.textContent = `Visitors: ${visits}`; if (visits === 6) { egg('counter'); sfx('cash'); count.textContent = 'Visitors: 8,000,000 (seed deck)'; visits = 0; } };
  const [kennel, odd] = downstairs(), dnp = h('p', {}, 'Do not press'), slot = h('div', { class: 'eggslot' }, carton()); onEggs(() => slot.replaceChildren(carton()));
  return h('footer', {}, h('div', { class: 'wrap' }, kennel, h('div', { class: 'base' }, slot, h('div', { class: 'dnp' }, holdable(h('button', { type: 'button', class: 'redbutton', onclick: doNotPress, 'aria-label': 'Do not press' }), dnp), dnp), odd,
    h('div', { class: 'small' }, h('p', {}, count, ' That’s you. ', h('b', {}, 'Crawlers: 8,214,332.'), ' They liked the bear.'), h('p', {}, 'This is parody. Everyone in it is made up, every company in it is made up, and any resemblance to a real one is a coincidence we worked very hard on. The news is real; we did the wording. An homage to ', h('a', { href: 'https://joecartoon.com', rel: 'noopener' }, 'Joe Cartoon'), ', who put a frog in a blender first. Not affiliated with him.'), h('p', {}, h('a', { href: '#/about' }, 'Who did this'), h('a', { href: 'https://github.com/nearbycoder/joshcartoon', rel: 'noopener' }, 'Steal the source code'), coffee())))));
}

const glass = () => { const s = h('span', { 'aria-hidden': 'true' }); s.innerHTML = '<svg viewBox="0 0 30 30" width="27" height="27"><path d="M18 18l9 9" stroke="#1b1022" stroke-width="7" stroke-linecap="round"/><circle cx="12" cy="12" r="8.5" fill="#fff" stroke="#1b1022" stroke-width="4"/></svg>'; return s; };
/** The kitchen's heavy, so it arrives after the page does. */
async function kitchen(view: HTMLElement, bubble: HTMLElement) {
  let there = false; try { const m = await import('./lobby'); if (!view.isConnected) return; there = true; const f = front = m.lobby(view, bubble, egg); useLobby(k => f.say(k)); (window as any).__lobby = f; }
  catch (e) { if (!view.isConnected) return; console.warn(e); front = null; useLobby(null); const b = h('button', { type: 'button', class: 'key', onclick: async () => { resume(); sfx('punch'); if (await awake()) location.reload(); else b.textContent = 'Nobody’s in. Knock louder.'; } }, 'Knock'); view.replaceChildren(h('div', { class: 'shut' }, h('strong', {}, 'Kitchen closed'), h('p', {}, there ? 'It’s in 3D, and your browser says it doesn’t do 3D. Turn on hardware acceleration, or try another browser.' : 'It didn’t arrive. The internet dropped it on the stairs.'), !there && b)); }
}

// ---- pages
function home() {
  document.title = `Josh Cartoon: ${TOONS.length} stupid cartoons about AI`; const n = seen.get().length;
  const view = h('div', { class: 'view' }), bubble = h('p', { class: 'say', hidden: true, 'aria-live': 'polite' });
  const dial = h('div', { class: 'dial', role: 'navigation', 'aria-label': 'Shelves' }, h('button', { type: 'button', class: 'key find', 'aria-label': 'Find a cartoon', onclick: () => { resume(); sfx('click'); document.getElementById('desk')!.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); document.getElementById('ask')!.focus({ preventScroll: true }); } }, glass()), ...SERIES.map((s, i) => { const b = h('a', { class: 'key', href: '#s' + i, onclick: (e: Event) => { e.preventDefault(); resume(); sfx('click'); document.getElementById('s' + i)!.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } }, s); b.style.setProperty('--k', ROOMS[s].c); if (dark(ROOMS[s].c)) b.classList.add('lit'); return b; }));
  const day = Math.floor(Date.now() / 864e5), tonight = TOONS[(day * 37) % TOONS.length];
  const chart = h('section', { class: 'chart', id: 'top', 'aria-labelledby': 'tt' }, h('h2', { id: 'tt' }, 'Hank’s Top 10'), h('ol', {}, ...PICKS.map(([id, why]) => h('li', {}, h('a', { href: '#/toon/' + id }, h('img', { src: thumb(id), alt: '', width: 96, height: 54, loading: 'lazy' }), h('span', {}, h('strong', {}, byId.get(id)!.title), h('em', {}, `“${why}”`)))))));
  app.replaceChildren(h('section', { class: 'hero' }, h('button', { type: 'button', class: 'key skip', onclick: () => { document.getElementById('desk')!.scrollIntoView(); document.getElementById('ask')!.focus({ preventScroll: true }); } }, 'Skip the kitchen'), view, h('div', { class: 'wall' }, h('div', { class: 'top' }, logo(true), nav()), h('h1', {}, 'We put a chatbot in a blender. It said ', h('i', {}, '“great question.”')), h('p', { class: 'tally' }, n ? `You’ve watched ${Math.min(n, TOONS.length)} of ${TOONS.length}. Your job is worried about you.` : `${TOONS.length} cartoons about what AI did in 2026. `, h('span', {}, 'They all have buttons. So does this kitchen.'))), lights(), bubble), dial,
    h('main', {}, h('section', { class: 'counter' }, h('div', { class: 'wrap' }, desk()), h('div', { class: 'wrap front' }, h('div', { class: 'feature' }, h('h2', {}, 'Tonight’s feature'), card(tonight, true)), chart)),
      ...SERIES.map((s, i) => { const R = ROOMS[s], list = rooms[s], sec = h('section', { class: `room ${R.pat}${dark(R.c) ? ' lit' : ''}`, id: 's' + i }, drip(i ? ROOMS[SERIES[i - 1]].c : '#fbf6e6', i + 3), h('div', { class: 'wrap' }, h('div', { class: 'title' }, h('div', {}, nailed(h('h2', {}, s)), h('p', { class: 'tag' }, R.tag)), hostOf(R.host)), ...shelf(s, list))); sec.style.setProperty('--c', R.c); return sec; })), footer());
  document.body.style.setProperty('--foot', ROOMS[SERIES[SERIES.length - 1]].c); void kitchen(view, bubble);
}
const page = (title: string, ...kids: (Node | string)[]) => { document.title = `${title} | Josh Cartoon`; app.replaceChildren(h('div', { class: 'plain tiles' }, header(), h('main', { class: 'wrap' }, ...kids)), footer()); };
function about() {
  const met = new Set<string>(), p = (...k: (Node | string)[]) => h('p', {}, ...k); const crew: [string, string][] = [['hank', 'Hank. Hamster. Has a mortgage.'], ['gippy', 'Gippy. Chatbot. Would love to help with that.'], ['clump', 'Clump. Has some concerns about this.'], ['vinny', 'Vinny. Mosquito. Invests in blood.'], ['tort', 'Senator Mossback. In office since the telegraph.'], ['unit', 'UNIT-7. $20,000, plus tip.'], ['zane', 'Zane. Serene. Under investigation.'], ['dale', 'Dale. That’s it. Just Dale.'], ['dot', 'Grandma Dot. Armed.'], ['brick', 'Brick. News. Hair.'], ['pam', 'Pam. Your manager. Hi, team!'], ['larry', 'Larry. Whatever you’re buying.']];
  page('Who did this', h('article', { class: 'prose' }, h('h1', {}, 'Who did this'), p('Josh did. In December 2026, with a computer that should have been doing something else.'), p('In 1999 you could go online, press a button, and a frog in a blender would insult you. Then everything got an algorithm. This site is the frog’s revenge.'),
    h('h2', {}, 'How it works'), p('The cartoons are drawn live in your browser with Three.js. Every sound effect and tune is synthesized on the spot. The voices were recorded on one desktop machine with two open-weights voice models, from written descriptions like “a grumpy middle-aged male cartoon hamster, fed up.” Then a third model made everybody sound like themselves in every cartoon. No voice belongs to a real person. The whole thing is ', h('a', { href: 'https://github.com/nearbycoder/joshcartoon' }, 'open source'), ', so now it’s partly your fault.'),
    h('h2', {}, 'Is the news real?'), p('Yes. That’s the problem. Every cartoon is stuck to a true story, nearly all of them from this year. We leave the names of the actual companies out, because they have lawyers and we have a hamster.'), h('h2', {}, 'Was a hamster harmed?'), p('Repeatedly. He’s union.')), h('section', { class: 'crew' }, h('h2', {}, 'The cast'), h('div', {}, ...crew.map(([who, line]) => { const b = hostOf(who); b.addEventListener('click', () => { met.add(who); if (met.size < crew.length || !egg('cast')) return; setTimeout(() => void quip('cast'), 900); sfx('camera'); if (!calm) document.querySelectorAll('.crew .host').forEach((x, i) => x.animate([{ transform: 'none' }, { transform: 'translateY(-60px) rotate(12deg)' }, { transform: 'none' }], { duration: 520, delay: i * 45 })); }); return h('figure', {}, b, h('figcaption', {}, line)); }))));
}
const said = (s = '') => { try { return decodeURIComponent(s); } catch { return s; } };
function lost(what: string) { page('Hallucinated page', h('article', { class: 'prose lost' }, h('img', { src: face('clump'), alt: '', width: 260, height: 260 }), h('div', {}, h('h1', {}, 'This page was hallucinated'), h('p', {}, `“${said(what).slice(0, 40) || 'That'}” sounded so plausible that we linked to it before checking. Clump is very sorry. He’s written you a letter.`), ...letter(said(what).slice(0, 40)), h('p', {}, h('button', { type: 'button', class: 'key', onclick: roll }, 'Show me a real one'))))); egg('lost'); if (gesture) void quip('lost'); }
function certificate() {
  if (basket.get().length < EGGS.length) return forgery(); const name = h('input', { type: 'text', 'aria-label': 'Your name', placeholder: 'Your name, if you still have one', maxlength: 40 });
  page('Certificate of Unemployment', h('article', { class: 'diploma' }, h('h1', {}, 'Certificate of Free Time'), h('p', {}, 'Let it be known that'), name, h('p', {}, `found all ${EGGS.length} eggs on a cartoon website during business hours, and is hereby excused from the economy.`), h('div', { class: 'sign' }, h('img', { src: face('hank'), alt: 'Signed, Hank', width: 150, height: 150 }), h('p', {}, 'Hank', h('br'), 'Dean of Hamsters')), h('button', { type: 'button', class: 'key', onclick: () => print() }, 'Print it. Frame it. Lie about it.')));
}
/** They came for the certificate early. They get a certificate. */
function forgery() {
  const n = basket.get().length; page('Certificate of Attempted Fraud', h('article', { class: 'diploma fraud' }, h('h1', {}, 'Certificate of Attempted Fraud'), h('p', {}, 'Let the record show that'), h('input', { type: 'text', 'aria-label': 'Your name', placeholder: 'the accused', maxlength: 40 }), h('p', {}, `came in here with ${n} of ${EGGS.length} eggs and asked for the diploma anyway. This is not the diploma. This is the other one. It goes on the fridge.`), h('div', { class: 'sign' }, h('img', { src: face('judge'), alt: 'Signed, the judge', width: 150, height: 150 }), h('p', {}, 'The Judge', h('br'), 'Disappointed, but not surprised')), h('div', { class: 'row' }, h('button', { type: 'button', class: 'key', onclick: () => print() }, 'Print it. Show your mother.'), h('a', { class: 'key', href: '#/' }, 'Go find some eggs')))); if (egg('cheat') && gesture) void quip('cheat');
}
function locked() { page('Members only', h('article', { class: 'prose lost' }, h('img', { src: face('frog'), alt: '', width: 260, height: 260, class: 'shade' }), h('div', {}, h('h1', {}, 'He’s not seeing visitors'), h('p', {}, `There’s somebody back here, but he only talks to people who’ve found ${SECRET_AT} eggs. You have ${basket.get().length}. The carton’s at the bottom of the page.`)))); }

/** The title card. Rings, bouncing letters, and whoever runs this shelf coming up through the hole. Click to skip. */
function slate(t: { title: string }, by: string, c: string, who: string) {
  let n = 0; const words = t.title.split(' ').map(w => h('span', { class: 'word' }, ...[...w].map(ch => { const l = h('span', {}, ch); l.style.setProperty('--i', String(n++)); return l; })));
  const star = h('img', { src: face(who), alt: '', width: 640, height: 640 }), el = h('div', { class: 'slate' }, h('div', { class: 'rings' }), h('p', { class: 'by' }, by), h('p', { class: 'name', 'aria-label': t.title }, ...words.flatMap(w => [w, ' '])), star); star.onclick = e => { e.stopPropagation(); resume(); sfx('squeak'); sfx('punch'); egg('slate'); if (calm) return; star.getAnimations().forEach(a => a.finish()); star.animate([{ transform: 'none' }, { transform: 'scale(1.35,.5)', offset: 0.18 }, { transform: 'scale(.8,1.25)', offset: 0.4 }, { transform: 'translateY(8%)', offset: 0.6 }, { transform: 'none' }], 620); }; el.style.setProperty('--c', c); el.style.setProperty('--n', String(n)); if (t.title.length > 26) el.classList.add('long'); return el;
}
async function toonPage(id: string) {
  const t = byId.get(id); if (!t) return lost(id ?? ''); if (t === ORIGINAL && !unlocked()) return locked();
  ((window as any).bloodhog ??= []).push(['capture', 'cartoon_opened', { cartoon: t.id }]); // which one, and nothing about who
  document.title = `${t.title} | Josh Cartoon`; const i = TOONS.indexOf(t), R = ROOMS[t.series], next = TOONS[(i + 1) % TOONS.length], shelfAt = SERIES.indexOf(t.series), row = rooms[t.series], k0 = row.indexOf(t), after = [...row.slice(k0 + 1), ...row.slice(0, Math.max(0, k0))], seenIt = seen.get(), fam = [...after.filter(x => !seenIt.includes(x.id)), ...after.filter(x => seenIt.includes(x.id))].slice(0, 4);
  const host = h('div', { class: 'screen' }), over = h('div', { class: 'over' }), goo = h('canvas', { class: 'goo', 'aria-hidden': 'true' }), caption = h('p', { class: 'caption', hidden: true, 'aria-live': 'polite' }), hud = h('p', { class: 'hud', hidden: true }), deck = h('div', { class: 'deck', role: 'group', 'aria-label': 'Your choices', tabindex: -1 }), prompt = h('p', { class: 'prompt', 'aria-live': 'polite' });
  host.append(goo, hud, caption, over); const els: Els = { host, deck, caption, over, hud, goo, prompt }, curtain = h('div', { class: 'curtain' }); host.append(curtain);
  let said = 0; let toggles = 0; const mute = h('button', { type: 'button', class: 'mini' }, isMuted() ? 'Sound: off' : 'Sound: on'); mute.onclick = () => { setMuted(!isMuted()); mute.textContent = isMuted() ? 'Sound: off' : 'Sound: on'; if (++toggles === 6) { void quip('mute'); egg('mute'); } };
  let mode = mods.legal ? 2 : 0; const cc = h('button', { type: 'button', class: 'mini' }), setcc = () => { host.classList.toggle('nocc', mode === 1); mods.legal = mode === 2; cc.textContent = 'Captions: ' + ['on', 'off', 'legal'][mode]; }; setcc(); cc.onclick = () => { mode = (mode + 1) % 3; setcc(); if (mode === 2) egg('legal'); };
  const box = h('div', { class: 'machine', role: 'group', 'aria-label': `${t.title}, a cartoon`, tabindex: -1 }, h('p', { class: 'plate', 'aria-hidden': 'true' }, 'Pulverizer 9000'), host, h('div', { class: 'panel' }, h('div', { class: 'readout' }, prompt), deck), h('div', { class: 'feet' }, h('button', { type: 'button', class: 'mini', onclick: () => boot(true, true) }, 'Restart'), h('button', { type: 'button', class: 'mini', onclick: () => stage?.hush() }, 'Skip line'), mute, cc, h('button', { type: 'button', class: 'mini', onclick: () => { document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen?.(); } }, 'Big')));
  const [head, url] = t.news, story = () => (url ? h('a', { href: url, target: '_blank', rel: 'noopener' }, head) : h('span', { class: 'unlinked' }, head));
  const set = h('div', { class: `set ${R.pat}${dark(R.c) ? ' lit' : ''}` }, header(), h('main', { class: 'watch' }, h('div', { class: 'tv' }, hostOf(R.host), box), h('div', { class: 'wrap about' }, h('div', {}, h('h1', {}, t.title), h('p', {}, t.blurb)), clipping([h('h2', {}, 'What actually happened'), story()])))); set.style.setProperty('--c', R.c);
  const more = h('section', { class: 'counter more' }, drip(R.c, 11), h('div', { class: 'wrap' }, h('h2', {}, `More from ${t.series}`), h('div', { class: 'grid' }, ...fam.map(x => card(x))), h('a', { class: 'key drawer', href: '#/s' + shelfAt }, `The whole shelf: all ${row.length}`))); app.replaceChildren(set, more, footer()); document.body.style.setProperty('--foot', '#fbf6e6'); send(t).catch(() => {}); keepHold(deck);
  const alive = () => location.hash === '#/toon/' + id && host.isConnected; let jabs = 0, mouse = false; const click = () => { if (host.isConnected) mouse = true; else removeEventListener('pointerdown', click, true); }; addEventListener('pointerdown', click, true);
  let tries = 0, kicks = 0, unplug = () => {};
  /** It didn't arrive, or there's nothing here to draw it with. Never leave a dead player: say so, and give them something to kick. */
  const jam = (flat: boolean) => {
    if (stage) { try { stage.destroy(); } catch {} stage = null; } const off = !navigator.onLine, b = h('button', { type: 'button', class: 'key', onclick: () => void kick() }, 'Kick the machine'); curtain.hidden = false; prompt.textContent = 'Out of order.'; sfx('buzz'); unplug();
    curtain.replaceChildren(h('div', { class: 'jam', role: 'alert' }, h('strong', {}, kicks ? ['Still stuck', 'Ow. Still stuck', 'It’s starting to like it'][Math.min(kicks - 1, 2)] : 'It’s stuck'), h('p', {}, flat ? 'These are in 3D, and your browser says it doesn’t do 3D. Turn on hardware acceleration, or try another browser.' : off ? 'Your internet wandered off while carrying this cartoon. We’ll start as soon as it’s back.' : 'The cartoon got halfway down the pipe and stopped. This happens to all of us.'), b));
    const kick = async () => { resume(); sfx('punch'); kicks++; if (!calm) box.animate([{ transform: 'none' }, { transform: 'translate(-14px,3px) rotate(-1.6deg)' }, { transform: 'translate(9px,0) rotate(1deg)' }, { transform: 'none' }], 320); b.disabled = true; unplug(); if (!flat && !(await send(t!).then(() => true, () => false))) { if (await awake()) { location.reload(); return; } if (alive()) jam(false); return; } if (alive()) void boot(true); };
    if (!flat) { const back = () => { if (alive()) void kick(); else unplug(); }; addEventListener('online', back); unplug = () => { removeEventListener('online', back); unplug = () => {}; }; } if (kicks) b.focus({ preventScroll: true });
  };
  async function boot(now: boolean, again = false) {
    const me = ++tries; unplug(); stage?.destroy(); stage = null; curtain.replaceChildren(); curtain.hidden = false; curtain.style.backgroundImage = `url(${thumb(id)})`; deck.replaceChildren(); prompt.textContent = '';
    if (!now) { const go = h('button', { type: 'button', class: 'play' }, 'Play'); prompt.textContent = 'Press play. Sound on.'; curtain.append(go); await new Promise<void>(r => { go.onclick = () => r(); }); }
    resume(); curtain.replaceChildren(h('p', { class: 'loading' }, 'Hallucinating…')); const kit = await Promise.all([send(t!), loadPack(id), fonts]).catch(() => null); if (!alive() || me !== tries) return; if (!kit) { jam(false); return; }
    const [[Show, film], pack] = kit; let s: Stage; try { s = stage = new Show(film, els, pack); } catch (e) { console.warn(e); jam(true); return; } (window as any).__stage = s; s.onPoke = a => { sfx('squeak'); if (++jabs === 10) egg('jab'); if (!s.talking || jabs % 3 === 0) { const n = LINES[a.voice] ?? 0; if (n) void poke(a.voice, said = (said + 1 + Math.floor(Math.random() * (n - 1))) % n, null, over); } };
    s.onEnd = (line, score) => {
      seen.add(id); if (seen.get().length >= 10) egg('binge'); sfx('rimshot'); const got = seen.get(); if (new Date().getHours() === 3) surprise('owl', 'owl', 1500); if (tally(id) >= 3) surprise('rerun', 'rerun', 1500); if (!mouse) surprise('keys', 'keys', 1500); if (rooms[t!.series].length && rooms[t!.series].every(x => got.includes(x.id))) surprise('shelf', 'shelf', 1500); let left = line.split(' ').length; over.append(h('div', { class: 'fin' }, h('p', { class: 'epitaph', 'aria-label': line }, ...line.split(' ').flatMap((w, i) => { const x = h('span', {}, w); x.style.setProperty('--i', String(i)); x.onclick = () => { if (x.classList.contains('off')) return; resume(); x.classList.add('off'); sfx(left % 2 ? 'pop' : 'crunch'); const r = i % 2 ? 40 : -50; x.animate([{ transform: 'none' }, { transform: `translateY(-14px) rotate(${r / 4}deg)`, offset: 0.2 }, { transform: `translateY(90cqw) rotate(${r}deg)`, visibility: 'hidden' }], { duration: calm ? 1 : 800, easing: 'cubic-bezier(.5,0,.9,.7)', fill: 'both' }); if (--left === 0) surprise('fin', 'fin', 500); }; return [x, ' ']; })), score ? h('p', { class: 'score' }, score) : null, h('p', { class: 'real' }, 'What actually happened: ', story())));
      prompt.textContent = 'That’s it. That’s the cartoon.'; const again = h('button', { type: 'button', class: 'key', onclick: () => boot(true, true) }, 'Do it again'), nx = h('a', { class: 'key', href: '#/toon/' + next.id }, 'Next: ' + next.title); nx.style.setProperty('--k', '#7dff6b'); deck.classList.add('choice'); deck.append(again, nx); send(next).catch(() => {});
    }; if (!again) { const title = slate(t!, t!.series, R.c, R.host); curtain.style.backgroundImage = 'none'; curtain.replaceChildren(title); sfx('jingle'); await new Promise<void>(r => { const n = setTimeout(r, 2300); title.onclick = () => { clearTimeout(n); r(); }; }); if (!alive() || stage !== s) return; title.classList.add('off'); sfx('whoosh'); s.start(); setTimeout(() => { if (stage === s) curtain.hidden = true; }, 380); return; }
    curtain.hidden = true; s.start();
  }
  await boot(gesture);
}

/** Buttons in the panel come and go. If the one you were on is gone, stay in the panel instead of being thrown out to the top of the page. */
function keepHold(deck: HTMLElement) {
  let on = false; deck.addEventListener('focusin', () => { on = true; }); deck.addEventListener('focusout', e => { const was = e.target as HTMLButtonElement; setTimeout(() => { if (was.isConnected && !was.disabled && !deck.contains(document.activeElement)) on = false; }); });
  new MutationObserver(() => { if (on && (document.activeElement === document.body || !document.activeElement)) deck.focus({ preventScroll: true }); }).observe(deck, { childList: true, subtree: true });
}
let landed = false;
/** Puts you where you should be: back at the card you left from, at the shelf you asked for, or at the top. */
function settle(p: string[]) {
  const at = history.state?.stop as string | undefined, home = p[0] === '' || p[0] === 'top', old = at ? places.now[at] : rejoin && home && p[0] === '' ? places.now[homeStop] : undefined; rejoin = false;
  if (at) stop = at; else history.replaceState({ ...history.state, stop: stop = `${Date.now()}.${Math.random()}` }, ''); if (home) homeStop = stop;
  const first = !landed; landed = true; const to = (e: Element | null | undefined) => { const f = e as HTMLElement | null; if (!f || first) return; if (!f.matches('a, button, [tabindex]')) f.tabIndex = -1; f.focus({ preventScroll: true }); };
  if (old) { scrollTo(0, old[0]); const all = old[1] ? [...document.querySelectorAll<HTMLElement>(`.card[href="#/toon/${old[1]}"]`)].filter(c => !c.hidden) : [], near = all.map(c => ({ c, d: Math.abs(c.getBoundingClientRect().top + c.offsetHeight / 2 - innerHeight / 2) })).sort((a, b) => a.d - b.d)[0]; if (near && near.d > innerHeight / 2) near.c.scrollIntoView({ block: 'center' }); to(near?.c ?? document.querySelector('.machine, h1')); mark(old[1]); const [y] = old; if (first) void fonts.then(() => document.fonts.ready).then(() => { if (stop === at && Math.abs(scrollY - y) < 900) scrollTo(0, y); }); return; }
  const shelf = /^s\d$/.test(p[1] ?? '') ? document.getElementById(p[1]) : p[0] === 'top' ? document.getElementById('top') : null; if (shelf) { shelf.scrollIntoView(); to(shelf.querySelector('h2')); } else { scrollTo(0, 0); to(document.querySelector('.machine, h1')); } mark();
}
function route() {
  if (stage && !stage.ended && stage.now > 3) surprise('quit', 'quit', 900); stage?.destroy(); stage = null; front?.stop(); front = null; useLobby(null); const p = location.hash.replace(/^#\/?/, '').split('/');
  if (/^s\d$/.test(p[0])) p.unshift('');
  if (p[0] === 'toon') void toonPage(p[1]); else if (p[0] === '' || p[0] === 'top') home(); else if (p[0] === 'about') about(); else if (p[0] === 'certificate') certificate(); else if (p[0] === 'break') page('Employees only', ...breakRoom()); else if (p[0] === 'band') page('The house band', ...band(p[1])); else if (p[0] === 'replaced') page('Is it taking my job?', ...replaced(said(p[1]))); else if (p[0] === 'premiere') page('Name your own cartoon', ...premiere(said(p[1]), p[2] ?? '', slate)); else lost(p[0]);
  settle(p);
}

if (new URLSearchParams(location.search).has('lab')) void import('./lab').then(m => m.lab(app, fonts));
else {
  if (location.pathname !== '/' && location.pathname !== import.meta.env.BASE_URL && !location.hash) history.replaceState(null, '', import.meta.env.BASE_URL + '#' + location.pathname);
  addEventListener('hashchange', route); hatch(); route();
  addEventListener('keydown', e => { if (/INPUT/.test((e.target as HTMLElement).tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const n = +e.key; if (n >= 1 && n <= 9) document.querySelectorAll<HTMLButtonElement>('.deck button.key:not(:disabled)')[n - 1]?.click(); });
  document.addEventListener('visibilitychange', () => { if (stage) stage.paused = document.hidden; });
}
