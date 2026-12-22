import '@fontsource/chango/400.css';
import '@fontsource/barlow-semi-condensed/500.css';
import '@fontsource/barlow-semi-condensed/700.css';
import '@fontsource/barlow-semi-condensed/800.css';
import './style.css';
import { Els, Stage } from './engine/stage';
import type { Series, Toon } from './engine/stage';
import { mods } from './engine/mods';
import { MEDIA, isMuted, loadPack, resume, setMuted, sfx, speak } from './engine/sfx';
import type { Pack } from './engine/sfx';
import { EGGS, SECRET_AT, carton, doNotPress, egg, hatch, onEggs, quip, surprise, unlocked, useLobby } from './eggs';
import { lobby } from './lobby';
import type { Lobby } from './lobby';
import { ORIGINAL } from './secret/frog';
import { POKES } from './secret/lines';
import { NEW, SERIES, TOONS } from './toons';
import { band, breakRoom, clipping, downstairs, holdable, letter, nailed, premiere, replaced, throwable, trick } from './toys';
import { basket, calm, drip, face, h, seen, tally, thumb } from './ui';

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
const rooms = Object.fromEntries(SERIES.map((s, i) => [s, TOONS.filter(t => t.series === s)])) as Record<Series, Toon[]>;

let stage: Stage | null = null, front: Lobby | null = null, gesture = false;
addEventListener('pointerdown', () => { gesture = true; }, { once: true }); addEventListener('keydown', () => { gesture = true; }, { once: true });

// ---- the furniture
const LETTERS = [...'JOSH'].map((c, i) => `<text x="${[18, 66, 142, 212][i]}" y="${[84, 76, 86, 78][i]}" transform="rotate(${[-7, 4, -3, 5][i]} ${[40, 100, 170, 245][i]} 60)">${c}</text>`).join('');
const LOGO = `<svg viewBox="0 0 640 126" role="img" aria-label="Josh Cartoon"><g font-family="Chango" font-size="84" fill="#e2231a" stroke="#1b1022" stroke-width="13" stroke-linejoin="round" paint-order="stroke">${LETTERS}</g><g font-family="Chango" font-size="46" fill="#ffd23e" stroke="#1b1022" stroke-width="10" stroke-linejoin="round" paint-order="stroke" transform="rotate(-3 440 70)">${[...'CARTOON'].map((c, i) => `<text x="${[304, 347, 393, 434, 474, 519, 565][i]}" y="84">${c}</text>`).join('')}</g><g fill="#e2231a" stroke="#1b1022" stroke-width="5"><path d="M92 84c0 14-4 22-4 32a9 9 0 0 0 18 0c0-10-3-18-2-32z"/><path d="M238 86c0 9-3 12-3 20a7 7 0 0 0 14 0c0-8-2-11-2-20z"/></g></svg>`;
function logo(home: boolean) {
  const l = h(home ? 'div' : 'a', { class: 'logo', ...(home ? {} : { href: '#/' }) }); l.innerHTML = LOGO; if (!home) return l;
  const hit = new Set<number>(); l.querySelectorAll('text').forEach((t, i) => { t.addEventListener('click', () => { resume(); sfx(i % 2 ? 'boing' : 'squeak'); t.classList.remove('whack'); void t.getBoundingClientRect(); t.classList.add('whack'); hit.add(i); if (hit.size === 11) { egg('letters'); sfx('tada'); } }); }); throwable(l); return l;
}
const roll = () => { location.hash = '#/toon/' + TOONS[Math.floor(Math.random() * TOONS.length)].id; };
const nav = () => h('nav', { 'aria-label': 'Site' }, h('a', { href: '#/' }, 'All cartoons'), h('a', { href: '#/top' }, 'Top 10'), h('a', { href: '#/about' }, 'Who did this'), h('button', { type: 'button', class: 'dice', onclick: roll }, 'Surprise me'));
const header = () => h('header', { class: 'top' }, logo(false), nav());
function lights() {
  let popped = 0; const N = innerWidth < 700 ? 11 : 24, row = h('div', { class: 'lights' }, ...Array.from({ length: N }, (_, i) => { const b = h('button', { type: 'button', class: 'bulb', 'aria-label': 'Christmas bulb', tabindex: -1, onclick: () => { resume(); if (b.classList.contains('out')) return; b.classList.add('out'); sfx('glass'); if (++popped === 5) egg('bulb'); } }); b.style.setProperty('--c', ['#ff4e64', '#ffd23e', '#58c7ff', '#7dff6b'][i % 4]); b.style.setProperty('--d', `${(i % 4) * 0.35}s`); b.style.setProperty('--y', `${Math.round(Math.sin(((i + 0.5) / N) * Math.PI * (N > 12 ? 4 : 2)) ** 2 * 26)}px`); return b; })); return row;
}
function card(t: Toon, big = false) {
  const strip = h('span', { class: 'strip' }), a = h('a', { class: 'card' + (big ? ' big' : ''), href: '#/toon/' + t.id }, h('span', { class: 'pic' }, h('img', { src: thumb(t.id), alt: '', width: 640, height: 360, loading: 'lazy' }), strip, seen.get().includes(t.id) ? h('span', { class: 'seen' }, 'Seen it') : NEW.has(t.id) && h('span', { class: 'seen new' }, 'New')), h('span', { class: 'words' }, h('strong', {}, t.title), h('span', { class: 'blurb' }, t.blurb)));
  if (!calm) a.onpointerenter = a.onfocus = () => { if (strip.style.backgroundImage) return; const i = new Image(); i.onload = () => { strip.style.backgroundImage = `url(${i.src})`; a.classList.add('reel'); }; i.src = `${MEDIA}strips/${t.id}.webp`; }; return a;
}
/** A shelf. The long ones keep the back half in a drawer until you ask. */
const opened = new Set<Series>();
function shelf(s: Series, list: Toon[]) {
  const big = list.length % 4, top = list.length > 16 && !opened.has(s) ? 12 - big : list.length, cards = list.map((t, k) => { const c = card(t, k < big); c.hidden = k >= top; return c; }), grid = h('div', { class: 'grid' }, ...cards); if (top === list.length) return [grid];
  const b = h('button', { type: 'button', class: 'key drawer' }, `Show the other ${list.length - top}`); b.onclick = () => { resume(); sfx('whoosh'); opened.add(s); cards.forEach((c, k) => { c.hidden = false; if (k >= top && !calm) c.animate([{ opacity: 0, transform: 'translateY(60px) rotate(4deg)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: (k - top) * 28, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' }); }); b.remove(); cards[top].focus({ preventScroll: true }); }; return [grid, b];
}
const bothered = new Set<string>();
function hostOf(who: string) {
  let k = 0; const b = h('button', { type: 'button', class: 'host', 'aria-label': `Poke ${who}` }, h('img', { src: face(who), alt: '', loading: 'lazy', width: 640, height: 640 }));
  b.onclick = () => { resume(); sfx('squeak'); b.classList.remove('ow'); void b.offsetWidth; b.classList.add('ow'); void poke(who, k % (LINES[who] ?? 1), b); trick(who, b, k++); bothered.add(who); if (bothered.size === SERIES.length) egg('hosts'); }; return b;
}
/** How many things each of them has to say about being poked. */
const LINES: Record<string, number> = {}; for (const k in POKES) { const who = k.replace(/\d+$/, ''); LINES[who] = (LINES[who] ?? 0) + 1; }
let pokePack: Promise<Pack> | null = null, pokeTalk: ReturnType<typeof speak> = null;
/** Somebody got jabbed. Say so. */
async function poke(voice: string, i: number, at: HTMLElement | null, box?: HTMLElement) {
  const key = voice + i; if (!POKES[key]) return; const p = !navigator.onLine && !pokePack ? null : await (pokePack ??= loadPack('pokes')); pokeTalk?.stop(); pokeTalk = speak(p, key); const b = h('span', { class: 'ouch' }, POKES[key].split('|')[2]); (box ?? at)!.append(b); setTimeout(() => b.remove(), 1700);
}
let visits = 1;
function footer() {
  const count = h('button', { type: 'button', class: 'odometer', title: 'Our analytics' }, 'Visitors: 1'); count.onclick = () => { resume(); sfx('type'); visits++; count.textContent = `Visitors: ${visits}`; if (visits === 6) { egg('counter'); sfx('cash'); count.textContent = 'Visitors: 8,000,000 (seed deck)'; visits = 0; } };
  const [kennel, odd] = downstairs(), dnp = h('p', {}, 'Do not press'), slot = h('div', { class: 'eggslot' }, carton()); onEggs(() => slot.replaceChildren(carton()));
  return h('footer', {}, h('div', { class: 'wrap' }, kennel, h('div', { class: 'base' }, slot, h('div', { class: 'dnp' }, holdable(h('button', { type: 'button', class: 'redbutton', onclick: doNotPress, 'aria-label': 'Do not press' }), dnp), dnp), odd,
    h('div', { class: 'small' }, h('p', {}, count, ' That’s you. ', h('b', {}, 'Crawlers: 8,214,332.'), ' They liked the bear.'), h('p', {}, 'This is parody. Everyone in it is made up, every company in it is made up, and any resemblance to a real one is a coincidence we worked very hard on. The news is real; we did the wording. An homage to ', h('a', { href: 'https://joecartoon.com', rel: 'noopener' }, 'Joe Cartoon'), ', who put a frog in a blender first. Not affiliated with him.'), h('p', {}, h('a', { href: '#/about' }, 'Who did this'), h('a', { href: 'https://github.com/nearbycoder/joshcartoon', rel: 'noopener' }, 'Steal the source code'))))));
}

// ---- pages
function home() {
  document.title = `Josh Cartoon: ${TOONS.length} stupid cartoons about AI`; const n = seen.get().length;
  const view = h('div', { class: 'view' }), bubble = h('p', { class: 'say', hidden: true, 'aria-live': 'polite' });
  const dial = h('div', { class: 'dial', role: 'navigation', 'aria-label': 'Shelves' }, ...SERIES.map((s, i) => { const b = h('a', { class: 'key', href: '#s' + i, onclick: (e: Event) => { e.preventDefault(); resume(); sfx('click'); document.getElementById('s' + i)!.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } }, s); b.style.setProperty('--k', ROOMS[s].c); if (dark(ROOMS[s].c)) b.classList.add('lit'); return b; }));
  const day = Math.floor(Date.now() / 864e5), tonight = TOONS[(day * 37) % TOONS.length];
  const chart = h('section', { class: 'chart', id: 'top', 'aria-labelledby': 'tt' }, h('h2', { id: 'tt' }, 'Hank’s Top 10'), h('ol', {}, ...PICKS.map(([id, why]) => h('li', {}, h('a', { href: '#/toon/' + id }, h('img', { src: thumb(id), alt: '', width: 96, height: 54, loading: 'lazy' }), h('span', {}, h('strong', {}, byId.get(id)!.title), h('em', {}, `“${why}”`)))))));
  app.replaceChildren(h('section', { class: 'hero' }, view, h('div', { class: 'wall' }, h('div', { class: 'top' }, logo(true), nav()), h('h1', {}, 'We put a chatbot in a blender. It said ', h('i', {}, '“great question.”')), h('p', { class: 'tally' }, n ? `You’ve watched ${Math.min(n, TOONS.length)} of ${TOONS.length}. Your job is worried about you.` : `${TOONS.length} cartoons about what AI did in 2026. `, h('span', {}, 'They all have buttons. So does this kitchen.'))), lights(), bubble), dial,
    h('main', {}, h('section', { class: 'counter' }, h('div', { class: 'wrap front' }, h('div', { class: 'feature' }, h('h2', {}, 'Tonight’s feature'), card(tonight, true)), chart)),
      ...SERIES.map((s, i) => { const R = ROOMS[s], list = rooms[s], sec = h('section', { class: `room ${R.pat}${dark(R.c) ? ' lit' : ''}`, id: 's' + i }, drip(i ? ROOMS[SERIES[i - 1]].c : '#fbf6e6', i + 3), h('div', { class: 'wrap' }, h('div', { class: 'title' }, h('div', {}, nailed(h('h2', {}, s)), h('p', { class: 'tag' }, R.tag)), hostOf(R.host)), ...shelf(s, list))); sec.style.setProperty('--c', R.c); return sec; })), footer());
  document.body.style.setProperty('--foot', ROOMS[SERIES[SERIES.length - 1]].c); front = lobby(view, bubble, egg); useLobby(k => front!.say(k)); (window as any).__lobby = front;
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
  document.title = `${t.title} | Josh Cartoon`; const i = TOONS.indexOf(t), R = ROOMS[t.series], next = TOONS[(i + 1) % TOONS.length], fam = rooms[t.series].filter(x => x !== t), k0 = Math.max(0, rooms[t.series].indexOf(t));
  const host = h('div', { class: 'screen' }), over = h('div', { class: 'over' }), goo = h('canvas', { class: 'goo', 'aria-hidden': 'true' }), caption = h('p', { class: 'caption', hidden: true, 'aria-live': 'polite' }), hud = h('p', { class: 'hud', hidden: true }), deck = h('div', { class: 'deck' }), prompt = h('p', { class: 'prompt', 'aria-live': 'polite' });
  host.append(goo, hud, caption, over); const els: Els = { host, deck, caption, over, hud, goo, prompt }, curtain = h('div', { class: 'curtain' }); host.append(curtain);
  let said = 0; let toggles = 0; const mute = h('button', { type: 'button', class: 'mini' }, isMuted() ? 'Sound: off' : 'Sound: on'); mute.onclick = () => { setMuted(!isMuted()); mute.textContent = isMuted() ? 'Sound: off' : 'Sound: on'; if (++toggles === 6) { void quip('mute'); egg('mute'); } };
  let mode = mods.legal ? 2 : 0; const cc = h('button', { type: 'button', class: 'mini' }), setcc = () => { host.classList.toggle('nocc', mode === 1); mods.legal = mode === 2; cc.textContent = 'Captions: ' + ['on', 'off', 'legal'][mode]; }; setcc(); cc.onclick = () => { mode = (mode + 1) % 3; setcc(); if (mode === 2) egg('legal'); };
  const box = h('div', { class: 'machine' }, h('p', { class: 'plate', 'aria-hidden': 'true' }, 'Pulverizer 9000'), host, h('div', { class: 'panel' }, h('div', { class: 'readout' }, prompt), deck), h('div', { class: 'feet' }, h('button', { type: 'button', class: 'mini', onclick: () => boot(true, true) }, 'Restart'), h('button', { type: 'button', class: 'mini', onclick: () => stage?.hush() }, 'Skip line'), mute, cc, h('button', { type: 'button', class: 'mini', onclick: () => { document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen?.(); } }, 'Big')));
  const [head, url] = t.news, story = () => (url ? h('a', { href: url, target: '_blank', rel: 'noopener' }, head) : h('span', { class: 'unlinked' }, head));
  const set = h('div', { class: `set ${R.pat}${dark(R.c) ? ' lit' : ''}` }, header(), h('main', { class: 'watch' }, h('div', { class: 'tv' }, hostOf(R.host), box), h('div', { class: 'wrap about' }, h('div', {}, h('h1', {}, t.title), h('p', {}, t.blurb)), clipping([h('h2', {}, 'What actually happened'), story()])))); set.style.setProperty('--c', R.c);
  const more = h('section', { class: 'counter more' }, drip(R.c, 11), h('div', { class: 'wrap' }, h('h2', {}, `More from ${t.series}`), h('div', { class: 'grid' }, ...[0, 1, 2, 3].map(q => card(fam[(k0 + q) % fam.length]))))); app.replaceChildren(set, more, footer()); document.body.style.setProperty('--foot', '#fbf6e6'); scrollTo(0, 0);
  const alive = () => location.hash === '#/toon/' + id && host.isConnected; let jabs = 0, mouse = false; const click = () => { if (host.isConnected) mouse = true; else removeEventListener('pointerdown', click, true); }; addEventListener('pointerdown', click, true);
  async function boot(now: boolean, again = false) {
    stage?.destroy(); stage = null; curtain.replaceChildren(); curtain.hidden = false; curtain.style.backgroundImage = `url(${thumb(id)})`; deck.replaceChildren(); prompt.textContent = '';
    if (!now) { const go = h('button', { type: 'button', class: 'play' }, 'Play'); prompt.textContent = 'Press play. Sound on.'; curtain.append(go); await new Promise<void>(r => { go.onclick = () => r(); }); }
    resume(); curtain.replaceChildren(h('p', { class: 'loading' }, 'Hallucinating…')); const [pack] = await Promise.all([loadPack(id), fonts]); if (!alive()) return;
    const s = stage = new Stage(t!, els, pack); (window as any).__stage = s; s.onPoke = a => { sfx('squeak'); if (++jabs === 10) egg('jab'); if (!s.talking || jabs % 3 === 0) { const n = LINES[a.voice] ?? 0; if (n) void poke(a.voice, said = (said + 1 + Math.floor(Math.random() * (n - 1))) % n, null, over); } };
    s.onEnd = (line, score) => {
      seen.add(id); if (seen.get().length >= 10) egg('binge'); sfx('rimshot'); const got = seen.get(); if (new Date().getHours() === 3) surprise('owl', 'owl', 1500); if (tally(id) >= 3) surprise('rerun', 'rerun', 1500); if (!mouse) surprise('keys', 'keys', 1500); if (rooms[t!.series].length && rooms[t!.series].every(x => got.includes(x.id))) surprise('shelf', 'shelf', 1500); let left = line.split(' ').length; over.append(h('div', { class: 'fin' }, h('p', { class: 'epitaph', 'aria-label': line }, ...line.split(' ').flatMap((w, i) => { const x = h('span', {}, w); x.style.setProperty('--i', String(i)); x.onclick = () => { if (x.classList.contains('off')) return; resume(); x.classList.add('off'); sfx(left % 2 ? 'pop' : 'crunch'); const r = i % 2 ? 40 : -50; x.animate([{ transform: 'none' }, { transform: `translateY(-14px) rotate(${r / 4}deg)`, offset: 0.2 }, { transform: `translateY(90cqw) rotate(${r}deg)`, visibility: 'hidden' }], { duration: calm ? 1 : 800, easing: 'cubic-bezier(.5,0,.9,.7)', fill: 'both' }); if (--left === 0) surprise('fin', 'fin', 500); }; return [x, ' ']; })), score ? h('p', { class: 'score' }, score) : null, h('p', { class: 'real' }, 'What actually happened: ', story())));
      prompt.textContent = 'That’s it. That’s the cartoon.'; const again = h('button', { type: 'button', class: 'key', onclick: () => boot(true, true) }, 'Do it again'), nx = h('a', { class: 'key', href: '#/toon/' + next.id }, 'Next: ' + next.title); nx.style.setProperty('--k', '#7dff6b'); deck.classList.add('choice'); deck.append(again, nx);
    }; if (!again) { const card = slate(t!, t!.series, R.c, R.host); curtain.style.backgroundImage = 'none'; curtain.replaceChildren(card); sfx('jingle'); await new Promise<void>(r => { const n = setTimeout(r, 2300); card.onclick = () => { clearTimeout(n); r(); }; }); if (!alive() || stage !== s) return; card.classList.add('off'); sfx('whoosh'); s.start(); setTimeout(() => { if (stage === s) curtain.hidden = true; }, 380); return; }
    curtain.hidden = true; s.start();
  }
  await boot(gesture);
}

function route() {
  if (stage && !stage.ended && stage.now > 3) surprise('quit', 'quit', 900); stage?.destroy(); stage = null; front?.stop(); front = null; useLobby(null); const p = location.hash.replace(/^#\/?/, '').split('/');
  if (/^s\d$/.test(p[0])) p[0] = '';
  if (p[0] === 'toon') void toonPage(p[1]); else if (p[0] === '' || p[0] === 'top') home(); else if (p[0] === 'about') about(); else if (p[0] === 'certificate') certificate(); else if (p[0] === 'break') page('Employees only', ...breakRoom()); else if (p[0] === 'band') page('The house band', ...band(p[1])); else if (p[0] === 'replaced') page('Is it taking my job?', ...replaced(said(p[1]))); else if (p[0] === 'premiere') page('Name your own cartoon', ...premiere(said(p[1]), p[2] ?? '', slate)); else lost(p[0]);
  if (p[0] === 'top') document.getElementById('top')?.scrollIntoView(); else scrollTo(0, 0);
}

if (new URLSearchParams(location.search).has('lab')) void import('./lab').then(m => m.lab(app, fonts));
else {
  if (location.pathname !== '/' && location.pathname !== import.meta.env.BASE_URL && !location.hash) history.replaceState(null, '', import.meta.env.BASE_URL + '#' + location.pathname);
  addEventListener('hashchange', route); hatch(); route();
  addEventListener('keydown', e => { if (/INPUT/.test((e.target as HTMLElement).tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const n = +e.key; if (n >= 1 && n <= 9) document.querySelectorAll<HTMLButtonElement>('.deck button.key:not(:disabled)')[n - 1]?.click(); });
  document.addEventListener('visibilitychange', () => { if (stage) stage.paused = document.hidden; });
}
