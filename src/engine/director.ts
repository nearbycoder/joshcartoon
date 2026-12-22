// The director. Cuts to whoever is talking, catches the reaction, pushes in on the good bits, and gets out of the way when something is about to explode.
import * as THREE from 'three';
import { Actor } from './actors';
import { clamp, fresh, lerp, rnd } from './ink';
import type { Lens } from './post';

interface Host { scene: THREE.Scene; cam: THREE.PerspectiveCamera; now: number; pos: THREE.Vector3; look: THREE.Vector3; actors: Actor[]; noFit: boolean; asking: boolean; lens: Lens; deep: number }
interface Shot { who: Actor; kind: 'close' | 'medium' | 'two' | 'react'; pos: THREE.Vector3; look: THREE.Vector3; fov: number; at: number; dur: number; roll: number; push: number; focus: number; head: THREE.Vector3 }
const T = Math.tan, FOV = 28, v = new THREE.Vector3(), w = new THREE.Vector3(), box = new THREE.Box3(), b1 = new THREE.Box3(), ray = new THREE.Raycaster();

/** The bit of them worth looking at. */
function bust(a: Actor, whole = false) {
  a.updateWorldMatrix(true, true); box.makeEmpty(); const f = a.parts.face; const root: THREE.Object3D = whole ? a.body : a.parts.head ?? a.body;
  root.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh || m.userData.ink || !m.visible || !m.geometry.boundingBox && !m.geometry.computeBoundingBox && true) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); let q: THREE.Object3D | null = o; while (q && q !== a) { if (q === a.parts.armL || q === a.parts.armR) return; q = q.parent; } b1.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld); if (b1.max.y - b1.min.y < 5) box.union(b1); });
  if (box.isEmpty()) { a.getWorldPosition(v); return { c: v.clone().setY(v.y + 1), h: 2, w: 2, f: v.clone() }; }
  const face = f ? f.getWorldPosition(new THREE.Vector3()) : box.getCenter(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()); return { c, h: Math.min(4.6, box.max.y - box.min.y), w: box.max.x - box.min.x, f: face };
}
const onStage = (a: Actor) => { a.getWorldPosition(v); if (Math.abs(v.x) > 7.4 || v.y < -1 || v.y > 7 || a.dead) return false; for (let o: THREE.Object3D | null = a; o; o = o.parent) if (!o.visible) return false; return a.parent !== null; };

export class Director {
  shot: Shot | null = null; busyTill = -1; roll = 0; private last: Actor | null = null; private run = 0; private cuts = 0; private freeAt = -1; private k = 0; private from: { p: THREE.Vector3; l: THREE.Vector3; f: number } | null = null; private easeT = 0; private easeD = 0.5;
  private queue: { at: number; f: () => void }[] = []; private kick = 0; private kv = 0; private p = new THREE.Vector3(); private l = new THREE.Vector3(); private f = FOV; private lines = 0; private leanTo = new THREE.Vector3(); private lean = new THREE.Vector3(); private zoom = 0; private talker: Actor | null = null; private hushed = 0;
  constructor(private s: Host, private calm: boolean) {}
  /** The cartoon parked the camera somewhere tight on purpose. Leave it. */
  /** Nobody's asked for anything closer than the whole stage. */
  get close() { return !!this.shot; }
  get wide() { return !this.shot && !this.manual && !this.s.noFit; }
  private get manual() { return this.s.pos.distanceTo(this.s.look) < 9.6; }
  /** Something is moving that everyone should see. */
  action(dur = 0.4, o?: THREE.Object3D) { if (o && this.shot && o === this.shot.who) return; this.busyTill = Math.max(this.busyTill, this.s.now + Math.min(dur, 3)); if (this.shot && !(o instanceof THREE.Camera)) this.home(0); }
  home(ease = 0.5) { this.queue = []; if (!this.shot) return; this.blend(ease); this.shot = null; this.run = 0; }
  private blend(d: number) { this.from = d > 0.02 ? { p: this.p.clone(), l: this.l.clone(), f: this.f } : null; this.easeT = 0; this.easeD = d; }

  say(a: Actor | null, dur: number) {
    this.freeAt = -1; this.queue = []; this.talker = a; this.hushed = 0; if (this.s.noFit || this.manual || !a) { if (this.shot) this.home(0.5); return; }
    const s = this.s, go = () => this.pick(a, dur), busy = this.busyTill - s.now; this.cuts++;
    if (s.asking || !onStage(a)) { if (this.shot) this.home(0.35); return; }
    if (busy > 0.15) { if (this.shot) this.home(0); if (dur - busy > 0.9) this.queue.push({ at: this.busyTill + 0.1, f: go }); return; }
    if (this.cuts === 1) { if (dur > 1.9) this.queue.push({ at: s.now + Math.min(1.3, dur * 0.45), f: go }); return; }
    if (dur < 0.75) { if (this.shot && this.shot.who !== a) this.home(0); return; }
    go();
  }
  done() { this.freeAt = this.s.now + 0.24; this.talker = null; }

  private pick(a: Actor, dur: number) {
    const s = this.s; if (s.asking || !onStage(a) || this.busyTill > s.now + 0.05) return; const others = s.actors.filter(x => x !== a && onStage(x)); a.getWorldPosition(w); const near = others.sort((p, q) => p.getWorldPosition(v).distanceTo(w) - q.getWorldPosition(v).distanceTo(w))[0];
    // a sign just changed: that's the joke, keep it in frame
    if (fresh.some(f => f.userData.born === undefined || s.now - f.userData.born < 0.7)) { if (this.shot) this.home(0); this.run = 0; if (dur > 2.4) this.queue.push({ at: s.now + 1.5, f: () => this.pick(a, dur - 1.5) }); return; }
    this.run = a === this.last ? this.run + 1 : 1; const mad = ['angry', 'shock', 'crazy', 'scared'].includes(a.moodName), r = Math.random(); this.last = a;
    if (this.run > 2) { this.run = 0; if (this.shot) return this.home(0.45); }
    const kind: Shot['kind'] = this.shot?.who === a && this.shot.kind !== 'two' ? (this.shot.kind === 'close' ? (near ? 'two' : 'medium') : 'close') : mad ? (r < 0.75 ? 'close' : 'medium') : r < 0.46 ? 'close' : r < 0.74 || !near ? 'medium' : 'two';
    if (!this.cut(a, kind, near, dur, mad && r < 0.5 ? 0.16 : 0)) { if (!(near && kind !== 'two' && this.cut(a, 'two', near, dur, 0)) && !(kind !== 'medium' && this.cut(a, 'medium', near, dur, 0))) { if (this.shot) this.home(0); return; } }
    if (dur > 3.1 && near && this.shot) { const t0 = s.now + dur * rnd(0.46, 0.6), one = this.shot; this.queue.push({ at: t0, f: () => { if (this.busyTill < s.now && onStage(near)) this.cut(near, 'react', a, 1.1, 0); } }, { at: t0 + rnd(0.85, 1.15), f: () => { if (this.shot && onStage(a)) { this.blend(0); if (!this.cut(a, one.kind === 'close' ? 'medium' : 'close', near, dur * 0.4, 0)) this.home(0); } } }); }
  }
  private cut(a: Actor, kind: Shot['kind'], near: Actor | undefined, dur: number, zoom: number): boolean {
    const s = this.s, asp = s.cam.aspect, B = bust(a, kind === 'medium'), two = kind === 'two' && near; let H: number, c: THREE.Vector3, fov = 26, az = 0;
    const facing = near ? Math.sign(near.getWorldPosition(v).x - B.f.x) || 1 : 0, spin = a.rotation.y;
    if (two) { const N = bust(near, true), A = bust(a, true), x0 = Math.min(A.c.x - A.w / 2, N.c.x - N.w / 2), x1 = Math.max(A.c.x + A.w / 2, N.c.x + N.w / 2), y1 = Math.max(A.c.y + A.h / 2, N.c.y + N.h / 2), y0 = Math.min(A.f.y, N.f.y) - 1.3; if (x1 - x0 > 8.4) return false; H = Math.max((y1 - y0) * 1.3, ((x1 - x0) * 1.12) / asp, 2.6); c = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2 - H * 0.04, (A.c.z + N.c.z) / 2); az = -facing * 0.16; }
    else { H = kind === 'medium' ? Math.max(B.h * 0.92, 2.1) : Math.max(B.h * (a.parts.head ? 1.5 : 1.22), 1); H = Math.max(H, (B.w * 1.25) / asp); c = B.f.clone().lerp(B.c, kind === 'medium' ? 0.35 : 0.5); c.y -= H * (kind === 'medium' ? 0.06 : 0.08); if (kind === 'medium') c.y = Math.max(c.y, B.c.y + B.h * 0.1); c.x += facing * H * asp * 0.09; az = facing * (kind === 'medium' ? 0.2 : 0.3) + clamp(spin, -0.7, 0.7) * 0.6; if (kind === 'react') az *= 0.6; }
    // half a face at the edge of frame is a mistake; nudge it in or out
    if (!two) { const half = (H * asp) / 2; for (const o of s.actors) { if (o === a || !onStage(o)) continue; const x = (o.parts.face ?? o).getWorldPosition(v).x - c.x, e = Math.abs(x) - half, R = 0.95 * o.scale.x; if (v.z > B.f.z - 2.5 && e > -R && e < R) c.x -= Math.sign(x) * (R - e) * 0.9; } c.x = clamp(c.x, B.f.x - half * 0.42, B.f.x + half * 0.42);
      for (const o of s.actors) { if (o === a || !onStage(o) || !o.parts.face) continue; const x = o.parts.face.getWorldPosition(v).x - c.x, e = Math.abs(x) - half, R = 0.62 * o.scale.x; if (v.z > B.f.z - 2.5 && Math.abs(v.y - c.y) < H * 0.6 && e > -R && e < R * 0.8) return false; } }
    if (!two) { const half = (H * asp) / 2; for (const o of s.actors) { if (o === a || !onStage(o) || !o.parts.face) continue; o.parts.face.getWorldPosition(v); const over = v.y + 0.85 * o.scale.y - (c.y + H / 2); if (Math.abs(v.x - c.x) < half && v.z > B.f.z - 2.5 && v.y > c.y && over > 0 && over < 1.5) { H += over * 1.05; c.y += over * 0.52; } } }
    if (!two) { box.makeEmpty(); bust(a); const over = box.max.y + 0.12 - (c.y + H / 2); if (over > 0 && over < 2.2) { H += over; c.y += over * 0.5; } }
    const d = H / 2 / T((fov * Math.PI) / 360), el = a.moodName === 'angry' || a.moodName === 'smug' ? -0.07 : a.moodName === 'sad' || a.moodName === 'scared' ? 0.16 : 0.05, pos = new THREE.Vector3(c.x + Math.sin(az) * d, Math.max(0.35, c.y + Math.sin(el) * d), c.z + Math.cos(az) * d);
    if (pos.z > 15) return false;
    // is somebody's hat in the way?
    s.scene.updateMatrixWorld(); const eye = B.f.clone(); let lost = 0; for (const off of [[0, 0.12], [0.3 * facing || 0.3, 0], [0, -0.45]]) { v.copy(eye); v.x += off[0] * a.scale.x; v.y += off[1] * a.scale.y; const dir = w.copy(v).sub(pos), L = dir.length(); ray.set(pos, dir.normalize()); ray.camera = s.cam; ray.far = L - 0.5; for (const h of ray.intersectObjects(s.scene.children, true)) { const m = h.object as THREE.Mesh, mt = m.material as THREE.Material; if (!m.isMesh || m.userData.ink || !m.visible || mt.transparent && (mt.opacity < 0.95 || mt.blending === THREE.AdditiveBlending)) continue; let q: THREE.Object3D | null = m, mine = false; while (q) { if (q === a) mine = true; q = q.parent; } if (!mine) { lost++; break; } } } if (lost > (kind === 'two' ? 1 : 0)) return false;
    if (zoom) { this.blend(zoom); this.lines = 1; } else this.from = null; const roll = a.moodName === 'crazy' ? facing * 0.1 || 0.1 : a.moodName === 'angry' ? facing * -0.045 : 0;
    this.shot = { who: a, kind, pos, look: c, fov, at: s.now, dur: Math.max(1.2, dur), roll, push: kind === 'react' ? 0.02 : 0.085, focus: pos.distanceTo(eye), head: eye }; return true;
  }

  punch(n: number) { if (this.calm) return; this.kv += n * 2.4; this.s.lens.punch = Math.max(this.s.lens.punch, n); }
  whip() { this.lines = 1; }

  step(dt: number, fit: number, quake: number) {
    const s = this.s, L = s.lens, cam = s.cam; for (const f of fresh) f.userData.born ??= s.now; for (let i = fresh.length - 1; i >= 0; i--) if (s.now - fresh[i].userData.born > 0.8) { delete fresh[i].userData.born; fresh.splice(i, 1); }
    for (const q of [...this.queue]) if (s.now >= q.at) { this.queue.splice(this.queue.indexOf(q), 1); q.f(); }
    if (this.freeAt > 0 && s.now > this.freeAt) { this.freeAt = -1; if (this.shot) this.home(0.55); } if (this.shot && (s.asking || !onStage(this.shot.who))) this.home(s.asking ? 0.4 : 0);
    const n = s.now, off = s.noFit, live = this.calm || off ? 0 : 1; let roll = 0, focus: number, soft: number, deep: number;
    // the master shot: never quite still, and it leans toward whoever is talking
    if (this.talker && !off && onStage(this.talker) && !this.manual) { this.talker.getWorldPosition(v); this.leanTo.set(clamp(v.x - s.look.x, -4, 4) * 0.17, 0.05, 0); this.zoom = lerp(this.zoom, s.asking ? 0.03 : 0.075, 1 - Math.exp(-dt * 1.4)); } else { this.leanTo.set(0, 0, 0); this.zoom = lerp(this.zoom, 0, 1 - Math.exp(-dt * 1.8)); } this.lean.lerp(this.leanTo, 1 - Math.exp(-dt * 2.2));
    if (this.shot) { const f = this.shot.who.parts.face?.getWorldPosition(w); if (f && (Math.abs(f.x - this.shot.head.x) > 4.2 || Math.abs(f.y - this.shot.head.y) > 1.6)) this.home(0); }
    if (this.shot) { const o = this.shot, k = clamp((n - o.at) / o.dur), z = 1 - o.push * k * live; v.copy(o.pos).sub(o.look).multiplyScalar(z).add(o.look); const now = o.who.parts.face?.getWorldPosition(w) ?? w.copy(o.head), sx = clamp((now.x - o.head.x) * 0.94, -4, 4), sy = clamp(now.y - o.head.y, -2, 2) * 0.3; this.k = lerp(this.k, 1, 0.1); this.p.set(v.x + sx + Math.sin(n * 0.9) * 0.02 * live, v.y + sy + Math.sin(n * 0.7) * 0.015 * live, v.z); this.l.set(o.look.x + sx, o.look.y + sy, o.look.z); this.f = o.fov; roll = o.roll; focus = o.focus * z; soft = o.kind === 'medium' || o.kind === 'two' ? 0.1 : 0.19; deep = 1.5; }
    else { v.copy(s.pos).sub(s.look); v.z += fit; v.multiplyScalar(1 - this.zoom); v.add(s.look).add(this.lean); this.p.set(v.x + (Math.sin(n * 0.23) * 0.34 - this.lean.x * 1.7) * live, v.y + Math.sin(n * 0.19 + 1) * 0.12 * live, v.z); this.l.copy(s.look).add(this.lean); this.f = FOV; focus = this.manual ? this.p.distanceTo(this.l) : this.p.z - 0.6; soft = this.manual ? 0.12 : 0.034; deep = this.manual ? 1.4 : s.deep; }
    if (this.from) { this.easeT += dt; const q = clamp(this.easeT / this.easeD), e = q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2; this.p.lerpVectors(this.from.p, v.copy(this.p), e); this.l.lerpVectors(this.from.l, w.copy(this.l), e); this.f = lerp(this.from.f, this.f, e); if (q >= 1) this.from = null; }
    this.kv += (-this.kick * 190 - this.kv * 15) * dt; this.kick += this.kv * dt; this.roll = lerp(this.roll, roll, 1 - Math.exp(-dt * 8)); L.punch = Math.max(0, L.punch - dt * 3.4); this.lines = Math.max(0, this.lines - dt * 4.2); L.lines = this.calm ? 0 : this.lines * 0.7;
    const q = quake * quake * 0.6 + quake * 0.4, nx = Math.sin(n * 71) * 0.6 + Math.sin(n * 113 + 2) * 0.4, ny = Math.sin(n * 83 + 1) * 0.6 + Math.sin(n * 97 + 4) * 0.4; cam.position.set(this.p.x + nx * q * 0.2, this.p.y + ny * q * 0.2, this.p.z); cam.lookAt(this.l.x + nx * q * 0.1, this.l.y + ny * q * 0.1, this.l.z); cam.rotateZ(this.roll + Math.sin(n * 61) * q * 0.018);
    const fv = clamp(this.f * (1 - clamp(this.kick, -0.25, 0.3) * 0.55), 8, 60); if (Math.abs(cam.fov - fv) > 0.001) { cam.fov = fv; cam.updateProjectionMatrix(); }
    L.focus = this.from ? lerp(L.focus, focus, 0.25) : focus; L.soft = soft; L.deep = deep; this.hushed += dt;
  }
}
