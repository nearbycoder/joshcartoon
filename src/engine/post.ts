// The camera's lens: soft-focus backgrounds, glow, contact shading, vignette, grain, and an iris for the old-timey wipes.
import * as THREE from 'three';

const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
const V = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const pass = (f: string, un: Record<string, THREE.IUniform>, defines: Record<string, unknown> = {}) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;\n' + f, uniforms: un, defines, depthTest: false, depthWrite: false, toneMapped: false });
const DEPTH = 'uniform sampler2D tD; uniform float uN, uF, uFocus, uSoft, uDeep; float vz(vec2 p){ float d = texture2D(tD, p).r; return uN * uF / (uF - d * (uF - uN)); } float coc(float z){ return clamp((z - uFocus - uDeep) * uSoft, 0.0, 1.0) + clamp((uFocus - z - 3.2) * uSoft * 1.5, 0.0, 1.0); }\n';

export interface Lens { focus: number; soft: number; deep: number; punch: number; iris: number; irisAt: THREE.Vector2; lines: number; time: number; vig: number; sat: number; warm: THREE.Color; fade: number; wet: number }
export const lens = (): Lens => ({ focus: 13, soft: 0.03, deep: 3, punch: 0, iris: 1, irisAt: new THREE.Vector2(0.5, 0.5), lines: 0, time: 0, vig: 1, sat: 1, warm: new THREE.Color(1, 1, 1), fade: 0, wet: 0 });

export class Post {
  quality = 2; private w = 0; private h = 0; private t: Record<string, THREE.WebGLRenderTarget> = {}; private un: Record<string, THREE.IUniform>;
  private soft: THREE.ShaderMaterial; private occ: THREE.ShaderMaterial; private glow: THREE.ShaderMaterial; private blur: THREE.ShaderMaterial; private mix: THREE.ShaderMaterial; private mirror: THREE.ShaderMaterial; private slow = 0; private size = new THREE.Vector2();
  constructor(private gl: THREE.WebGLRenderer) {
    const u = this.un = { tA: { value: null }, tD: { value: null }, tB: { value: null }, tG: { value: null }, tG2: { value: null }, tO: { value: null }, uPx: { value: new THREE.Vector2() }, uN: { value: 0.1 }, uF: { value: 120 }, uFocus: { value: 13 }, uSoft: { value: 0.03 }, uDeep: { value: 3 }, uPunch: { value: 0 }, uIris: { value: 1 }, uAt: { value: new THREE.Vector2(0.5, 0.5) }, uLines: { value: 0 }, uTime: { value: 0 }, uA: { value: 1.78 }, uVig: { value: 1 }, uSat: { value: 1 }, uWarm: { value: new THREE.Color(1, 1, 1) }, uFade: { value: 0 }, tR: { value: null }, uWet: { value: 0 }, uVP: { value: new THREE.Matrix4() }, uInv: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() } };
    // alpha is 0 where t.word() has been, and lettering is never out of focus
    // half size, weighted by how out of focus it is, so sharp people don't smear into the wall behind them
    this.soft = pass(DEPTH + `uniform sampler2D tA; uniform vec2 uPx; void main(){ vec4 s = vec4(0.0); for (int i = 0; i < 4; i++) { vec2 p = u + (vec2(float(i % 2), float(i / 2)) - .5) * uPx * 1.0; vec4 q = texture2D(tA, p); float c = coc(vz(p)) * min(q.a, 1.0) + .002; s += vec4(min(q.rgb, vec3(4.0)) * c, c); } gl_FragColor = s * .25; }`, u);
    this.glow = pass(`uniform sampler2D tA; uniform vec2 uPx; void main(){ vec3 s = vec3(0.0); for (int i = 0; i < 4; i++) { vec3 c = min(texture2D(tA, u + (vec2(float(i % 2), float(i / 2)) - .5) * uPx * 2.0).rgb, vec3(6.0)); float m = max(c.r, max(c.g, c.b)); s += c * smoothstep(1.12, 1.7, m); } gl_FragColor = vec4(s * .25, 1.0); }`, u);
    this.blur = pass(`uniform sampler2D tI; uniform vec2 uD; void main(){ vec4 s = texture2D(tI, u) * .1964; s += (texture2D(tI, u + uD * 1.411) + texture2D(tI, u - uD * 1.411)) * .2969; s += (texture2D(tI, u + uD * 3.294) + texture2D(tI, u - uD * 3.294)) * .0945; s += (texture2D(tI, u + uD * 5.176) + texture2D(tI, u - uD * 5.176)) * .0104; gl_FragColor = s; }`, { tI: { value: null }, uD: { value: new THREE.Vector2() } });
    this.occ = pass(DEPTH + `uniform float uA; void main(){ float z = vz(u), ao = 0.0, a0 = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) * 6.283, R = clamp(2.1 / z, .004, .1);
      for (int i = 0; i < 12; i++) { float r = R * sqrt((float(i) + .6) / 12.0), a = a0 + float(i) * 2.4; float dz = z - vz(u + vec2(cos(a) / uA, sin(a)) * r); ao += smoothstep(.04, .3, dz) * smoothstep(1.7, .5, dz); } gl_FragColor = vec4(ao / 12.0); }`, u);
    // polished floors: from every bit of floor, look back up at whoever is standing on it
    this.mirror = pass(DEPTH + `uniform sampler2D tA; uniform mat4 uVP, uInv; uniform vec3 uEye; uniform float uTime;
      void main(){ gl_FragColor = vec4(0.0); float d = texture2D(tD, u).r; if (d > .99999) return; vec4 w = uInv * vec4(u * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vec3 P = w.xyz / w.w; if (abs(P.y) > .035) return;
        vec3 I = normalize(P - uEye), R = vec3(I.x, abs(I.y), I.z); float n = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))), t = .05 + n * .1, a = 0.0; vec2 hit = u;
        for (int i = 0; i < 26; i++) { vec4 c = uVP * vec4(P + R * t, 1.0); vec2 s = c.xy / c.w * .5 + .5; if (s.x < 0.0 || s.x > 1.0 || s.y > 1.0 || s.y < 0.0) break; float dz = c.w - vz(s); if (dz > .015 && dz < .5 + t * .25) { float lo = t / 1.22, hi = t; for (int k = 0; k < 4; k++) { float m = (lo + hi) * .5; vec4 e = uVP * vec4(P + R * m, 1.0); vec2 q = e.xy / e.w * .5 + .5; if (e.w - vz(q) > .015) { hi = m; s = q; } else lo = m; } hit = s; a = exp(-t * .17) * smoothstep(1.0, .9, s.y) * smoothstep(0.0, .05, s.x) * smoothstep(1.0, .95, s.x); break; } t = t * 1.2 + .02; }
        a *= mix(.8, 1.0, pow(1.0 - abs(I.y), 3.0)); gl_FragColor = vec4(min(texture2D(tA, hit).rgb, vec3(3.0)) * a, a); }`, u);
    this.mix = pass(DEPTH + `uniform sampler2D tA, tB, tG, tG2, tO, tR; uniform float uWet; uniform vec2 uPx, uAt; uniform float uPunch, uIris, uLines, uTime, uA, uVig, uSat, uFade; uniform vec3 uWarm;
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec3 sRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(.41666)) - .055, step(.0031308, c)); }
      vec3 shot(vec2 p){ vec4 a = texture2D(tA, p); float c = coc(vz(p)); vec4 b = texture2D(tB, p); return mix(a.rgb, b.rgb / max(b.a, 1e-4), smoothstep(.08, .6, c) * min(a.a, 1.0)); }
      void main(){
        vec2 q = u, d = u - .5; vec3 c;
        if (uPunch > .004) { q = .5 + d * (1.0 - uPunch * .05); vec2 o = d * uPunch * .022; c = vec3(shot(q + o).r, shot(q).g, shot(q - o).b); } else c = shot(q);
        #if QUALITY > 1
          c *= mix(vec3(1.0), vec3(.34, .25, .46), clamp(texture2D(tO, q).r * 1.35 - .1, 0.0, .72));
        #endif
        #if QUALITY > 1
          if (uWet > .01) { vec4 r = texture2D(tR, q); c = c * (1.0 - r.a * uWet) + r.rgb * uWet; }
        #endif
        c += texture2D(tG, q).rgb * .55 + texture2D(tG2, q).rgb * .6;
        float v = dot(d * vec2(1.0, .92), d * vec2(1.0, .92)); c *= mix(vec3(1.0), vec3(.42, .3, .52), smoothstep(.13, .52, v) * uVig);
        c *= uWarm; c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.1 * uSat);
        c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - .9, 0.0) * .62);
        c = sRGB(c); c = mix(c, c * c * (3.0 - 2.0 * c), .2);
        if (uLines > .01) { vec2 e = (u - uAt) * vec2(uA, 1.0); float an = atan(e.y, e.x), k = h(vec2(floor(an * 38.0), floor(uTime * 14.0))), rr = length(e); float w = abs(fract(an * 38.0) - .5) * 2.0; float ln = step(.62, k) * smoothstep(1.0 - (rr - .42) * 1.5, 1.0, 1.0 - w * .9) * step(.36 + k * .16, rr); c = mix(c, vec3(1.0), clamp(ln, 0.0, 1.0) * uLines); }
        c += (h(gl_FragCoord.xy + fract(uTime) * 91.0) - .5) * .022;
        if (uIris < .999) { vec2 e = (u - uAt) * vec2(uA, 1.0); float r = uIris * uIris * 1.9, l = length(e) - r; c = mix(c, vec3(.075, .04, .1), smoothstep(-.003, .003, l)); c = mix(c, vec3(1.0, .82, .24), smoothstep(.006, .002, abs(l + .012)) * step(.001, uIris)); }
        c = mix(c, vec3(.075, .04, .1), uFade);
        gl_FragColor = vec4(c, 1.0);
      }`, u, { QUALITY: 2 });
  }
  private rt(k: string, w: number, h: number, main = false) {
    this.t[k]?.dispose(); const t = this.t[k] = new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { type: THREE.HalfFloatType, samples: main ? (this.quality > 0 ? 4 : 0) : 0, depthBuffer: main });
    if (main) { t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); t.depthTexture.format = THREE.DepthFormat; } return t;
  }
  private fit() {
    const s = this.gl.getDrawingBufferSize(this.size); if (s.x === this.w && s.y === this.h) return; this.w = s.x; this.h = s.y; const w = s.x, h = s.y;
    this.rt('a', w, h, true); for (const [k, d] of [['b', 2], ['b2', 2], ['c', 4], ['c2', 4], ['d', 10], ['d2', 10], ['o', 2], ['o2', 2], ['r', 2], ['r2', 2]] as const) this.rt(k, Math.ceil(w / d), Math.ceil(h / d)); this.un.uPx.value.set(1 / w, 1 / h); this.un.uA.value = w / h;
  }
  private go(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { quad.material = m; this.gl.setRenderTarget(to); this.gl.render(qs, qc); }
  private smear(a: string, b: string, from: string, k = 1) { const A = this.t[a], B = this.t[b], u = this.blur.uniforms; u.tI.value = this.t[from].texture; u.uD.value.set(k / A.width, 0); this.go(this.blur, B); u.tI.value = B.texture; u.uD.value.set(0, k / A.height); this.go(this.blur, A); }
  /** Ease off if the machine is sweating. */
  pace(dt: number) { if (dt > 0.2) return; this.slow = this.slow * 0.97 + (dt > 0.024 ? 0.03 : 0); if (this.slow > 0.72 && this.quality > 0) { this.slow = 0; this.quality--; this.mix.defines.QUALITY = this.quality; this.mix.needsUpdate = true; this.w = 0; if (this.quality === 0) this.gl.setPixelRatio(1); } }
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, l: Lens) {
    this.fit(); const u = this.un, g = this.gl, t = this.t, sh = g.shadowMap.autoUpdate; u.uN.value = cam.near; u.uF.value = cam.far; u.uFocus.value = l.focus; u.uSoft.value = l.soft; u.uDeep.value = l.deep; u.uPunch.value = l.punch; u.uIris.value = l.iris; u.uAt.value.copy(l.irisAt); u.uLines.value = l.lines; u.uTime.value = l.time; u.uVig.value = l.vig; u.uSat.value = l.sat; u.uWarm.value.copy(l.warm); u.uFade.value = l.fade;
    g.setRenderTarget(t.a); g.render(scene, cam); u.tA.value = t.a.texture; u.tD.value = t.a.depthTexture;
    this.go(this.soft, t.b); this.smear('b', 'b2', 'b', 1.3); this.smear('b', 'b2', 'b', 2.3); u.tB.value = t.b.texture;
    if (this.quality > 1) { this.go(this.occ, t.o); this.smear('o', 'o2', 'o', 1.2); u.tO.value = t.o.texture; }
    if (this.quality > 1 && l.wet > 0.01) { u.uWet.value = l.wet; u.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.uInv.value.copy(u.uVP.value).invert(); u.uEye.value.copy(cam.position); this.go(this.mirror, t.r); this.smear('r', 'r2', 'r', 0.9); u.tR.value = t.r.texture; } else u.uWet.value = 0;
    this.go(this.glow, t.c); this.smear('c', 'c2', 'c'); this.smear('d', 'd2', 'c', 1.4); u.tG.value = t.c.texture; u.tG2.value = t.d.texture;
    this.go(this.mix, null); g.shadowMap.autoUpdate = sh;
  }
}
