// Every sound effect and tune is synthesised here. No samples.
import media from '../media.json';
let ac: AudioContext | null = null;
let master: GainNode, duck: GainNode, fxBus: GainNode, voBus: GainNode, musBus: GainNode, noiseBuf: AudioBuffer;
let muted = false;

export function audio() {
  if (!ac) {
    ac = new AudioContext();
    // Everything goes through one limiter, so an explosion on top of a jingle on top of a scream still fits in the speakers.
    const lim = ac.createDynamicsCompressor(), trim = ac.createGain(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 16; lim.attack.value = 0.002; lim.release.value = 0.16; trim.gain.value = 1; lim.connect(trim); trim.connect(ac.destination);
    master = ac.createGain(); master.connect(lim);
    master.gain.value = muted ? 0 : 1;
    duck = ac.createGain(); duck.connect(master);
    fxBus = ac.createGain(); fxBus.gain.value = 0.5; fxBus.connect(duck);
    voBus = ac.createGain(); voBus.gain.value = 1.15; voBus.connect(master);
    musBus = ac.createGain(); musBus.gain.value = 0.13; musBus.connect(duck);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    // nobody's looking: hold that thought, or the voice runs on while the picture waits
    document.addEventListener('visibilitychange', () => { (document.hidden ? ac!.suspend() : ac!.resume()).catch(() => {}); });
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return { ac, voBus };
}
/** No sound card, or the browser says no? Then it's a silent picture with captions. */
export function resume() { try { audio(); if (ac!.state !== 'running') ac!.resume().catch(() => {}); } catch { /* the show goes on */ } }
export function setMuted(m: boolean) { muted = m; if (ac) master.gain.value = m ? 0 : 1; }
export const isMuted = () => muted;

type Env = { v?: number; a?: number; d?: number; at?: number };
function out(e: Env, bus: AudioNode) {
  const g = ac!.createGain(), t = ac!.currentTime + (e.at ?? 0), v = e.v ?? 0.4, a = e.a ?? 0.005, d = e.d ?? 0.2;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  g.connect(bus); return { g, t, end: t + a + d + 0.05 };
}
function tone(type: OscillatorType, f0: number, f1: number, e: Env = {}, bus: AudioNode = fxBus) {
  const { g, t, end } = out(e, bus), o = ac!.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), end); o.connect(g); o.start(t); o.stop(end);
}
function hiss(ft: BiquadFilterType, f0: number, f1: number, q: number, e: Env = {}, bus: AudioNode = fxBus) {
  const { g, t, end } = out(e, bus), s = ac!.createBufferSource(), f = ac!.createBiquadFilter();
  s.buffer = noiseBuf; s.loop = true; f.type = ft; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), end);
  s.connect(f); f.connect(g); s.start(t, Math.random()); s.stop(end);
}

const S: Record<string, () => void> = {
  click: () => { hiss('highpass', 2500, 1500, 1, { v: 0.4, d: 0.03 }); tone('square', 320, 180, { v: 0.15, d: 0.04 }); },
  pop: () => tone('sine', 300, 1100, { v: 0.5, d: 0.08 }),
  boing: () => { for (let i = 0; i < 5; i++) tone('triangle', 180 + i * 30, 420 - i * 35, { v: 0.4 / (i + 1), d: 0.12, at: i * 0.1 }); },
  splat: () => { hiss('lowpass', 1800, 120, 2, { v: 0.9, d: 0.28 }); tone('sine', 160, 50, { v: 0.6, d: 0.2 }); for (let i = 0; i < 4; i++) tone('sine', 500 + Math.random() * 400, 200, { v: 0.12, d: 0.05, at: 0.1 + i * 0.07 }); },
  boom: () => { hiss('lowpass', 3000, 60, 0.7, { v: 1.4, d: 1.3 }); tone('sine', 130, 25, { v: 1.2, d: 0.9 }); hiss('bandpass', 900, 200, 1, { v: 0.6, d: 0.5, at: 0.06 }); },
  zap: () => { for (let i = 0; i < 6; i++) tone('sawtooth', 900 + Math.random() * 1800, 120, { v: 0.2, d: 0.05, at: i * 0.045 }); },
  ding: () => { tone('sine', 1318, 1310, { v: 0.4, d: 0.9 }); tone('sine', 2637, 2630, { v: 0.15, d: 0.6 }); },
  buzz: () => { tone('sawtooth', 110, 105, { v: 0.4, d: 0.45 }); tone('square', 117, 112, { v: 0.25, d: 0.45 }); },
  whoosh: () => hiss('bandpass', 400, 2600, 1.4, { v: 0.6, a: 0.12, d: 0.22 }),
  fart: () => { const { g, t, end } = out({ v: 0.7, d: 0.7 }, fxBus), o = ac!.createOscillator(), l = ac!.createOscillator(), lg = ac!.createGain(), f = ac!.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(58, t + 0.4); o.frequency.linearRampToValueAtTime(110, end); l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(17, end); lg.gain.value = 38; l.connect(lg); lg.connect(o.frequency); f.type = 'lowpass'; f.frequency.value = 620; f.Q.value = 5; o.connect(f); f.connect(g); o.start(t); l.start(t); o.stop(end); l.stop(end); },
  crunch: () => { for (let i = 0; i < 6; i++) hiss('bandpass', 1200 + Math.random() * 2400, 500, 2, { v: 0.6, d: 0.04, at: i * 0.05 }); },
  glass: () => { hiss('highpass', 4200, 2500, 1, { v: 0.5, d: 0.3 }); for (let i = 0; i < 9; i++) tone('sine', 2200 + Math.random() * 3600, 1800, { v: 0.14, d: 0.14, at: Math.random() * 0.4 }); },
  cash: () => { hiss('highpass', 5000, 4000, 1, { v: 0.3, d: 0.05 }); tone('sine', 1975, 1970, { v: 0.3, d: 0.4, at: 0.09 }); tone('sine', 2637, 2630, { v: 0.3, d: 0.6, at: 0.17 }); },
  alarm: () => { for (let i = 0; i < 4; i++) { tone('square', 780, 780, { v: 0.2, d: 0.16, at: i * 0.4 }); tone('square', 560, 560, { v: 0.2, d: 0.16, at: i * 0.4 + 0.2 }); } },
  honk: () => { tone('sawtooth', 392, 390, { v: 0.3, d: 0.35 }); tone('sawtooth', 494, 492, { v: 0.3, d: 0.35 }); },
  punch: () => { hiss('lowpass', 1400, 200, 1, { v: 1, d: 0.09 }); tone('sine', 210, 45, { v: 0.9, d: 0.13 }); },
  up: () => tone('sine', 280, 1500, { v: 0.3, d: 0.5 }),
  down: () => tone('sine', 1300, 160, { v: 0.35, d: 0.8 }),
  drip: () => tone('sine', 520, 1500, { v: 0.3, d: 0.05 }),
  chomp: () => { S.crunch(); tone('sine', 200, 80, { v: 0.5, d: 0.1 }); },
  squeak: () => { tone('sine', 1400, 2300, { v: 0.25, d: 0.08 }); tone('sine', 2100, 1500, { v: 0.2, d: 0.09, at: 0.1 }); },
  type: () => hiss('bandpass', 2600, 1800, 3, { v: 0.35, d: 0.025 }),
  static: () => hiss('highpass', 1500, 1800, 0.5, { v: 0.35, d: 0.5 }),
  rimshot: () => { hiss('bandpass', 1900, 900, 1, { v: 0.5, d: 0.08 }); hiss('bandpass', 1900, 900, 1, { v: 0.5, d: 0.08, at: 0.16 }); tone('sine', 160, 80, { v: 0.5, d: 0.14, at: 0.34 }); hiss('highpass', 6000, 5000, 0.6, { v: 0.35, d: 0.8, at: 0.36 }); },
  trombone: () => { [233, 220, 208].forEach((f, i) => tone('sawtooth', f, f * 0.985, { v: 0.22, a: 0.03, d: 0.26, at: i * 0.32 })); tone('sawtooth', 196, 165, { v: 0.25, a: 0.03, d: 0.9, at: 0.96 }); },
  tada: () => { [392, 392, 523, 659, 784].forEach((f, i) => tone('sawtooth', f, f, { v: 0.16, a: 0.01, d: i > 1 ? 0.8 : 0.1, at: i < 2 ? i * 0.12 : 0.26 })); },
  snore: () => { hiss('bandpass', 160, 420, 5, { v: 1, a: 0.5, d: 0.5 }); hiss('bandpass', 1500, 900, 4, { v: 0.2, a: 0.3, d: 0.5, at: 1.1 }); },
  thunder: () => { hiss('lowpass', 900, 50, 0.7, { v: 1.2, d: 2 }); },
  beep: () => tone('square', 880, 880, { v: 0.15, d: 0.08 }),
  bleep: () => tone('sine', 1000, 1000, { v: 0.45, d: 0.35 }),
  laser: () => tone('square', 1800, 180, { v: 0.22, d: 0.2 }),
  camera: () => { hiss('highpass', 3000, 2000, 1, { v: 0.5, d: 0.04 }); hiss('highpass', 2200, 1500, 1, { v: 0.5, d: 0.05, at: 0.1 }); },
  gavel: () => { for (const at of [0, 0.22]) { hiss('bandpass', 700, 300, 2, { v: 0.9, d: 0.06, at }); tone('triangle', 240, 120, { v: 0.6, d: 0.1, at }); } },
  bell: () => { [523, 1046, 1396, 1975].forEach((f, i) => tone('sine', f, f, { v: 0.35 / (i + 1), d: 2.2 / (i * 0.4 + 1) })); },
  gulp: () => { tone('sine', 180, 420, { v: 0.5, d: 0.1 }); tone('sine', 420, 140, { v: 0.4, d: 0.1, at: 0.12 }); },
  modem: () => { for (let i = 0; i < 14; i++) tone('square', 600 + Math.random() * 1900, 600 + Math.random() * 1900, { v: 0.12, d: 0.05, at: i * 0.07 }); hiss('bandpass', 1800, 2200, 2, { v: 0.25, d: 0.5, at: 1 }); },
  slap: () => { hiss('bandpass', 2400, 900, 1, { v: 1.1, d: 0.06 }); },
  jingle: () => { for (let i = 0; i < 6; i++) hiss('bandpass', 6400, 7200, 9, { v: 0.6, d: 0.07, at: i * 0.14 }); },
  ring: () => { for (let i = 0; i < 12; i++) tone('sine', i % 2 ? 480 : 620, i % 2 ? 480 : 620, { v: 0.25, d: 0.03, at: i * 0.045 }); },
};
export type Sfx = keyof typeof S | string;
export function sfx(name: Sfx) { if (ac && ac.state === 'running') S[name]?.(); }

/** One bright note, by midi number. */
export function blip(m: number) { if (!ac || ac.state !== 'running') return; const f = 440 * 2 ** ((m - 69) / 12); tone('triangle', f, f, { v: 0.45, d: 0.3 }); tone('square', f * 2, f * 2, { v: 0.07, d: 0.12 }); }

/** A motor you can throttle: blenders, microwaves, engines, servers. */
export function motor(base = 90) {
  if (!ac || ac.state !== 'running') return { set(_: number) {}, stop() {} };
  const g = ac.createGain(), o = ac.createOscillator(), o2 = ac.createOscillator(), n = ac.createBufferSource(), f = ac.createBiquadFilter(), ng = ac.createGain();
  g.gain.value = 0; o.type = 'sawtooth'; o2.type = 'square'; n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = 1.2; ng.gain.value = 1.4;
  const og = ac.createGain(); og.gain.value = 0.35; o.connect(og); o2.connect(og); og.connect(g); n.connect(f); f.connect(ng); ng.connect(g); g.connect(fxBus);
  const set = (k: number) => { const t = ac!.currentTime; g.gain.setTargetAtTime(k <= 0 ? 0 : 0.08 + k * 0.24, t, 0.06); o.frequency.setTargetAtTime(base + k * base * 3.4, t, 0.12); o2.frequency.setTargetAtTime((base + k * base * 3.4) * 1.507, t, 0.12); f.frequency.setTargetAtTime(700 + k * 2600, t, 0.1); };
  o.start(); o2.start(); n.start(); set(0);
  let dead = false;
  return { set, stop() { if (dead) return; dead = true; g.gain.setTargetAtTime(0, ac!.currentTime, 0.08); setTimeout(() => { o.stop(); o2.stop(); n.stop(); g.disconnect(); }, 600); } };
}

// Tiny step sequencer. Rows: [wave, notes per step ('.'=rest, midi numbers)], one bar loops.
const TUNES: Record<string, { bpm: number; bass: (number | 0)[]; lead: (number | 0)[]; wave?: OscillatorType; hat?: number }> = {
  lounge: { bpm: 104, hat: 2, wave: 'triangle', bass: [48, 0, 0, 55, 52, 0, 0, 55, 50, 0, 0, 57, 55, 0, 53, 50], lead: [76, 0, 74, 72, 0, 0, 79, 0, 77, 0, 76, 74, 0, 0, 71, 0] },
  tense: { bpm: 112, hat: 0, wave: 'sawtooth', bass: [40, 0, 40, 0, 41, 0, 40, 0, 40, 0, 40, 0, 43, 0, 41, 0], lead: [0, 0, 0, 0, 0, 0, 64, 65, 0, 0, 0, 0, 0, 0, 70, 0] },
  news: { bpm: 138, hat: 1, wave: 'square', bass: [48, 48, 0, 48, 51, 51, 0, 51, 53, 53, 0, 53, 55, 0, 55, 55], lead: [72, 0, 75, 0, 77, 0, 79, 79, 0, 77, 0, 75, 72, 0, 0, 0] },
  xmas: { bpm: 168, hat: 1, wave: 'triangle', bass: [48, 0, 55, 0, 48, 0, 55, 0, 48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 57, 0, 48, 0, 55, 0, 50, 0, 57, 0, 55, 0, 53, 0], lead: [76, 76, 76, 0, 76, 76, 76, 0, 76, 79, 72, 74, 76, 0, 0, 0, 77, 77, 77, 77, 77, 76, 76, 76, 76, 74, 74, 76, 74, 0, 79, 0] },
  game: { bpm: 150, hat: 1, wave: 'square', bass: [45, 45, 57, 45, 45, 45, 57, 45, 41, 41, 53, 41, 43, 43, 55, 43], lead: [69, 0, 72, 76, 0, 74, 72, 0, 69, 0, 72, 77, 0, 76, 74, 71] },
  sad: { bpm: 76, hat: 0, wave: 'sine', bass: [45, 0, 52, 0, 57, 0, 52, 0, 41, 0, 48, 0, 53, 0, 48, 0], lead: [76, 0, 0, 72, 0, 0, 71, 69, 72, 0, 0, 69, 0, 0, 65, 0] },
  farm: { bpm: 176, hat: 2, wave: 'sawtooth', bass: [43, 0, 50, 0, 43, 0, 50, 0, 48, 0, 55, 0, 43, 0, 50, 0], lead: [67, 71, 74, 71, 67, 71, 74, 71, 72, 76, 79, 76, 74, 71, 67, 0] },
  march: { bpm: 126, hat: 1, wave: 'sawtooth', bass: [46, 0, 53, 0, 46, 0, 53, 0, 51, 0, 53, 0, 46, 0, 0, 0], lead: [70, 0, 70, 72, 74, 0, 70, 0, 75, 0, 74, 72, 70, 0, 0, 0] },
  casino: { bpm: 160, hat: 1, wave: 'square', bass: [48, 0, 52, 0, 55, 0, 57, 0, 58, 0, 57, 0, 55, 0, 52, 0], lead: [72, 0, 0, 76, 0, 79, 0, 0, 82, 0, 81, 79, 0, 76, 0, 0] },
};
let tuneStop: (() => void) | null = null;
export function music(name: string | null) {
  tuneStop?.(); tuneStop = null;
  if (!name || !ac || !TUNES[name]) return;
  const T = TUNES[name], step = 60 / T.bpm / 2; let i = 0, next = ac.currentTime + 0.06;
  const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
  const id = setInterval(() => {
    if (!ac) return;
    if (next < ac.currentTime - 1) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.25) {
      const at = Math.max(0, next - ac.currentTime), b = T.bass[i % T.bass.length], l = T.lead[i % T.lead.length];
      if (b) tone('triangle', hz(b), hz(b), { v: 0.9, d: step * 1.3, at }, musBus);
      if (l) tone(T.wave ?? 'square', hz(l), hz(l), { v: T.wave === 'sawtooth' || T.wave === 'square' ? 0.28 : 0.6, d: step * 1.1, at }, musBus);
      if (T.hat && i % T.hat === 0) hiss('highpass', 7000, 6000, 1, { v: 0.25, d: 0.03, at }, musBus);
      i++; next += step;
    }
  }, 90);
  tuneStop = () => clearInterval(id);
}

// Voice packs: one mp3 per cartoon, plus a cue sheet. They live outside the repo (see tools/media.mjs), so every version gets its own address and can be cached forever.
export const MEDIA = `${import.meta.env?.BASE_URL ?? '/'}media/${media.version}/`;
type Cues = Record<string, Record<string, [number, number]>>;
let cues: Promise<Cues> | null = null;
/** A download that failed isn't worth remembering, by us or by the browser. Next time, ask again properly. */
const flops = new Set<string>(), get = async (url: string) => { try { const r = await fetch(url, flops.has(url) ? { cache: 'reload' } : {}); if (!r.ok) throw Error(`${r.status}`); return r; } catch (e) { flops.add(url); throw e; } };
export function cueSheet() { return cues ??= get(MEDIA + 'vo/index.json').then(r => r.json() as Promise<Cues>).catch(() => { cues = null; return {}; }); }
export async function loadPack(id: string) {
  const c = (await cueSheet())[id], url = `${MEDIA}vo/${id}.mp3`;
  if (!c) return null;
  try {
    audio(); const r = await get(url);
    return { cues: c, buf: await ac!.decodeAudioData(await r.arrayBuffer()) };
  } catch { flops.add(url); return null; }
}
export type Pack = Awaited<ReturnType<typeof loadPack>>;
/** What the mouth should be doing, a hundred times a second, worked out from the recording. Loudness is relative to this line, so whispers move lips too. */
function lips(pack: NonNullable<Pack>, cue: number[]) {
  const d = pack.buf.getChannelData(0), sr = pack.buf.sampleRate, hop = sr / 100, n = Math.max(1, Math.floor(cue[1] * 100)), amp = new Float32Array(n), tone = new Float32Array(n), W = Math.floor(sr * 0.022), i0 = Math.floor(cue[0] * sr);
  for (let k = 0; k < n; k++) { let e = 1e-9, q = 0; const at = Math.floor(i0 + k * hop); for (let i = at; i < at + W; i++) { const x = d[i] ?? 0, y = x - (d[i - 1] ?? 0); e += x * x; q += y * y; } amp[k] = Math.sqrt(e / W); tone[k] = Math.sqrt(q / e) * (sr / 24000) ** 0.9; }
  const loud = [...amp].sort((a, b) => a - b), top = Math.max(0.004, loud[Math.floor(n * 0.93)]), voiced = [...tone].filter((_, k) => amp[k] > top * 0.22).sort((a, b) => a - b), lo = voiced[Math.floor(voiced.length * 0.08)] ?? 0, hi = Math.max(lo + 0.05, voiced[Math.floor(voiced.length * 0.92)] ?? 1);
  return (t: number) => { const k = Math.min(n - 1, Math.max(0, Math.round((t + 0.035) * 100))), a = amp[k] / top; return { amp: Math.min(1, Math.max(0, a - 0.09) ** 0.8 * 0.98), hiss: Math.min(1, Math.max(0, (tone[k] - lo) / (hi - lo))) }; };
}
export function speak(pack: Pack, key: string, rate = 1) {
  const cue = pack?.cues[key]; if (!pack || !cue || !ac) return null; const s = ac.createBufferSource(), read = lips(pack, cue), ctx = ac;
  s.buffer = pack.buf; s.playbackRate.value = rate; s.connect(voBus); s.start(0, cue[0], cue[1]);
  const now = ac.currentTime, t0 = performance.now(); duck.gain.cancelScheduledValues(now); duck.gain.setTargetAtTime(0.5, now, 0.03); duck.gain.setTargetAtTime(1, now + cue[1] / rate, 0.18); // everything else pipes down while somebody's talking
  return { dur: cue[1] / rate, stop: () => { try { s.stop(); } catch {} duck.gain.cancelScheduledValues(ctx.currentTime); duck.gain.setTargetAtTime(1, ctx.currentTime, 0.12); }, level: () => read((ctx.state === 'running' ? ctx.currentTime - now : (performance.now() - t0) / 1000) * rate) }; // lips keep moving even if the sound can't
}
/** The same thing with no sound, driven by the cartoon's own clock. For filming. */
export function mime(pack: Pack, key: string, now: () => number) { const cue = pack?.cues[key]; if (!pack || !cue) return null; const t0 = now(), read = lips(pack, cue); return { dur: cue[1], stop() {}, level: () => read(now() - t0) }; }
