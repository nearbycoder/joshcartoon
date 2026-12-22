// The cast. Every body is a pile of inked meshes, so any of them can be blown apart by stage.gib().
import * as THREE from 'three';
import { mods } from './mods';
import { G, M, any, grp, flat, label, lerp, litter, clamp, rnd, toon, dress, INK, V3 } from './ink';

export type Mood = 'ok' | 'happy' | 'angry' | 'sad' | 'scared' | 'smug' | 'crazy' | 'dead' | 'bored' | 'shock';
/** Face and posture. low: lower lid. lean/nod/roll: body pitch, head pitch, head tilt. arm/bend/fwd: where hands go when nobody's told them. up: how tall they stand. */
interface Look { brow: number; lift: number; lid: number; low: number; curve: number; pupil: number; eye: number; lean: number; nod: number; roll: number; arm: number; bend: number; fwd: number; up: number; curl: number }
const L = (o: Partial<Look>): Look => ({ brow: 0, lift: 0, lid: 0.3, low: 0, curve: 0.25, pupil: 1, eye: 1, lean: 0, nod: 0, roll: 0, arm: 0.3, bend: -0.12, fwd: 0.25, up: 0, curl: 0.5, ...o });
const MOODS: Record<Mood, Look> = {
  ok: L({}),
  happy: L({ brow: 0.12, lift: 0.16, lid: 0.16, low: 0.42, curve: 0.95, pupil: 1.12, eye: 1.04, lean: -0.03, nod: -0.05, roll: 0.06, arm: 0.5, bend: 0.5, fwd: 0.5, up: 0.03, curl: 0.2 }),
  angry: L({ brow: -0.6, lift: -0.1, lid: 0.42, low: 0.3, curve: -0.75, pupil: 0.78, eye: 0.97, lean: 0.1, nod: 0.1, arm: 0.62, bend: -0.75, fwd: 0.7, up: -0.02, curl: 1 }),
  sad: L({ brow: 0.55, lift: 0.05, lid: 0.42, low: 0.12, curve: -0.85, pupil: 1.2, eye: 0.98, lean: 0.07, nod: 0.2, roll: 0.09, arm: 0.12, bend: 0, fwd: 0.1, up: -0.05, curl: 0.3 }),
  scared: L({ brow: 0.45, lift: 0.26, lid: 0.04, curve: -0.55, pupil: 0.45, eye: 1.16, lean: -0.1, nod: -0.04, arm: 0.8, bend: -1.5, fwd: 1.5, up: -0.03, curl: 0.7 }),
  smug: L({ brow: -0.14, lift: 0.12, lid: 0.44, low: 0.34, curve: 0.75, pupil: 0.95, lean: -0.08, nod: -0.12, roll: -0.09, arm: 0.62, bend: -1.15, fwd: 0.35, up: 0.02, curl: 0.8 }),
  crazy: L({ brow: -0.3, lift: 0.22, lid: 0, curve: 1, pupil: 0.42, eye: 1.14, lean: -0.03, nod: -0.06, roll: 0.16, arm: 1.15, bend: 1, fwd: 0.5, up: 0.04, curl: 0.05 }),
  dead: L({ brow: 0.2, curve: -0.3, pupil: 0 }),
  bored: L({ lift: -0.04, lid: 0.47, low: 0.1, curve: -0.12, pupil: 0.9, lean: 0.03, nod: 0.09, roll: 0.13, arm: 0.1, bend: 0, fwd: 0.05, up: -0.04, curl: 0.35 }),
  shock: L({ brow: 0.12, lift: 0.4, lid: 0, curve: 0, pupil: 0.5, eye: 1.26, lean: -0.14, nod: -0.08, arm: 1, bend: 0.75, fwd: 0.6, up: 0.05, curl: 0 }),
};
const KEYS = Object.keys(MOODS.ok) as (keyof Look)[];

/** A number on a spring. Everything that wobbles is one of these. */
class Spring {
  v = 0; constructor(public x = 0, public k = 120, public d = 12) {}
  to(want: number, dt: number) { for (let n = Math.ceil(dt / 0.009), h = dt / n, i = 0; i < n; i++) { this.v += ((want - this.x) * this.k - this.v * this.d) * h; this.x += this.v * h; } return this.x; }
  kick(v: number) { this.v += v; }
}

export interface FaceOpt {
  at?: V3; r?: number; gap?: number; eye?: string; pupil?: string; lid?: string; brow?: string | null;
  mouthY?: number; mouthW?: number; mouthZ?: number; mouthTilt?: number; teeth?: 'buck' | 'row' | 'grill' | 'none' | 'fang'; led?: string; oneEye?: boolean; noMouth?: boolean; lash?: boolean; browY?: number;
}
interface Arm { g: THREE.Group; fore: THREE.Group; fingers: THREE.Group[]; s: 1 | -1; z: Spring; x: Spring; bz: Spring; bx: Spring; base: number; act: number }
type Shape = 'ah' | 'ee' | 'oh' | 'eh' | 'uh';
/** Things people do when they think nobody's looking. */
type Bit = 'tap' | 'belly' | 'yawn' | 'look' | 'wave' | 'twiddle' | 'rub' | 'watch' | 'doze' | 'servo' | 'tie' | 'chin' | 'hips' | 'cross' | 'sway' | 'bounce' | 'stretch' | 'sigh' | 'dust';
const HABITS: Record<string, Bit[]> = {
  hank: ['belly', 'tap', 'yawn', 'sigh', 'look'], gippy: ['bounce', 'look', 'wave', 'sway'], clump: ['twiddle', 'sigh', 'twiddle', 'look'], vinny: ['rub', 'rub', 'watch', 'dust'], tort: ['doze', 'doze', 'look'], unit: ['servo', 'servo', 'look'],
  dale: ['tie', 'watch', 'twiddle', 'sigh'], zane: ['chin', 'hips', 'stretch', 'dust'], larry: ['cross', 'dust', 'chin'], dot: ['twiddle', 'sway', 'look'], brick: ['tie', 'hips', 'dust', 'look'], pam: ['hips', 'tap', 'cross', 'look'], timmy: ['bounce', 'sway', 'look', 'wave'],
  judge: ['doze', 'cross', 'chin'], santa: ['belly', 'belly', 'look'], bear: ['sway', 'wave', 'belly'], robo: ['bounce', 'servo', 'look'], frog: ['cross', 'sigh', 'tap'], banana: ['sway', 'bounce', 'stretch'], '': ['look', 'chin', 'cross', 'tap', 'hips', 'watch', 'stretch'],
};
const BIT_LEN: Partial<Record<Bit, number>> = { yawn: 2, doze: 3.4, look: 2.2, watch: 1.5, tie: 1.3, dust: 1.2, servo: 1.8, wave: 1.5, stretch: 1.9, sigh: 1.5, bounce: 1.6, tap: 2.2, rub: 1.9, belly: 1.8 };
type Gesture = 'beat' | 'open' | 'point' | 'shrug' | 'hip' | 'chop' | 'heart';

export class Actor extends THREE.Group {
  voice = ''; tint = '#e8503a'; amp = 0; wide = 0.5; tall = 2; busy = false;
  /** rig is the acting: squash, lean, bounce. body is the drawing, and belongs to the cartoon. */
  rig = new THREE.Group(); body = new THREE.Group(); parts: Record<string, THREE.Object3D> = {};
  gaze = { x: 0, y: 0 }; idle = 1; trembling = 0; dead = false; baseY = 0;
  /** Whoever has the floor, in world space. Set by the stage. */
  attend: THREE.Vector3 | null = null; onFx?: (what: 'land' | 'step' | 'mood', n: number) => void;
  private eyes: { g: THREE.Group; pupil: THREE.Object3D; lid: THREE.Object3D | null; low: THREE.Object3D | null; x: THREE.Object3D; s: number }[] = [];
  private brows: THREE.Object3D[] = []; private mouth?: { c: CanvasRenderingContext2D; t: THREE.CanvasTexture; key: string; o: FaceOpt };
  private cur = { ...MOODS.ok }; private want = MOODS.ok; moodName: Mood = 'ok'; private blink = rnd(1, 4); private t = rnd(10); private age = 0; private browY = 0;
  private arms: Arm[] = []; private legs: { g: THREE.Object3D; s: number; y: number; z: number; long: boolean }[] = []; private flops: { g: THREE.Object3D; x: Spring; z: Spring; gain: number; bx: number; bz: number; seed: number }[] = [];
  private was = new THREE.Vector3(NaN); private vel = new THREE.Vector3(); private stride = 0; private gait = 0; private fall = 0;
  private sq = new Spring(0, 230, 11); private leanZ = new Spring(0, 90, 9); private leanX = new Spring(0, 90, 10); private yaw = new Spring(0, 60, 13); private hy = new Spring(0, 95, 13); private hx = new Spring(0, 130, 12); private hz = new Spring(0, 90, 10); private eye = new Spring(1, 260, 13); private jaw = new Spring(0, 520, 34);
  private lastYaw = 0; private lastAmp = 0; private slowAmp = 0; private beatAt = 0; private gest: Gesture = 'beat'; private gestTill = 0; private gestSide = 1; private shape: Shape = 'ah'; private shapeAt = 0; private shapeIn = 0; private dart = { x: 0, y: 0, at: 0 }; private lookAtT = -9; private bulbQ = -1; private look2 = { x: 0, y: 0 };
  private bit: Bit | null = null; private bitAt = 0; private bitEnd = 0; private bitNext = rnd(2.2, 6); private stance = new Spring(0, 34, 9); private stand = 0; private standAt = rnd(1, 4); private lensTill = -1; private browUp = 0;
  /** Somebody else just said something. */
  hear(end: boolean) {
    if (this.dead || !this.idle || this.amp > 0.05) return; const r = Math.random(), flat = this.moodName === 'bored' || this.moodName === 'ok' || this.moodName === 'angry';
    if (end && flat && r < 0.34) { this.lensTill = this.t + rnd(0.8, 1.3); this.blink = -0.001; } // the look to camera
    else if (r < 0.62) { const no = this.moodName === 'angry' || this.moodName === 'sad'; if (no) { this.yaw.kick(rnd(-4, 4)); this.hz.kick(2.2); } else { this.hx.kick(3.6); this.nodAt = this.t + 0.26; } }
    else if (r < 0.84) this.browUp = 1; else this.hz.kick(rnd(-1, 1) > 0 ? 3 : -3);
  }
  /** Breathe in: about to talk. */
  inhale() { if (this.dead) return; this.bit = null; this.bitNext = this.t + rnd(3, 7); this.lensTill = -1; this.sq.kick(1.5); this.hx.kick(-1.7); }
  private nodAt = -1;
  ticks: ((dt: number, t: number) => void)[] = [];
  constructor(voice = '', tint = '#e8503a') { super(); this.voice = voice; this.tint = tint; this.add(this.rig); this.rig.add(this.body); }

  face(o: FaceOpt = {}, host: THREE.Object3D = this.body) {
    const f = new THREE.Group(); f.position.set(...(o.at ?? [0, 1.4, 1])); host.add(f); this.parts.face = f;
    const r = o.r ?? 0.3, gap = o.gap ?? r * 1.02;
    for (const s of o.oneEye ? [0] : [-1, 1]) {
      const g = new THREE.Group(); g.position.set(s * gap, 0, 0); g.scale.z = 0.62; f.add(g);
      const ball = M(G.ball(r), o.eye ?? '#fdfcff', { line: 0.007, gloss: 0.25, paint: 0, ...(o.led ? { glow: 0.62 } : {}) }); g.add(ball);
      const p = new THREE.Group(); g.add(p);
      const disc = new THREE.Mesh(G.ball(r * 0.45), flat(o.pupil ?? INK)); disc.scale.set(1, 1, 0.22); p.add(disc);
      for (const [q, x, y] of o.led ? [[0.12, 0.13, 0.15]] : [[0.15, 0.14, 0.17], [0.07, -0.13, -0.14]]) { const glint = new THREE.Mesh(G.ball(r * q), flat('#ffffff')); glint.position.set(r * x, r * y, r * 0.1); glint.scale.z = 0.2; p.add(glint); }
      const x = new THREE.Group(); for (const a of [0.785, -0.785]) { const b = new THREE.Mesh(G.box(r * 1.25, r * 0.24, 0.06, 0.03), flat(INK)); b.rotation.z = a; x.add(b); } x.position.z = r * 1.02; x.visible = false; g.add(x);
      let lid: THREE.Object3D | null = null, low: THREE.Object3D | null = null;
      if (o.lid) { lid = grp(M(G.dome(r * 1.15), o.lid, { line: 0.0055, gloss: 0.1 })); low = grp(M(G.dome(r * 1.13), o.lid, { line: 0.004, gloss: 0.1 })); lid.rotation.order = low.rotation.order = 'ZXY'; g.add(lid, low); }
      this.eyes.push({ g, pupil: p, lid, low, x, s });
      if (o.brow !== null) {
        const b = o.led ? M(G.pill(r * 0.17, r * 1.05), o.brow ?? INK, { line: 0.0045, glow: 0.7 }) : M(G.brow(s || 1), o.brow ?? INK, { line: 0.0045, tex: 'fur', gloss: 0 }); const h = grp(b); if (o.led) { b.rotation.z = Math.PI / 2; b.scale.set(1.1, 1, 0.75); } else b.scale.setScalar(r * 1.06); h.position.set(s * gap, r * 1.3, r * 0.5); h.userData.s = s || 1; f.add(h); this.brows.push(h); this.browY = o.browY ?? r * 1.3;
      }
      if (o.lash) for (const a of [-0.5, 0, 0.5]) { const l = new THREE.Mesh(G.box(0.03, r * 0.44, 0.03, 0.01), flat(INK)); l.position.set(Math.sin(a + s * 0.45) * r * 1.15, Math.cos(a + s * 0.45) * r * 1.15, r * 0.3); l.rotation.z = -a - s * 0.45; g.add(l); }
      p.userData.r = r;
    }
    if (!o.noMouth) {
      const cv = document.createElement('canvas'); cv.width = 448; cv.height = 352; const c = cv.getContext('2d')!, t = new THREE.CanvasTexture(cv); c.scale(2, 2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      const w = o.mouthW ?? 1, mm = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...(o.led ? { color: new THREE.Color(1.5, 1.5, 1.5) } : {}) }), m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.786), mm);
      // the mouth is flat and faces aren't: let it win the depth fight by a lip's width
      mm.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 lip = projectionMatrix * (mvPosition + vec4(0.0, 0.0, ' + (0.3 * w).toFixed(3) + ' * length(modelMatrix[1].xyz), 0.0)); gl_Position.z = lip.z / lip.w * gl_Position.w;'); }; mm.customProgramCacheKey = () => 'lip' + w.toFixed(2);
      m.position.set(0, o.mouthY ?? -r * 1.7, o.mouthZ ?? 0.1); m.rotation.x = o.mouthTilt ?? 0; m.name = 'mouth'; f.add(m);
      litter.add(t).add(mm).add(m.geometry); this.mouth = { c, t, key: '', o }; this.parts.mouth = m;
    }
    return this;
  }
  mood(m: Mood) {
    const change = m !== this.moodName; this.moodName = m; this.want = MOODS[m]; for (const e of this.eyes) { e.x.visible = m === 'dead'; e.pupil.visible = m !== 'dead'; if (e.low) e.low.visible = m !== 'dead'; }
    // the "take": dip, then pop up into the new feeling
    if (change && this.age > 0.3) { const n = { shock: 1.7, scared: 1.35, angry: 1, crazy: 1.2, happy: 0.9, sad: 0.35, dead: 0.8 }[m as 'shock'] ?? 0.5; this.sq.kick(-3.4 * n); this.hx.kick(m === 'sad' ? 2 : -2.4 * n); this.eye.kick(n * 2.2); this.blink = Math.min(this.blink, 0); for (const a of this.arms) a.z.kick(n * 3); this.onFx?.('mood', n); }
    return this;
  }
  look(x: number, y = 0) { this.gaze.x = x; this.gaze.y = y; this.lookAtT = this.age; return this; }
  at(x: number, y = 0, z = 0) { this.position.set(x, y, z); this.baseY = y; return this; }
  size(s: number) { this.scale.setScalar(s); return this; }
  turn(y: number) { this.rotation.y = y; return this; }
  arm(side: 'L' | 'R', raise: number, fwd = 0) { const a = this.parts['arm' + side]; if (a) { const free = raise === 0.35 && !fwd; a.userData.z = free ? undefined : (side === 'L' ? -1 : 1) * raise; a.userData.x = free ? undefined : -fwd; } return this; }
  /** Something just hit them, or they just hit the floor. */
  bump(n = 1) { this.sq.kick(-6 * n); this.hx.kick(4 * n); }

  /** Shoulder, elbow, hand. Things added to the arm end up in the hand. */
  limb(host: THREE.Object3D, s: 1 | -1, at: V3, color: string, len: number, r: number, hand: string, cuff?: string) {
    const g = new THREE.Group(), fore = new THREE.Group(), up = len * 0.52, lo = len - up; g.position.set(...at); g.rotation.z = s * 0.35; fore.position.y = -up; host.add(g);
    g.add(M(G.pill(r, up), color, { at: [0, -up / 2, 0], gloss: 0.12 }), fore); fore.add(M(G.pill(r * 0.94, lo), color, { at: [0, -lo / 2, 0], gloss: 0.12 }));
    const h = new THREE.Group(), q = Math.max(r, 0.07); h.position.y = -lo - q * 0.7; fore.add(h); h.add(M(G.ball(q * 1.36), hand, { scale: [1, 1.05, 0.72] })); if (cuff) fore.add(M(G.tube(r * 1.22, r * 1.28, r * 0.75), cuff, { at: [0, -lo * 0.88, 0], line: 0.005 }));
    const fingers: THREE.Group[] = []; for (let i = -1; i <= 1; i++) { const f = grp(M(G.pill(q * 0.42, q * 0.85), hand, { at: [0, -q * 0.62, 0], line: 0.0055 })); f.position.set(i * q * 0.78, -q * 0.82, 0); f.userData.fan = i; h.add(f); fingers.push(f); }
    const th = grp(M(G.pill(q * 0.42, q * 0.6), hand, { at: [0, -q * 0.5, 0], line: 0.0055 })); th.position.set(-s * q * 0.95, -q * 0.1, q * 0.25); th.rotation.z = -s * 0.9; h.add(th);
    this.parts[s < 0 ? 'armL' : 'armR'] = g; const arm: Arm = { g, fore, fingers, s, z: new Spring(s * 0.35, 150, 14), x: new Spring(0, 150, 15), bz: new Spring(0, 130, 11), bx: new Spring(0, 130, 12), base: fore.children.length, act: 0 }; this.arms.push(arm);
    g.add = (...o: THREE.Object3D[]) => { for (const k of o) { k.position.y += up; fore.add(k); } return g; }; const rm = g.remove.bind(g); g.remove = (...o: THREE.Object3D[]) => { for (const k of o) k.parent === fore ? fore.remove(k) : rm(k); return g; };
    return g;
  }
  leg(o: THREE.Object3D, s: number, long = false) { this.legs.push({ g: o, s, y: o.position.y, z: o.position.z, long }); return o; }
  /** Hang something floppy: ears, antennae, ponytails, ties. */
  flop(host: THREE.Object3D, at: V3, gain: number, ...m: THREE.Object3D[]) { const g = new THREE.Group(); g.position.set(...at); for (const o of m) { o.position.sub(g.position); g.add(o); } host.add(g); const k = 170 / (0.6 + gain); this.flops.push({ g, x: new Spring(0, k, 6), z: new Spring(0, k, 6), gain, bx: 0, bz: 0, seed: rnd(9) }); return g; }

  private drawMouth(open: number, curve: number, wide: number, shape: Shape, clench: number) {
    const m = this.mouth!, o = m.o, k = `${(open * 14) | 0}|${(curve * 8) | 0}|${(wide * 8) | 0}|${shape}|${(clench * 4) | 0}`;
    if (k === m.key) return; m.key = k;
    const c = m.c, W = 224, H = 176, cx = W / 2, cy = H / 2 - curve * 6; c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
    const sh = { ah: [1, 1], ee: [1.18, 0.52], oh: [0.6, 1.08], eh: [1.06, 0.76], uh: [0.72, 0.62] }[shape], sx = open > 0.06 ? lerp(1, sh[0], clamp(open * 3)) : 1, op = open * sh[1], round = shape === 'oh' || shape === 'uh' ? clamp(open * 3) : 0;
    if (o.led) {
      const hw = 70 * sx; c.strokeStyle = c.fillStyle = o.led; c.lineWidth = 13; const top = cy - op * 20, bot = cy + op * 62, cu = curve * 20; c.beginPath();
      if (open > 0.06) { c.moveTo(cx - hw, cy - cu * 0.8); c.bezierCurveTo(cx - hw * 0.6, top + cu * 0.7, cx + hw * 0.6, top + cu * 0.7, cx + hw, cy - cu * 0.8); c.bezierCurveTo(cx + hw * 0.85, bot + cu, cx - hw * 0.85, bot + cu, cx - hw, cy - cu * 0.8); c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1; c.stroke(); c.globalCompositeOperation = 'destination-out'; for (let y = 6; y < H; y += 12) c.fillRect(0, y, W, 2.5); c.globalCompositeOperation = 'source-over'; }
      else { c.moveTo(cx - hw, cy - cu * 1.1); c.quadraticCurveTo(cx, cy + cu * 1.9, cx + hw, cy - cu * 1.1); c.stroke(); }
      m.t.needsUpdate = true; return;
    }
    const hw = lerp(52, 82, wide) * sx, cu = curve * 26 * (1 - round * 0.6), top = cy - op * (26 + round * 14), bot = cy + 6 + op * 64, smirk = this.moodName === 'smug' ? 11 : 0, ly = cy - cu * 0.7 + smirk * 0.4, ry = cy - cu * 0.7 - smirk;
    const path = () => { c.beginPath(); c.moveTo(cx - hw, ly); c.bezierCurveTo(cx - hw * (0.5 + round * 0.5), top + cu * 0.5, cx + hw * (0.5 + round * 0.5), top + cu * 0.5, cx + hw, ry); if (open > 0.06) c.bezierCurveTo(cx + hw * (0.75 + round * 0.3), bot + cu, cx - hw * (0.75 + round * 0.3), bot + cu, cx - hw, ly); };
    path(); c.lineWidth = 11; c.strokeStyle = INK;
    if (open > 0.06) {
      c.fillStyle = '#4a0c1c'; c.fill(); c.save(); c.clip(); const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, 'rgba(20,0,10,.65)'); g.addColorStop(0.6, 'rgba(20,0,10,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const ty = bot + cu * 0.6 + 8 - (shape === 'ee' || shape === 'eh' ? op * 14 : 0); c.fillStyle = '#ff6577'; c.beginPath(); c.ellipse(cx, ty, hw * 0.6, 20 + op * 15, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(150,20,50,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, ty - 12 - op * 6); c.lineTo(cx, ty + 20); c.stroke(); c.strokeStyle = INK;
      const row = (y: number, h: number, dir: number) => { c.fillStyle = o.teeth === 'grill' ? '#ffc928' : '#fffdf2'; c.beginPath(); c.moveTo(cx - hw, y - dir * 40); c.lineTo(cx + hw, y - dir * 40); c.lineTo(cx + hw, y + dir * h * 0.3); c.quadraticCurveTo(cx, y + dir * h * 1.5, cx - hw, y + dir * h * 0.3); c.fill(); c.strokeStyle = 'rgba(27,16,34,.22)'; c.lineWidth = 3; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(cx + i * hw * 0.36, y - dir * 9); c.lineTo(cx + i * hw * 0.36, y + dir * h * 0.9); c.stroke(); } c.strokeStyle = INK; };
      if (o.teeth === 'row' || o.teeth === 'grill') { row(top + 8 + cu * 0.42, 11, 1); if (clench > 0.4 || shape === 'ee') row(bot - 10 + cu * 0.75, 9, -1); }
      if (o.teeth === 'fang') for (const s of [-1, 1]) { c.fillStyle = '#fffdf2'; c.beginPath(); c.moveTo(cx + s * hw * 0.62, top - 8); c.lineTo(cx + s * hw * 0.2, top - 8); c.lineTo(cx + s * hw * 0.4, top + 36); c.fill(); }
      c.restore(); path(); c.lineWidth = 10; c.strokeStyle = INK;
    }
    c.stroke();
    if (open < 0.3 && Math.abs(curve) > 0.4) { c.lineWidth = 7; for (const s of [-1, 1]) { const y = s < 0 ? ly : ry; c.beginPath(); c.arc(cx + s * (hw + 2), y, 10, s < 0 ? 2 : -0.9, s < 0 ? 4.1 : 1.1); c.stroke(); } }
    if (o.teeth === 'buck') { c.fillStyle = '#fffdf2'; c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(cx + (s < 0 ? -25 : 1), cy + cu * 0.2 - op * 14, 24, 36, 6); c.fill(); c.stroke(); } }
    m.t.needsUpdate = true;
  }

  /** What hands do while mouths move. */
  private gesture(t: number) {
    const m = this.moodName, w: Partial<Record<Mood, Gesture[]>> = { angry: ['point', 'chop', 'chop', 'beat'], happy: ['open', 'open', 'beat', 'heart'], smug: ['hip', 'point', 'beat', 'shrug'], sad: ['shrug', 'heart', 'beat'], bored: ['beat', 'shrug'], scared: ['heart', 'open'], crazy: ['open', 'point', 'open', 'chop'], shock: ['open', 'heart'] };
    this.gest = any(w[m] ?? (['beat', 'open', 'point', 'beat', 'shrug', 'hip'] as Gesture[])); this.gestSide = Math.random() > 0.5 ? 1 : -1; this.gestTill = t + rnd(0.5, 1.25);
  }

  tick(dt: number) {
    this.t += dt; this.age += dt; const t = this.t, k = 1 - Math.exp(-dt * 13), c = this.cur, w = this.want, I = this.idle; for (const q of KEYS) c[q] = lerp(c[q], w[q], k);
    // ---- how are we moving?
    const p = this.position, v = this.vel; let jump = 0;
    if (Number.isNaN(this.was.x)) this.was.copy(p); const dx = (p.x - this.was.x) / dt, dy = (p.y - this.was.y) / dt, dz = (p.z - this.was.z) / dt; if (Math.abs(p.x - this.was.x) > 1.6 || Math.abs(p.y - this.was.y) > 2.2) v.set(0, 0, 0); else { const q = 1 - Math.exp(-dt * 22); const py = v.y; v.x = lerp(v.x, dx, q); v.y = lerp(v.y, dy, q); v.z = lerp(v.z, dz, q); if (dy < -1.2) this.fall = Math.max(this.fall, -dy); else if (this.fall && dy > -0.4) { jump = this.fall; this.fall = 0; } void py; } this.was.copy(p);
    if (jump > 1.4 && !this.dead) { const n = clamp(jump / 8, 0.15, 1.3); this.sq.kick(-7.5 * n); this.hx.kick(5 * n); this.onFx?.('land', n); }
    const speed = Math.hypot(v.x, v.z), S = Math.max(0.3, this.scale.x);
    // ---- the mouth hears things first
    const on = this.amp - this.lastAmp, hit = this.amp > 0.22 && this.amp > this.slowAmp + 0.1 && t > this.shapeAt; this.lastAmp = this.amp; this.slowAmp = lerp(this.slowAmp, this.amp, 1 - Math.exp(-dt * 7)); void on;
    if (hit) { this.shapeAt = t + rnd(0.09, 0.17);  this.sq.kick(this.amp * 0.55); this.hx.kick(this.amp * rnd(0.6, 2)); this.hz.kick(rnd(-1, 1) * this.amp); if (t > this.gestTill + this.beatAt) { this.gesture(t); this.beatAt = rnd(0.15, 0.7); } }
    if (this.amp > 0.12 && t > this.shapeIn) { const w = this.wide, q: Shape = w < 0.2 ? 'uh' : w < 0.4 ? 'oh' : w < 0.64 ? 'ah' : w < 0.84 ? 'eh' : 'ee'; if (q !== this.shape) { this.shape = q; this.shapeIn = t + 0.075; } } this.jaw.to(this.amp, dt); const open = clamp(this.jaw.x, 0, 1.15);
    // ---- eyes
    this.blink -= dt; if (this.blink < -0.13) this.blink = Math.random() < 0.18 ? 0.09 : rnd(1.3, 4.6); if (t > this.dart.at) { this.dart.at = t + rnd(0.5, 2.6); this.dart.x = rnd(-0.16, 0.16); this.dart.y = rnd(-0.1, 0.1); }
    let gx = this.gaze.x, gy = this.gaze.y; const told = (gx !== 0 || gy !== 0) && (this.age - this.lookAtT < 3.2 || !this.attend), ry = this.rotation.y;
    if (!told && this.attend) { this.getWorldPosition(P); const ax = this.attend.x - P.x, ay = this.attend.y - (P.y + this.tall * S * 0.7), az = Math.max(1.2, this.attend.z - P.z + 2.6); if (Math.hypot(ax, ay) > 0.2) { gx = clamp(ax / az * 0.62 - ry * 0.6, -1, 1); gy = clamp(ay / 3.4, -0.8, 0.8); } }
    // ---- what are we up to?
    const free = !this.dead && I > 0 && this.slowAmp < 0.03 && this.age > 1.5 && walkless(v), B = this.bit; let bk = 0, bt = 0, yawn = 0;
    if (!free) { if (B) { this.bit = null; this.bitNext = t + rnd(2.5, 6); } } else if (B) { if (t > this.bitEnd) { this.bit = null; this.bitNext = t + rnd(2.4, 7); } else { bt = t - this.bitAt; bk = Math.min(1, bt * 4, (this.bitEnd - t) * 4); } }
    else if (t > this.bitNext && !['scared', 'shock', 'crazy', 'dead'].includes(this.moodName)) { const L = HABITS[this.voice] ?? HABITS['']; this.bit = any(this.moodName === 'sad' ? ['sigh', 'twiddle', 'look'] as Bit[] : this.moodName === 'angry' ? ['tap', 'cross', 'hips'] as Bit[] : L); this.bitAt = t; this.bitEnd = t + (BIT_LEN[this.bit] ?? 2.4) * rnd(0.85, 1.3); }
    if (this.nodAt > 0 && t > this.nodAt) { this.hx.kick(3); this.nodAt = -1; } this.browUp = Math.max(0, this.browUp - dt * 0.9);
    if (t < this.lensTill) { gx = -ry * 1.2 - this.yaw.x * 0.6; gy = 0.1; } else if (B === 'look') { gx = lerp(gx, Math.sin(bt * 2.9) * 0.95, bk); gy = lerp(gy, 0.15, bk); } else if (B === 'watch') { gx = lerp(gx, 0.45, bk); gy = lerp(gy, -0.75, bk); } else if (B === 'twiddle' || B === 'belly' || B === 'tie') gy = lerp(gy, -0.6, bk * 0.8); else if (B === 'yawn') yawn = Math.sin(clamp(bt / 1.7) * Math.PI) ** 0.7;
    this.look2.x = lerp(this.look2.x, gx, k); this.look2.y = lerp(this.look2.y, gy, k); const shut = this.blink < 0 && !this.dead ? Math.sin(clamp(-this.blink / 0.13) * Math.PI) : 0, lid = Math.max(c.lid, shut, yawn * 0.92, B === 'doze' ? clamp(bt * 0.45, 0, bt > this.bitEnd - this.bitAt - 0.35 ? 0.1 : 0.96) : 0, B === 'sigh' ? bk * 0.62 : 0), es = this.eye.to(c.eye, dt);
    this.eyes.forEach((e, i) => {
      const r = e.pupil.userData.r, jit = this.trembling || this.moodName === 'scared' ? rnd(-0.04, 0.04) : 0, X = clamp(gx + this.dart.x * I, -1, 1), Y = clamp(gy + this.dart.y * I - clamp(c.lid - 0.34) * 2.6 * (e.lid ? 1 : 0), -1, 1), kk = 1 - Math.exp(-dt * 30);
      const ps = Math.max(0.01, c.pupil * (this.moodName === 'crazy' && i ? 1.9 : 1)); e.pupil.position.set(lerp(e.pupil.position.x, X * r * 0.46 + jit * r, kk), lerp(e.pupil.position.y, Y * r * 0.42, kk), 0); { const q = e.pupil.position, R = r * (0.95 + Math.max(0, 1 - ps) * 0.11); q.z = Math.sqrt(Math.max(R * R * 0.3, R * R - q.x * q.x - q.y * q.y)); e.pupil.rotation.set(-Math.asin(clamp(q.y / R, -1, 1)), Math.asin(clamp(q.x / R, -1, 1)), 0); } e.pupil.scale.setScalar(ps);
      const tilt = clamp(-c.brow * 0.62, -0.4, 0.4) * (e.s || 1); if (e.lid) { e.lid.rotation.set(lerp(-1.45, 1.5, lid), 0, tilt); } if (e.low) e.low.rotation.set(lerp(-1.55, -0.55, Math.max(c.low, shut * 0.9)), 0, Math.PI + tilt * 0.3);
      const st = 1 + (es - 1) * 0.9; e.g.scale.set(st * (1 + shut * 0.06), (e.lid ? 1 : 1 - clamp(lid - 0.35) * 1.42) * (2 * es - st) * (e.lid ? 1 - shut * 0.05 : 1), 0.62);
    });
    for (const b of this.brows) { b.rotation.z = b.userData.s * -c.brow; b.position.y = this.browY * (1 + c.lift * 0.62 + (es - 1) * 0.6) + open * 0.05 - shut * 0.02 + (this.moodName === 'smug' && b.userData.s > 0 ? this.browY * 0.22 : 0) + Math.sin(Math.min(1, this.browUp * 1.6) * 1.571) * this.browY * (b.userData.s > 0 ? 0.3 : 0.06) + yawn * this.browY * 0.16; }
    if (this.mouth) this.drawMouth(this.dead ? 0.25 : Math.max(open, yawn * 0.95), yawn > 0.2 ? 0 : c.curve, 0.5, yawn > 0.1 ? 'oh' : this.shape, this.wide > 0.84 ? 1 : 0);
    const big = this.parts.head ?? this.parts.face; if (big && (mods.bighead || big.userData.big)) { big.userData.big ??= big.scale.x; const to = big.userData.big * (mods.bighead ? 1.75 : 1); big.scale.setScalar(lerp(big.scale.x, to, k * 0.5)); }
    if (this.dead) return;
    // ---- body: everything arrives a little late and overshoots
    const R = this.rig, h = this.parts.head, tr = this.trembling || (this.moodName === 'scared' ? 0.22 : 0), n1 = Math.sin(t * 0.83 + this.id) * 0.6 + Math.sin(t * 1.37 + this.id * 2) * 0.4, n2 = Math.sin(t * 0.61 + this.id * 3) * 0.6 + Math.sin(t * 1.13) * 0.4;
    const turn = clamp(told ? gx * 0.5 : gx * 0.62, -0.6, 0.6), run = Math.abs(ry) < 0.35 && speed > 0.7 && speed < 14 ? clamp(v.x * 0.16, -0.75, 0.75) : 0; this.yaw.to((h ? turn * 0.3 : turn * 0.75) * I + run, dt); this.hy.to(turn * 0.62 * I, dt); const yv = (this.yaw.x + this.hy.x + ry - this.lastYaw) / dt; this.lastYaw = this.yaw.x + this.hy.x + ry;
    const walking = speed > 0.35 && Math.abs(v.y) < 5 ? clamp(speed / 2.4) : 0; this.gait = lerp(this.gait, walking, 1 - Math.exp(-dt * 12)); const o0 = Math.floor(this.stride / Math.PI); this.stride += (speed * 3.1 * dt) / S; if (walking > 0.4 && Math.floor(this.stride / Math.PI) !== o0) this.onFx?.('step', walking);
    if (t > this.standAt) { this.standAt = t + rnd(2.6, 6.5); this.stand = any([-1, 0, 1, 1, -1]); } const wt = this.stance.to(free || talkingNow(this.slowAmp) ? this.stand * I : 0, dt) * (1 - this.gait);
    const g1 = t < this.gestTill && this.slowAmp > 0.03 ? this.gestSide : 0, push = g1 && (this.gest === 'point' || this.gest === 'chop') ? 0.1 : 0, sigh = B === 'sigh' ? Math.sin(clamp(bt / 1.3) * 6.283) * 0.055 : 0, doze = B === 'doze' ? clamp(bt * 0.4) * (this.bitEnd - t < 0.35 ? -0.5 : 1) : 0, hopp = B === 'bounce' ? Math.abs(Math.sin(bt * 7)) * 0.09 * bk : 0, sway = B === 'sway' ? Math.sin(bt * 3.2) * 0.09 * bk : 0;
    const bob = Math.abs(Math.sin(this.stride)) * this.gait * 0.13, breathe = Math.sin(t * 2.5) * 0.013 * I, st = clamp(Math.abs(v.y) * 0.022, 0, 0.24) + clamp(speed * 0.004, 0, 0.05), sq = clamp(this.sq.to(0, dt), -0.42, 0.34), up = c.up * I + breathe + sigh + yawn * 0.05 + (B === 'stretch' ? bk * 0.07 : 0) + st + sq + open * 0.035, cheer = this.moodName === 'happy' && I ? Math.abs(Math.sin(t * 3.1)) * 0.028 : 0;
    R.scale.set(1 - up * 0.55, 1 + up, 1 - up * 0.55); const rz = this.rotation.z, flop = p.y < 0.3 && Math.abs(Math.sin(rz)) > 0.5 ? Math.abs(Math.sin(rz)) * 0.62 : 0; R.position.set((tr ? rnd(-1, 1) * tr * 0.07 : 0) + n1 * 0.025 * I + wt * 0.075 + Math.sin(rz) * flop, bob + cheer + hopp - Math.abs(wt) * 0.012 + Math.cos(rz) * flop, 0);
    R.rotation.set(this.leanX.to(c.lean * I + push + doze * 0.07 - yawn * 0.09 + (h ? 0 : c.nod * 0.5 * I) - gy * (h ? 0 : 0.1), dt), this.yaw.x + g1 * 0.09, this.leanZ.to(-wt * 0.045 + sway - g1 * 0.03 +-clamp(v.x * 0.034, -0.3, 0.3) + n2 * 0.018 * I + (h ? 0 : c.roll * 0.45 * I) + Math.sin(this.stride) * this.gait * 0.055, dt));
    const nod = this.hx.to(doze * 0.42 - yawn * 0.3 + (B === 'sigh' ? bk * 0.12 : 0) + push * 0.5 + c.nod * I - gy * 0.2 + n1 * 0.015 * I, dt), roll = this.hz.to(wt * 0.06 + sway * 0.8 + (B === 'chin' ? bk * 0.12 : 0) + (B === 'servo' ? Math.round(Math.sin(bt * 4) * 2) * 0.09 * bk : 0) + c.roll * I * (this.moodName === 'crazy' ? Math.sin(t * 2.2) : 1) + n2 * 0.03 * I + clamp(v.x * 0.02, -0.2, 0.2), dt); if (h) { h.rotation.x = nod - open * 0.05; h.rotation.z = roll; h.rotation.y += this.hy.x - (h.userData.hy ?? 0); h.userData.hy = this.hy.x; }
    // ---- feet
    for (const l of this.legs) { const ph = Math.sin(this.stride + (l.s > 0 ? Math.PI : 0)), cs = Math.cos(this.stride + (l.s > 0 ? Math.PI : 0)), g = this.gait, air = clamp(Math.abs(v.y) * 0.09, 0, 0.7) * (l.s > 0 ? 1 : -1); l.g.position.y = l.y + Math.max(0, cs) * g * 0.15 - bob * 0.8; if (l.long) l.g.rotation.x = -ph * 0.62 * g + air * 0.8; else { l.g.position.z = l.z + ph * 0.24 * g; l.g.rotation.x = -Math.max(0, cs) * 0.5 * g + air * 0.6; } if (l.long) { l.g.rotation.z = (l.s * 0.05 - wt * 0.05) + (wt * l.s < 0 ? l.s * Math.abs(wt) * 0.1 : 0); } if (B === 'tap' && l.s > 0) l.g.rotation.x -= Math.max(0, Math.sin(bt * 13)) * 0.3 * bk; }
    // ---- hands
    const talking = t < this.gestTill && this.slowAmp > 0.03, sh = Math.sin(clamp((this.gestTill - t) * 5) * 1.571);
    for (const a of this.arms) {
      const s = a.s, u = a.g.userData, held = a.fore.children.length > a.base, mine = u.z === undefined && !held; let z = c.arm, b = c.bend, f = c.fwd, curl = c.curl, bf = 0.2;
      if (this.moodName === 'smug' && s < 0) { z = 0.25; b = 0; f = 0.1; } if (this.moodName === 'crazy') z += Math.sin(t * 5 + s) * 0.25;
      if (u.z !== undefined) { z = u.z * s; f = -(u.x ?? 0); b = clamp((z - 0.9) * 0.16, 0, 0.28); bf = 0.1; curl = held ? 0.95 : z > 1.8 ? 0.1 : 0.4; } else if (held) { b = 0.1; curl = 0.95; }
      if (talking && mine) { const one = s === this.gestSide; switch (this.gest) { case 'beat': if (one) { z = 0.7; b = 0.95; f = 0.9; curl = 0.35; } break; case 'open': z = 1.0; b = 0.8; f = 0.7; curl = 0; break; case 'point': if (one) { z = 1.25; b = 0.5; f = 0.9; curl = 2; } break; case 'shrug': z = 0.55; b = 1.55; f = 0.6; curl = 0; break; case 'hip': if (one) { z = 0.8; b = -1.5; f = 0.2; curl = 0.9; } else { z = 0.8; b = 0.8; f = 0.7; curl = 0.1; } break; case 'chop': if (one) { z = 0.8 + Math.sin(t * 15) * 0.22; b = 0.7; f = 1.1; curl = 0; } break; case 'heart': if (one) { z = 0.4; b = -1.5; f = 1.1; curl = 0.2; } break; } z = lerp(c.arm, z, sh); b = lerp(c.bend, b, sh); } else if (talking) z += Math.sin(t * 9) * 0.06;
      if (B && bk > 0 && mine) { const one = s > 0, w = (Z: number, Q: number, F: number, C2: number) => { z = lerp(z, Z, bk); b = lerp(b, Q, bk); f = lerp(f, F, bk); curl = lerp(curl, C2, bk); }; switch (B) {
        case 'belly': if (one) w(0.35 + Math.sin(bt * 9) * 0.12, -1.5, 0.9 + Math.cos(bt * 9) * 0.12, 0.1); break; case 'wave': if (one) w(2.35 + Math.sin(bt * 13) * 0.28, 0.35, 0.3, 0); break; case 'twiddle': w(0.3 + Math.sin(bt * 8 + s) * 0.05, -1.35, 1.35 + Math.sin(bt * 8 + s * 1.5) * 0.14, 0.7); break;
        case 'rub': w(0.45 + Math.sin(bt * 15 + (one ? 0 : 3.1)) * 0.1, -1.4, 1.5 + Math.sin(bt * 15 + (one ? 0 : 3.1)) * 0.2, 0.25); break; case 'watch': if (one) w(0.5, -1.2, 1.9, 0.8); break; case 'tie': if (one) w(0.3, -1.5 + Math.sin(bt * 12) * 0.12, 1.5, 0.9); break; case 'chin': if (one) w(0.35, -1.0 + Math.sin(bt * 5) * 0.08, 2.4, 0.8); else w(0.3, -1.6, 1.0, 0.5); break;
        case 'hips': w(0.85, -1.6, 0.05, 0.9); break; case 'cross': w(0.35, -1.85, one ? 1.35 : 1.15, 0.6); break; case 'stretch': w(2.7 + Math.sin(bt * 5 + s) * 0.05, 0.2, -0.1, 1); break; case 'yawn': if (one) w(0.4, -1.1, 2.5, 0.2); break; case 'dust': if (one) w(0.5, -1.7 + Math.sin(bt * 16) * 0.2, 1.7, 0.1); break;
        case 'servo': w(0.4 + Math.round(Math.sin(bt * 4 + s)) * 0.22, Math.round(Math.cos(bt * 5)) * 0.7, 0.6 + Math.round(Math.sin(bt * 3)) * 0.4, 0.4); break; case 'sigh': w(0.1, 0, 0, 0.3); break; } }
      if (this.gait > 0.05 && mine) { f += Math.sin(this.stride + (s > 0 ? 0 : Math.PI)) * 0.75 * this.gait; b = lerp(b, 0.35, this.gait * 0.5); } if (Math.abs(v.y) > 2.5 && mine) { z += clamp(Math.abs(v.y) * 0.13, 0, 1.4); curl = 0; }
      z += this.slowAmp * 0.12 * Math.sin(t * 8 + s) + Math.sin(t * 1.9 + s) * 0.025 * I + (this.sq.x < -0.02 ? -this.sq.x * 1.4 : 0);
      a.g.rotation.set(-a.x.to(f * 0.55, dt), 0, a.z.to(s * z, dt)); a.fore.rotation.set(-a.bx.to(bf + f * 0.45, dt), 0, s * a.bz.to(b, dt));
      a.act = lerp(a.act, curl, k); a.fingers.forEach((q, i) => { const cu = a.act > 1.2 ? (i === 1 ? 0 : 1.7) : a.act * 1.5; q.rotation.set(-cu, 0, q.userData.fan * 0.34 * (1 - clamp(a.act))); });
    }
    // ---- the wobbly bits
    const fx = clamp(-v.x * 0.075, -0.7, 0.7) - clamp(yv * 0.05, -0.5, 0.5) - (h ? this.hz.v : this.leanZ.v) * 0.09, fy = clamp(v.y * 0.07, -0.8, 0.8) - this.hx.v * 0.05 - this.sq.v * 0.08;
    for (const f of this.flops) { const tw = Math.sin(t * 0.7 + f.seed) > 0.985 ? Math.sin(t * 40) * 0.12 : 0; f.g.rotation.z = f.bz + clamp(f.z.to(-fx * f.gain + Math.sin(t * 1.6 + f.seed) * 0.02 * f.gain, dt), -1, 1) + tw; f.g.rotation.x = f.bx + clamp(f.x.to(fy * f.gain, dt), -0.9, 0.9); }
    const bl = this.parts.bulb as THREE.Mesh | undefined; if (bl) { const q = Math.round(clamp(0.35 + open * 1.5 + Math.sin(t * 3) * 0.12, 0, 2) * 6) / 6; if (q !== this.bulbQ) { this.bulbQ = q; bl.material = toon('#ff4e64', { glow: q }); } bl.scale.setScalar(1 + open * 0.3); }
    for (const f of this.ticks) f(dt, t);
  }
}
const P = new THREE.Vector3(), walkless = (v: THREE.Vector3) => v.lengthSq() < 0.15, talkingNow = (a: number) => a > 0.03;

function arms(a: Actor, y: number, x: number, color: string, len: number, r: number, hand: string, host: THREE.Object3D = a.body, cuff?: string) { for (const s of [-1, 1] as const) a.limb(host, s, [s * x, y, 0.05], color, len, r, hand, cuff); }
const feet = (a: Actor, f: (s: 1 | -1) => THREE.Object3D) => { for (const s of [-1, 1] as const) a.body.add(a.leg(f(s), s)); };

/** Hank. Hamster. Has a mortgage. */
export function hank() {
  const a = new Actor('hank', '#e08a2e'), fur = '#e39a3b', cream = '#ffe9c4', b = a.body; a.tall = 2;
  b.add(M(G.ball(1), fur, { at: [0, 0.98, 0], scale: [1.02, 0.98, 0.9] }), M(G.ball(0.72), cream, { at: [0, 0.68, 0.36], scale: [0.95, 0.86, 0.8], line: 0 }));
  for (const s of [-1, 1]) {
    a.flop(b, [s * 0.58, 1.6, -0.05], 1, M(G.ball(0.29), fur, { at: [s * 0.68, 1.8, -0.05], scale: [1, 1.05, 0.5] }), M(G.ball(0.17), '#ff9d9d', { at: [s * 0.68, 1.8, 0.08], scale: [1, 1, 0.4], line: 0 }));
    b.add(M(G.ball(0.36), cream, { at: [s * 0.42, 0.95, 0.68], scale: [1, 0.8, 0.7] }));
    for (let i = 0; i < 3; i++) a.flop(b, [s * 0.62, 1.0 + i * 0.07, 0.88], 0.5, M(G.pill(0.012, 0.5), '#6b3a18', { at: [s * 0.9, 1.0 + i * 0.12, 0.9], rot: [0, 0, 1.571 + s * (i - 1) * 0.22], line: 0 }));
  }
  feet(a, s => M(G.ball(0.24), '#ff9d9d', { at: [s * 0.42, 0.1, 0.35], scale: [1, 0.5, 1.4] })); a.flop(b, [0, 0.4, -0.8], 1.2, M(G.ball(0.2), cream, { at: [0, 0.46, -0.95] })); for (let i = 0; i < 3; i++) a.flop(b, [0, 1.9, 0], 1.1, M(G.cone(0.08, 0.34), fur, { at: [(i - 1) * 0.13, 2.02, 0.05], rot: [0.2, 0, (1 - i) * 0.4], line: 0.006 }));
  b.add(M(G.ball(0.12), '#ff7a8a', { at: [0, 1.16, 1.0], scale: [1.2, 0.8, 0.8] }));
  arms(a, 0.85, 0.86, fur, 0.26, 0.13, '#ff9d9d');
  dress(a, { [fur]: 'fur', [cream]: 'fur', '#ff9d9d': 'skin', '#ff7a8a': 'skin' }); return a.face({ at: [0, 1.47, 0.72], r: 0.31, lid: fur, brow: '#5b2f12', browY: 0.34, mouthY: -0.62, mouthW: 0.72, mouthZ: 0.33, teeth: 'buck' });
}

/** Gippy. Chatbot. Would love to help with that. */
export function gippy(shell = '#f4f7fb', led = '#58ffe0') {
  const a = new Actor('gippy', '#17b9a6'), b = a.body; a.tall = 2.2;
  b.add(M(G.ball(1), shell, { at: [0, 1.15, 0], scale: [0.94, 1.02, 0.84] }));
  b.add(M(G.box(1.42, 0.98, 0.3, 0.28), '#1d2440', { at: [0, 1.36, 0.79], gloss: 0.7, paint: 0 }));
  const bulb = M(G.ball(0.14), '#ff4e64', { at: [0, 2.58, 0], glow: 0.4 }); a.parts.bulb = bulb; a.flop(b, [0, 2.12, 0], 1.5, M(G.tube(0.035, 0.035, 0.42), '#8894ad', { at: [0, 2.32, 0], line: 0.005 }), bulb); b.add(M(G.tube(0.12, 0.17, 0.1), '#8894ad', { at: [0, 2.17, 0], line: 0.005 }));
  for (const s of [-1, 1]) b.add(M(G.tube(0.2, 0.2, 0.16), '#8894ad', { at: [s * 0.95, 1.3, 0], rot: [0, 0, Math.PI / 2] }), M(G.tube(0.12, 0.12, 0.18), led, { at: [s * 0.97, 1.3, 0], rot: [0, 0, Math.PI / 2], glow: 0.5, line: 0 }));
  feet(a, s => M(G.ball(0.26), '#8894ad', { at: [s * 0.42, 0.14, 0.12], scale: [1, 0.55, 1.35] })); b.add(M(G.ring(0.8, 0.02), '#c3ccdb', { at: [0, 0.62, 0], rot: [1.571, 0, 0], scale: [1.03, 0.92, 1], line: 0 }));
  b.add(M(G.ball(0.13), '#ffd23e', { at: [0, 0.55, 0.74], scale: [1, 1, 0.4], line: 0.005 }));
  arms(a, 1.0, 0.92, '#8894ad', 0.44, 0.09, shell);
  dress(a, { [shell]: 'shell', '#1d2440': 'shell', '#8894ad': 'metal' }); return a.face({ at: [0, 1.52, 0.965], r: 0.19, gap: 0.31, eye: led, brow: led, led, mouthY: -0.34, mouthW: 0.86, mouthZ: 0.02 });
}

/** Clump. Has some concerns about this. */
export function clump(sweater = '#7f9c6b', skin = '#e2825b') {
  const a = new Actor('clump', '#d97757'), b = a.body; a.tall = 2.1;
  b.add(M(G.ball(0.95), skin, { at: [0, 1.12, 0], scale: [1, 1.05, 0.85] }));
  b.add(M(G.lathe([[0, 0.02], [0.8, 0.05], [0.96, 0.35], [0.97, 0.7], [0.93, 0.84], [0, 0.86]]), sweater, { scale: [1.04, 1, 0.92] }));
  for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2; a.flop(b, [Math.cos(t) * 0.36, 2.02, Math.sin(t) * 0.26], 1, M(G.pill(0.09, 0.26), skin, { at: [Math.cos(t) * 0.42, 2.2 + Math.sin(i * 2.2) * 0.06, Math.sin(t) * 0.32], rot: [Math.sin(t) * 0.5, 0, -Math.cos(t) * 0.55], line: 0.006 })); }
  feet(a, s => M(G.ball(0.24), '#4a3b33', { at: [s * 0.38, 0.08, 0.2], scale: [1, 0.5, 1.4] })); b.add(M(G.ring(0.9, 0.07), sweater, { at: [0, 0.84, 0], rot: [1.571, 0, 0], scale: [1.03, 0.9, 1], line: 0.005 }), M(G.ring(0.9, 0.06), '#fff3d6', { at: [0, 0.36, 0], rot: [1.571, 0, 0], scale: [1.09, 0.98, 1], line: 0 }));
  for (let i = 0; i < 3; i++) b.add(M(G.ball(0.055), '#fff3d6', { at: [0, 0.2 + i * 0.22, 0.9 - Math.abs(i - 1.4) * 0.02], line: 0.003 }));
  arms(a, 0.78, 0.92, sweater, 0.36, 0.13, skin);
  for (const s of [-1, 1]) b.add(M(G.ring(0.28, 0.035), '#3a2b2b', { at: [s * 0.3, 1.52, 0.98], line: 0 }));
  b.add(M(G.box(0.12, 0.05, 0.05, 0.02), '#3a2b2b', { at: [0, 1.54, 1.0], line: 0 }));
  dress(a, { [skin]: 'skin', [sweater]: 'knit', '#4a3b33': 'shell' }); return a.face({ at: [0, 1.52, 0.74], r: 0.25, gap: 0.3, lid: skin, brow: '#7a3a22', mouthY: -0.5, mouthW: 0.66, mouthZ: 0.13 });
}

/** Vinny. Mosquito. General Partner. */
export function vinny() {
  const a = new Actor('vinny', '#8a4bd6'), b = a.body, sk = '#8d9a6a'; a.tall = 2.3;
  b.add(M(G.ball(0.5), '#c43b3b', { at: [0, 0.72, -0.25], scale: [0.86, 1.25, 0.86], rot: [0.5, 0, 0] }), M(G.ball(0.46), '#2f3e63', { at: [0, 1.28, 0], scale: [1, 0.95, 0.85] }));
  b.add(M(G.box(0.1, 0.62, 0.08, 0.03), '#cdd6e4', { at: [0, 1.28, 0.38], line: 0.004 }));
  b.add(M(G.ball(0.55), sk, { at: [0, 2.0, 0.1], scale: [1.05, 0.92, 0.95] }));
  b.add(M(G.cone(0.09, 1.15), '#4b4438', { at: [0, 1.62, 1.02], rot: [1.95, 0, 0] }));
  for (const s of [-1, 1]) {
    const w = M(G.ball(0.62), '#cfeaf5', { at: [s * 0.62, 0.22, 0], scale: [1, 0.36, 0.07], opacity: 0.62, line: 0.006 }), p = grp(w); p.position.set(s * 0.22, 1.45, -0.3); b.add(p); a.parts['wing' + s] = p;
    a.flop(b, [s * 0.08, 2.4, 0], 1.6, M(G.pill(0.03, 0.45), '#4b4438', { at: [s * 0.16, 2.6, 0], rot: [0, 0, -s * 0.5], line: 0.005 }), M(G.ball(0.07), '#4b4438', { at: [s * 0.3, 2.86, 0] }));
    a.flop(b, [s * 0.2, 0.7, 0], 1.1, M(G.pill(0.045, 0.7), '#4b4438', { at: [s * 0.3, 0.32, 0], rot: [0, 0, s * 0.3], line: 0.006 }), M(G.ball(0.09), '#2b2418', { at: [s * 0.42, -0.08, 0.06], scale: [1, 0.6, 1.5] }));
  }
  arms(a, 1.36, 0.42, '#4b4438', 0.5, 0.055, sk);
  a.ticks.push((_, t) => { for (const s of [-1, 1]) { const w = a.parts['wing' + s]; if (w) w.rotation.z = s * (0.35 + Math.sin(t * 46) * 0.5); } a.body.position.y = 0.16 + Math.sin(t * 3) * 0.08; });
  dress(a, { [sk]: 'skin', '#2f3e63': 'cloth', '#c43b3b': 'shell' }); return a.face({ at: [0, 2.16, 0.42], r: 0.33, gap: 0.31, lid: sk, brow: '#2b2418', mouthY: -0.5, mouthW: 0.5, mouthZ: 0.2, teeth: 'row' });
}

/** Senator Mossback. Tortoise. In office since the telegraph. */
export function tort() {
  const a = new Actor('tort', '#5f8a4c'), b = a.body, sk = '#9fb56f'; a.tall = 2.4;
  b.add(M(G.dome(1.15), '#6d5230', { at: [0, 0.42, -0.35], scale: [1.05, 1.02, 0.95] }), M(G.ring(1.12, 0.13), '#c4a05a', { at: [0, 0.46, -0.35], rot: [Math.PI / 2, 0, 0], scale: [1.05, 0.95, 1] }));
  for (const [x, y, z] of [[0, 1.5, -0.3], [-0.62, 1.2, -0.2], [0.62, 1.2, -0.2], [-0.36, 1.1, 0.42], [0.36, 1.1, 0.42]]) b.add(M(G.ball(0.24), '#8c6b3e', { at: [x, y, z - 0.05], scale: [1, 0.6, 1], line: 0.005 }));
  feet(a, s => M(G.pill(0.24, 0.2), sk, { at: [s * 0.72, 0.24, 0.4] }));
  const h = new THREE.Group(); h.position.set(0, 0.7, 0.62); b.add(h); a.parts.head = h;
  h.add(M(G.pill(0.24, 0.9), sk, { at: [0, 0.4, 0.06], rot: [0.15, 0, 0] }), M(G.ball(0.55), sk, { at: [0, 1.2, 0.22], scale: [1, 0.92, 1] }));
  for (let i = 0; i < 3; i++) h.add(M(G.ring(0.25, 0.04), '#849a56', { at: [0, 0.16 + i * 0.2, 0.03 + i * 0.03], rot: [1.57, 0, 0], line: 0 }));
  a.flop(h, [0, 0.36, 0.38], 0.8, M(G.slab([[-0.13, 0], [0.13, 0], [0.07, -0.18], [0.16, -0.62], [0, -0.8], [-0.16, -0.62], [-0.07, -0.18]], 0.06), '#c8243b', { at: [0, 0.36, 0.38] }));
  for (const s of [-1, 1]) h.add(M(G.ball(0.2), '#f4f1e6', { at: [s * 0.52, 1.36, 0.05], scale: [0.6, 1.2, 1] }));
  a.idle = 0.5;
  dress(a, { [sk]: 'skin', '#6d5230': 'shell', '#c8243b': 'cloth' }); return a.face({ at: [0, 1.36, 0.6], r: 0.2, gap: 0.24, lid: '#849a56', brow: '#f4f1e6', mouthY: -0.36, mouthW: 0.62, mouthZ: 0.2 }, h);
}

/** UNIT-7. Home robot. Twenty thousand dollars, plus tip. */
export function unit(color = '#d9dee6', trim = '#ff7a1f', led = '#ffd23e') {
  const a = new Actor('unit', '#ff7a1f'), b = a.body; a.tall = 3.1;
  for (const s of [-1, 1]) { const l = grp(M(G.box(0.34, 0.86, 0.36), color, { at: [0, -0.44, 0] }), M(G.ball(0.2), '#7b8494', { at: [0, -0.42, 0.06] }), M(G.box(0.42, 0.2, 0.62), trim, { at: [0, -0.86, 0.1] })); l.position.set(s * 0.3, 0.96, 0); b.add(a.leg(l, s, true)); }
  for (const x of [-0.5, 0.5]) for (const y of [1.08, 1.92]) b.add(M(G.ball(0.045), '#8a93a3', { at: [x, y, 0.4], line: 0 })); for (let i = 0; i < 3; i++) b.add(M(G.ball(0.05), ['#58ffe0', '#ffd23e', '#ff4e64'][i], { at: [-0.2 + i * 0.2, 1.22, 0.4], glow: 0.8, line: 0 }));
  b.add(M(G.box(1.24, 1.1, 0.78, 0.16), color, { at: [0, 1.5, 0] }), M(G.box(0.7, 0.42, 0.1, 0.05), trim, { at: [0, 1.55, 0.42] }), M(G.tube(0.12, 0.12, 0.2), '#7b8494', { at: [0, 2.13, 0] }));
  const h = new THREE.Group(); h.position.set(0, 2.2, 0); b.add(h); a.parts.head = h;
  h.add(M(G.box(1.12, 0.86, 0.84, 0.2), color, { at: [0, 0.44, 0] }), M(G.box(0.92, 0.6, 0.12, 0.12), '#1d2440', { at: [0, 0.44, 0.42] }));
  for (const s of [-1, 1]) h.add(M(G.tube(0.15, 0.15, 0.14), trim, { at: [s * 0.6, 0.44, 0], rot: [0, 0, 1.57] }));
  arms(a, 1.92, 0.76, '#7b8494', 0.8, 0.12, color);
  dress(a, { [color]: 'metal', [trim]: 'shell', '#7b8494': 'metal', '#1d2440': 'shell' }); return a.face({ at: [0, 0.54, 0.5], r: 0.13, gap: 0.22, eye: led, brow: null, led, mouthY: -0.22, mouthW: 0.62, mouthZ: 0.02 }, h);
}

const shiftDark = (c: string) => '#' + new THREE.Color(c).multiplyScalar(0.45).getHexString();
/** Brows a shade under the hair, so they still read when they climb up into it. */
const darker = (c: string) => '#' + new THREE.Color(c).multiplyScalar(0.42).getHexString();
export interface Who { voice?: string; tint?: string; skin?: string; hair?: string; cut?: 'bald' | 'mop' | 'bun' | 'part' | 'spike' | 'pony' | 'helmet' | 'wig' | 'santa' | 'hard' | 'cap' | 'ring' | 'long' | 'none'; shirt?: string; pants?: string; tie?: string; coat?: string; glasses?: string; shades?: boolean; beard?: string; fat?: number; tall?: number; jaw?: number; nose?: string; teeth?: FaceOpt['teeth']; lash?: boolean; kid?: boolean; stache?: string; hood?: boolean; brow?: string }
/** Everyone with skin. */
export function human(w: Who = {}) {
  const a = new Actor(w.voice ?? '', w.tint ?? '#2d7dd2'), b = a.body, sk = w.skin ?? '#f2b48c', hair = w.hair ?? '#4b2e1e', fat = w.fat ?? 1, sh = w.shirt ?? '#2d7dd2', pants = w.pants ?? '#3c4463';
  const top = w.coat ?? sh; a.tall = 3.2;
  for (const s of [-1, 1]) { const l = grp(M(G.pill(0.17, 0.4), pants, { at: [0, -0.35, 0] }), M(G.ball(0.23), '#2a2230', { at: [s * 0.02, -0.65, 0.12], scale: [0.9, 0.5, 1.45], gloss: 0.8 }), M(G.box(0.4, 0.06, 0.64, 0.03), '#120e18', { at: [s * 0.02, -0.73, 0.12], line: 0 })); l.position.set(s * 0.27 * fat, 0.75, 0); b.add(a.leg(l, s, true)); }
  b.add(M(G.pill(0.24, 0.2), sk, { at: [0, 1.68, 0] }), M(G.ring(0.59, 0.05), w.cut === 'santa' ? '#1b1022' : shiftDark(pants), { at: [0, 0.84, 0], rot: [1.571, 0, 0], scale: [fat, fat * 0.82, 1], line: 0.004 })); if (w.coat || w.tie || w.cut === 'santa') b.add(M(G.box(0.17, 0.14, 0.06, 0.02), '#ffd23e', { at: [0, 0.84, 0.62 * fat * 0.83], line: 0.004 }));
  if (!w.hood && !w.coat) for (const s of [-1, 1]) b.add(M(G.slab([[0, 0], [s * 0.3, 0.1], [s * 0.24, -0.16]].slice(0, 3) as number[][], 0.05), w.tie ? '#ffffff' : sh, { at: [0, 1.6, 0.34 * Math.max(1, fat * 0.96)], rot: [-0.45, 0, 0], line: 0.005 }));
  b.add(M(G.lathe([[0, 0], [0.5, 0.02], [0.6, 0.22], [0.52, 0.72], [0.36, 1.05], [0, 1.12]]), top, { at: [0, 0.6, 0], scale: [fat, 1, fat * 0.82], gloss: 0.1 }));
  if (w.coat) b.add(M(G.slab([[-0.2, 0.42], [0.2, 0.42], [0.05, -0.4], [-0.05, -0.4]], 0.05), sh, { at: [0, 1.22, 0.42 * fat], line: 0.004 }));
  if (w.tie) a.flop(b, [0, 1.58, 0.45 * fat], 0.9, M(G.slab([[-0.07, 0.36], [0.07, 0.36], [0.05, 0.24], [0.1, -0.24], [0, -0.36], [-0.1, -0.24], [-0.05, 0.24]], 0.05), w.tie, { at: [0, 1.22, 0.5 * fat], rot: [-0.12, 0, 0] }));
  if (w.hood) b.add(M(G.ring(0.36, 0.16), top, { at: [0, 1.62, -0.06], rot: [1.45, 0, 0] }), M(G.box(0.5, 0.26, 0.1, 0.08), top, { at: [0, 0.95, 0.5 * fat], line: 0.006 }));
  const h = new THREE.Group(); h.position.set(0, 1.6, 0); b.add(h); a.parts.head = h;
  h.add(M(G.ball(0.8), sk, { at: [0, 0.78, 0], scale: [1, 1.02, 0.9], gloss: 0.12 })); if (!w.jaw) h.add(M(G.ball(0.6), sk, { at: [0, 0.4, 0.07], scale: [1.08 + (fat - 1) * 0.5, 0.74, 0.92], gloss: 0.1 }));
  if (w.jaw) h.add(M(G.box(1.1 * w.jaw, 0.66, 0.95, 0.24), sk, { at: [0, 0.24, 0.1] }));
  for (const s of [-1, 1]) h.add(M(G.ball(0.17), sk, { at: [s * 0.8, 0.74, 0], scale: [0.6, 1, 0.8] }), M(G.ball(0.09), '#c4574e', { at: [s * 0.86, 0.74, 0.07], scale: [0.5, 1, 0.8], opacity: 0.35, line: 0, gloss: 0 }), M(G.ball(0.19), '#ff5a4e', { at: [s * 0.5, 0.56, 0.55], scale: [1, 0.72, 0.45], opacity: 0.2, line: 0, gloss: 0 }));
  h.add(M(G.ball(0.16), w.nose ?? sk, { at: [0, 0.66, 0.8], scale: [1, 0.92, 1] }));
  const H = (g: THREE.BufferGeometry, o: Parameters<typeof M>[2], c = hair) => h.add(M(g, c, o));
  switch (w.cut ?? 'mop') {
    case 'mop': H(G.dome(0.87), { at: [0, 0.86, -0.05], rot: [-0.24, 0, 0] }); for (let i = 0; i < 5; i++) H(G.ball(0.24), { at: [-0.5 + i * 0.25, 1.36 - Math.abs(i - 2) * 0.07, 0.5], line: 0.006 }); break;
    case 'part': H(G.dome(0.86), { at: [0, 0.9, -0.06], rot: [-0.3, 0, 0.1] }); H(G.ball(0.4), { at: [0.24, 1.44, 0.34], scale: [1.3, 0.5, 0.8], rot: [0, 0, -0.25] }); break;
    case 'bun': H(G.dome(0.86), { at: [0, 0.88, -0.08], rot: [-0.34, 0, 0] }); H(G.ball(0.36), { at: [0, 1.78, -0.12] }); for (const s of [-1, 1]) H(G.ball(0.26), { at: [s * 0.68, 1.1, 0.1] }); break;
    case 'spike': H(G.dome(0.85), { at: [0, 0.9, -0.05], rot: [-0.3, 0, 0] }); for (let i = 0; i < 7; i++) a.flop(h, [-0.5 + i * 0.165, 1.44 - Math.abs(i - 3) * 0.08, 0.16], 0.45, M(G.cone(0.19, 0.62), hair, { at: [-0.6 + i * 0.2, 1.66 - Math.abs(i - 3) * 0.09, 0.16], rot: [0.25, 0, (3 - i) * 0.24] })); break;
    case 'pony': H(G.dome(0.87), { at: [0, 0.88, -0.06], rot: [-0.26, 0, 0] }); a.flop(h, [0.3, 1.5, -0.5], 1.7, M(G.ball(0.34), hair, { at: [0.55, 1.5, -0.6], scale: [0.8, 1.5, 0.8], rot: [0, 0, -0.9] }), M(G.ball(0.14), '#58ffe0', { at: [0.34, 1.52, -0.52] })); H(G.ball(0.3), { at: [-0.3, 1.32, 0.5], scale: [1.5, 0.6, 0.6] }); break;
    case 'long': H(G.dome(0.89), { at: [0, 0.88, -0.06], rot: [-0.26, 0, 0] }); for (const s of [-1, 1]) a.flop(h, [s * 0.72, 0.95, -0.1], 0.7, M(G.pill(0.22, 0.75), hair, { at: [s * 0.74, 0.5, -0.1] })); H(G.box(1.3, 1.3, 0.3, 0.14), { at: [0, 0.4, -0.55] }); break;
    case 'helmet': H(G.box(1.62, 0.62, 1.4, 0.28), { at: [0, 1.38, -0.05] }); H(G.box(1.0, 0.3, 0.3, 0.14), { at: [0.14, 1.3, 0.66], rot: [0, 0, 0.12] }); for (const s of [-1, 1]) H(G.box(0.2, 0.5, 0.6, 0.08), { at: [s * 0.78, 1.02, -0.05] }); break;
    case 'wig': for (let r = 0; r < 4; r++) for (const s of [-1, 1]) H(G.ball(0.24), { at: [s * (0.72 + (r > 1 ? 0.06 : 0)), 1.24 - r * 0.32, 0], line: 0.006 }, '#f4f1e6'); H(G.dome(0.88), { at: [0, 0.94, -0.06], rot: [-0.2, 0, 0] }, '#f4f1e6'); for (let i = 0; i < 4; i++) H(G.ball(0.2), { at: [-0.36 + i * 0.24, 1.5, 0.44], line: 0.006 }, '#f4f1e6'); break;
    case 'santa': H(G.cone(0.78, 1.1), { at: [0.1, 1.86, -0.08], rot: [-0.1, 0, -0.2] }, '#d3202f'); H(G.ring(0.7, 0.16), { at: [0, 1.36, 0], rot: [1.5, 0, 0] }, '#fffdf5'); a.flop(h, [0.28, 2.2, -0.1], 1.8, M(G.ball(0.2), '#fffdf5', { at: [0.32, 2.42, -0.1] })); break;
    case 'hard': H(G.dome(0.92), { at: [0, 1.0, 0] }, '#ffc928'); H(G.tube(1.06, 1.06, 0.08), { at: [0, 1.02, 0.08] }, '#ffc928'); break;
    case 'cap': H(G.dome(0.87), { at: [0, 0.96, -0.02] }, w.hair ?? '#c8243b'); H(G.box(0.9, 0.08, 0.6, 0.04), { at: [0, 1.06, 0.92] }, w.hair ?? '#c8243b'); break;
    case 'ring': for (const s of [-1, 1]) H(G.ball(0.3), { at: [s * 0.72, 0.92, -0.16], scale: [0.6, 1, 1.2] }); for (let i = 0; i < 4; i++) a.flop(h, [-0.05 + i * 0.05, 1.56, 0.1], 1.5, M(G.pill(0.02, 0.36), hair, { at: [-0.16 + i * 0.12, 1.72, 0.1], rot: [0.2, 0, 0.6 - i * 0.36], line: 0.003 })); break;
  }
  if (w.beard) { h.add(M(G.ball(0.62), w.beard, { at: [0, 0.14, 0.28], scale: [1.1, 1.05, 0.72] })); for (const s of [-1, 1]) h.add(M(G.ball(0.24), w.beard, { at: [s * 0.26, 0.5, 0.78], scale: [1.3, 0.6, 0.6], rot: [0, 0, s * -0.3] })); }
  if (w.stache) for (const s of [-1, 1]) h.add(M(G.ball(0.2), w.stache, { at: [s * 0.2, 0.5, 0.78], scale: [1.4, 0.6, 0.6], rot: [0, 0, s * -0.3], line: 0.006 }));
  if (w.glasses) { for (const s of [-1, 1]) h.add(M(G.ring(0.27, 0.045), w.glasses, { at: [s * 0.29, 0.98, 0.84], line: 0.004 })); h.add(M(G.box(0.12, 0.05, 0.05, 0.02), w.glasses, { at: [0, 1, 0.88], line: 0 })); }
  arms(a, 1.56, 0.44 * fat, top, 0.66, 0.13, sk, b, w.cut === 'santa' ? '#fffdf5' : w.coat ? sh : undefined);
  a.face({ at: [0, 0.97, 0.6], r: 0.25, gap: 0.27, lid: sk, brow: w.brow ?? (w.cut === 'santa' || w.cut === 'wig' ? '#f4f1e6' : w.cut === 'hard' || w.cut === 'cap' || w.cut === 'none' ? '#4b2e1e' : darker(hair)), mouthY: w.beard ? -0.72 : -0.6, mouthW: 0.74 * (w.jaw ? 1.15 : 1), mouthZ: w.beard ? 0.2 : w.jaw ? 0.02 : 0.13, teeth: w.teeth ?? 'row', lash: w.lash }, h);
  if (w.shades) h.add(M(G.box(1.24, 0.36, 0.14, 0.1), '#17131f', { at: [0, 0.98, 0.86] }), M(G.box(0.34, 0.07, 0.02, 0.01), '#8fb6ff', { at: [-0.34, 1.04, 0.94], rot: [0, 0, 0.4], line: 0 }));
  h.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry !== G.ball(0.8)) m.castShadow = false; });
  dress(a, { ...(w.beard ? { [w.beard]: 'fur' } : {}), [pants]: 'cloth', [sh]: 'cloth', [top]: 'cloth', [w.tie ?? '-']: 'cloth', [hair]: w.cut === 'cap' ? 'cloth' : 'fur', [sk]: 'skin', [w.nose ?? sk]: 'skin', '#2a2230': 'shell', '#ffc928': 'shell', '#f4f1e6': 'fur', '#fffdf5': 'fur', '#17131f': 'shell' }); if (w.kid) { a.scale.setScalar(0.68); h.scale.setScalar(1.2); }
  return a;
}
export const dale = () => human({ voice: 'dale', tint: '#3a78c9', cut: 'ring', hair: '#6b4a34', shirt: '#cfe3f5', tie: '#b5423a', pants: '#6b6350', fat: 1.18, glasses: '#2a2230' });
export const zane = () => human({ voice: 'zane', tint: '#6a5af0', cut: 'spike', hair: '#d9b45a', shirt: '#5a5f73', hood: true, pants: '#2a3350', skin: '#f6cdb0' });
export const larry = () => human({ voice: 'larry', tint: '#2f8f3a', cut: 'part', hair: '#e9e6ea', brow: '#7d7686', coat: '#1c1a22', shirt: '#303040', shades: true, skin: '#e8ae80', pants: '#17131f', teeth: 'grill' });
export const dot = () => human({ voice: 'dot', tint: '#c2528b', cut: 'bun', hair: '#dcd9e6', shirt: '#d487b4', pants: '#8b6fae', glasses: '#8a3b63', skin: '#f3c7a8', lash: true });
export const brick = () => human({ voice: 'brick', tint: '#c8243b', cut: 'helmet', hair: '#4a3226', coat: '#4a5a8c', shirt: '#ffffff', tie: '#17b9a6', jaw: 1.05, skin: '#eba878' });
export const pam = () => human({ voice: 'pam', tint: '#e0702a', cut: 'pony', hair: '#a8421f', shirt: '#f0b429', pants: '#3a4a3c', lash: true });
export const timmy = () => human({ voice: 'timmy', tint: '#e0a12a', cut: 'cap', hair: '#2f9e5b', shirt: '#ffcb3d', pants: '#3a78c9', kid: true, teeth: 'buck' });
export const judge = () => human({ voice: 'judge', tint: '#6b4c9a', cut: 'wig', shirt: '#1d1a26', pants: '#1d1a26', fat: 1.25, skin: '#a9714b', brow: '#f4f1e6' });
export const santa = () => human({ voice: 'santa', tint: '#d3202f', cut: 'santa', shirt: '#d3202f', pants: '#d3202f', fat: 1.5, beard: '#fffdf5', nose: '#ff7a6b' });
export const extra = (i = 0) => human({ voice: i % 2 ? 'gal' : 'guy', cut: (['mop', 'long', 'part', 'pony', 'spike', 'bun'] as const)[i % 6], hair: ['#2a1c18', '#c9772d', '#6b4a34', '#1c1a22', '#a33a2a', '#e0c070'][i % 6], shirt: ['#e0503f', '#3fa37c', '#7a5bd0', '#e8a02e', '#3a78c9', '#d487b4'][(i * 5 + 1) % 6], skin: ['#8a5a3c', '#f2b48c', '#c98a5c', '#f6cdb0', '#6b432b'][i % 5], lash: i % 2 === 1 });

/** Bolt a face onto anything. */
export function alive(prop: THREE.Object3D, voice: string, tint: string, face: FaceOpt, tall = 2) { const a = new Actor(voice, tint); a.tall = tall; a.body.add(prop); return a.face(face); }

export function bear() {
  const a = new Actor('bear', '#a5672f'), b = a.body, f = '#b9793d', c = '#f1cf9a'; a.tall = 2.5;
  b.add(M(G.ball(0.8), f, { at: [0, 0.78, 0], scale: [1, 1, 0.85] }), M(G.ball(0.5), c, { at: [0, 0.74, 0.38], scale: [1, 1, 0.7], line: 0 }), M(G.ball(0.78), f, { at: [0, 1.92, 0], scale: [1.05, 0.95, 0.9] }), M(G.ball(0.34), c, { at: [0, 1.68, 0.62], scale: [1.2, 0.85, 0.7] }), M(G.ball(0.11), INK, { at: [0, 1.84, 0.88], scale: [1.3, 0.9, 0.7] }));
  for (const s of [-1, 1]) { a.flop(b, [s * 0.52, 2.36, 0], 0.8, M(G.ball(0.28), f, { at: [s * 0.62, 2.5, 0], scale: [1, 1, 0.55] }), M(G.ball(0.16), c, { at: [s * 0.62, 2.5, 0.1], scale: [1, 1, 0.5], line: 0 })); const l = grp(M(G.ball(0.3), f, { scale: [1, 1, 0.8] }), M(G.ball(0.17), c, { at: [0, 0, 0.2], scale: [1, 1, 0.5], line: 0 })); l.position.set(s * 0.52, 0.2, 0.55); b.add(a.leg(l, s)); }
  arms(a, 1.16, 0.74, f, 0.34, 0.2, f);
  dress(a, { [f]: 'fur', [c]: 'fur', [INK]: 'shell' }); return a.face({ at: [0, 2.08, 0.6], r: 0.2, gap: 0.3, lid: f, brow: '#5b2f12', mouthY: -0.52, mouthW: 0.5, mouthZ: 0.28, teeth: 'fang' });
}
/** Croakley. Frog. Headlined 1999. Has opinions about buffering. */
export function frog() {
  const a = new Actor('frog', '#5fae3a'), b = a.body, g = '#6fbf3f', d = '#4c9a2c', belly = '#e6f0b0'; a.tall = 2;
  b.add(M(G.ball(0.86), g, { at: [0, 0.8, 0], scale: [1.08, 0.92, 0.9] }), M(G.ball(0.62), belly, { at: [0, 0.58, 0.36], scale: [1, 0.86, 0.8], line: 0 }), M(G.ball(0.78), g, { at: [0, 1.5, 0.12], scale: [1.24, 0.66, 0.92] }));
  for (const s of [-1, 1]) { b.add(M(G.ball(0.34), g, { at: [s * 0.46, 1.98, 0.22] }), M(G.ball(0.42), g, { at: [s * 0.86, 0.42, 0.1], scale: [0.8, 1.1, 1] }), M(G.ball(0.3), d, { at: [s * 0.8, 0.1, 0.5], scale: [1.1, 0.4, 1.4] })); for (let i = 0; i < 2; i++) b.add(M(G.ball(0.1), d, { at: [s * (0.62 + i * 0.16), 1.32 - i * 0.44, 0.62 - i * 0.12], scale: [1, 1, 0.5], line: 0 })); }
  b.add(M(G.box(0.5, 0.1, 0.06, 0.03), '#f3dcb0', { at: [0.5, 1.72, 0.78], rot: [-0.3, 0.3, 0.7], line: 0.004 }), M(G.box(0.5, 0.1, 0.06, 0.03), '#f3dcb0', { at: [0.5, 1.72, 0.79], rot: [-0.3, 0.3, -0.7], line: 0.004 }));
  arms(a, 1, 0.84, g, 0.36, 0.12, d); a.parts.armR.add(M(G.pill(0.05, 1.3), '#8a5a34', { at: [0, -0.72, 0.1] }), M(G.pill(0.05, 0.26), '#8a5a34', { at: [0, -0.04, 0.1], rot: [0, 0, 1.571] }));
  dress(a, { [g]: 'skin', [d]: 'skin', [belly]: 'skin' }); return a.face({ at: [0, 2.02, 0.4], r: 0.27, gap: 0.46, lid: g, brow: '#d9d4c8', mouthY: -0.62, mouthW: 1.05, mouthZ: 0.42, teeth: 'none' });
}
export function banana() {
  const a = new Actor('banana', '#e6b800'), b = a.body; a.tall = 3;
  for (let i = 0; i < 9; i++) { const u = i / 8, x = Math.sin(u * 2.4 - 1.2) * -0.0 + (u - 0.5) ** 2 * 1.4; b.add(M(G.ball(0.5 - Math.abs(u - 0.5) * 0.36), '#ffdd33', { at: [x - 0.2, 0.42 + u * 2.3, 0], scale: [1, 0.8, 0.9], line: i % 8 ? 0.0085 : 0.0085 })); }
  b.add(M(G.tube(0.09, 0.14, 0.34), '#6b4c1c', { at: [0.2, 2.98, 0], rot: [0, 0, -0.4] })); feet(a, s => M(G.ball(0.2), '#6b4c1c', { at: [s * 0.24, 0.1, 0.1], scale: [1, 0.5, 1.4] }));
  arms(a, 1.5, 0.42, '#ffdd33', 0.5, 0.09, '#ffffff');
  dress(a, { '#ffdd33': 'skin' }); return a.face({ at: [-0.16, 1.98, 0.4], r: 0.24, gap: 0.25, lid: '#ffdd33', mouthY: -0.52, mouthW: 0.66, mouthZ: 0.12, teeth: 'fang' });
}
export function fruit(kind: 'peach' | 'pine' | 'grape' | 'pear' | 'melon', voice: string) {
  const col = { peach: '#ff9a62', pine: '#f0b429', grape: '#8a4bd6', pear: '#b6cf3c', melon: '#3f9e4d' }[kind], a = new Actor(voice, col), b = a.body; a.tall = 2.3;
  if (kind === 'grape') { for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) b.add(M(G.ball(0.34), col, { at: [(i - r / 2) * 0.52, 0.45 + r * 0.42, 0.1 * (i % 2)] })); }
  else if (kind === 'pear') b.add(M(G.lathe([[0, 0], [0.7, 0.1], [0.86, 0.6], [0.66, 1.2], [0.42, 1.7], [0.3, 1.96], [0, 2.02]]), col));
  else if (kind === 'pine') b.add(M(G.ball(0.8), col, { at: [0, 0.98, 0], scale: [1, 1.2, 0.9] }));
  else b.add(M(G.ball(0.92), col, { at: [0, 0.95, 0], scale: [1, 0.98, 0.9] }));
  if (kind === 'pine') for (let i = 0; i < 6; i++) b.add(M(G.cone(0.17, 0.8), '#3f9e4d', { at: [(i - 2.5) * 0.13, 2.2, 0], rot: [0, 0, (2.5 - i) * 0.24] })); else b.add(M(G.tube(0.05, 0.07, 0.34), '#6b4c1c', { at: [0, 2.0, 0] }), a.flop(b, [0.04, 2.0, 0], 1.6, M(G.ball(0.24), '#3f9e4d', { at: [0.26, 2.06, 0], scale: [1.2, 0.35, 0.7], rot: [0, 0, 0.4] })));
  arms(a, 1.0, 0.82, INK, 0.4, 0.05, '#ffffff'); feet(a, s => M(G.ball(0.18), '#ffffff', { at: [s * 0.3, 0.05, 0.2], scale: [1, 0.55, 1.4] }));
  dress(a, { [col]: kind === 'peach' ? 'skin' : 'shell' }); return a.face({ at: [0, 1.3, 0.72], r: 0.24, gap: 0.27, lid: col, mouthY: -0.5, mouthW: 0.7, mouthZ: 0.16, teeth: 'row', lash: kind === 'peach' || kind === 'pear' });
}
