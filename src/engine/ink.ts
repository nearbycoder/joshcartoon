// The look: three-band cel shading plus an ink hull whose line "boils" like hand-inked Flash.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const INK = '#1b1022';
export const boil = { value: 0 };
export const aspect = { value: 16 / 9 };

/** The lighting everybody shares. Scenery sets the mood; toon() paints with it. */
export const LIGHT = {
  key: { value: new THREE.Color(1.04, 1.0, 0.95) }, shade: { value: new THREE.Color(0.6, 0.5, 0.74) }, rim: { value: new THREE.Color(0.75, 0.88, 1.0) }, bounce: { value: new THREE.Color(0.4, 0.3, 0.25) },
  dim: { value: 1 }, pop: { value: new THREE.Vector4(0, 0, 0, 0) }, popC: { value: new THREE.Color('#ffb347') },
};

const LIT_PARS = /* glsl */`
varying vec3 vViewPosition; varying vec3 vWorldP; varying vec3 vObjP;
uniform vec3 uKey, uShade, uRim, uBounce, uPopC; uniform vec4 uPop; uniform float uDim, uGloss, uPaint, uGlass, uTex;
struct ToonMaterial { vec3 diffuseColor; };
float tNL = 1.0, tShadow = 1.0; vec3 tDir = vec3(0.0, 1.0, 0.0);
void RE_Direct_Toon(const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cc, const in ToonMaterial m, inout ReflectedLight r) {
  tNL = dot(n, l.direction); tDir = l.direction; tShadow = l.color.g / max(directionalLights[0].color.g, 1e-4);
}
void RE_IndirectDiffuse_Toon(const in vec3 i, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cc, const in ToonMaterial m, inout ReflectedLight r) {}
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
/** What it's made of. x: light and dark, y: how ragged the shadow's edge gets. 1 fur, 2 knit, 3 cloth, 4 skin, 5 shell, 6 metal, 7 wood lying down, 8 wood standing up */
vec2 stuff(vec3 p, float k){
  if (k < 1.5) { vec3 q = vec3(p.x * 19.0 + p.y * 3.0, p.y * 5.0, p.z * 19.0); float f = 1.0 - smoothstep(.35, 1.1, fwidth(q.x) + fwidth(q.z)); float a = vn(q) * .62 + vn(q * 2.1 + 9.0) * .38, tuft = vn(p * vec3(4.0, 2.4, 4.0)); return vec2((a - .5) * .42 * f + (tuft - .5) * .16, (a - .5) * .75 * f + (tuft - .5) * .3); }
  if (k < 2.5) { float a = atan(p.x, p.z) * 7.0, y = p.y * 15.0, c = abs(fract(a) - .5) * 2.0, r = fract(y + c * .55), f = 1.0 - smoothstep(.25, .8, fwidth(y)); float st = smoothstep(.0, .28, r) * smoothstep(1.0, .62, r) * smoothstep(0.0, .3, c) * smoothstep(1.02, .75, c); return vec2((st - .55) * .3 * f, (st - .5) * .34 * f); }
  if (k < 3.5) { float w = vn(vec3(p.x * 3.4, p.y * 1.5 + p.x * 1.2, p.z * 3.4)), g = sin(p.x * 130.0) * sin(p.y * 130.0) * (1.0 - smoothstep(.4, 1.6, fwidth(p.y) * 130.0)); float fold = smoothstep(.42, .5, w) - smoothstep(.5, .62, w); return vec2((w - .5) * .1 + g * .035 - fold * .07, (w - .5) * .62); }
  if (k < 4.5) return vec2((vn(p * 3.0) - .5) * .05, (vn(p * 2.0) - .5) * .1);
  if (k < 5.5) return vec2(0.0);
  if (k > 6.5) { if (k > 7.5) p = p.yxz; vec3 q = vec3(p.x * 1.1, p.y * 7.0, p.z * 7.0); float w = vn(q + 3.0), g = fract(w * 5.0 + p.y * 2.0), f = 1.0 - smoothstep(.3, 1.2, fwidth(p.y) * 30.0), fine = vn(vec3(p.x * 3.0, p.y * 60.0, p.z * 60.0)); float ln = smoothstep(0.0, .12, g) * smoothstep(1.0, .5, g); return vec2((ln - .6) * .22 + (fine - .5) * .14 * f, (fine - .5) * .2 * f); }
  float b = vn(vec3(p.x * 1.4, p.y * 46.0, p.z * 1.4)), f = 1.0 - smoothstep(.4, 1.4, fwidth(p.y) * 46.0); return vec2((b - .5) * .13 * f, (b - .5) * .16 * f);
}
`;
const LIT = /* glsl */`
  { vec3 N = normal, V = normalize(vViewPosition), wN = (vec4(N, 0.0) * viewMatrix).xyz, base = diffuseColor.rgb;
    float paint = vn(vObjP * 2.3) * .6 + vn(vObjP * vec3(9.0, 5.0, 9.0)) * .4; base *= 1.0 + (paint - .5) * uPaint;
    vec2 st = uTex > .5 ? stuff(vObjP - 7.0, uTex) : vec2(0.0); base *= 1.0 + st.x;
    float lit = smoothstep(-.02, uTex > 3.5 && uTex < 4.5 ? .16 : .07, tNL + (paint - .5) * .05 + st.y * .5) * smoothstep(.25, .7, tShadow);
    vec3 sh = base * uShade; sh = mix(vec3(dot(sh, vec3(.3, .59, .11))), sh, 1.18);
    sh *= mix(.8, 1.0, smoothstep(-.75, -.2, tNL)); sh += base * uBounce * max(0.0, -wN.y) * .55 * exp(-max(vWorldP.y, 0.0) * .5);
    vec3 col = mix(sh, base * uKey * mix(.93, 1.09, smoothstep(.15, .95, tNL)), lit);
    if (uTex > 3.5 && uTex < 4.5) { float w = smoothstep(-.34, .02, tNL) * smoothstep(.34, .02, tNL) * smoothstep(.2, .6, tShadow); col = mix(col, base * vec3(1.12, .62, .56), w * .42); }
    col *= mix(.72, 1.0, smoothstep(-.1, .55, vWorldP.y + max(wN.y, 0.0)));
    float fr = 1.0 - max(dot(N, V), 0.0), rim = smoothstep(.6, .74, fr + st.y * .22) * smoothstep(-.1, .5, dot(N, normalize(vec3(.75, .55, -.25))));
    col += (base * .55 + .16) * uRim * rim * .8;
    vec3 H = normalize(tDir + V); float hd = max(dot(N, H), 0.0);
    col += uGloss * (smoothstep(.972, .985, hd) * .5 + smoothstep(.82, 1.0, hd) * .12) * lit;
    if (uTex > 4.5 && uTex < 6.5) { vec3 R = (vec4(reflect(-V, N), 0.0) * viewMatrix).xyz; float sky = smoothstep(-.12, .75, R.y), hor = smoothstep(.16, .0, abs(R.y + .04)); vec2 w = (R.xy / max(R.z + 1.0, .2) - vec2(-.42, .5)) * vec2(1.0, .9); float pane = step(abs(w.x), .15) * step(abs(w.y), .15) * step(.014, abs(w.x)) * step(.014, abs(w.y));
      col = mix(col, col * mix(vec3(.74, .72, .86), vec3(1.16, 1.18, 1.24), sky), .55) + base * uRim * fr * fr * .22 - hor * base * .07 * fr; col += pane * (uTex > 5.5 ? .2 : .42) * mix(.4, 1.0, lit); }
    vec3 pd = uPop.xyz - vWorldP; float pl = length(pd); col += (base * .8 + .08) * uPopC * uPop.w * smoothstep(-.1, .3, dot(wN, pd / max(pl, .01))) / (1.0 + pl * pl * .16);
    if (uGlass > .5) { col = mix(col, vec3(1.0), .45); gl_FragColor.a = diffuseColor.a * (.42 + 1.5 * fr * fr) + smoothstep(.965, .985, hd) * .6;
      vec2 b = N.xy - vec2(-.44, .5); float arc = smoothstep(.1, .06, abs(length(N.xy) - .74)) * smoothstep(.52, .3, length(b)); gl_FragColor.a += arc * .55; }
    gl_FragColor.rgb = col * mix(vec3(.2, .2, .34), vec3(1.0), uDim) + totalEmissiveRadiance; }
`;

/** Paint that everybody shares. The rest belongs to one cartoon and goes in the bin with it. */
export const kept = new WeakSet<THREE.Material>();
const mats = new Map<string, THREE.Material>();
export type Stuff = 'fur' | 'knit' | 'cloth' | 'skin' | 'shell' | 'metal' | 'wood' | 'post';
const STUFF: Stuff[] = ['fur', 'knit', 'cloth', 'skin', 'shell', 'metal', 'wood', 'post'];
/** Things painted these colours are nearly always made of this. */
const USUAL: Record<string, Stuff> = { '#8894ad': 'metal', '#cfd6e0': 'metal', '#7b8494': 'metal', '#5a6273': 'metal', '#c8d0dc': 'metal', '#9aa6b8': 'metal', '#aab4c4': 'metal', '#e8edf4': 'metal', '#f4f7fb': 'shell', '#eceff2': 'shell', '#e4483b': 'shell', '#d7263d': 'shell', '#3b3344': 'shell', '#b8703a': 'wood', '#a9673c': 'wood', '#7d4a2a': 'wood', '#8a5a34': 'wood', '#b5763f': 'wood', '#6b4c1c': 'wood' };
export interface Look { opacity?: number; glow?: number; gloss?: number; paint?: number; map?: THREE.Texture; tex?: Stuff }
function light(m: THREE.MeshToonMaterial, o: Look) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uKey: LIGHT.key, uShade: LIGHT.shade, uRim: LIGHT.rim, uBounce: LIGHT.bounce, uDim: LIGHT.dim, uPop: LIGHT.pop, uPopC: LIGHT.popC, uGloss: { value: o.gloss ?? 0.4 }, uPaint: { value: o.paint ?? 0.1 }, uTex: { value: o.tex ? STUFF.indexOf(o.tex) + 1 : 0 }, uGlass: { value: o.opacity !== undefined && o.opacity <= 0.45 && o.gloss !== 0 ? 1 : 0 } });
    s.vertexShader = s.vertexShader.replace('varying vec3 vViewPosition;', 'varying vec3 vViewPosition; varying vec3 vWorldP; varying vec3 vObjP;').replace('#include <fog_vertex>', '#include <fog_vertex>\n vWorldP = (modelMatrix * vec4(transformed, 1.0)).xyz; vObjP = position * 1.0 + vec3(7.0);');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_toon_pars_fragment>', LIT_PARS).replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + LIT);
  };
  m.customProgramCacheKey = () => 'josh';
  return m;
}
export function toon(color: string, o: Look = {}) {
  const key = color + JSON.stringify({ ...o, map: undefined });
  let m = o.map ? undefined : mats.get(key);
  if (!m) {
    const c = new THREE.Color(color);
    m = light(new THREE.MeshToonMaterial({
      color: c, map: o.map ?? null,
      transparent: o.opacity !== undefined, opacity: o.opacity ?? 1, depthWrite: o.opacity === undefined,
      emissive: o.glow ? c : new THREE.Color(0), emissiveIntensity: o.glow ?? 0,
    }), o);
    m.userData = { color, o }; if (!o.map) { mats.set(key, m); kept.add(m); }
  }
  return m;
}

/** Just the outline of a glass ball. Opaque, so the lens knows it's there. */
const RIM = new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(INK) }, uT: boil }, vertexShader: 'varying vec3 n, v, q; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = -p.xyz; q = position; gl_Position = projectionMatrix * p; }', fragmentShader: `uniform vec3 uC; uniform float uT; varying vec3 n, v, q; void main(){ if (dot(normalize(n), normalize(v)) > .19 + sin(dot(q, vec3(3.1, 4.7, 2.3)) + uT * 2.4) * .03) discard; gl_FragColor = vec4(uC, 1.0);
#include <colorspace_fragment>
}` });

kept.add(RIM);
const hulls = new Map<number, THREE.ShaderMaterial>();
function hull(w: number) {
  let m = hulls.get(w);
  if (!m) {
    m = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { uW: { value: w }, uT: boil, uA: aspect, uC: { value: new THREE.Color(INK) } },
      vertexShader: `
        attribute vec3 smoothN; uniform float uW, uT, uA;
        void main(){
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * smoothN);
          float k = sin(dot(position, vec3(3.1, 4.7, 2.3)) + uT * 2.399) * .28 + sin(dot(position, vec3(-6.3, 2.1, 5.9)) + uT * 4.1) * .18;
          p.xy += n.xy / vec2(uA, 1.0) * uW * (1.0 + k) * mix(p.w, 13.0, .35);
          gl_Position = p;
        }`,
      fragmentShader: `uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0);
#include <colorspace_fragment>
}`,
    });
    hulls.set(w, m); kept.add(m);
  }
  return m;
}

// Welded normals, so hard-edged boxes get one unbroken outline.
function weld(g: THREE.BufferGeometry) {
  if (g.getAttribute('smoothN')) return;
  const p = g.getAttribute('position'), n = g.getAttribute('normal');
  const sum = new Map<string, THREE.Vector3>(), keys: string[] = [];
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    keys.push(k);
    const v = sum.get(k) ?? sum.set(k, new THREE.Vector3()).get(k)!;
    v.x += n.getX(i); v.y += n.getY(i); v.z += n.getZ(i);
  }
  const out = new Float32Array(p.count * 3);
  keys.forEach((k, i) => { const v = sum.get(k)!.clone().normalize(); out.set([v.x, v.y, v.z], i * 3); });
  g.setAttribute('smoothN', new THREE.BufferAttribute(out, 3));
}

const geos = new Map<string, THREE.BufferGeometry>();
function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = geos.get(key);
  if (!g) { g = make(); g.userData.shared = true; geos.set(key, g); }
  return g;
}
/** A cartoon just closed. Take every shape off the graphics card (it's put back if anyone asks for it again), forget the paint and shapes once there are too many to be worth remembering, and throw out whatever was painted for that cartoon alone. */
export function sweep() {
  for (const g of geos.values()) g.dispose(); if (geos.size > 1500) geos.clear();
  for (const m of [mats, dk]) if (m.size > 500) { for (const x of m.values()) x.dispose(); m.clear(); }
  for (const x of litter) x.dispose(); litter.clear(); fresh.length = 0;
}
/** Things with a canvas in them, made for the cartoon that's on. */
export const litter = new Set<{ dispose(): void }>();
function lumpy(n: number, w: number, h: number) {
  const g = new THREE.SphereGeometry(1, w, h), p = g.attributes.position as THREE.BufferAttribute, d = new THREE.Vector3(), rn = (i: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  const lobes = Array.from({ length: 15 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 15, a = i * 2.39996 + n * 1.7 + rn(i) * 0.5, q = Math.sqrt(1 - y * y), r = 0.36 + rn(i + 40) * 0.2; return { c: new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q).multiplyScalar(0.98 - r * 0.8), r }; });
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); let R = 0.62; for (const l of lobes) { const b = d.dot(l.c), h = l.r * l.r - l.c.lengthSq() + b * b; if (h > 0) R = Math.max(R, b + Math.sqrt(h)); } p.setXYZ(i, d.x * R, d.y * R, d.z * R); }
  g.computeVertexNormals(); return g;
}
export const G = {
  box: (w = 1, h = 1, d = 1, r = 0.08) => cached(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01))),
  /** A cartoon cloud: several balls melted into one. */
  puff: (n = 0) => cached(`puff${n}`, () => lumpy(n, 40, 30)),
  /** The same cloud for the back of the set, where the lens never has it sharp. */
  wisp: (n = 0) => cached(`wisp${n}`, () => lumpy(n, 24, 18)),
  /** An eyebrow: fat by the nose, thin at the temple, a bit of a hedge along the top. s: which side of the face. */
  brow: (s = 1, bush = 1) => cached(`brow${s},${bush}`, () => {
    const g = new THREE.CapsuleGeometry(0.17, 1.05, 10, 26, 22), p = g.attributes.position as THREE.BufferAttribute; g.rotateZ(-Math.PI / 2);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = x / 0.7, y = p.getY(i), z = p.getZ(i), up = Math.max(0, y / 0.17), w = 1.22 - 0.5 * clamp((k + 1) / 2) ** 1.3, tuft = (Math.abs(((k * 3.2 + 9) % 1) - 0.5) * 2) ** 1.4; p.setXYZ(i, (x * 1.06 + up * tuft * bush * 0.05) * s, y * w + (0.13 - 0.2 * (k - 0.12) ** 2) + up * (tuft - 0.4) * 0.085 * bush * w, z * w * 0.82); }
    if (s < 0) { const ix = g.index!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } } g.computeVertexNormals(); return g;
  }),
  /** Beads and glints are a few pixels across, so they don't need as many sides as a head does. */
  ball: (r = 1) => cached(`s${r}`, () => Object.assign(new THREE.SphereGeometry(r, r <= 0.06 ? 20 : r <= 0.12 ? 28 : 36, r <= 0.06 ? 14 : r <= 0.12 ? 20 : 26), { userData: { round: true } })),
  dome: (r = 1) => cached(`d${r}`, () => new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
  tube: (rt = 1, rb = rt, h = 1, seg = 24) => cached(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)),
  cone: (r = 1, h = 1, seg = 20) => cached(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)),
  /** One tier of a fir tree: n droopy points round the hem. */
  skirt: (r = 1, h = 1, n = 10) => cached(`skirt${r},${h},${n}`, () => { const q = [[0, h], [0.1, h * 0.9], [0.34, h * 0.56], [0.7, h * 0.2], [1, 0], [0.94, -h * 0.05], [0.5, h * 0.05], [0, h * 0.08]].reverse().map(p => new THREE.Vector2(p[0] * r, p[1])), g = new THREE.LatheGeometry(new THREE.SplineCurve(q).getPoints(34).map(v => (v.x = Math.max(0, v.x), v)), n * 8), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), R = Math.hypot(x, z) / r, a = Math.atan2(z, x), w = Math.abs(Math.sin((a * n) / 2)) ** 0.7, k = R * R; p.setXYZ(i, x * (1 - k * 0.2 * w), p.getY(i) + k * (w - 0.6) * h * 0.2, z * (1 - k * 0.2 * w)); } g.computeVertexNormals(); return g; }),
  ring: (r = 1, t = 0.2, arc = Math.PI * 2) => cached(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 10, 32, arc)),
  pill: (r = 0.2, l = 1) => cached(`p${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 8, 20)),
  /** The same, with the corners rubbed off. */
  soft: (pts: number[][]) => cached(`q${pts}`, () => { const q = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(28); q.forEach(p => { p.x = Math.max(0, p.x); }); return new THREE.LatheGeometry(q, 40); }),
  lathe: (pts: number[][]) => cached(`l${pts}`, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 32)),
  slab: (pts: number[][], d = 0.2) => cached(`x${pts},${d}`, () => {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 });
    g.translate(0, 0, -d / 2); return g;
  }),
};

export type V3 = [number, number, number];
export interface Opt { at?: V3; rot?: V3; scale?: V3 | number; line?: number; opacity?: number; glow?: number; gloss?: number; paint?: number; tex?: Stuff; name?: string }

/** Say what each colour of a thing is made of. */
export function dress<T extends THREE.Object3D>(root: T, w: Record<string, Stuff>): T {
  root.traverse(x => { const m = x as THREE.Mesh, u = (m.material as THREE.Material | undefined)?.userData as { color?: string; o?: Look } | undefined; if (!m.isMesh || !u?.color || !u.o || u.o.map || u.o.opacity !== undefined || u.o.glow || !w[u.color]) return; m.material = toon(u.color, { ...u.o, tex: w[u.color] }); }); return root;
}

/** A cel-shaded mesh with its ink line. line: 0 turns the outline off. */
export function M(geo: THREE.BufferGeometry, color: string, o: Opt = {}) {
  if (!o.tex && !o.glow && o.opacity === undefined && USUAL[color]) { let t = USUAL[color]; if (t === 'wood') { if (!geo.boundingBox) geo.computeBoundingBox(); const b = geo.boundingBox!; if (b.max.y - b.min.y > (b.max.x - b.min.x) * 1.2) t = 'post'; } o = { ...o, tex: t }; }
  // a solid ink hull inside clear glass just looks like dirty glass, so round glass inks its own edge
  const bubble = o.opacity !== undefined && o.opacity <= 0.45 && o.gloss !== 0 && o.line !== 0 && geo.type === 'SphereGeometry' && geo.userData.round;
  const m = new THREE.Mesh(geo, toon(color, { ...(o.opacity !== undefined ? { opacity: o.opacity } : {}), ...(o.glow ? { glow: o.glow } : {}), ...(o.gloss !== undefined ? { gloss: o.gloss } : {}), ...(o.paint !== undefined ? { paint: o.paint } : {}), ...(o.tex ? { tex: o.tex } : {}) }));
  if (o.at) m.position.set(...o.at);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scale !== undefined) typeof o.scale === 'number' ? m.scale.setScalar(o.scale) : m.scale.set(...o.scale);
  if (o.name) m.name = o.name;
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  // noses, glasses and buttons don't cast: on a cel-shaded face it just looks like dirt
  m.castShadow = o.opacity === undefined && geo.boundingSphere!.radius * Math.max(m.scale.x, m.scale.y, m.scale.z) > 0.42; m.receiveShadow = o.opacity === undefined;
  if (bubble) { const e = new THREE.Mesh(geo, RIM); e.userData.ink = true; m.add(e); }
  if (o.line !== 0 && !bubble) {
    weld(geo);
    const h = new THREE.Mesh(geo, hull(o.line ?? 0.0085));
    h.userData.ink = true;
    m.add(h);
  }
  return m;
}
export function grp(...kids: THREE.Object3D[]) { const g = new THREE.Group(); if (kids.length) g.add(...kids); return g; }

const dk = new Map<string, THREE.MeshBasicMaterial>();
export function flat(color: string, opacity = 1) {
  const k = color + opacity;
  let m = dk.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }); dk.set(k, m); kept.add(m); }
  return m;
}

/** Signs that just changed. The camera wants to know. */
export const fresh: Label[] = [];
export interface Label extends THREE.Mesh { set(text: string, o?: LabelOpt): void }
export interface LabelOpt { w?: number; h?: number; bg?: string | null; fg?: string; size?: number; font?: string; border?: string | null; glow?: boolean; align?: 'center' | 'left' }
/** Painted text on a plane. Auto-fits, wraps, and can be repainted with .set(). */
export function label(text: string, o: LabelOpt = {}): Label {
  const w = o.w ?? 2, h = o.h ?? 1, px = 160;
  const cv = document.createElement('canvas'); cv.width = Math.ceil(w * px); cv.height = Math.ceil(h * px);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: o.bg !== null })) as unknown as Label;
  litter.add(tex).add(mesh.geometry).add(mesh.material as THREE.Material); let opt = o, said = '\0';
  mesh.set = (t, next) => {
    const was = said + JSON.stringify(opt); opt = { ...opt, ...next }; said = t; if (was === t + JSON.stringify(opt)) return; if (fresh.length < 9) fresh.push(mesh);
    const c = cv.getContext('2d')!; c.clearRect(0, 0, cv.width, cv.height);
    const bg = opt.bg === undefined ? '#fffbe8' : opt.bg;
    if (bg) { c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height); }
    if (opt.border !== null && bg) { c.strokeStyle = opt.border ?? INK; c.lineWidth = 9; c.strokeRect(4, 4, cv.width - 8, cv.height - 8); }
    c.fillStyle = opt.fg ?? INK; c.textAlign = opt.align ?? 'center'; c.textBaseline = 'middle';
    let size = opt.size ? opt.size * px : cv.height * 0.8, lines: string[] = [];
    for (; size > 8; size *= 0.93) {
      c.font = `${opt.font ?? '800'} ${size}px "Barlow Semi Condensed", sans-serif`;
      if (opt.font === 'fat') c.font = `${size}px Chango, sans-serif`;
      lines = [];
      for (const para of t.split('\n')) {
        let cur = '';
        for (const word of para.split(' ')) {
          const tryit = cur ? cur + ' ' + word : word;
          if (cur && c.measureText(tryit).width > cv.width - 30) { lines.push(cur); cur = word; } else cur = tryit;
        }
        lines.push(cur);
      }
      if (lines.length * size * 1.06 < cv.height - 16 && lines.every(l => c.measureText(l).width < cv.width - 26)) break;
    }
    const y0 = cv.height / 2 - (lines.length - 1) * size * 0.53;
    lines.forEach((l, i) => c.fillText(l, opt.align === 'left' ? 16 : cv.width / 2, y0 + i * size * 1.06 + size * 0.04));
    tex.needsUpdate = true;
  };
  mesh.set(text);
  return mesh;
}

export const rnd = (a = 1, b?: number) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
