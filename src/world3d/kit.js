// Baukasten: weiche, handgeformte 3D-Teile. Alles entsteht im Code, ohne fremde Modelle.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const C = { grass: 0x93a94c, grass2: 0x7f9a48, moss: 0x64864a, sage: 0x8fa877, rock: 0xc4aa9c, rock2: 0xb19a96, sand: 0xdcb98a, slab: 0xe6cda6, cream: 0xfff0d6, terra: 0xb9603f, terra2: 0xcf8155, wood: 0xa9693a, wood2: 0x7d4a2c, straw: 0xe9b93f, leaf: 0x5a8c48, leaf2: 0x7a9f48, leaf3: 0x4b7d55, sky: 0x7fb4cf, blue: 0x5787a6, rose: 0xe98a72 };

// Ein Material für fast alles, mit feinem gemaltem Farbspiel.
export function paint() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float pn=n3(vW*.75)*.6+n3(vW*2.6)*.4-.5; diffuseColor.rgb*=1.+pn*.3; diffuseColor.r*=1.+pn*.12;`);
  };
  return m;
}
const tmpC = new T.Color(), shade = new T.Color(0x6d5878);
// Sammelt Teile und verschmilzt sie zu einem einzigen Mesh.
export class Bin {
  constructor() { this.g = []; this.glow = []; this.m = new T.Matrix4(); }
  add(geo, color, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const { p = [0, 0, 0], r = [0, 0, 0], s = 1, ao = .28, glow } = o;
    g.computeBoundingBox(); const b = g.boundingBox, n = g.attributes.position.count, a = new Float32Array(n * 3), y = g.attributes.position;
    const base = new T.Color(color), hgt = Math.max(1e-4, b.max.y - b.min.y);
    for (let i = 0; i < n; i++) {
      const t = (y.getY(i) - b.min.y) / hgt; tmpC.copy(base).lerp(shade, ao * (1 - t) * (1 - t)); if (t > .75 && ao) tmpC.offsetHSL(0, 0, (t - .75) * .09);
      a[i * 3] = tmpC.r; a[i * 3 + 1] = tmpC.g; a[i * 3 + 2] = tmpC.b;
    }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    const S = Array.isArray(s) ? s : [s, s, s];
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...S)));
    g.applyMatrix4(this.m); (glow ? this.glow : this.g).push(g); return this;
  }
  at(x, y, z, ry = 0, s = 1, fn) { const o = this.m.clone(); this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s))); fn(this); this.m.copy(o); }
  build(mat, glowMat) {
    const G = new T.Group();
    if (this.g.length) { const m = new T.Mesh(mergeGeometries(this.g), mat); m.castShadow = m.receiveShadow = true; G.add(m); }
    if (this.glow.length) G.add(new T.Mesh(mergeGeometries(this.glow), glowMat));
    this.g = []; this.glow = []; return G;
  }
}
const cache = {}, memo = (k, f) => cache[k] ||= f();
export const box = (w, h, d, r = .06, q = 1) => memo(['b', w.toFixed(3), h.toFixed(3), d.toFixed(3), r, q].join(), () => new RoundedBoxGeometry(w, h, d, q, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
export const ball = (d = 3) => memo('s' + d, () => mergeVertices(strip(new T.IcosahedronGeometry(1, d))));
const strip = g => { g.deleteAttribute('uv'); g.deleteAttribute('normal'); return g; };
const fix = g => { g.computeVertexNormals(); return g; };
export const sph = (d = 3) => memo('sp' + d, () => fix(ball(d).clone()));
export const cyl = (a, b, h, n = 16) => memo(['c', a, b, h, n].join(), () => new T.CylinderGeometry(a, b, h, n));
export const lathe = (pts, n = 24) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
export const tube = (pts, r, n = 24, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed), n, r, 7, closed);
// Rundliche Klumpen: e<1 kastiger, bump = Unregelmäßigkeit
export function lump(e, bump, seed, d = 3) {
  return memo(['l', e, bump, seed, d].join(), () => {
    const g = ball(d).clone(), p = g.attributes.position, R = rng(seed), k = [...Array(6)].map(() => R() * 6.28), f = [...Array(3)].map(() => 1.6 + R() * 1.8);
    for (let i = 0; i < p.count; i++) {
      let v = [p.getX(i), p.getY(i), p.getZ(i)]; const q = 1 + bump * (Math.sin(v[0] * f[0] + k[0]) * Math.sin(v[1] * f[1] + k[1]) + Math.sin(v[2] * f[2] + k[2]) * .7);
      v = v.map(c => Math.sign(c) * Math.abs(c) ** e * q); p.setXYZ(i, ...v);
    }
    return fix(g);
  });
}
// ---- Gelände ----
export const oval = (cx, cz, rx, rz, seed = 1, wob = .08, n = 14, e = 1) => { const R = rng(seed); return [...Array(n)].map((_, i) => { const a = i / n * 6.2832, q = 1 + (R() - .5) * 2 * wob, c = Math.cos(a), s = Math.sin(a); return [cx + Math.sign(c) * Math.abs(c) ** e * rx * q, cz + Math.sign(s) * Math.abs(s) ** e * rz * q]; }); };
export const smooth = (pts, n = 72, closed = true) => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], 0, p[1])), closed, 'catmullrom', .5).getSpacedPoints(n).map(v => [v.x, v.z]);
export function slab(b, out, y0, y1, color, bev = .12, o = {}) {
  const sh = new T.Shape(out.slice(0, -1).map(p => new T.Vector2(p[0], -p[1]))), h = y1 - y0; bev = Math.min(bev, h / 2.05);
  let g = new T.ExtrudeGeometry(sh, { depth: h - bev * 2, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 3, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0 + bev, 0); g.deleteAttribute('uv'); g = toCreasedNormals(g, .8);
  b.add(g, color, o);
}
export const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [d, e] = poly[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
export class Land {
  constructor(b, seed) { this.b = b; this.R = rng(seed); this.s = []; this.block = []; this.view = []; }
  // Grasblock auf Fels
  hill(pts, y0, y1, o = {}) {
    const out = smooth(pts), b = this.b, R = this.R, cap = o.cap ?? .34;
    const c = out.reduce((a, p) => [a[0] + p[0] / out.length, a[1] + p[1] / out.length], [0, 0]), ins = out.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] - (p[0] - c[0]) / l * .1, p[1] - (p[1] - c[1]) / l * .1]; });
    if (y1 - y0 > cap + .1) slab(b, ins, y0, y1 - cap * .5, o.rock ?? C.rock, .2, { ao: .5 });
    slab(b, out, y1 - Math.min(cap, y1 - y0), y1, o.grass ?? C.grass, .13, { ao: .32 });
    if (o.boulders) for (let i = 0; i < o.boulders; i++) { const p = out[(R() * 72) | 0], l = Math.hypot(p[0] - c[0], p[1] - c[1]), k = .05 - R() * .3, s = .45 + R() * .55, H = (y1 - y0) * (.35 + R() * .4); this.b.add(lump(.62, .05, 1 + (R() * 5 | 0)), R() > .5 ? C.rock : C.rock2, { p: [p[0] - (p[0] - c[0]) / l * k, y0 + H * .55, p[1] - (p[1] - c[1]) / l * k], s: [s, H * .62, s], r: [0, R() * 3, 0], ao: .5 }); }
    this.s.push({ out, y: y1 }); return out;
  }
  patch(pts, color, h = .05) { const out = smooth(pts), y = this.y(pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length); slab(this.b, out, y - .1, y + h, color, .045, { ao: 0 }); }
  y(x, z) { let y = -9; for (const s of this.s) if (s.y > y && inside(s.out, x, z)) y = s.y; return y; }
  // Blick von der Kamera auf (x,z) frei halten
  see(x, z, side, len) { this.view.push([x, z, side, len]); }
  hides(x, z, r) { return this.view.some(([a, b, s, l]) => { const u = (x - a + z - b) * .707, v = Math.abs(x - a - z + b) * .707; return u > -.2 && u < l && v < s + r; }); }
  keep(x, z, r) { this.block.push([x, z, r]); }
  free(x, z, r) { const y = this.y(x, z); if (y < -5) return null; for (const [a, b, c] of this.block) if (Math.hypot(a - x, b - z) < c + r) return null; for (let i = 0; i < 6; i++) if (this.y(x + Math.cos(i * 1.05) * (r * .8 + .12), z + Math.sin(i * 1.05) * (r * .8 + .12)) !== y) return null; return y; }
  scatter(n, r, area, fn, hold = true) { let done = 0; for (let t = 0; t < n * 14 && done < n; t++) { const x = area[0] + (this.R() - .5) * 2 * area[2], z = area[1] + (this.R() - .5) * 2 * (area[3] ?? area[2]), y = this.free(x, z, r); if (y === null) continue; fn(x, y, z, this.R); if (hold) this.keep(x, z, r); done++; } }
  // Weg aus Steinplatten auf Sandbett
  path(pts, w = .62, o = {}) {
    const L = smooth(pts, Math.max(8, pts.length * 14), false), n = L.length; let i = 0;
    if (o.bed !== false) for (const p of L) { const y = o.y ?? this.y(...p); if (y > -5) this.b.add(memo('bed', () => new T.CylinderGeometry(1, 1.04, .06, 14)), o.bed ?? C.sand, { p: [p[0], y + .012, p[1]], s: [w * .78, 1, w * .78], ao: 0 }); }
    let last = null; for (const p of L) {
      this.keep(p[0], p[1], w * .8); if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < w * 1.02) continue;
      const q = L[Math.min(n - 1, L.indexOf(p) + 1)], y = o.y ?? this.y(...p); last = p; if (y < -5) continue;
      const col = o.colors ? o.colors[i++ % o.colors.length] : (this.R() > .5 ? C.slab : 0xd8b996);
      this.b.add(lump(.5, .03, 3 + (i++ % 3), 3), col, { p: [p[0], y + .05, p[1]], s: [w * (.42 + this.R() * .07), .075, w * (.52 + this.R() * .1)], r: [0, -Math.atan2(q[1] - p[1], q[0] - p[0]) + (this.R() - .5) * .3, 0], ao: .15 });
    }
    return L;
  }
}
// ---- Pflanzen ----
export function tree(b, x, y, z, R, s = 1, col) {
  const c = new T.Color(col ?? [C.leaf, C.leaf2, C.leaf3, 0x5b9440][R() * 4 | 0]).offsetHSL((R() - .5) * .02, 0, (R() - .5) * .05), k = 1 + (R() * 5 | 0), h = (.95 + R() * .45) * s, w = (.56 + R() * .14) * s, ry = R() * 6;
  b.add(cyl(.11, .17, 1, 9), C.wood, { p: [x, y + .25 * s, z], s: [s, .7 * s, s] });
  const e = .74 + (k % 3) * .06;
  b.add(lump(e, .045, k, 5), c, { p: [x, y + .42 * s + h * .78, z], s: [w, h * .82, w], r: [0, ry, 0], ao: .55 });
  b.add(lump(.8, .06, k + 9, 4), c.clone().offsetHSL(0, 0, .025), { p: [x, y + .42 * s + h * 1.08, z], s: [w * 1.05, h * .5, w * 1.05], r: [.06, ry + 1, .05], ao: .5 });
  for (let i = 0; i < 9; i++) { const a = R() * 6.28, t = (R() - .3) * 1.1, q = Math.sqrt(Math.max(.1, 1 - t * t * .7)) * w * 1.03; b.add(sph(1), c.clone().offsetHSL(0, .02, .05), { p: [x + Math.cos(a) * q, y + .42 * s + h * (.85 + t * .55), z + Math.sin(a) * q], s: [.1 * s, .035 * s, .075 * s], r: [R(), -a, -.7], ao: 0 }); }
}
export function bush(b, x, y, z, R, s = 1, col) { const c = new T.Color(col ?? [C.leaf, C.leaf2, C.moss][R() * 3 | 0]); for (let i = 0; i < 3; i++) { const a = i * 2.1 + R(), q = i ? .2 * s : 0; b.add(lump(.85, .08, 1 + i, 4), c.clone().offsetHSL(0, 0, R() * .05), { p: [x + Math.cos(a) * q, y + (.2 + R() * .08) * s, z + Math.sin(a) * q], s: (.24 + R() * .1) * s, ao: .5 }); } }
export function tuft(b, x, y, z, R, col, s = 1) { const g = memo('blade', () => new T.ConeGeometry(.045, .34, 4)), c = new T.Color(col ?? (R() > .5 ? C.leaf2 : C.moss)); for (let i = 0; i < 5; i++) { const a = i * 1.26 + R(); b.add(g, c, { p: [x + Math.cos(a) * .07 * s, y + .12 * s, z + Math.sin(a) * .07 * s], r: [Math.sin(a) * .4, 0, -Math.cos(a) * .4], s, ao: .3 }); } }
export function flower(b, x, y, z, R, s = 1, col) { const c = col ?? [0xf4a08a, 0xfbe3b4, 0xf3c04c, 0xe9785a, 0xfff4e2][R() * 5 | 0]; b.add(cyl(.018, .018, .3, 5), C.moss, { p: [x, y + .13 * s, z], s }); for (let i = 0; i < 5; i++) { const a = i * 1.257; b.add(sph(0), c, { p: [x + Math.cos(a) * .065 * s, y + .3 * s, z + Math.sin(a) * .065 * s], s: [.055 * s, .03 * s, .055 * s], ao: 0 }); } b.add(sph(0), 0xf0a93a, { p: [x, y + .32 * s, z], s: .035 * s, ao: 0 }); }
export function wheat(b, x, y, z, R) { const h = .5 + R() * .2, t = (R() - .5) * .3; b.add(cyl(.02, .025, 1, 4), 0xc99a35, { p: [x, y + h / 2, z], s: [1, h, 1], r: [t, 0, t] }); b.add(sph(1), R() > .5 ? C.straw : 0xf2cb5e, { p: [x - t * h * .5, y + h + .06, z + t * h * .5], s: [.065, .17, .065], r: [t, 0, t], ao: .2 }); }
export function rock(b, x, y, z, R, s = 1) { b.add(lump(.65, .07, 1 + (R() * 6 | 0), 4), R() > .5 ? C.rock : 0xcdb7a4, { p: [x, y + .16 * s, z], s: [.34 * s, .26 * s, .28 * s], r: [0, R() * 6, 0], ao: .45 }); }
export function shroom(b, x, y, z, s = 1, col = C.terra2, glow) { b.add(lathe([[0, 0], [.1, 0], [.07, .16], [.08, .3], [0, .3]], 10), C.cream, { p: [x, y, z], s }); b.add(lathe([[0, .24], [.2, .24], [.24, .3], [.18, .42], [.08, .49], [0, .5]], 14), col, { p: [x, y, z], s, ao: .2, glow }); for (let i = 0; i < 5; i++) { const a = i * 1.26 + .4; b.add(sph(1), C.cream, { p: [x + Math.cos(a) * .165 * s, y + .42 * s, z + Math.sin(a) * .165 * s], s: .032 * s, ao: 0 }); } }
export function fence(b, pts, land) { for (let i = 0; i < pts.length; i++) { const [x, z] = pts[i], y = land.y(x, z); b.add(box(.13, .56, .13, .04), C.wood, { p: [x, y + .26, z] }); if (i) { const [u, v] = pts[i - 1], l = Math.hypot(x - u, z - v); for (const h of [.2, .4]) b.add(box(1, .07, .05, .02), C.wood2, { p: [(x + u) / 2, y + h, (z + v) / 2], s: [l, 1, 1], r: [0, -Math.atan2(z - v, x - u), 0] }); } } }
export function bridge(b, x, y, z, ry, len = 2) { b.at(x, y, z, ry, 1, b => { const n = Math.round(len / .26); for (let i = 0; i < n; i++) { const t = (i + .5) / n, u = (t - .5) * len, h = Math.sin(t * Math.PI) * .3; b.add(box(.23, .09, .95, .03), i % 2 ? C.wood : 0xbd7d48, { p: [u, h, 0], r: [0, 0, Math.cos(t * Math.PI) * .32] }); } for (const s of [-.45, .45]) { b.add(tube([[-len / 2, .42, s], [-len / 4, .66, s], [0, .74, s], [len / 4, .66, s], [len / 2, .42, s]], .045), C.wood2); for (const t of [-.5, -.17, .17, .5]) b.add(box(.1, .56, .1, .03), C.wood, { p: [t * len, .15 + Math.cos(t * Math.PI) * .3, s] }); } }); }
export function lantern(b, x, y, z) { b.add(cyl(.045, .07, 1.15, 8), C.wood2, { p: [x, y + .55, z] }); b.add(box(.34, .4, .34, .1, 2), 0xffffff, { p: [x, y + 1.25, z], glow: 1, ao: 0 }); b.add(cyl(.05, .2, .13, 8), C.terra, { p: [x, y + 1.5, z] }); }

// ---- Häuser (Front zeigt nach +z) ----
const jit = (c, R, a = .05) => new T.Color(c).offsetHSL((R() - .5) * .015, 0, (R() - .5) * a * 2);
const archS = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI); return s; };
const arch = (w, h, d) => memo(['a', w, h, d].join(), () => new T.ExtrudeGeometry(archS(w, h), { depth: d, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 9 }));
export function door(b, x, z, w = .62, h = .95, col = C.wood) {
  b.add(arch(w + .22, h + .13, .1), C.wood2, { p: [x, 0, z - .03], ao: .1 }); b.add(arch(w, h, .1), col, { p: [x, .02, z + .05] });
  for (const u of [-.17, .17]) b.add(box(.025, h * .72, .02, .008), C.wood2, { p: [x + u * w * 1.1, h * .4, z + .185], ao: 0 });
  b.add(sph(2), C.straw, { p: [x + w * .3, h * .44, z + .22], s: .045, ao: 0 }); b.add(box(w + .4, .12, .4, .05), C.slab, { p: [x, .05, z + .3] });
}
export function win(b, x, y, z, s = 1, ry = 0) { b.at(x, y, z, ry, s, b => { b.add(arch(.46, .54, .08), C.wood, { p: [0, -.27, -.02], ao: .1 }); b.add(arch(.32, .4, .06), 0xffe2a0, { p: [0, -.2, .05], glow: 1, ao: 0 }); b.add(box(.035, .42, .03, .01), C.wood, { p: [0, 0, .15], ao: 0 }); b.add(box(.34, .035, .03, .01), C.wood, { p: [0, -.02, .15], ao: 0 }); b.add(box(.56, .08, .18, .03), C.wood2, { p: [0, -.3, .1] }); }); }
export function flowerbox(b, x, y, z, R) { b.add(box(.54, .15, .2, .05), C.terra2, { p: [x, y, z] }); for (let i = 0; i < 4; i++) flower(b, x - .19 + i * .125, y, z, R, .7); }
export function chimney(b, x, y, z, h = .8) { for (let i = 0; i < 3; i++) b.add(box(.36, h / 3 + .02, .36, .07), i % 2 ? 0xc9875a : 0xd89a68, { p: [x, y + (i + .5) * h / 3, z], r: [0, i * .08, 0] }); b.add(box(.48, .14, .48, .06), C.terra, { p: [x, y + h + .04, z] }); }
export function gable(b, R, { w, d, h, rise, wall, roof = C.terra, over = .24, plank }) {
  const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + rise); s.lineTo(-w / 2, h); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d - .1, bevelThickness: .05, bevelSize: .05, bevelSegments: 2 }); g.translate(0, 0, -d / 2 + .05); b.add(g, wall, { ao: .4 });
  if (plank) for (let i = 0; i < 7; i++) { const x = (i / 6 - .5) * w * .94, t = h + rise * (1 - Math.abs(x) / (w / 2)) - .08; b.add(box(.035, 1, .03, .01), plank, { p: [x, t / 2, d / 2 + .05], s: [1, t, 1], ao: 0 }); b.add(box(.03, h, .035, .01), plank, { p: [w / 2 + .05, h / 2, x * d / w], ao: 0 }); }
  const a = Math.atan2(rise, w / 2), len = (w / 2 + over) / Math.cos(a), dl = d + over * 2, rows = Math.round(len / .36), cols = Math.round(dl / .4);
  for (const q of [1, -1]) {
    b.add(box(len, .12, dl - .05, .04), C.wood2, { p: [q * len / 2 * Math.cos(a), h + rise - len / 2 * Math.sin(a) + .06, 0], r: [0, 0, -q * a] });
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const t = (i + .5) * len / rows, n = .17; b.add(box(len / rows * 1.2, .1, dl / cols * .97, .045), jit(roof, R, .045), { p: [q * (t * Math.cos(a) + n * Math.sin(a)), h + rise - t * Math.sin(a) + n * Math.cos(a), (j + .5) * dl / cols - dl / 2 + (i % 2 ? .02 : -.02)], r: [0, 0, -q * (a - .13)], ao: .12 }); }
    for (const z of [1, -1]) b.add(box(len + .14, .2, .15, .06), C.wood, { p: [q * (len / 2 - .02) * Math.cos(a), h + rise - (len / 2 - .02) * Math.sin(a) + .1, z * dl / 2], r: [0, 0, -q * a], ao: .1 });
  }
  for (let j = 0; j < cols; j++) b.add(box(.3, .16, dl / cols * .98, .07), jit(C.terra2, R), { p: [0, h + rise + .24, (j + .5) * dl / cols - dl / 2], ao: .1 });
  for (let i = 0; i < 7; i++) rock(b, (R() - .5) * w, -.06, d / 2 + .06, R, .5);
  for (let i = 0; i < 6; i++) rock(b, w / 2 + .06, -.06, (R() - .5) * d, R, .5);
}
const moss = (b, x, y, z, R, n = 7) => { for (let i = 0; i < n; i++) b.add(sph(1), jit(C.leaf2, R), { p: [x + (R() - .5) * .6, y + (R() - .5) * .3, z + (R() - .5) * .5], s: [.13, .06, .12], r: [0, 0, -.7], ao: 0 }); };
export function die(b, x, y, z, s, ry, n = [5, 3, 1], col = C.cream) { b.at(x, y, z, ry, s, b => { b.add(box(.7, .7, .7, .12, 3), col, { p: [0, .35, 0] }); const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, 1], [0, 0], [-1, 1], [1, -1]] }, dot = (p) => b.add(sph(2), C.wood2, { p, s: .065, ao: 0 }); for (const [u, v] of P[n[0]]) dot([u * .18, .69, v * .18]); for (const [u, v] of P[n[1]]) dot([u * .18, .35 + v * .18, .34]); for (const [u, v] of P[n[2]]) dot([.34, .35 + u * .18, v * .18]); }); }
const DIG = { 1: [[-.1, .1], [.04, .22], [.04, 0], [.04, -.22]], 2: [[-.13, .1], [0, .22], [.12, .1], [0, -.06], [-.13, -.21], [0, -.2], [.14, -.21]], 3: [[-.12, .17], [.02, .22], [.12, .11], [-.01, .01], [.13, -.1], [.01, -.22], [-.13, -.16]] };
function num(b, x, y, z, s, n, col) { b.at(x, y, z, .1 * (n - 2), s, b => { b.add(box(.72, .72, .3, .1, 2), col, { p: [0, .36, 0] }); b.add(tube(DIG[n].map(p => [p[0], p[1] + .36, .17]), .045, 28), C.cream, { ao: 0 }); }); }

export const HOUSES = {
  kuschel(b, R) { gable(b, R, { w: 2.1, d: 2.1, h: 1.15, rise: 1.25, wall: C.cream }); door(b, -.3, 1.06); win(b, .62, .72, 1.07, .85); win(b, 0, 1.72, 1.07, .8); win(b, 1.07, .75, .3, .95, Math.PI / 2); chimney(b, .62, 1.6, -.5, .95); flowerbox(b, 1.24, .36, .3 - .0, R); moss(b, .75, 1.75, .6, R); bush(b, 1.35, 0, 1.0, R, 1); bush(b, -1.2, 0, 1.15, R, .9); b.add(tube([[0, .2, 0], [.13, .3, 0], [.22, .18, 0], [0, -.12, 0], [-.22, .18, 0], [-.13, .3, 0]], .045, 40, true), C.rose, { p: [-.3, 1.25, 1.17], s: .62, ao: 0 }); },
  atelier(b, R) {
    b.add(lump(.72, .02, 4, 8), C.cream, { p: [0, .62, 0], s: [1.2, 1.28, 1.15], ao: .4 }); door(b, 0, 1.1, .72, 1.05, 0x5f93a8); chimney(b, -.45, 1.7, -.2, .5); win(b, 1.14, .85, .05, 1, Math.PI / 2);
    b.at(.82, 1.32, .98, .3, 1, b => { b.add(lump(1, .1, 6, 5), C.wood, { s: [.42, .34, .06], r: [0, 0, .2], ao: 0 }); [[C.terra, -.2, .1], [C.straw, 0, .18], [C.leaf, .2, .1], [C.sky, .2, -.1]].forEach(([c, x, y]) => b.add(sph(2), c, { p: [x, y, .06], s: [.09, .08, .04], ao: 0 })); });
    b.at(-1.25, 0, .95, 0, 1, b => { b.add(cyl(.06, .05, 1.7, 8), C.straw, { p: [0, .95, 0], r: [0, 0, .18] }); b.add(cyl(.085, .085, .2, 10), 0xb9b2aa, { p: [-.16, 1.82, 0], r: [0, 0, .18] }); b.add(lump(.9, 0, 1, 4), C.terra, { p: [-.21, 2.06, 0], s: [.13, .25, .13], r: [0, 0, .18], ao: .1 }); });
    [[C.terra, 1.35, 1.1], [C.straw, 1.62, .75], [C.sky, 1.15, 1.42]].forEach(([c, x, z]) => { b.add(cyl(.17, .14, .28, 12), 0xd9cbbb, { p: [x, .14, z] }); b.add(cyl(.15, .15, .03, 12), c, { p: [x, .29, z], ao: 0 }); });
    [[C.rose, -.72, 1.35, .75], [C.straw, .55, 1.72, .55], [C.sky, .9, .6, .82]].forEach(([c, x, y, z]) => b.add(lump(1, .14, 8, 4), c, { p: [x, y, z], s: [.17, .15, .07], r: [-.3, x * .9, 0], ao: 0 }));
  },
  wald(b, R) {
    b.add(cyl(1, 1.12, 1.9, 24), 0xe2c98f, { p: [0, .95, 0], ao: .4 });
    for (let i = 0; i < 34; i++) { const a = R() * 6.28, y = .15 + R() * 1.6, r = 1.1 - y * .055; b.add(box(.36, .19, .12, .05), jit(0xd8b877, R, .06), { p: [Math.sin(a) * r, y, Math.cos(a) * r], r: [0, a, 0], ao: .1 }); }
    b.add(lump(.8, .04, 2, 7), C.leaf2, { p: [0, 2.1, 0], s: [1.42, .62, 1.42], ao: .55 }); b.add(lump(.85, .05, 5, 6), 0x86b544, { p: [.05, 2.45, 0], s: [1.05, .45, 1.05], ao: .25 });
    for (let i = 0; i < 26; i++) { const a = R() * 6.28; b.add(sph(1), jit(C.leaf2, R, .06), { p: [Math.cos(a) * 1.38, 1.92 + R() * .3, Math.sin(a) * 1.38], s: [.14, .06, .12], r: [0, -a, -.8], ao: 0 }); }
    for (let i = 0; i < 7; i++) flower(b, (R() - .5) * 1.3, 2.75, (R() - .5) * 1.2, R, .8);
    door(b, .1, 1.05, .62, 1); win(b, 1.05, 1.15, .25, .9, Math.PI / 2 - .2); win(b, -.62, 1.2, .88, .75, -.6);
    shroom(b, 1.35, 0, .95, 1.5); shroom(b, 1.7, 0, .55, .95, C.straw); shroom(b, -1.2, 0, 1.0, 1.15, C.rose);
  },
  zahlen(b, R) {
    gable(b, R, { w: 1.7, d: 1.6, h: 1.35, rise: 1.15, wall: 0xf6dca8, roof: 0xb9603f }); door(b, 0, .82, .6, .95); win(b, 0, 1.85, .83, .72); win(b, .87, .85, 0, .9, Math.PI / 2); chimney(b, -.45, 1.9, -.2, .7);
    num(b, -1.2, 0, 1.15, .85, 1, C.terra2); num(b, -1.02, .62, 1.1, .8, 2, 0x7fa28a); die(b, 1.35, 0, .85, 1.0, .5); die(b, 1.3, .7, .8, .62, .1, [1, 5, 2], C.rose); num(b, 1.0, 0, 1.6, .7, 3, C.sky);
  },
  hof(b, R) {
    gable(b, R, { w: 2.1, d: 2.3, h: 1.25, rise: 1.0, wall: 0xb9583b, roof: 0x9c6b48, plank: 0x96432d });
    b.add(box(1.15, 1.15, .1, .04), C.cream, { p: [0, .58, 1.18], ao: .1 }); for (const s of [-.27, .27]) { b.add(box(.49, 1.02, .1, .03), C.wood, { p: [s, .55, 1.23] }); b.add(box(.06, 1.02, .04, .02), C.cream, { p: [s, .55, 1.3], r: [0, 0, s > 0 ? .4 : -.4], ao: 0 }); }
    win(b, 0, 1.75, 1.17, .85); win(b, 1.07, .75, -.3, .9, Math.PI / 2);
    b.at(1.5, 0, .9, .4, 1, b => { b.add(cyl(.36, .36, .6, 18), C.straw, { p: [0, .36, 0], r: [0, 0, Math.PI / 2], ao: .3 }); b.add(cyl(.2, .2, .62, 14), 0xd8a22f, { p: [0, .36, 0], r: [0, 0, Math.PI / 2], ao: 0 }); });
    b.add(cyl(.34, .28, .36, 14), C.wood, { p: [-1.25, .18, 1.3] }); for (let i = 0; i < 6; i++) b.add(sph(2), [C.terra, C.straw, C.leaf2][i % 3], { p: [-1.25 + Math.cos(i) * .17, .4, 1.3 + Math.sin(i) * .17], s: .13, ao: .2 });
  },
  klang(b, R) {
    b.add(cyl(1.08, 1.02, 1.35, 26), 0xf0d7b0, { p: [0, .68, 0], ao: .35 }); for (const y of [.12, 1.3]) b.add(new T.TorusGeometry(1.08, .09, 8, 30), C.terra, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], ao: 0 });
    const N = 16; for (let i = 0; i < N; i++) { const a = i / N * 6.283, c = (i + .5) / N * 6.283, u = (i + 1) / N * 6.283, q = 1.1, v = (a, y) => [Math.sin(a) * q, y, Math.cos(a) * q]; if (Math.abs(((c + 3.14) % 6.283) - 3.14) < .5) continue; b.add(tube([v(a, .2), v(c, 1.2), v(u, .2)], .025, 8), C.wood2, { ao: 0 }); }
    for (let i = 0; i < 5; i++) { const y = 1.42 + i * .26, r = 1.32 * (1 - i / 5.4), n = Math.max(5, Math.round(r * 13)); for (let j = 0; j < n; j++) { const a = j / n * 6.283 + i * .2; b.add(box(r * 6.283 / n * 1.02, .1, .5, .045), jit([0x5f93a8, 0x6fa3b5][i % 2], R, .04), { p: [Math.sin(a) * r * .88, y + .06, Math.cos(a) * r * .88], r: [.72, a, 0].slice(), ao: .12 }); } }
    b.add(cyl(.2, 1.2, 1.35, 22), 0x57889c, { p: [0, 1.98, 0], ao: 0 });
    b.at(0, 2.55, 0, .75, 1, b => { b.add(tube([[0, 0, 0], [0, .3, 0], [.06, .55, .1], [.1, .7, .35]], .09, 16), C.straw); const g = lathe([[.09, 0], [.12, .15], [.22, .32], [.46, .47], [.5, .47], [.24, .28], [.02, .1]], 20); b.add(g, 0xf0b94a, { p: [.11, .74, .36], r: [1.05, .1, 0], ao: 0 }); });
    door(b, 0, 1.02, .6, .95, 0xb56a45); win(b, .98, .72, .42, .8, 1.15);
    ['0xc4583a', '0xe08a4a', '0xe9b93f', '0x7fa84a', '0x5f93a8'].forEach((c, i) => b.add(box(.2, .1, .95 - i * .11, .04), +c, { p: [1.15 + i * .24, .14, 1.35], ao: .1 })); for (const z of [1.12, 1.58]) b.add(box(1.25, .1, .07, .03), C.wood2, { p: [1.63, .05, z] });
  }
};
export const ANIMALS = {
  sheep(b, x, y, z, ry, s = 1) { b.at(x, y, z, ry, s, b => { b.add(lump(.9, .1, 7, 5), C.cream, { p: [0, .42, 0], s: [.3, .28, .4] }); b.add(sph(3), 0x8a6a58, { p: [0, .52, .42], s: [.14, .16, .17] }); for (const q of [-1, 1]) { b.add(sph(1), 0x8a6a58, { p: [q * .17, .56, .38], s: [.09, .04, .05] }); b.add(sph(1), 0x2f2421, { p: [q * .07, .57, .56], s: .025, ao: 0 }); for (const w of [-.2, .2]) b.add(cyl(.05, .05, .25, 7), 0x7a5a4a, { p: [q * .15, .12, w] }); } }); },
  pig(b, x, y, z, ry, s = 1) { b.at(x, y, z, ry, s, b => { b.add(sph(4), 0xf0b09c, { p: [0, .34, 0], s: [.27, .25, .37] }); b.add(sph(3), 0xf0b09c, { p: [0, .4, .33], s: .2 }); b.add(cyl(.09, .09, .1, 12), 0xe08f7c, { p: [0, .38, .53], r: [Math.PI / 2, 0, 0] }); for (const q of [-1, 1]) { b.add(sph(1), 0xe08f7c, { p: [q * .12, .57, .32], s: [.07, .09, .03] }); b.add(sph(1), 0x2f2421, { p: [q * .09, .47, .5], s: .025, ao: 0 }); for (const w of [-.2, .2]) b.add(cyl(.055, .05, .2, 7), 0xe08f7c, { p: [q * .14, .1, w] }); } }); },
  hen(b, x, y, z, ry, s = 1) { b.at(x, y, z, ry, s, b => { b.add(sph(3), C.cream, { p: [0, .22, 0], s: [.15, .16, .2] }); b.add(sph(2), C.cream, { p: [0, .42, .13], s: .1 }); b.add(sph(1), C.terra, { p: [0, .53, .13], s: [.025, .06, .07], ao: 0 }); b.add(new T.ConeGeometry(.035, .1, 6), C.straw, { p: [0, .41, .25], r: [1.57, 0, 0], ao: 0 }); b.add(sph(1), 0xe8d2b0, { p: [0, .32, -.2], s: [.05, .14, .09], r: [-.5, 0, 0] }); }); }
};
// ---- Begleiter: eigene Figuren. Jede ist eine Gruppe und lässt sich später austauschen. ----
export function buddy(kind, mat) {
  const G = new T.Group(), H = new T.Group(), A = new T.Group(), eyes = new T.Group(), body = new Bin(), head = new Bin(), arm = new Bin();
  const K = { welpe: [0xc98f58, 0xfff0d6], lumo: [0x9fc4a2, 0xfbe7c4], tuki: [0x4a4448, 0xfff0d6], kiko: [0x9a6440, 0xf2cfa4], mimi: [0xe0a35c, 0xfff0d6], hoppel: [0xd9c6b8, 0xfff8f0] }[kind];
  body.add(sph(4), K[0], { p: [0, .3, 0], s: [.24, .28, .21] }).add(sph(3), K[1], { p: [0, .28, .07], s: [.17, .2, .165], ao: .1 });
  for (const q of [-1, 1]) body.add(sph(3), kind === 'tuki' ? C.terra2 : K[0], { p: [q * .12, .05, .09], s: [.09, .06, .13] });
  head.add(sph(5), K[0], { p: [0, .16, 0], s: [.29, .26, .26], ao: .15 });
  const E = (x, y, z, s = 1) => { const m = new T.Mesh(sph(3), new T.MeshStandardMaterial({ color: 0x2b1f1c, roughness: .25 })); m.position.set(x, y, z); m.scale.set(.042 * s, .055 * s, .03 * s); eyes.add(m); };
  if (kind === 'welpe') { for (const q of [-1, 1]) head.add(lump(.9, .03, 2, 4), 0x8a5836, { p: [q * .29, .14, 0], s: [.08, .2, .12], r: [0, 0, q * .25] }); head.add(sph(3), K[1], { p: [0, .08, .2], s: [.15, .11, .12], ao: 0 }).add(sph(2), 0x3a2824, { p: [0, .13, .315], s: [.05, .035, .03], ao: 0 }).add(sph(2), 0x8a5836, { p: [.11, .22, .195], s: [.09, .1, .05], ao: 0 }); body.add(new T.TorusGeometry(.18, .05, 8, 20), 0x7f9f4a, { p: [0, .5, 0], r: [1.57, 0, 0], ao: 0 }).add(tube([[0, .2, -.2], [0, .3, -.33], [0, .45, -.34]], .045, 10), K[0]); }
  if (kind === 'lumo') { for (const q of [-1, 1]) head.add(tube([[q * .1, .38, 0], [q * .15, .5, 0], [q * .1, .6, .03]], .025, 10), 0xe0a86a, { ao: 0 }).add(sph(2), C.straw, { p: [q * .1, .62, .03], s: .055, ao: 0 }).add(sph(2), 0x86ad8c, { p: [q * .27, .24, 0], s: [.07, .1, .05] }).add(sph(2), C.rose, { p: [q * .17, .09, .19], s: [.05, .03, .03], ao: 0 }); head.add(sph(3), K[1], { p: [0, .09, .12], s: [.2, .15, .15], ao: 0 }); for (let i = 0; i < 4; i++) body.add(sph(1), 0xf3c98a, { p: [Math.sin(i * 2) * .12, .42 - i * .06, -.18], s: .04, ao: 0 }); }
  if (kind === 'tuki') { head.add(sph(3), K[1], { p: [0, .11, .1], s: [.21, .18, .17], ao: 0 }).add(lump(.85, 0, 1, 4), 0xf0a040, { p: [0, .12, .38], s: [.085, .1, .25], r: [.16, 0, 0], ao: 0 }).add(sph(2), 0x9c4a30, { p: [0, .06, .61], s: [.07, .075, .05], ao: 0 }).add(sph(1), C.sky, { p: [0, .43, -.02], s: [.03, .09, .08], ao: 0 }); body.add(box(.2, .05, .28, .02), 0x3b363a, { p: [0, .14, -.27], r: [.4, 0, 0] }); }
  if (kind === 'kiko') { for (const q of [-1, 1]) head.add(sph(3), K[0], { p: [q * .3, .17, 0], s: [.11, .12, .05] }).add(sph(2), K[1], { p: [q * .3, .17, .035], s: [.07, .08, .03], ao: 0 }).add(sph(3), K[1], { p: [q * .08, .21, .15], s: [.12, .12, .115], ao: 0 }); head.add(sph(3), K[1], { p: [0, .08, .17], s: [.17, .11, .12], ao: 0 }).add(sph(1), 0x5a3826, { p: [0, .13, .285], s: [.03, .018, .02], ao: 0 }).add(sph(1), K[0], { p: [0, .43, 0], s: [.05, .08, .05] }); body.add(tube([[0, .15, -.18], [.1, .15, -.36], [.22, .32, -.38], [.16, .46, -.36], [.08, .38, -.36]], .035, 24), K[0]); }
  if (kind === 'mimi') { for (const q of [-1, 1]) { head.add(new T.ConeGeometry(.1, .19, 18), K[0], { p: [q * .17, .42, 0], r: [0, 0, -q * .3], s: [1, 1, .6], ao: 0 }).add(new T.ConeGeometry(.055, .12, 14), 0xeeb0a8, { p: [q * .168, .41, .035], r: [0, 0, -q * .3], s: [1, 1, .5], ao: 0 }); for (const y of [.09, .12]) head.add(tube([[q * .1, y, .26], [q * .3, y + (y - .105) * 2, .2]], .006, 6), 0xfff8ea, { ao: 0 }); } head.add(sph(3), K[1], { p: [0, .08, .17], s: [.14, .1, .11], ao: 0 }).add(sph(2), 0xe58a8a, { p: [0, .125, .278], s: [.03, .022, .02], ao: 0 }); for (const x of [-.08, 0, .08]) head.add(tube([[x, .4, .08], [x * .9, .36, .19]], .018, 6), 0xb9763a, { ao: 0 }); body.add(tube([[0, .15, -.18], [.08, .16, -.34], [.2, .3, -.36], [.18, .48, -.32]], .042, 20), K[0]); }
  if (kind === 'hoppel') { for (const q of [-1, 1]) head.add(lump(.9, 0, 1, 4), K[0], { p: [q * .1, .58, -.02], s: [.07, .25, .045], r: [-.08, 0, -q * .14], ao: 0 }).add(lump(.9, 0, 1, 4), 0xf3b9b2, { p: [q * .1, .58, .015], s: [.038, .19, .03], r: [-.08, 0, -q * .14], ao: 0 }).add(sph(3), 0xf3b9b2, { p: [q * .17, .09, .19], s: [.045, .03, .03], ao: 0 }); head.add(sph(3), K[1], { p: [0, .08, .17], s: [.14, .1, .11], ao: 0 }).add(sph(2), 0xe58a8a, { p: [0, .13, .28], s: [.03, .022, .02], ao: 0 }); body.add(sph(3), K[1], { p: [0, .16, -.22], s: .1, ao: 0 }); }
  if (kind !== 'tuki') head.add(tube([[-.05, .045, .3], [0, .03, .31], [.05, .045, .3]], .009, 8), 0x5a3528, { ao: 0 });
  E(-.1, .2, kind === 'tuki' ? .235 : .25); E(.1, .2, kind === 'tuki' ? .235 : .25);
  arm.add(sph(3), K[0], { p: [0, -.1, 0], s: [.06, .14, .07] }); const arm2 = new Bin().add(sph(3), K[0], { p: [-.24, .32, .04], s: [.06, .14, .07], r: [0, 0, -.4] });
  H.add(head.build(mat), eyes); H.position.y = .5; A.add(arm.build(mat)); A.position.set(.22, .42, .04); G.add(body.build(mat), arm2.build(mat), H, A);
  G.traverse(o => o.castShadow = false);
  const sh = new T.Mesh(new T.CircleGeometry(.32, 20), new T.MeshBasicMaterial({ color: 0x3a2a48, transparent: true, opacity: .26, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .015;
  const W = new T.Group(); W.add(G, sh); W.userData = { G, H, A, eyes, sh, t: Math.random() * 9 }; return W;
}
/** Leben für Begleiter: atmen, blinzeln, winken, umschauen, hüpfen. userData.jump = 1 löst einen Sprung aus. */
export function idle(p, s, dt) {
  const u = p.userData, q = s + (u.i ?? 0) * 1.7, blink = q % 3.4 < .12; u.eyes.scale.y = blink ? .1 : 1; u.eyes.position.y = blink ? .18 : 0; u.H.rotation.y = Math.sin(q * .8) * .28; u.H.rotation.z = Math.sin(q * 1.1) * .07;
  const wave = Math.max(0, Math.sin(q * .55)); u.A.rotation.z = .35 + wave * 2.1 + (wave > .3 ? Math.sin(q * 11) * .25 : 0);
  let j = Math.max(0, Math.sin(q * 5)) * (q % 6 < 1.26 ? .22 : 0); if (u.jump > 0) { u.jump = Math.max(0, u.jump - dt * 1.2); j = Math.abs(Math.sin(u.jump * 9.42)) * .55 * u.jump; }
  j += u.lift ?? 0; u.G.position.y = j; const sq = 1 + Math.sin(q * 2.6) * .02 + Math.min(.1, j * .15); u.G.scale.set(2 - sq, sq, 2 - sq); u.sh.scale.setScalar(Math.max(.3, 1 - j * .8));
}
