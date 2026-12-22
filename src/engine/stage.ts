import * as THREE from 'three';
import { G, M, INK, LIGHT, aspect, boil, clamp, flat, fresh, kept, label, lerp, rnd, sweep, toon, V3, any, Label, LabelOpt } from './ink';
import { Actor } from './actors';
import { mods } from './mods';
import { Director } from './director';
import { Post, lens } from './post';
import { Scenery, Set3, build } from './sets';
import { Pack, blip, mime, music, motor, sfx, speak } from './sfx';

export interface Toon {
  id: string; title: string; series: Series; blurb: string;
  /** The real story underneath the joke. */
  news: readonly [headline: string, url?: string];
  /** key: 'voice|delivery|caption' with an optional fourth field when it should be spoken differently */
  vo: Record<string, string>;
  play(t: Stage): Promise<void>;
}
export type Series = 'In a Blender' | "Press n' Prompt" | 'Agents Gone Wild' | 'Big Money' | 'Slop' | 'House of Tomorrow' | 'The Government' | 'Office Hours' | 'Showbiz';
export interface Pick { t: string; c?: string }
interface Wait { until: () => boolean; go: () => void }
const VOICE_TINT: Record<string, string> = { narrator: '#ffffff', hank: '#ffb45e', gippy: '#58ffe0', clump: '#f3a283', vinny: '#c79bff', tort: '#b6e08c', unit: '#ffb067', dale: '#9cc8ff', zane: '#b9b0ff', larry: '#8be397', dot: '#ffa3d3', brick: '#ff9ea9', pam: '#ffc079', timmy: '#ffe07a', judge: '#d3b8ff', santa: '#ff9a9a', bear: '#ecb57a', guy: '#a9dcff', gal: '#ffc7dc', robo: '#9ff0c8', banana: '#ffe95e', frog: '#b5f07a', chip: '#bfe8ff', glenda: '#ffd0a0', gus: '#d9c7a8', fay: '#f0b3ff' };
const ease = { io: (k: number) => k * k * (3 - 2 * k), out: (k: number) => 1 - (1 - k) ** 3, in: (k: number) => k * k * k, back: (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, line: (k: number) => k };
export type Ease = keyof typeof ease;
const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface Els { host: HTMLElement; deck: HTMLElement; caption: HTMLElement; over: HTMLElement; hud: HTMLElement; goo: HTMLCanvasElement; prompt: HTMLElement }

let gl: THREE.WebGLRenderer | null = null, post: Post | null = null;
export function renderer() {
  if (!gl) { gl = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; post = new Post(gl); gl.shadowMap.type = THREE.PCFShadowMap; gl.domElement.setAttribute('aria-hidden', 'true'); }
  return gl;
}

const UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3();
const spikes = (n: number, inner = 0.55) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? inner : 1 - ((i * 7) % 5) * (n > 6 ? 0.07 : 0); return [Math.cos(a) * r, Math.sin(a) * r]; });
const blobs: THREE.BufferGeometry[] = [];
/** A puddle with some personality. */
function blob(i: number) { if (blobs[i]) return blobs[i]; const s = new THREE.Shape(), p = [i * 1.7, i * 2.9 + 1, i * 0.8 + 2]; for (let k = 0; k <= 40; k++) { const a = (k / 40) * Math.PI * 2, r = 0.86 + Math.sin(a * 3 + p[0]) * 0.13 + Math.sin(a * 5 + p[1]) * 0.09 + Math.sin(a * 2 + p[2]) * 0.1; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.022, bevelSegments: 3 }); g.rotateX(-Math.PI / 2); g.userData.shared = true; return blobs[i] = g; }

export class Stage {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 120);
  now = 0; dead = false; paused = false; auto = false; snapped = false; ended = false; seed = 1; noFit = false; onPoke?: (a: Actor) => void; onEnd?: (line: string, score?: string) => void;
  pointer = { x: 0, y: 0, u: 0.5, v: 0.5, moved: 0, down: false, inside: false };
  lens = lens(); actors: Actor[] = []; said: { key: string; at: number; dur: number; cue: number }[] = [];
  private waits: Wait[] = []; private ticks = new Set<(dt: number) => void>(); look = new THREE.Vector3(0, 2, 0); pos = new THREE.Vector3(0, 2.7, 13.4); private quake = 0; private boilT = 0;
  private bits: { m: THREE.Object3D; v: THREE.Vector3; w: THREE.Vector3; life: number; r: number; goo?: string; fade?: boolean; g: number }[] = [];
  private set3d = new THREE.Group(); private set: Set3 | null = null; private key!: THREE.DirectionalLight; private talk: { a: Actor | null; s: ReturnType<typeof speak>; end: number } | null = null;
  private motors: { stop(): void }[] = []; private drips: { x: number; y: number; r: number; v: number; c: string; len: number; born: number }[] = []; private gooDirty = false; private raf = 0; private last = 0; private hot = new Set<() => void>();
  asking = false; deep = 3; cut!: Director; private frozen = 0; private sprites: { m: THREE.Object3D; t: number; dur: number; f: (k: number, dt: number) => void }[] = []; private irisTo = 1; private spot: THREE.Vector3 | null = null; private popV = 0;
  private fit = 0; private fitTo = 0; private fitIn = 0;
  private ro?: ResizeObserver; private off: (() => void)[] = []; private hops = new Map<THREE.Object3D, { y: number }>();
  /** Which finger the stage is following, what's being held right now, and when anybody last did anything. */
  private finger: number | null = null; private hands = new Set<(keysOnly?: boolean) => void>(); private keys = false; private idle = 0; private nags = 0; private hint = ''; private help?: () => void; private mashed = -9;
  constructor(public toon: Toon, public el: Els, public pack: Pack) {
    const r = renderer(); el.host.prepend(r.domElement);
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#c9b6d6', 1.9));
    const k = this.key = new THREE.DirectionalLight('#fff4df', 2.3); k.position.set(-5, 10, 8); k.castShadow = true; k.shadow.mapSize.set(2048, 2048);
    Object.assign(k.shadow.camera, { left: -10, right: 10, top: 9, bottom: -6, near: 1, far: 30 }); k.shadow.bias = -0.002; k.shadow.normalBias = 0.04; this.scene.add(k, this.set3d);
    const fit = () => { const w = el.host.clientWidth || 960, h = el.host.clientHeight || 540; r.setPixelRatio(post!.quality ? Math.min(devicePixelRatio, 2) : 1); r.setSize(w, h, false); aspect.value = this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); el.goo.width = w; el.goo.height = h; this.gooDirty = true; };
    fit(); this.ro = new ResizeObserver(fit); this.ro.observe(el.host);
    const move = (e: PointerEvent) => { if (this.finger === null || e.pointerId === this.finger) this.track(e); };
    const dn = (e: PointerEvent) => { if (e.isPrimary && !this.hands.size) this.finger = null; if (this.finger === null || this.finger === e.pointerId) { this.finger = e.pointerId; this.track(e); this.pointer.down = true; } if (this.onPoke && !(e.target as HTMLElement).closest('button')) this.jab(e, el.host.getBoundingClientRect()); }, up = (e: PointerEvent) => { if (this.finger === e.pointerId || this.finger === null) { this.finger = null; this.pointer.down = false; } };
    const on = <E extends Event>(at: EventTarget, type: string, f: (e: E) => void, how = false) => { at.addEventListener(type, f as EventListener, how); this.off.push(() => at.removeEventListener(type, f as EventListener, how)); }, busy = () => { if (this.idle < Infinity) this.idle = this.now; };
    on(el.host, 'pointermove', move); on(el.host, 'pointerdown', dn); on(window, 'pointerup', up); on(window, 'pointercancel', up); on(window, 'input', busy);
    on(window, 'pointerdown', () => { this.keys = false; busy(); }, true); on(window, 'pointermove', (e: PointerEvent) => { if (e.buttons) busy(); });
    // leaning on Enter shouldn't answer the next question as well
    on(window, 'keydown', (e: KeyboardEvent) => { this.keys = true; busy(); if (e.repeat && e.key === 'Enter' && el.deck.contains(e.target as Node) && !el.deck.matches('.mash, .cranking')) e.preventDefault(); }, true);
    on(window, 'blur', () => this.drop(true)); on(document, 'visibilitychange', () => { if (document.hidden) this.drop(); });
    this.dim(1); this.cut = new Director(this, calm); this.lens.iris = 0; this.clearDeck(); el.caption.textContent = ''; el.hud.textContent = ''; el.over.replaceChildren(); this.scenery({});
  }
  private track(e: PointerEvent) { const b = this.el.host.getBoundingClientRect(); this.pointer.inside = true; this.aim((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height); }
  /** Whatever they're holding, they aren't any more. */
  private drop(keysOnly = false) { for (const f of [...this.hands]) f(keysOnly); }
  private aim(u: number, v: number) { this.pointer.u = u; this.pointer.v = v; this.pointer.moved++; const p = new THREE.Vector3(u * 2 - 1, 1 - v * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize(), d = -this.cam.position.z / p.z; this.pointer.x = this.cam.position.x + p.x * d; this.pointer.y = this.cam.position.y + p.y * d; }

  /** Somebody clicked the talent. */
  private jab(e: PointerEvent, b: DOMRect) {
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), this.cam);
    for (const hit of ray.intersectObjects(this.actors, true)) { let o: THREE.Object3D | null = hit.object; while (o && !(o instanceof Actor)) o = o.parent; if (o instanceof Actor && !o.dead) { this.squash(o); this.onPoke?.(o); return; } }
  }
  squash(a: Actor) { if (a.busy) return; a.busy = true; void this.tween(0.45, k => { const w = Math.sin(k * 15) * (1 - k) * 0.24; a.body.scale.set(1 + w, 1 - w, 1 + w); }, 'line').then(() => { a.busy = false; }); }

  // ---- running ----
  start() { this.last = performance.now(); const f = (n: number) => { if (this.dead) return; this.raf = requestAnimationFrame(f); const dt = Math.min(0.05, (n - this.last) / 1000); if (!this.paused) { this.step(dt); this.draw(); if (document.visibilityState === 'visible') post!.pace((n - this.last) / 1000); } this.last = n; }; this.raf = requestAnimationFrame(f); this.run(); }
  run() { return this.toon.play(this).catch(e => { console.error(`[${this.toon.id}]`, e); if (this.auto) throw e; }); }
  destroy() {
    this.dead = true; cancelAnimationFrame(this.raf); this.ro?.disconnect(); this.off.forEach(f => f()); this.talk?.s?.stop(); this.motors.forEach(m => m.stop()); music(null); this.drop(); this.hands.clear(); this.el.host.style.touchAction = '';
    this.clearDeck(); this.hot.forEach(f => f()); this.hot.clear(); this.el.over.replaceChildren(); this.el.caption.textContent = ''; this.el.hud.textContent = '';
    this.trash(this.scene); if (this.set?.fore) this.trash(this.set.fore); this.key.shadow.dispose(); blobs.forEach(g => g.dispose()); sweep();
  }
  /** Pull the wide shot back just enough that nobody standing on stage is cut off by the frame. */
  private reframe(dt: number) {
    this.fitIn -= dt; if (this.fitIn <= 0) {
      this.fitIn = 0.2; let need = 0; const b = new THREE.Box3();
      if (!this.noFit && this.pos.z > 12 && Math.abs(this.pos.x) < 0.6) for (const a of this.actors) { if (a.parent !== this.scene || Math.abs(a.position.x) > 6.9 || a.position.y > 6) continue; a.updateWorldMatrix(true, true); b.makeEmpty(); for (const c of a.body.children) if (!c.userData.ink) b.expandByObject(c); if (b.isEmpty()) continue; const x = Math.max(Math.abs(b.min.x), Math.abs(b.max.x)); if (x < 9) need = Math.max(need, (x + 0.15) / 0.4427 + a.position.z - this.pos.z); }
      this.fitTo = clamp(need, 0, 3.8);
    }
    this.fit = this.now < 0.3 ? this.fitTo : lerp(this.fit, this.fitTo, 1 - Math.exp(-dt * 4));
  }
  step(dt: number) {
    if (this.frozen > 0) { this.frozen -= dt; if (!this.talk) dt *= 0.06; }
    this.now += dt; this.boilT += dt; if (this.boilT > 0.125) { this.boilT = 0; boil.value = Math.floor(rnd(1000)); }
    if (this.talk) { const t = this.talk; if (this.now >= t.end) { if (t.a) t.a.amp = 0; this.talk = null; } else if (t.a) { const l = t.s?.level(); const amp = l ? l.amp : Math.abs(Math.sin(this.now * 13) * Math.sin(this.now * 5.3)); t.a.amp = lerp(t.a.amp, amp, 1 - Math.exp(-dt * 48)); t.a.wide = lerp(t.a.wide, l ? l.hiss : 0.5 + Math.sin(this.now * 7) * 0.45, 1 - Math.exp(-dt * 26)); } }
    this.eyeline(); for (const a of this.actors) { a.onFx ??= (w, n) => this.acted(a, w, n); a.tick(dt); } this.effects(dt);
    for (const f of [...this.ticks]) f(dt);
    this.physics(dt); this.set?.tick(dt, this.now);
    for (let i = this.waits.length - 1; i >= 0; i--) if (this.waits[i]?.until()) { const w = this.waits.splice(i, 1)[0]; w.go(); }
    const q = calm ? 0 : this.quake; this.quake = Math.max(0, this.quake - dt * 2.2);
    this.reframe(dt); this.cut.step(dt, this.fit, q); const L = this.lens; L.iris = this.noFit ? 1 : lerp(L.iris, this.irisTo, 1 - Math.exp(-dt * (this.irisTo < 1 ? 4.5 : 3.6))); if (this.irisTo === 1 && L.iris > 0.985) L.iris = 1; if (this.spot && this.irisTo < 1) { const v = this.spot.clone().project(this.cam); L.irisAt.lerp(new THREE.Vector2(clamp((v.x + 1) / 2, 0.1, 0.9), clamp((v.y + 1) / 2, 0.22, 0.78)), 0.12); }
    if (this.asking && !this.auto && !this.noFit && this.now - this.idle > 10) this.nag();
    LIGHT.pop.value.w = this.popV = Math.max(0, this.popV - dt * 9 * Math.max(0.4, this.popV));
  }
  /** Everyone looks at whoever is talking. Whoever is talking looks at somebody. */
  private eyeline() {
    const sp = this.talk?.a ?? null; if (sp) { const f = sp.parts.face ?? sp; this.ear = f.getWorldPosition(this.ear ?? new THREE.Vector3()); this.earOf = sp; }
    for (const a of this.actors) { if (a === sp) { let best: Actor | null = null, d = 99; for (const b of this.actors) if (b !== a && !b.dead && b.visible) { const q = Math.abs(b.position.x - a.position.x) + (b === this.prevTalker ? -3 : 0); if (q < d) { d = q; best = b; } } a.attend = best ? (best.parts.face ?? best).getWorldPosition(a.attend ?? new THREE.Vector3()) : null; } else a.attend = this.ear && this.earOf !== a && !this.earOf?.dead ? (a.attend ?? new THREE.Vector3()).copy(this.ear) : null; }
  }
  private ear: THREE.Vector3 | null = null; private earOf: Actor | null = null; private prevTalker: Actor | null = null;
  draw() { const l = this.lens; const f = this.set?.fore; f?.ride(this.cam, this.now, 0.016, this.cut.wide && this.pos.z > 11.5 && l.iris > 0.98, this.cut.close); l.time = this.now; const r = renderer(); post!.render(this.scene, this.cam, l); if (f?.visible) { r.autoClear = false; r.render(f, this.cam); r.autoClear = true; } this.paintGoo(); }

  // ---- time ----
  until(f: () => boolean) { return new Promise<void>(go => this.waits.push({ until: f, go })); }
  wait(s: number) { const e = this.now + s; return this.until(() => this.now >= e); }
  every(f: (dt: number) => void) { this.ticks.add(f); return () => { this.ticks.delete(f); }; }
  tween(dur: number, f: (k: number) => void, e: Ease = 'io') { this.cut.action(dur); return this.run2(dur, f, e); }
  private run2(dur: number, f: (k: number) => void, e: Ease = 'io') { const s = this.now; f(0); const off = this.every(() => { const k = clamp((this.now - s) / dur); f(ease[e](k)); if (k >= 1) off(); }); return this.wait(dur); }
  move(o: THREE.Object3D, to: Partial<{ x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number }>, dur = 0.5, e: Ease = 'io') {
    const p = o.position.clone(), r = o.rotation.clone(), s = o.scale.x, G0 = this.ground(o), air = to.y === undefined && p.y !== G0; if (air) p.y = G0; else if (to.y !== undefined) this.hops.delete(o);
    if (dur > 0.05) this.cut.action(dur, o); return this.run2(dur, k => { o.position.set(lerp(p.x, to.x ?? p.x, k), air && this.hops.has(o) ? o.position.y : lerp(p.y, to.y ?? p.y, k), lerp(p.z, to.z ?? p.z, k)); if (to.rx !== undefined) o.rotation.x = lerp(r.x, to.rx, k); if (to.ry !== undefined) o.rotation.y = lerp(r.y, to.ry, k); if (to.rz !== undefined) o.rotation.z = lerp(r.z, to.rz, k); if (to.s !== undefined) o.scale.setScalar(lerp(s, to.s, k)); }, e);
  }
  /** Where somebody's feet belong, even if they're in the air this second. */
  private ground(o: THREE.Object3D) { return this.hops.get(o)?.y ?? o.position.y; }
  /** Put somebody down before the player picks them up. */
  private land(o: THREE.Object3D) { o.position.y = this.ground(o); this.hops.delete(o); }
  hop(o: THREE.Object3D, h = 0.8, dur = 0.42) { const y = this.ground(o), up = o.position.y - y, me = { y }; this.hops.set(o, me); this.cut.action(dur, o); if (o instanceof Actor) o.bump(0.45); return this.run2(dur, k => { if (this.hops.get(o) !== me) return; o.position.y = y + Math.sin(k * Math.PI) * h + up * (1 - k) ** 2; if (k >= 1) this.hops.delete(o); }, 'line'); }
  async walk(a: Actor, x: number, speed = 3.2) { const x0 = a.position.x, d = Math.max(0.12, Math.abs(x - x0) / speed), y = this.ground(a), face = x > x0 ? 0.95 : -0.95; this.cut.action(d, a); a.bump(0.18); void this.run2(Math.min(0.16, d / 3), k => { a.rotation.y = face * k; }); await this.run2(d, k => { a.position.x = lerp(x0, x, k < 0.12 ? k * k / 0.2256 : k > 0.88 ? 1 - (1 - k) ** 2 / 0.2256 : (k - 0.06) / 0.88); }, 'line'); a.position.set(x, y, a.position.z); a.bump(0.22); void this.run2(0.18, k => { a.rotation.y = face * (1 - k); }); }

  // ---- staging ----
  add<T extends THREE.Object3D>(o: T, x?: number, y = 0, z = 0): T { if (x !== undefined) o.position.set(x, y, z); if (o instanceof Actor && !this.actors.includes(o)) this.actors.push(o); this.scene.add(o); return o; }
  gone(o: THREE.Object3D) { o.removeFromParent(); this.hops.delete(o); this.trash(o); this.actors = this.actors.filter(a => a !== o); }
  text(s: string, x: number, y: number, z: number, o?: LabelOpt): Label { return this.add(label(s, o), x, y, z); }
  scenery(o: Scenery) { this.deep = o.pattern === 'stars' ? 60 : o.pattern === 'racks' ? 5 : 3; this.trash(this.set3d); this.set3d.clear(); if (this.set?.fore) this.trash(this.set.fore); this.set = build(o, this.toon.id); this.set3d.add(this.set.g); this.lens.wet = this.set.wet; this.set.tick(0, this.now); this.scene.background = new THREE.Color(o.wall ?? '#8fd0c4'); return this; }
  /** Give the graphics card its memory back. Anything that turns up again afterwards just gets uploaded again. */
  private trash(root: THREE.Object3D) { root.traverse(o => { const m = o as THREE.Mesh; if (m.geometry && !m.geometry.userData.shared && !(o as THREE.Sprite).isSprite) m.geometry.dispose(); if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose(); for (const mt of [m.material].flat() as (THREE.MeshBasicMaterial | undefined)[]) if (mt && !kept.has(mt)) { mt.map?.dispose(); mt.dispose(); } }); }
  camTo(x: number, y: number, z: number, lx = x, ly = y - 0.5, dur = 0.7, lz = 0) { this.cut.home(Math.min(dur, 0.3)); const p = this.pos.clone(), l = this.look.clone(); return this.run2(dur || 0.001, k => { this.pos.set(lerp(p.x, x, k), lerp(p.y, y, k), lerp(p.z, z, k)); this.look.set(lerp(l.x, lx, k), lerp(l.y, ly, k), lerp(l.z, lz, k)); }); }
  wide(dur = 0.6) { return this.camTo(0, 2.7, 13.4, 0, 2, dur); }
  close(a: THREE.Object3D, dur = 0.35, dist = 6.6) { const h = (a instanceof Actor ? a.tall * a.scale.y * 0.68 : 1.4); return this.camTo(a.position.x, a.position.y + h + 0.2, a.position.z + dist, a.position.x, a.position.y + h, dur, a.position.z); }
  shake(n = 1) { this.quake = Math.max(this.quake, n); if (n >= 0.45) { this.cut.action(0.35); this.cut.punch(Math.min(1.2, n * 0.7)); } if (n >= 0.8 && !calm) this.frozen = 0.07; }
  flash(color = '#fff', dur = 0.25) { if (calm) return; const d = document.createElement('div'); d.className = 'flash'; d.style.background = color; d.style.animationDuration = dur + 's'; this.el.over.append(d); setTimeout(() => d.remove(), dur * 1000 + 50); }
  dim(k: number) { LIGHT.dim.value = k; }
  snap() { this.snapped = true; }
  /** For the thumbnail: back to the wide. */
  poster() { const c = this.cut; c.home(0); c.step(0, this.fit, 0); this.lens.iris = 1; this.lens.punch = 0; this.lens.lines = 0; }

  // ---- sound & speech ----
  fx = sfx; music = music;
  motor(base?: number) { const m = motor(base); this.motors.push(m); return m; }
  line(key: string) { const l = this.toon.vo[key]; if (!l) throw new Error(`${this.toon.id}: no line "${key}"`); const [voice, how, text] = l.split('|'); return { voice, how, text }; }
  /** Say a scripted line. Finds the speaker by voice unless told otherwise. */
  async say(key: string, who?: Actor | null, o: { rate?: number; hold?: number } = {}) {
    const l = this.line(key), a = who === undefined ? this.actors.find(x => x.voice === l.voice && !x.dead) ?? null : who; if (this.dead) return;
    this.talk?.s?.stop(); if (this.talk?.a) this.talk.a.amp = 0;
    const s = this.auto ? mime(this.pack, key, () => this.now) : speak(this.pack, key, o.rate), dur = s?.dur ?? (this.pack?.cues[key]?.[1] ?? 0.7 + l.text.length * 0.056);
    const t = { a, s, end: this.now + dur }; this.talk = t; this.said.push({ key, at: this.now, dur, cue: this.pack?.cues[key]?.[0] ?? 0 }); this.cap(l.text, l.voice); if (this.earOf !== a) this.prevTalker = this.earOf; a?.inhale(); this.cut.say(a, dur);
    const crowd = () => this.actors.filter(x => x !== a && !x.dead && x.visible); if (dur > 2.6) void this.wait(dur * rnd(0.4, 0.62)).then(() => { if (this.talk === t) for (const x of crowd()) if (Math.random() < 0.6) x.hear(false); });
    await this.until(() => this.now >= t.end || this.talk !== t); if (this.talk === null || this.talk === t) { this.cut.done(); crowd().forEach((x, i) => { if (Math.random() < 0.72) void this.wait(i * 0.07).then(() => x.hear(true)); }); await this.wait(o.hold ?? 0.16); if (!this.talk) this.cap(''); }
  }
  hush() { this.talk?.s?.stop(); if (this.talk?.a) this.talk.a.amp = 0; this.talk = null; this.cap(''); }
  get talking() { return !!this.talk; }
  cap(text: string, voice = '') { const c = this.el.caption; c.textContent = mods.legal && text ? text.replace(/([.!?])(?=\s|$)/, ', allegedly$1') : text; c.style.color = VOICE_TINT[voice] ?? '#fff'; c.hidden = !text; }
  hud(text: string) { this.el.hud.textContent = text; this.el.hud.hidden = !text; }
  card(text: string, dur = 1.6, cls = '') { const d = document.createElement('div'); d.className = 'card ' + cls; d.textContent = text; this.el.over.append(d); return this.wait(dur).then(() => d.remove()); }

  // ---- mess ----
  /** A short-lived bit of drawing. f gets 0..1. */
  sprite(m: THREE.Object3D, dur: number, f: (k: number, dt: number) => void) { this.scene.add(m); this.sprites.push({ m, t: 0, dur, f }); f(0, 0); return m; }
  private effects(dt: number) { for (let i = this.sprites.length - 1; i >= 0; i--) { const s = this.sprites[i]; s.t += dt; if (s.t >= s.dur) { this.scene.remove(s.m); const w = s.m as THREE.Mesh; if (w.userData.word) { (w.material as THREE.MeshBasicMaterial).map?.dispose(); (w.material as THREE.Material).dispose(); w.geometry.dispose(); } this.sprites.splice(i, 1); } else s.f(s.t / s.dur, dt); } }
  /** A comic-book noise. It punches a hole in the picture's alpha, which is how the lens knows to leave it sharp. */
  word(text: string, x: number, y: number, z = 1.5, color = '#ffd23e', size = 1) {
    const cv = document.createElement('canvas'), c = cv.getContext('2d')!; cv.width = 768; cv.height = 256; let px = 150; do { c.font = `${px}px Chango, sans-serif`; px -= 6; } while (c.measureText(text).width > 690); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 40; c.strokeStyle = INK; c.strokeText(text, 384, 134); c.lineWidth = 18; c.strokeStyle = '#fff'; c.strokeText(text, 384, 128); const g = c.createLinearGradient(0, 70, 0, 190); g.addColorStop(0, '#fff6c0'); g.addColorStop(0.45, color); g.addColorStop(1, '#f2402c'); c.fillStyle = g; c.fillText(text, 384, 128);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor })); m.renderOrder = 60; m.userData.word = true; m.position.set(clamp(x, -4, 4), clamp(y, 1, 4.6), z); { const e = V.copy(m.position).project(this.cam), hw = (1.75 * size * 1.1) / (this.cam.position.distanceTo(m.position) * Math.tan((this.cam.fov * Math.PI) / 360) * this.cam.aspect), lim = Math.max(0, 0.97 - hw), hv = hw * this.cam.aspect * 0.32; if (e.z < 1) { e.x = clamp(e.x, -lim, lim); e.y = clamp(e.y, -0.6, Math.max(0, 0.96 - hv)); m.position.copy(e.unproject(this.cam)); } } const r = rnd(-0.16, 0.16); this.sprite(m, 0.85, k => { const s = size * (k < 0.16 ? 0.3 + (k / 0.16) * 1 : k < 0.26 ? 1.3 - (k - 0.16) * 3 : 1 + (k - 0.26) * 0.12); m.scale.set(s, s, 1); m.quaternion.copy(this.cam.quaternion); m.rotateZ(r * (1 - k * 0.3)); m.visible = k < 0.8 || Math.floor(k * 40) % 2 === 0; });
  }
  private star(x: number, y: number, z: number, R: number, c: string, n = 9, dur = 0.3, glow = 0.8) { const m = M(G.slab(spikes(n), 0.04), c, { at: [x, y, z], glow, line: 0.007, gloss: 0 }), r = rnd(6); m.castShadow = false; this.sprite(m, dur, k => { m.scale.setScalar(R * (k < 0.3 ? 0.3 + k * 2.6 : 1.08 - (k - 0.3) * 1.3)); m.quaternion.copy(this.cam.quaternion); m.rotateZ(r + k * 0.5); }); }
  /** Feelings, drawn in the air. */
  private acted(a: Actor, what: string, n: number) {
    const f = a.parts.face; if (!f || !a.visible) return; const p = f.getWorldPosition(new THREE.Vector3()), S = a.getWorldScale(new THREE.Vector3()).x, m = a.moodName;
    if (what === 'land' || what === 'step') { a.getWorldPosition(p); if (p.y > 0.5) return; const N = what === 'land' ? 7 : 1; for (let i = 0; i < N; i++) { const s = N > 1 ? (i % 2 ? 1 : -1) : -Math.sign(a.rotation.y) || rnd(-1, 1), q = M(G.ball(1), '#f3ead9', { at: [p.x + s * 0.4 * S, 0.1, p.z + rnd(-0.2, 0.4)], scale: 0.1, line: 0.004, gloss: 0 }), vx = s * rnd(0.6, 1.9) * (0.4 + n), r = rnd(0.12, 0.26) * (0.5 + n * 0.6) * S; q.castShadow = false; this.sprite(q, rnd(0.35, 0.6), (k, dt) => { q.position.x += vx * dt * (1 - k); q.position.y += dt * 0.5; q.scale.setScalar(r * Math.sin(Math.min(1, k * 1.5 + 0.25) * Math.PI * 0.98) + 0.001); }); } if (what === 'land' && n > 0.7) this.shake(0.3); return; }
    if (n < 0.3 || a.getWorldPosition(new THREE.Vector3()).z < -3 || this.now < 0.8) return; const y = p.y + 0.95 * S;
    if (m === 'shock') for (let i = 0; i < 5; i++) { const an = 1.571 + (i - 2) * 0.42, l = M(G.pill(0.045, 0.42), '#ffd23e', { rot: [0, 0, an - 1.571], glow: 0.7, line: 0.005 }); l.castShadow = false; this.sprite(l, 0.5, k => { const d = (0.75 + Math.min(1, k * 4) * 0.55) * S; l.position.set(p.x + Math.cos(an) * d, p.y + 0.3 * S + Math.sin(an) * d, p.z + 0.1); l.scale.set(S, S * Math.sin(Math.min(1, k * 1.15 + 0.12) * 3.1) + 0.01, S); }); }
    if (m === 'scared' || m === 'sad') for (let i = 0; i < (m === 'sad' ? 1 : 4); i++) { const s = i % 2 ? 1 : -1, d = M(G.soft([[0, 0], [0.1, 0.04], [0.12, 0.13], [0.05, 0.27], [0, 0.36]]), '#7fd4ff', { line: 0.004, gloss: 1 }), vx = s * rnd(0.9, 1.9), v0 = rnd(1.6, 2.8); d.castShadow = false; this.sprite(d, 0.75, k => { const t = k * 0.75; m === 'sad' ? d.position.set(p.x + 0.26 * S, p.y - 0.15 - k * 0.8 * S, p.z + 0.28 * S) : d.position.set(p.x + s * 0.6 * S + vx * t, y - 0.25 + v0 * t - 5 * t * t, p.z); d.rotation.z = m === 'sad' ? 0 : -s * 0.7; d.scale.setScalar(S * (1 - k * k * k)); }); }
    if (m === 'angry') for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, q = M(G.ball(1), '#fff6f0', { scale: 0.01, line: 0.0045, gloss: 0 }), dl = Math.floor(i / 2) * 0.13; q.castShadow = false; this.sprite(q, 0.55 + dl, k => { const u = clamp((k * (0.55 + dl) - dl) / 0.55); q.position.set(p.x + s * (0.75 + u * 0.9) * S, p.y + (0.35 + u * 0.8) * S, p.z - 0.3 * S); q.scale.setScalar(0.001 + Math.sin(u * 3.14) * 0.21 * S); }); }
    if (m === 'happy' || m === 'smug') for (let i = 0; i < (m === 'smug' ? 1 : 4); i++) { const an = 0.5 + i * 0.75, k0 = i * 0.1, q = M(G.slab(spikes(4, 0.28), 0.05), '#fff3a0', { glow: 0.9, line: 0.005, gloss: 0 }); q.castShadow = false; this.sprite(q, 0.55 + k0, k => { const u = clamp((k * (0.55 + k0) - k0) / 0.55); m === 'smug' ? q.position.set(p.x + 0.42 * S, p.y + 0.12 * S, p.z + 0.45 * S) : q.position.set(p.x + Math.cos(an) * 1.15 * S, p.y + (0.25 + Math.sin(an) * 0.95) * S, p.z + 0.2); q.rotation.z = u * 1.6; q.scale.setScalar(0.001 + Math.sin(u * 3.14) * (m === 'smug' ? 0.34 : 0.24) * S); }); }
    if (m === 'crazy') for (let i = 0; i < 4; i++) { const q = M(G.slab(spikes(5, 0.45), 0.08), ['#ffd23e', '#ff4e64', '#58ffe0', '#ffd23e'][i], { glow: 0.5, line: 0.005 }); q.castShadow = false; this.sprite(q, 1.5, k => { const an = k * 11 + i * 1.571; f.getWorldPosition(p); q.position.set(p.x + Math.cos(an) * 0.95 * S, p.y + 0.95 * S + Math.sin(an * 2) * 0.05, p.z - 0.5 + Math.sin(an) * 0.6 * S); q.rotation.set(0, k * 9, 0.3); q.scale.setScalar(0.17 * S * Math.min(1, k * 8, (1 - k) * 8) + 0.001); }); }
  }
  private physics(dt: number) {
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i]; b.life -= dt; b.v.y -= b.g * dt; b.m.position.addScaledVector(b.v, dt); if (b.goo) { const s = Math.min(1.1, b.v.length() * 0.09); b.m.quaternion.setFromUnitVectors(UP, V.copy(b.v).normalize()); b.m.scale.set(b.r * (1 - s * 0.3), b.r * (1 + s), b.r * (1 - s * 0.3)); } else { b.m.rotation.x += b.w.x * dt; b.m.rotation.z += b.w.z * dt; }
      if (b.m.position.y < b.r && b.v.y < 0 && b.g > 0) {
        if (b.goo) { this.puddle(b.m.position.x, b.m.position.z, b.goo, b.r * rnd(1.4, 2.6)); this.scene.remove(b.m); this.bits.splice(i, 1); continue; }
        b.m.position.y = b.r; b.v.y *= -0.42; b.v.x *= 0.6; b.v.z *= 0.6; b.w.multiplyScalar(0.55); if (Math.abs(b.v.y) < 0.6) b.v.y = 0;
      }
      if (b.fade) b.m.scale.multiplyScalar(1 - dt * 1.6);
      if (b.life < 0) { if (b.goo || b.fade) this.scene.remove(b.m); this.bits.splice(i, 1); }
    }
  }
  toss(m: THREE.Object3D, v: V3, o: { life?: number; r?: number; goo?: string; fade?: boolean; g?: number; spin?: number } = {}) { this.scene.attach(m); this.bits.push({ m, v: new THREE.Vector3(...v), w: new THREE.Vector3(rnd(-1, 1), 0, rnd(-1, 1)).multiplyScalar(o.spin ?? 9), life: o.life ?? 9, r: o.r ?? 0.15, goo: o.goo, fade: o.fade, g: o.g ?? 13 }); }
  puddle(x: number, z: number, c: string, r = 0.4) { const p = new THREE.Mesh(blob(Math.floor(rnd(6))), toon(c, { gloss: 1 })), sx = r * rnd(0.85, 1.4); p.position.set(x, 0.008 + rnd(0.012), Math.max(-5, z)); p.rotation.y = rnd(6); p.receiveShadow = true; this.scene.add(p); void this.run2(0.28, k => { p.scale.set(sx * k, 1, r * k); }, 'back'); }
  splat(x: number, y: number, z: number, c = '#d7263d', n = 14, power = 5) { sfx('splat'); this.cut.action(0.6); this.cut.punch(0.35); this.star(x, y, z + 0.2, 0.3 * power * 0.5, c, 11, 0.2, 0); for (let i = 0; i < n * 1.7; i++) { const r = i < n ? rnd(0.06, 0.22) : rnd(0.03, 0.07), m = M(G.ball(1), c, { at: [x, y, z], scale: r, line: 0.005, gloss: 1 }); this.scene.add(m); this.toss(m, [rnd(-1, 1) * power, rnd(0.2, 1.2) * power, rnd(-0.4, 1) * power * 0.7], { goo: c, r }); } }
  boom(x: number, y: number, z = 0, size = 1) {
    sfx('boom'); this.shake(1.3 * size); if (!calm) this.flash('#fff6c9', 0.16); LIGHT.pop.value.set(x, y, z + 1.5, this.popV = 2.4 * size); this.star(x, y, z + 0.9, 2.5 * size, '#ff6a1f', 13, 0.4); this.star(x, y, z + 1.0, 1.8 * size, '#ffdf3e', 11, 0.34, 1.2); this.star(x, y, z + 1.1, 1.0 * size, '#ffffff', 9, 0.26, 1.8); if (size >= 0.7) this.word(any(['BOOM!', 'KABOOM!', 'BLAM!', 'KRAK!']), x, y + 1.4 * size, z + 2, '#ffd23e', Math.min(1.25, 0.6 + size * 0.45));
    const ring = new THREE.Mesh(G.ring(1, 0.05), flat('#fff6d8')); this.sprite(ring, 0.42, k => { ring.position.set(x, y, z); ring.quaternion.copy(this.cam.quaternion); const s = (0.6 + (1 - (1 - k) ** 3) * 4.6) * size; ring.scale.set(s, s, s * (1 - k)); });
    const hot = ['#fff3b0', '#ffc02e', '#ff7a1f', '#c8443a', '#6b5162', '#514760'].map((c, i) => toon(c, { gloss: 0, ...(i < 3 ? { glow: 1 - i * 0.3 } : {}) }));
    // the fireball: a big quick middle, a crown thrown outward, then smoke that climbs and comes apart
    const lump = (R: number, vx: number, vy: number, vz: number, up: number, dur: number, late: number) => { const m = M(G.puff(Math.floor(rnd(5))), '#ffc02e', { at: [x, y, z], scale: 0.1, line: 0.005, gloss: 0 }), w = rnd(-2.4, 2.4), sq = rnd(0.86, 1.1); m.castShadow = false; m.rotation.set(rnd(6), rnd(6), rnd(6)); this.sprite(m, dur, (k, dt) => { const d = Math.exp(-k * 5.5); m.position.x += vx * dt * d * 2.6; m.position.y = Math.max(R * 0.45, m.position.y + (vy * d * 2.6 + up * Math.min(1, k * 3)) * dt); m.position.z += vz * dt * d; m.rotation.z += w * d * dt; m.rotation.x += w * 0.25 * dt; m.material = hot[clamp(Math.floor((k + late) * 9), 0, 5)]; const g = k < 0.14 ? 0.3 + k * 5.4 : 1.056 * (1 - ((k - 0.14) / 0.86) ** 1.7); m.scale.set(R * g + 0.001, R * g * sq + 0.001, R * g + 0.001); }); };
    for (let i = 0; i < 4; i++) lump(rnd(0.7, 0.95) * size, rnd(-0.5, 0.5) * size, rnd(-0.2, 0.7) * size, rnd(0, 0.5), rnd(0.5, 1.2), rnd(0.8, 1.05), -0.05);
    for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.28 + rnd(-0.2, 0.2), sp = rnd(1.8, 4.4) * size; lump(rnd(0.26, 0.55) * size, Math.cos(a) * sp, Math.sin(a) * sp * 0.9, rnd(-0.8, 1) * size, rnd(0.5, 1.6), rnd(0.7, 1.3), rnd(-0.02, 0.16)); }
    for (let i = 0; i < 7; i++) lump(rnd(0.3, 0.6) * size, rnd(-0.7, 0.7) * size, rnd(0.6, 2.2) * size, rnd(-0.6, 0), rnd(1.6, 3), rnd(1.4, 2.1), 0.34);
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(G.pill(0.035, 0.4), toon('#ffd86b', { glow: 1.6 })), a = rnd(6.28), v = new THREE.Vector3(Math.cos(a), Math.sin(a) + 0.4, rnd(-0.3, 0.6)).multiplyScalar(rnd(6, 12) * size); m.position.set(x, y, z); this.sprite(m, rnd(0.35, 0.7), (k, dt) => { v.y -= 14 * dt; m.position.addScaledVector(v, dt); m.quaternion.setFromUnitVectors(UP, V.copy(v).normalize()); m.scale.set(1 - k, 1.5 - k, 1 - k); }); }
    for (let i = 0; i < 8; i++) { const m = M(G.box(0.24, 0.18, 0.14, 0.03), ['#4b4055', '#6b5162', '#8a7a8a'][i % 3], { at: [x, y, z], scale: rnd(0.6, 1.4) * size, line: 0.005 }); this.scene.add(m); this.toss(m, [rnd(-6, 6) * size, rnd(3, 9) * size, rnd(-1, 4)], { life: 3, r: 0.1, spin: 14 }); }
    if (y < 3.2) { const s = new THREE.Mesh(blob(2), flat(INK, 0.42)); s.position.set(x, 0.011, z); this.sprite(s, 9, k => { const q = Math.min(1, k * 60) * 1.7 * size * (k > 0.8 ? (1 - k) * 5 : 1); s.scale.set(q, 1, q * 0.7); }); }
  }
  puff(x: number, y: number, z = 0, c = '#e9e4ee', n = 6) { for (let i = 0; i < n * 1.6; i++) { const m = M(G.puff(i % 5), c, { at: [x + rnd(-0.3, 0.3), y, z + rnd(-0.1, 0.2)], scale: 0.01, line: 0.005, gloss: 0 }), R = rnd(0.16, 0.42), vx = rnd(-1.3, 1.3), vy = rnd(0.7, 2.3), w = rnd(6); m.castShadow = false; m.rotation.set(w, w * 2, w * 3); this.sprite(m, rnd(0.6, 1.2), (k, dt) => { m.position.x += (vx * (1 - k) + Math.sin(k * 6 + w) * 0.3) * dt; m.position.y += vy * (1 - k * 0.6) * dt; m.scale.setScalar(R * Math.sin(Math.min(1, 0.12 + k * 0.9) * 3.14) + 0.001); }); } }
  confetti(n = 50, colors = ['#ff4e64', '#ffd23e', '#58ffe0', '#8a4bd6', '#7dff6b']) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(G.box(0.14, 0.2, 0.02, 0.005), flat(colors[i % colors.length])); m.position.set(rnd(-5.5, 5.5), rnd(5.5, 8), rnd(-2, 2)); this.scene.add(m); this.toss(m, [rnd(-0.6, 0.6), rnd(-1, 0), 0], { life: 6, g: 1.6, r: 0.03, spin: 14 }); } }
  bills(n = 16, x = 0, y = 3, power = 4) { for (let i = 0; i < n; i++) { const m = M(G.box(0.5, 0.24, 0.03, 0.01), '#7cc46b', { at: [x, y, 0], line: 0.005 }); m.add(new THREE.Mesh(G.ball(0.07), flat('#2f6b34'))); this.scene.add(m); this.toss(m, [rnd(-1, 1) * power, rnd(0.4, 1.3) * power, rnd(-0.3, 1.4)], { life: 8, g: 6, r: 0.03 }); } }
  /** Take somebody apart. */
  gib(a: THREE.Object3D, o: { goo?: string | null; power?: number; n?: number; screen?: boolean } = {}) { this.cut.action(0.9);
    const goo = o.goo === undefined ? '#d7263d' : o.goo, P = o.power ?? 6, c = new THREE.Vector3(), list: THREE.Mesh[] = []; new THREE.Box3().setFromObject(a).getCenter(c);
    a.traverse(x => { const m = x as THREE.Mesh; if (m.isMesh && !m.userData.ink && m.name !== 'mouth' && m.visible) list.push(m); });
    if (a instanceof Actor) { a.dead = true; a.amp = 0; this.actors = this.actors.filter(x => x !== a); if (this.talk?.a === a) this.hush(); }
    const w = new THREE.Vector3();
    for (const m of list) { m.getWorldPosition(w); const d = w.clone().sub(c).normalize(); this.toss(m, [d.x * P * rnd(0.4, 1.1) + rnd(-1, 1), Math.abs(d.y) * P * 0.8 + rnd(1, P * 0.8), d.z * P * 0.4 + rnd(0, 2)], { life: 30, r: 0.12 }); }
    a.removeFromParent(); this.trash(a); if (goo) { this.splat(c.x, c.y, c.z, goo, o.n ?? 22, P); this.word(any(['SPLAT!', 'SPLORT!', 'GLORP!', 'SPLOOSH!']), c.x, c.y + 0.9, c.z + 1.6, goo, 0.85); if (o.screen !== false) this.goo(goo, 7); } else sfx('crunch'); this.shake(0.9);
  }
  /** Splatter on the glass, i.e. your monitor. */
  goo(c = '#d7263d', n = 6) { const w = this.el.goo.width, h = this.el.goo.height; for (let i = 0; i < n; i++) { const x = rnd(w), y = rnd(h * 0.75), r = rnd(w * 0.012, w * 0.05); this.drips.push({ x, y, r, v: r * rnd(0.3, 1.1), c, len: 0, born: this.now }); for (let j = 0; j < 5; j++) this.drips.push({ x: x + rnd(-2.6, 2.6) * r, y: y + rnd(-2.2, 2.2) * r, r: r * rnd(0.12, 0.38), v: rnd(3), c, len: 0, born: this.now }); } this.gooDirty = true; }
  wipe() { this.drips = []; this.gooDirty = true; }
  private paintGoo() {
    if (!this.drips.length && !this.gooDirty) return; const cv = this.el.goo, c = cv.getContext('2d')!; c.clearRect(0, 0, cv.width, cv.height); this.gooDirty = false; const n = this.drips.length; this.drips = this.drips.filter(d => this.now - d.born < 7.5); if (n && !this.drips.length) return; const fade = (d: { born: number }) => clamp((7.5 - (this.now - d.born)) / 1.5);
    for (const pass of [0, 1]) for (const d of this.drips) { if (!pass && d.v > 0.4) { d.len += d.v * 0.05; d.v *= 0.985; } c.globalAlpha = fade(d); c.fillStyle = c.strokeStyle = pass ? d.c : INK; const g = pass ? 0 : 3; c.beginPath(); c.arc(d.x, d.y, d.r + g, 0, 7); c.fill(); if (d.len > 1) { c.lineCap = 'round'; c.lineWidth = d.r * 0.62 + g * 2; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x, d.y + d.r + d.len); c.stroke(); c.beginPath(); c.arc(d.x, d.y + d.r + d.len, d.r * 0.42 + g, 0, 7); c.fill(); } }
    c.fillStyle = 'rgba(255,255,255,.45)'; for (const d of this.drips) if (d.r > 9) { c.globalAlpha = fade(d); c.beginPath(); c.ellipse(d.x - d.r * 0.34, d.y - d.r * 0.36, d.r * 0.2, d.r * 0.11, -0.7, 0, 7); c.fill(); } c.globalAlpha = 1;
  }

  // ---- the control deck ----
  private btn(p: Pick | string, cls = '') { const b = document.createElement('button'); b.type = 'button'; b.className = 'key ' + cls; const o = typeof p === 'string' ? { t: p } : p; b.textContent = o.t; if (o.c) { b.style.setProperty('--k', o.c); const q = new THREE.Color(o.c); if (0.2126 * q.r + 0.7152 * q.g + 0.0722 * q.b < 0.18) b.style.color = '#fff'; } return b; }
  clearDeck(msg = '') { this.asking = false; this.idle = Infinity; const d = this.el.deck; d.replaceChildren(); d.className = 'deck'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', msg || 'Controls'); this.el.over.classList.remove('nag'); this.el.prompt.textContent = msg; }
  ask(msg: string) { this.el.prompt.textContent = msg; }
  /** Their turn. hint is what to tell somebody who just sits there; help is what to do about it. */
  private wake(hint = '', help?: () => void) { this.asking = true; this.idle = this.now; this.nags = 0; this.hint = hint; this.help = help; this.mashed = -9; if (this.keys) queueMicrotask(() => this.refocus()); }
  /** Playing by keyboard: when the button you were on goes away, you're put on the next one. */
  private refocus() { const a = document.activeElement; if (!this.keys || this.auto || this.noFit || (a && a !== document.body)) return; (this.el.deck.querySelector<HTMLElement>('button:not(:disabled), input') ?? this.el.over.querySelector<HTMLElement>('.hot:not([tabindex])'))?.focus({ preventScroll: true }); }
  /** Nobody's touched anything for ten seconds. Clear your throat, say how it works, and keep doing it. */
  private nag() { this.idle = this.now; const d = this.el.deck, o = this.el.over; for (const e of [d, o]) { e.classList.remove('nag'); void e.offsetWidth; e.classList.add('nag'); } sfx(this.nags % 2 ? 'squeak' : 'boing'); if (!this.nags++ && this.hint) this.el.prompt.textContent = `${this.el.prompt.textContent} ${this.hint}`.trim(); this.help?.(); }
  /** Something you hold: finger, mouse, Space or Enter. A screen reader can only click, so for it one click takes hold and the next lets go. up(false) means it was taken off you (a phone call, another tab), not let go. */
  private grab(b: HTMLElement, down: (e: PointerEvent | null) => boolean | void, up: (ok: boolean, e: PointerEvent | null) => void) {
    let by: number | 'key' | 'tap' | null = null; const start = (w: number | 'key' | 'tap', e: PointerEvent | null) => { if (by !== null || down(e) === false) return; by = w; }, end = (ok: boolean, e: PointerEvent | null = null) => { if (by === null) return; by = null; up(ok, e); }, key = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter';
    b.onpointerdown = e => { if (e.button) return; try { b.setPointerCapture(e.pointerId); } catch { /* already gone */ } start(e.pointerId, e); }; b.onpointerup = e => { if (e.pointerId === by) end(true, e); }; b.onpointercancel = b.onlostpointercapture = e => { if (e.pointerId === by) end(false); };
    b.onkeydown = e => { if (!key(e)) return; e.preventDefault(); if (!e.repeat) start('key', null); }; b.onkeyup = e => { if (!key(e)) return; e.preventDefault(); if (by === 'key') end(true); }; b.onblur = () => { if (by === 'key') end(false); }; b.onclick = e => { if (e.detail) return; if (by === 'tap') end(true); else start('tap', null); };
    const f = (keysOnly?: boolean) => { if (!keysOnly || by === 'key') end(false); }; this.hands.add(f); return () => { this.hands.delete(f); };
  }
  /** Timing buttons go off when they're touched, not when they're let go. */
  private strike(b: HTMLElement, f: () => void, again = false) { b.onpointerdown = e => { if (e.button) return; e.preventDefault(); b.focus({ preventScroll: true }); f(); }; b.onkeydown = e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (again || !e.repeat) f(); }; b.onkeyup = e => { if (e.key === ' ') e.preventDefault(); }; b.onclick = e => { if (!e.detail) f(); }; }
  private bot(n: number) { this.seed = (this.seed * 48271) % 2147483647; return this.seed % n; }
  /** A row of buttons. Resolves with the index pressed. */
  async pick(opts: (Pick | string)[], prompt = '', o: { style?: 'speeds' | 'choice'; time?: number; disabled?: number[]; keep?: boolean } = {}): Promise<number> {
    const late = this.now - this.mashed < 0.4 ? this.now + 0.3 : 0; this.clearDeck(prompt); this.wake(); let got = -1; const end = o.time ? this.now + o.time : Infinity; this.el.deck.classList.add(o.style ?? 'choice');
    opts.forEach((p, i) => { const b = this.btn(p); if (o.disabled?.includes(i)) b.disabled = true; b.onclick = () => { if (got < 0 && this.now >= late) { sfx('click'); b.classList.add('on'); got = i; } }; this.el.deck.append(b); });
    if (this.auto) { const ok = opts.map((_, i) => i).filter(i => !o.disabled?.includes(i)), at = this.now + 0.4, i = ok[this.bot(ok.length)]; await this.until(() => this.now > at); got = i; }
    await this.until(() => got >= 0 || this.now > end); this.idle = Infinity; if (!o.keep) this.clearDeck(); return got;
  }
  /** Hammer one button. true if they made it. */
  async mash(text: string, n: number, prompt = '', o: { time?: number; decay?: number; tick?: (k: number, hit: boolean) => void; c?: string } = {}) {
    this.clearDeck(prompt); this.wake(); let v = 0; const b = this.btn({ t: text, c: o.c }, 'big'), m = document.createElement('i'); m.className = 'meter'; this.el.deck.classList.add('mash'); this.el.deck.append(b, m);
    const hit = () => { v += 1; o.tick?.(clamp(v / n), true); }; this.strike(b, () => { sfx('click'); hit(); }, true); const end = o.time ? this.now + o.time : Infinity; let nb = 0;
    const off = this.every(dt => { v = Math.max(0, v - (o.decay ?? 0) * dt); m.style.setProperty('--v', String(clamp(v / n))); o.tick?.(clamp(v / n), false); if (this.auto && this.now > nb) { nb = this.now + 0.09; hit(); } });
    await this.until(() => v >= n || this.now > end); off(); this.clearDeck(); this.mashed = this.now; return v >= n;
  }
  /** Press and hold. Resolves on release with how full it got (0..1+). */
  async hold(text: string, dur: number, prompt = '', o: { tick?: (k: number) => void; max?: number; c?: string } = {}) {
    this.clearDeck(prompt); this.wake('Press it, keep holding, then let go.'); let v = 0, dn = false, done = false; const b = this.btn({ t: text, c: o.c }, 'big'), m = document.createElement('i'); m.className = 'meter'; this.el.deck.classList.add('mash'); this.el.deck.append(b, m);
    const free = this.grab(b, () => { dn = true; sfx('click'); }, ok => { dn = false; if (!ok) v = 0; else if (v > 0.04) done = true; }); const stop = this.auto ? 0.5 + this.bot(10) / 14 : 9;
    const off = this.every(dt => { if (this.auto) dn = true; if (dn) v += dt / dur; m.style.setProperty('--v', String(clamp(v))); o.tick?.(v); if (v >= (o.max ?? 1) || v > stop) done = true; });
    await this.until(() => done); const got = v; off(); free(); this.clearDeck(); return got;
  }
  /** A slider with a confirm key. tick fires as it moves. */
  async dial(min: number, max: number, text: string, prompt = '', o: { start?: number; tick?: (v: number) => void; unit?: string; go?: (v: number) => boolean } = {}) {
    this.clearDeck(prompt); this.wake(); let done = false; const s = document.createElement('input'); s.type = 'range'; s.min = String(min); s.max = String(max); s.step = 'any'; s.value = String(o.start ?? min); s.setAttribute('aria-label', prompt || text); const b = this.btn(text, 'big'); this.el.deck.classList.add('dial'); this.el.deck.append(s, b);
    const v = () => +s.value; s.oninput = () => o.tick?.(v()); o.tick?.(v()); b.onclick = () => { if (!o.go || o.go(v())) { sfx('click'); done = true; } else sfx('buzz'); }; let tries = 0;
    const off = this.every(() => { if (this.auto && tries++ % 5 === 4) { s.value = String(lerp(min, max, tries < 200 ? this.bot(100) / 99 : (tries % 101) / 100)); o.tick?.(v()); if (!o.go || o.go(v())) done = true; } });
    await this.until(() => done); off(); this.clearDeck(); return v();
  }
  /** A text box. They will type something awful into it. */
  async type(hint: string, prompt = '', fallback = 'asdf') {
    this.clearDeck(prompt); this.wake(); let done = false; const f = document.createElement('form'), i = document.createElement('input'); i.type = 'text'; i.placeholder = hint; i.maxLength = 60; i.setAttribute('aria-label', prompt); const b = this.btn('Send', 'big'); b.type = 'submit'; f.append(i, b); this.el.deck.classList.add('typing'); this.el.deck.append(f); if (!this.auto && matchMedia('(pointer:fine)').matches) i.focus({ preventScroll: true });
    i.oninput = () => sfx('type'); f.onsubmit = e => { e.preventDefault(); sfx('click'); done = true; }; if (this.auto) { i.value = fallback; await this.wait(0.4); done = true; } await this.until(() => done); const v = i.value.trim() || fallback; this.clearDeck(); return v;
  }
  /** A sweeping needle. Stop it near the middle. Resolves 0 (whiff) to 1 (perfect). */
  async timing(text: string, period = 1.3, prompt = '') {
    this.clearDeck(prompt); this.wake(); let done = false, x = 0; const b = this.btn(text, 'big'), m = document.createElement('i'); m.className = 'needle'; this.el.deck.classList.add('mash'); this.el.deck.append(b, m); this.strike(b, () => { sfx('click'); done = true; }); const s = this.now, at = this.auto ? this.now + 0.3 + this.bot(20) / 20 : Infinity;
    const off = this.every(() => { x = Math.sin(((this.now - s) / period) * Math.PI * 2); m.style.setProperty('--v', String((x + 1) / 2)); if (this.now > at) done = true; }); await this.until(() => done); off(); this.clearDeck(); return 1 - Math.abs(x);
  }
  /** Clickable things on stage. onTap returns true to use that target up. */
  async tap(targets: { o: THREE.Object3D; name: string; r?: number; dy?: number; quiet?: boolean }[], prompt: string, o: { onTap?: (i: number) => boolean | void; need?: number; time?: number; stop?: () => boolean } = {}): Promise<number> {
    this.clearDeck(prompt); this.wake('', () => { if (this.nags > 1) for (const b of bs) b.classList.remove('quiet'); }); let hits = 0, lastHit = -1; const need = o.need ?? 1, end = o.time ? this.now + o.time : Infinity, v = new THREE.Vector3(), bs: HTMLButtonElement[] = [];
    const go = (i: number) => { const u = o.onTap ? o.onTap(i) : true; lastHit = i; if (u !== false) hits++; if (u === true) { bs[i].remove(); if (this.keys) this.refocus(); } };
    targets.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hot' + (t.quiet ? ' quiet' : ''); b.setAttribute('aria-label', t.name); b.onclick = e => { e.stopPropagation(); if (hits < need) go(i); }; bs.push(b); this.el.over.append(b); });
    const place = () => { const W = this.el.host.clientWidth, H = this.el.host.clientHeight; targets.forEach((t, i) => { let vis = true; for (let p: THREE.Object3D | null = t.o; p; p = p.parent) { if (!p.visible) vis = false; if (!p.parent && p !== this.scene) vis = false; } t.o.getWorldPosition(v); v.y += t.dy ?? 0; const d = v.distanceTo(this.cam.position); v.project(this.cam); const px = ((t.r ?? 0.6) / d) * H * 4.0; const b = bs[i]; b.style.display = vis ? '' : 'none'; b.style.transform = `translate(${((v.x + 1) / 2) * W}px,${((1 - v.y) / 2) * H}px) translate(-50%,-50%)`; b.style.width = b.style.height = Math.max(34, px) + 'px'; }); };
    let nb = this.now + 0.4; place(); const clean = () => bs.forEach(b => b.remove()); this.hot.add(clean);
    const off = this.every(() => { place(); if (this.auto && this.now > nb && hits < need) { nb = this.now + 0.3; const live = bs.map((b, i) => i).filter(i => bs[i].isConnected && bs[i].style.display !== 'none'); if (live.length) go(live[this.bot(live.length)]); } });
    await this.until(() => hits >= need || this.now > end || !!o.stop?.()); off(); clean(); this.hot.delete(clean); this.clearDeck(); return need > 1 ? hits : lastHit;
  }

  // ---- hands on: things you do on the stage itself. Every one of them also works from the deck, by keyboard.
  /** Where the pointer is, on the sheet of glass z units in front of the back wall. */
  private at(z: number) { const p = new THREE.Vector3(this.pointer.u * 2 - 1, 1 - this.pointer.v * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize(), d = (z - this.cam.position.z) / p.z; return this.cam.position.clone().addScaledVector(p, d); }
  /** While you're holding something, a finger shouldn't scroll the page. */
  private grip() { const s = this.el.host.style; s.touchAction = 'none'; return () => { s.touchAction = ''; }; }
  private spotOf(o: THREE.Object3D | V3) { return Array.isArray(o) ? new THREE.Vector3(...o) : o.getWorldPosition(new THREE.Vector3()); }
  /** Pin a round thing over a place on stage, and keep it there. The deck has a button that does the same job, so keyboards and screen readers skip these. */
  private pin(cls: string, name: string, where: () => THREE.Vector3, r: number, real = true) {
    let tag: HTMLElement | null = null; const b = document.createElement(real ? 'button' : 'div'); b.className = 'hot ' + cls; b.setAttribute('aria-hidden', 'true'); if (real) { (b as HTMLButtonElement).type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', name); } else { tag = document.createElement('span'); tag.textContent = name; b.append(tag); } this.el.over.append(b); let wide = 0, half = 0; // half a label, measured once per screen size, so names near the edge can be nudged back in
    const place = () => { const W = this.el.host.clientWidth, H = this.el.host.clientHeight, v = where(), d = v.distanceTo(this.cam.position), z = Math.max(34, (r / d) * H * 4); v.project(this.cam); b.style.transform = `translate(${((v.x + 1) / 2) * W}px,${((1 - v.y) / 2) * H}px) translate(-50%,-50%)`; b.style.width = b.style.height = z + 'px'; if (tag) { if (wide !== W) { wide = W; half = tag.offsetWidth / 2 + 5; } const x = ((v.x + 1) / 2) * W; tag.style.translate = `${half * 2 > W ? 0 : clamp(x, half, W - half) - x}px 45%`; } };
    place(); const off = this.every(place), clean = () => b.remove(); this.hot.add(clean); return { b, off: () => { off(); clean(); this.hot.delete(clean); } };
  }
  /** Drag something to one of a few places. It springs back if you miss. Resolves with which one. o must be standing directly on the stage. */
  async drag(o: THREE.Object3D, spots: { o: THREE.Object3D | V3; t: string; r?: number; dy?: number; c?: string }[], prompt: string, opt: { name?: string; r?: number; dy?: number; over?: (i: number) => void } = {}): Promise<number> {
    this.clearDeck(prompt); this.wake('Drag it to one of the yellow rings, or just press a button.'); this.el.deck.classList.add('choice'); this.land(o); const home = o.position.clone(), dy = opt.dy ?? 0.6, free = this.grip(); let held = false, got = -1, busy = false, was = -1; const off = new THREE.Vector3();
    const target = (i: number) => { const v = this.spotOf(spots[i].o); v.y += spots[i].dy ?? 0; return v; }, near = () => { const p = o.position.clone(); p.y += dy; let b = -1, m = 1e9; spots.forEach((s, i) => { const v = target(i), d = Math.hypot(v.x - p.x, v.y - p.y); if (d < (s.r ?? 1.3) && d < m) { m = d; b = i; } }); return b; };
    const pins = spots.map((s, i) => this.pin('spot', s.t, () => target(i), (s.r ?? 1.3) * 0.8, false)), h = this.pin('grab', opt.name ?? 'Drag this', () => o.getWorldPosition(new THREE.Vector3()).add(V.set(0, dy, 0)), opt.r ?? 0.8);
    const ungrip = () => { held = false; h.b.classList.remove('held'); }, send = (i: number) => { if (busy || got >= 0) return; ungrip(); busy = true; const v = target(i), p = o.position.clone(); sfx('whoosh'); void this.run2(0.35, k => { o.position.set(lerp(p.x, v.x, k), lerp(p.y, v.y - dy, k) + Math.sin(k * 3.14) * 0.6, lerp(p.z, Math.max(v.z, home.z), k)); }).then(() => { got = i; }); };
    const loose = this.grab(h.b, e => { if (busy || got >= 0 || !e) return false; e.preventDefault(); this.finger = e.pointerId; this.track(e); held = true; sfx('click'); h.b.classList.add('held'); off.copy(o.position).sub(this.at(home.z)); }, (ok, e) => {
      if (!held || got >= 0) return; ungrip(); if (e) { this.track(e); const p = this.at(home.z).add(off); o.position.x = p.x; o.position.y = Math.max(0, p.y); } // a quick flick lets go before the thing has caught up
      const i = ok ? near() : -1; if (i >= 0) { sfx('pop'); got = i; } else { sfx('boing'); busy = true; const p = o.position.clone(); void this.run2(0.3, k => o.position.lerpVectors(p, home, k), 'back').then(() => { busy = false; }); }
    });
    spots.forEach((s, i) => { const b = this.btn({ t: s.t, c: s.c }); b.onclick = () => { sfx('click'); send(i); }; this.el.deck.append(b); });
    const run = this.every(() => { if (held) { const p = this.at(home.z).add(off); o.position.x = lerp(o.position.x, p.x, 0.6); o.position.y = lerp(o.position.y, Math.max(0, p.y), 0.6); } const i = near(); if (i !== was) { was = i; pins.forEach((p, j) => p.b.classList.toggle('on', j === i)); if (held) opt.over?.(i); } }); const s0 = this.now + 0.4;
    if (this.auto) { await this.until(() => this.now > s0); send(this.bot(spots.length)); } await this.until(() => got >= 0); run(); loose(); h.off(); pins.forEach(p => p.off()); free(); this.clearDeck(); return got;
  }
  /** Pull it back, let it go. Resolves with which target it hit, or -1. Whatever you threw stays where it landed. */
  async fling(o: THREE.Object3D, targets: { o: THREE.Object3D | V3; t: string; r?: number; dy?: number }[], prompt: string, opt: { name?: string; text?: string; r?: number; dy?: number; g?: number; spin?: number } = {}): Promise<number> {
    this.clearDeck(prompt); this.wake(targets.length > 1 ? 'Pull it back and let go. Or hold the button down: it aims at the next one each time round.' : 'Pull it back and let go, or hold the button.'); this.land(o); const home = o.position.clone(), g = opt.g ?? 13, dy = opt.dy ?? 0.3, free = this.grip(), vel = new THREE.Vector3(), text = opt.text ?? 'Hold to throw'; let held = false, gone = false, charge = 0, press = false, hit = -2, aim = 0, peek = -1, fly = 0;
    const target = (i: number) => { const v = this.spotOf(targets[i].o); v.y += targets[i].dy ?? 0; return v; }, lob = (i: number, T = 0.95) => { const d = target(i).sub(home); d.y -= dy; return new THREE.Vector3(d.x / T, (d.y + 0.5 * g * T * T) / T, d.z / T); }, toss = () => lob(aim).multiplyScalar(0.62 + charge * 0.55);
    const dots = Array.from({ length: 11 }, (_, i) => { const m = new THREE.Mesh(G.ball(0.075 - i * 0.004), flat('#ffffff')); m.visible = false; this.scene.add(m); return m; }), h = this.pin('grab', opt.name ?? 'Pull back and let go', () => o.getWorldPosition(new THREE.Vector3()).add(V.set(0, dy, 0)), opt.r ?? 0.75);
    const b = this.btn({ t: text }, 'big'), m = document.createElement('i'); m.className = 'meter'; this.el.deck.classList.add('mash'); this.el.deck.append(b, m);
    // by hand you can throw it anywhere; from the button, the arrow keys (or holding on past the top) pick who gets it
    const turn = (n: number) => { aim = (aim + n + targets.length) % targets.length; if (targets.length > 1) b.setAttribute('aria-label', `${text}: ${targets[aim].t}. Arrow keys aim`); }; turn(0);
    const go = (v: THREE.Vector3) => { if (gone) return; gone = true; this.idle = Infinity; vel.copy(v); sfx('whoosh'); h.off(); free(); dots.forEach(d => this.scene.remove(d)); this.cut.action(1.2); };
    const pull = () => { const p = this.at(home.z).sub(home); p.y -= dy; p.z = 0; if (p.length() > 2.4) p.setLength(2.4); o.position.copy(home).add(p); o.position.y = Math.max(Math.min(0, home.y), o.position.y); vel.copy(p).multiplyScalar(-6.2); vel.z = lob(0).z; };
    const loose = [this.grab(h.b, e => { if (gone || press || !e) return false; e.preventDefault(); this.finger = e.pointerId; this.track(e); held = true; vel.set(0, 0, 0); sfx('click'); h.b.classList.add('held'); }, (ok, e) => { if (gone || !held) return; if (e) { this.track(e); pull(); } held = false; h.b.classList.remove('held'); if (ok && vel.length() > 2.5) go(vel.clone()); else o.position.copy(home); }),
      this.grab(b, () => { if (gone || held) return false; press = true; charge = 0; sfx('click'); }, ok => { if (!press) return; press = false; if (ok) go(toss()); charge = 0; })];
    b.addEventListener('keydown', e => { const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n || gone) return; e.preventDefault(); turn(n); peek = this.now + 1.6; });
    const run = this.every(dt => {
      if (!gone) { if (held) pull(); if (press && (charge += dt * 0.95) > 1) { charge -= 1; turn(1); } m.style.setProperty('--v', String(charge)); const a = held ? vel : press ? toss() : this.now < peek ? lob(aim) : null; dots.forEach((d, i) => { const t = (i + 1) * 0.085; d.visible = !!a && a.length() > 2.5; if (a) d.position.set(home.x + a.x * t, home.y + dy + a.y * t - 0.5 * g * t * t, home.z + a.z * t); }); return; }
      if (hit > -2) return; vel.y -= g * dt; o.position.addScaledVector(vel, dt); o.rotation.z -= dt * (opt.spin ?? 7) * Math.sign(vel.x || 1); const p = o.position.clone(); p.y += dy; targets.forEach((t, i) => { const v = target(i); if (hit === -2 && Math.hypot(v.x - p.x, v.y - p.y) < (t.r ?? 0.9)) hit = i; }); if (hit === -2 && (o.position.y < 0 && vel.y < 0 || Math.abs(o.position.x) > 9.5 || (fly += dt) > 8)) { o.position.y = Math.max(0, o.position.y); hit = -1; sfx('slap'); }
    });
    if (this.auto) { await this.wait(0.4); const i = this.bot(targets.length + 1); go(i < targets.length ? lob(i) : lob(0).multiplyScalar(0.55)); } await this.until(() => hit > -2); run(); loose.forEach(f => f()); this.clearDeck(); return hit;
  }
  /** Slide something left and right for a while: catch, dodge, balance. tick gets where it is and how long is left; return true to stop early. Resolves with the seconds survived. */
  async steer(o: THREE.Object3D, secs: number, prompt: string, opt: { min?: number; max?: number; speed?: number; tick?: (x: number, left: number, dt: number) => boolean | void } = {}): Promise<number> {
    this.clearDeck(prompt); this.wake(); const lo = opt.min ?? -5, hi = opt.max ?? 5, sp = opt.speed ?? 8, s = this.now, free = this.grip(); let L = false, R = false, want = o.position.x, seen = this.pointer.moved, over = false; const m = document.createElement('i'); m.className = 'meter';
    const loose: (() => void)[] = [], pad = (t: string, name: string, set: (on: boolean) => void) => { const b = this.btn(t); b.setAttribute('aria-label', name); loose.push(this.grab(b, () => { set(true); sfx('click'); }, () => set(false))); return b; }; this.el.deck.classList.add('steer'); this.el.deck.append(pad('◀', 'Left. The left arrow key works too', v => { L = v; }), m, pad('▶', 'Right. The right arrow key works too', v => { R = v; }));
    const key = (e: KeyboardEvent) => { const on = e.type === 'keydown'; if (on && (e.altKey || e.ctrlKey || e.metaKey)) return; if (e.key === 'ArrowLeft') L = on; else if (e.key === 'ArrowRight') R = on; else return; e.preventDefault(); }, ungrip = () => { L = R = false; }; addEventListener('keydown', key); addEventListener('keyup', key); this.hands.add(ungrip); const done = () => { removeEventListener('keydown', key); removeEventListener('keyup', key); this.hands.delete(ungrip); loose.forEach(f => f()); }; this.hot.add(done); const ph = this.bot(100) / 16;
    const off = this.every(dt => { if (over) return; const d = (R ? 1 : 0) - (L ? 1 : 0); if (this.auto) want = lerp(lo, hi, (Math.sin((this.now - s) * 1.7 + ph) + 1) / 2); else if (d) { want = o.position.x + d * sp * 0.12; seen = this.pointer.moved; } else if (this.pointer.moved !== seen) { seen = this.pointer.moved; want = this.at(o.position.z).x; } else if (this.pointer.moved === 0) want = o.position.x;
      const x = clamp(want, lo, hi), dx = clamp(x - o.position.x, -sp * 2.2 * dt, sp * 2.2 * dt); o.position.x += d ? d * sp * dt : dx; o.position.x = clamp(o.position.x, lo, hi); o.rotation.z = lerp(o.rotation.z, clamp(-dx / Math.max(dt, 0.001) * 0.012, -0.16, 0.16), 1 - Math.exp(-dt * 10)); const left = secs - (this.now - s); m.style.setProperty('--v', String(clamp(left / secs))); if (opt.tick?.(o.position.x, left, dt)) over = true; });
    await this.until(() => over || this.now - s >= secs); const t = this.now - s; off(); done(); this.hot.delete(done); free(); o.rotation.z = 0; this.clearDeck(); return Math.min(secs, t);
  }
  /** Scratch it, polish it, wipe it. tick gets 0..1. */
  async rub(o: THREE.Object3D, prompt: string, opt: { need?: number; r?: number; dy?: number; name?: string; text?: string; tick?: (k: number) => void } = {}) {
    this.clearDeck(prompt); this.wake('Go back and forth over it, or keep pressing the button.'); const need = opt.need ?? 16, free = this.grip(), last = new THREE.Vector3(), at = () => o.getWorldPosition(new THREE.Vector3()).add(V.set(0, opt.dy ?? 0, 0)); let v = 0, seen = -1, nz = 0, nb = 0; const h = this.pin('grab rub', opt.name ?? 'Rub this', at, opt.r ?? 1.3), b = this.btn(opt.text ?? 'Rub', 'big'), m = document.createElement('i'); m.className = 'meter'; this.el.deck.classList.add('mash'); this.el.deck.append(b, m);
    const add = (n: number) => { this.idle = this.now; v += n; nz += n; if (nz > 1.1) { nz = 0; sfx('type'); } }; this.strike(b, () => add(need / 12), true);
    const off = this.every(() => { if (this.pointer.moved !== seen) { const c = at(), p = this.at(c.z); if (seen >= 0 && p.distanceTo(c) < (opt.r ?? 1.3) * 1.25) add(Math.min(1.2, p.distanceTo(last))); last.copy(p); seen = this.pointer.moved; } if (this.auto && this.now > nb) { nb = this.now + 0.09; add(need / 12); } const k = clamp(v / need); m.style.setProperty('--v', String(k)); opt.tick?.(k); });
    await this.until(() => v >= need); off(); h.off(); free(); this.clearDeck(); this.mashed = this.now;
  }
  /** A crank on the deck. Drag it round and round. tick gets turns so far and how fast it's going. Resolves with turns made. */
  async crank(turns: number, prompt: string, opt: { time?: number; slip?: number; tick?: (turns: number, speed: number, dt: number) => void } = {}): Promise<number> {
    this.clearDeck(prompt); this.wake('Drag it round and round, or keep pressing it.'); let a = 0, dn = -1, last = 0, from = 0, sp = 0, clicks = 0, prev = 0; const k = document.createElement('button'), m = document.createElement('i'), end = opt.time ? this.now + opt.time : Infinity; k.type = 'button'; k.className = 'crank'; k.setAttribute('aria-label', 'Crank. Drag it round, or keep pressing it'); k.append(document.createElement('i')); m.className = 'meter'; this.el.deck.classList.add('cranking'); this.el.deck.append(k, m);
    const ang = (e: PointerEvent) => { const b = k.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); }; k.onpointerdown = e => { if (dn >= 0 || e.button) return; try { k.setPointerCapture(e.pointerId); } catch { /* already gone */ } dn = e.pointerId; last = ang(e); from = a; sfx('click'); }; k.onpointerup = e => { if (e.pointerId !== dn) return; dn = -1; if (a - from < 0.03) a += 0.2; }; k.onpointercancel = k.onlostpointercapture = e => { if (e.pointerId === dn) dn = -1; }; const ungrip = (keysOnly?: boolean) => { if (!keysOnly) dn = -1; }; this.hands.add(ungrip); k.onpointermove = e => { if (e.pointerId !== dn) return; const n = ang(e); let d = n - last; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; last = n; a += Math.abs(d) / 6.2832; }; k.onclick = e => { if (!e.detail) a += 0.2; };
    const off = this.every(dt => { if (this.auto) a += dt * 1.6; else if (opt.slip) a = Math.max(0, a - opt.slip * dt); sp = lerp(sp, Math.max(0, a - prev) / Math.max(dt, 0.001), 1 - Math.exp(-dt * 8)); prev = a; const c = Math.floor(a * 6); if (c > clicks) sfx('type'); clicks = c; k.style.setProperty('--a', a * 360 + 'deg'); m.style.setProperty('--v', String(clamp(a / turns))); opt.tick?.(a, sp, dt); });
    await this.until(() => a >= turns || this.now > end); off(); this.hands.delete(ungrip); this.clearDeck(); this.mashed = this.now; return Math.min(a, turns);
  }
  /** A bank of switches and a button. go can refuse. Resolves with which are on. */
  async switches(names: string[], text: string, prompt: string, opt: { on?: boolean[]; tick?: (on: boolean[], i: number) => void; go?: (on: boolean[]) => boolean } = {}): Promise<boolean[]> {
    this.clearDeck(prompt); this.wake(`Flip what you like, then press “${text}”.`); let done = false; const on = names.map((_, i) => !!opt.on?.[i]), bs = names.map((t, i) => { const b = this.btn(t, 'switch'); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(on[i])); b.onclick = () => { on[i] = !on[i]; b.setAttribute('aria-checked', String(on[i])); sfx('click'); sfx(on[i] ? 'beep' : 'drip'); opt.tick?.(on, i); }; return b; }), b = this.btn({ t: text, c: '#7dff6b' }, 'big'); this.el.deck.classList.add('switches'); this.el.deck.append(...bs, b); b.onclick = () => { if (!opt.go || opt.go(on)) { sfx('click'); done = true; } else sfx('buzz'); };
    if (this.auto) for (let n = 0; n < 400 && !done; n++) { await this.wait(0.2); bs[this.bot(names.length)].click(); if (n > 1) b.click(); } await this.until(() => done); this.clearDeck(); return on;
  }
  /** Copy what it does. It shows you a run of buttons; press them back in order. Resolves with how many you got before you blew it. */
  async repeat(keys: (Pick | string)[], len: number, prompt: string, opt: { speed?: number; watch?: string; tick?: (i: number, n: number, you: boolean) => void } = {}): Promise<number> {
    this.clearDeck(opt.watch ?? 'Watch.'); this.asking = true; const seq = Array.from({ length: len }, (_, i) => (this.auto ? this.bot(keys.length) : Math.floor(rnd(keys.length))) || (i % keys.length)), gap = opt.speed ?? 0.42; this.el.deck.classList.add('choice', 'copy'); let n = 0, bad = false, live = false; const notes = [60, 64, 67, 72, 76, 79];
    const say = document.createElement('span'); say.className = 'aside'; say.setAttribute('role', 'status'); const bs = keys.map((k, i) => { const b = this.btn(k); b.onclick = () => { if (!live || bad) return; blip(notes[i % 6]); if (seq[n] === i) { opt.tick?.(i, n, true); n++; } else { bad = true; sfx('buzz'); } }; return b; }); this.el.deck.append(...bs, say); await this.wait(0.35); say.textContent = seq.map(i => bs[i].textContent).join(', then ');
    for (let j = 0; j < len; j++) { bs[seq[j]].classList.add('on', 'lit'); blip(notes[seq[j] % 6]); opt.tick?.(seq[j], j, false); await this.wait(gap * 0.68); bs[seq[j]].classList.remove('on', 'lit'); await this.wait(gap * 0.32); }
    live = true; this.ask(prompt); this.wake('It’s the one that’s lit.', () => { const b = bs[seq[n]]; if (!b || bad) return; b.classList.add('lit'); blip(notes[seq[n] % 6]); void this.wait(1.2).then(() => b.classList.remove('lit')); }); if (this.auto) while (n < len && !bad) { await this.wait(0.2); bs[this.bot(12) ? seq[n] : this.bot(keys.length)].click(); } await this.until(() => n >= len || bad); await this.wait(0.2); this.clearDeck(); return n;
  }
  /** Notes slide in from the right; hit the button as each one lands. beats are seconds. Resolves with the share you hit. */
  async beat(text: string, beats: number[], prompt: string, opt: { c?: string; lead?: number; slack?: number; hit?: (i: number, good: boolean) => void } = {}): Promise<number> {
    this.clearDeck(prompt); this.wake(); const lead = opt.lead ?? 1.3, slack = opt.slack ?? 0.17, s = this.now + lead * 0.7, b = this.btn({ t: text, c: opt.c }, 'big'), tr = document.createElement('div'), st: number[] = beats.map(() => 0); tr.className = 'track'; tr.setAttribute('aria-hidden', 'true'); const ns = beats.map(() => { const e = document.createElement('i'); tr.append(e); return e; }); this.el.deck.classList.add('mash'); this.el.deck.append(b, tr);
    const mark = (i: number, good: boolean) => { st[i] = good ? 1 : -1; ns[i].className = good ? 'good' : 'bad'; opt.hit?.(i, good); }; const press = () => { const t = this.now - s; let i = -1, d = slack * 1.8; beats.forEach((x, j) => { if (!st[j] && Math.abs(x - t) < d) { d = Math.abs(x - t); i = j; } }); if (i < 0) { sfx('type'); return; } mark(i, d <= slack); sfx(d <= slack ? 'pop' : 'slap'); }; this.strike(b, press);
    const off = this.every(() => { const t = this.now - s; beats.forEach((x, i) => { const k = (x - t) / lead; ns[i].style.left = 14 + k * 86 + '%'; ns[i].style.visibility = k > 1.05 || k < -0.16 ? 'hidden' : ''; if (!st[i] && t > x + slack) mark(i, false); if (this.auto && !st[i] && t >= x && this.bot(5)) mark(i, true); }); });
    await this.until(() => st.every(x => x !== 0)); await this.wait(0.35); off(); this.clearDeck(); return st.filter(x => x > 0).length / beats.length;
  }
  /** The end. The picture closes on whoever spoke last, or on `at`. */
  end(line: string, score?: string, at?: THREE.Object3D | V3) { this.ended = true; const a = this.earOf && !this.earOf.dead && this.earOf.parent ? this.earOf : this.actors[0]; this.spot = at ? this.spotOf(at) : a ? (a.parts.face ?? a).getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 2, 0); this.irisTo = 0.4; this.clearDeck(); this.cap(''); this.onEnd?.(line, score); return this.until(() => false); }
}
