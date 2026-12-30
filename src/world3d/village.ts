// Das Dorf. Ein einziges Modell für Tag und Laternenabend: Beim Wechsel wird nur das Licht überblendet.
import * as T from 'three';
import * as K from './kit.js';
import { homeHouse, type HomeStyle } from './furniture.js';
import { kid, kidIdle, wave } from './kid.js';
import { GRAND } from './grand.js';
import { COUPLES, elder } from './elders.js';
import { Critters } from './critters';
import { Flight } from './flight';
import type { Beast } from './fauna.js';
import { lookKey, type Look as Face } from './look';
import { Orbit } from './orbit';
import { Walkers } from './walker';
import { Sharp, wipe } from './stage';
import { SeaLife, type Fish } from './sealife';
import { ISLE_HOUSES, palm, sea, SIGN_Y, SIGNS } from './isles.js';
import { friend, type Friend } from './friends';
import type { HouseId } from '../engine/registry';
import type { BuddyKind } from '../storage/state';
const { C, oval, Land } = K;
type Look = { sun: number; si: number; sky: number; gnd: number; hi: number; exp: number; glow: number; bg: number };
const DAY: Look = { sun: 0xffe0b0, si: 2.7, sky: 0xfff2e0, gnd: 0xb8a2b4, hi: 2.1, exp: .98, glow: 0xe8d9ae, bg: 0xa9d6d8 };
const EVE: Look = { sun: 0xa9b2ff, si: 1.35, sky: 0x8d8fd0, gnd: 0x5a4262, hi: 1.3, exp: 1.1, glow: 0xffc04a, bg: 0x343b66 };
export type Spot = HouseId | 'heim';
const HEIM: [number, number, number] = [5.9, 6.6, .8], START: [number, number] = [1.2, 2.45], SKY = [0xbfdde4, 0x55568c];
const HOUSES: [HouseId, number, number, number][] = [['kuschel', 6.3, 1.8, .5], ['atelier', -5.9, -1.7, 1], ['wald', -2.3, -6.3, .7], ['zahlen', 4.3, -5.5, .75], ['hof', -5.5, 5.1, .9], ['klang', .8, 7.6, .6], ['pommes', -11.6, -3, 1], ['lippenstift', 11.5, 3.1, .5], ['strand', 3.1, 13.6, .7], ['luna', -15.6, 16.6, 1.15], ['malik', 17.2, -13.8, .4], ['schule', -17.4, -17.2, .785]];
/** Kleine Nachbarinseln: Mitte, Halbmesser. Brücken führen von der großen Insel hinüber. */
const ISLES: [HouseId, number, number, number][] = [['luna', -15.6, 16.6, 4.7], ['malik', 17.2, -13.8, 4.7], ['schule', -17.4, -17.2, 5.3]];
const MAIN: [number, number, number, number] = [0, .4, 16, 15.4], BEACH: [number, number, number, number] = [2.9, 14.2, 6.4, 4.4];
/** Schilder vor den Häusern der Großeltern. */
const SIGN: Partial<Record<HouseId, [string, string]>> = { pommes: ['Oma & Opa', 'Pommes'], lippenstift: ['Oma & Opa', 'Lippenstift'], luna: ['Lunas', 'Haus'], malik: ['Maliks', 'Haus'], schule: ['Malias', 'Schule'] };
const LAMPS: [number, number][] = [[-4.2, .7], [-1.3, -3.75], [3.85, -2.2], [3.5, 4.2], [-3, 4.05]];
const mix = (a: number, b: number, t: number) => new T.Color(a).lerp(new T.Color(b), t);

export class Village {
  gl: T.WebGLRenderer; scene = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, 1, 160);
  onPick: (h: Spot) => void = () => {}; onPal: () => void = () => {};
  private hemi = new T.HemisphereLight(); private sun = new T.DirectionalLight(); private glow = new T.MeshBasicMaterial({ toneMapped: false }); private mat = K.paint();
  private lamps: T.PointLight[] = []; private flies!: T.Points; private halo!: T.Points; private houses: T.Group[] = []; private walk!: Walkers; private heim = new T.Group(); private water?: T.Object3D; private land!: InstanceType<typeof Land>;
  private night = 0; private toNight = 0; private orbit!: Orbit; private at?: Spot; private free = { x: .5, y: .6, z: .9, zoom: 1, yaw: Math.PI / 4 };
  private raf = 0; private last = 0; private sharp = new Sharp(() => this.size()); private running = false; private ro: ResizeObserver; private still = matchMedia('(prefers-reduced-motion: reduce)').matches; private styleKey = ''; private kidKey = '';
  private signs: T.Group[] = []; private fish!: SeaLife; private sea!: T.Mesh<T.BufferGeometry, T.ShaderMaterial>; private arrival?: { t: number; from: { zoom: number; yaw: number; up: number }; done: () => void }; private folk: T.Group[] = []; private beasts!: Critters; private flight?: Flight; private landed?: () => void; onFolk: (h: HouseId) => void = () => {}; onBeast: (k: Beast | Fish) => void = () => {};
  constructor(private el: HTMLCanvasElement, night: boolean) {
    this.gl = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    Object.assign(this.gl.shadowMap, { enabled: true, type: T.PCFSoftShadowMap, autoUpdate: false }); this.gl.toneMapping = T.ACESFilmicToneMapping;
    this.build(); this.night = this.toNight = night ? 1 : 0; this.light(); this.size();
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el.parentElement!); this.orbit = new Orbit(el, { roam: 0, glide: false, tilt: [.5, 1.35], zoom: [.3, 2.6], up: .82, onTap: (x, y) => this.tap(x, y) }); this.look(undefined); this.orbit.snap();
  }
  private build() {
    const s = this.scene, sun = this.sun, q = 17.5; s.fog = new T.Fog(0, 40, 80); sun.position.set(-4.8, 20.8, 17.6); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 70 }); sun.shadow.mapSize.set(2560, 2560); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; s.add(this.hemi, sun);
    const b = new K.Bin(), L = this.land = new Land(b, 77), R = K.rng(9);
    // Die Insel: Sand bis ans Wasser, vorn ein breiter Strand, ringsum das Meer
    const shore = (o: [number, number, number, number], seed: number, wob: number) => { const under = K.smooth(oval(o[0], o[1], o[2] + .5, o[3] + .5, seed, wob, 18)); K.slab(b, under, -.9, -.3, 0xe7cf9f, .3, { ao: 0 }); const out = K.smooth(oval(...o, seed, wob, 18)); K.slab(b, out, -.6, 0, 0xe3c48e, .22, { ao: 0 }); L.s.push({ out, y: 0 }); };
    shore(MAIN, 3, .035); shore(BEACH, 8, .05); ISLES.forEach(([, x, z, r], i) => shore([x, z, r, r], 21 + i, .04)); this.sea = sea([[MAIN[0], MAIN[1], MAIN[2] + .5, MAIN[3] + .5], [BEACH[0], BEACH[1], BEACH[2] + .5, BEACH[3] + .5], ...ISLES.map(([, x, z, r]) => [x, z, r + .5, r + .5])]) as typeof this.sea; s.add(this.sea);
    L.hill(oval(0, .6, 3.5, 3, 4, .07, 12, .85), -.1, .26);
    ([[-5.9, -1.7, 2.6, 2.5], [-2.4, -6.6, 2.9, 2.1], [4.8, -5.6, 2.8, 2.3], [6.9, 1.3, 2.4, 2.6], [1.2, 7.3, 2.7, 2], [5.95, 6.75, 2.2, 2.05], [-5.6, 5.3, 2.5, 2.3], [-11.7, -2.9, 3, 2.7], [11.6, 3.1, 3.1, 2.7], ...ISLES.map(([, x, z, r]) => [x, z, r - 1.1, r - 1.2])]).forEach(([x, z, a, c], i) => L.hill(oval(x, z, a, c, 11 + i, .06, 12, i > 8 ? .85 : .72), -.1, .32));
    const far = (x: number, z: number, q: number) => HOUSES.slice(6).some(([, a, c]) => Math.hypot(x - a, z - c) < q) || (Math.abs(z + 1.5) < 2 && x < -8 && x > -13) || (Math.abs(z - 3) < 2.4 && x > 8 && x < 13), way = (x: number, z: number) => ISLES.some(([, a, c]) => { const l = Math.hypot(a, c), t = (x * a + z * c) / l; return t > 0 && Math.abs(x * c - z * a) / l < 2.6; });
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + .1, r = 11.4 + (i % 3) * 1.1, x = Math.cos(a) * r, z = Math.sin(a) * r; if (far(x, z, 5.2) || way(x, z) || Math.hypot(x - HEIM[0] - .5, z - HEIM[1] - .6) < 3.7 || Math.hypot(x - 3, z - 13) < 6.5) continue; L.hill(oval(x, z, 1.7 + (i % 2) * .5, 1.6 + (i % 3) * .3, 30 + i, .06, 11, .62), -.2, Math.max(.45, .85 - (x + z) / 17 + (i % 3) * .3), { boulders: 3, grass: i % 3 ? C.grass : C.grass2 }); }
    for (const [i, [, x, z, r]] of ISLES.entries()) { const l = Math.hypot(x, z), ux = x / l, uz = z / l, k = Math.hypot(ux * MAIN[2], uz * MAIN[3]) - .7, e = l - r + .7; K.bridge(b, ux * (k + e) / 2, .02, uz * (k + e) / 2, -Math.atan2(uz, ux), e - k); for (let d = 11; d < k; d += .8) L.keep(ux * d, uz * d, 1); L.path([[ux * (i ? 9.5 : 8.6), uz * (i ? 9.5 : 8.6)], [ux * 12, uz * 12 + .2], [ux * (k - .3), uz * (k - .3)]], .55, { bed: false }); L.keep(ux * e, uz * e, 1); }
    for (const [x, z, k, a] of [[-2.2, 13.6, 1.25, .4], [7.6, 13.2, 1.1, 2.6], [6.8, 11.2, 1.2, 2], [-13.6, 6.4, 1.2, 3], [13.9, -4.6, 1.1, 0], [-18.9, 14.3, 1, 2.5], [-13.2, 19.6, 1.1, 1], [20.2, -12, 1, 0]]) { palm(b, x, L.y(x, z), z, k, a); L.keep(x, z, .7); L.see(x, z, .3, 1.5); }
    { const [x, z] = [3.1, 13.6]; L.keep(x, z, 3.1); } for (let i = 0; i < 34; i++) { const a = i * 2.4, q = i % 5; const [x, z] = q ? [Math.cos(a) * (MAIN[2] - .9 - R() * .5), Math.sin(a) * (MAIN[3] - .9 - R() * .5) + .4] : [BEACH[0] + Math.cos(a) * 5.2, BEACH[1] + Math.abs(Math.sin(a)) * 3.4]; if (Math.abs(L.y(x, z)) > .01) continue; if (i % 3) b.add(K.lump(.75, .08, 1 + i % 4, 3), [0xfbe3d4, 0xf6c9b8, 0xfff6ea][i % 3], { p: [x, .04, z], s: [.1, .05, .085], r: [0, a, 0], ao: 0 }); else K.rock(b, x, 0, z, R, .7 + R() * .5); }
    K.slab(b, K.smooth(oval(-9.4, 1.9, 1.1, 1.9, 3, .1)), -.05, .035, 0x5b8aa6, .03, { ao: 0 }); L.keep(-9.4, 1.9, 1.7);
    L.patch(oval(-.15, .15, 1.9, 1.55, 5, .06), 0xe0c492, .05); this.fountain(b); L.keep(0, .4, 2.6); L.see(0, .3, 2, 3);
    L.path([[-4.4, 1.7], [-3.2, 3.6], [-.2, 4.3], [3, 3.6], [4.2, 1.2], [3.8, -1.8], [1, -3.3], [-2.3, -2.9], [-4.2, -.3], [-4.4, 1.7]], .6, { bed: false }); L.path([[3.4, 4], [4, 4.9], [4.7, 5.5]], .55, { bed: false }); L.path([[-4.6, .6], [-6.2, .9], [-7.8, -.2], [-9.4, -1.5]], .55, { bed: false }); L.path([[4.6, 3.3], [6.2, 4.3], [8.4, 4.9], [10.4, 5.3], [12.4, 5.2]], .55, { bed: false }); L.path([[3.2, 4.6], [3.1, 6.4], [3.4, 8.6], [3.2, 10.6]], .55, { bed: false });
    for (const [k, x, z, ry] of HOUSES) {
      const y = L.y(x, z), hb = new K.Bin(); ({ ...K.HOUSES, ...GRAND, ...ISLE_HOUSES } as Record<string, (b: unknown, r: () => number) => void>)[k](hb, K.rng(k.length * 7)); const g = hb.build(this.mat, this.glow); g.position.set(x, y, z); g.rotation.y = ry; g.userData = { k, hop: 0 }; s.add(g); this.houses.push(g);
      L.keep(x, z, 1.55); L.see(x, z, 1.1, 3.4); for (const o of [1.4, 1.95]) for (const w of [0, .85]) L.keep(x + Math.sin(ry + w) * o, z + Math.cos(ry + w) * o, .6);
      this.badge(k, x, y, z); const at2 = (a: number, d: number) => [x + Math.cos(ry) * a + Math.sin(ry) * d, z - Math.sin(ry) * a + Math.cos(ry) * d] as const;
      if (k === 'luna' || k === 'malik') { const [a, c] = at2(k === 'luna' ? .95 : -1.05, 1.95), e = friend(k as Friend, this.mat); e.position.set(a, y + .01, c); e.scale.setScalar(.98); e.rotation.y = ry; e.traverse(o => { o.castShadow = true; }); Object.assign(e.userData, { house: k, elder: k }); s.add(e); this.folk.push(e); L.keep(a, c, .6); }
      if (k === 'luna' || k === 'malik' || k === 'schule') { const [a, c] = at2(k === 'schule' ? -2.2 : k === 'luna' ? 2.1 : .4, k === 'schule' ? 2.1 : k === 'luna' ? 1.35 : 2.6); s.add(this.sign(SIGN[k]!, a, y, c, ry)); L.keep(a, c, .9); L.keep(x, z, 2.6); }
      if (k in COUPLES) { const at = (a: number, d: number) => [x + Math.cos(ry) * a + Math.sin(ry) * d, z - Math.sin(ry) * a + Math.cos(ry) * d] as const, pair = COUPLES[k as 'pommes'];
        pair.forEach((w, i) => { const [a, c] = at(i ? .98 : -1.15, i ? 1.95 : 1.85), e = elder(w, this.mat); e.position.set(a, y + .01, c); e.scale.setScalar(1.12); e.rotation.y = ry + (i ? -.18 : .22); e.traverse(o => { o.castShadow = true; }); e.userData.house = k; s.add(e); this.folk.push(e); L.keep(a, c, .6); L.see(a, c, .3, 3); });
        const [a, c] = at(k === 'pommes' ? -2.15 : 2.35, 1.75); L.keep(a, c, .9); L.see(a, c, .8, 3); for (const [q, w] of [[3, 1.3], [4.6, 1.5], [6.2, 1.3]]) { const [m, n] = at(.9, q); L.keep(m, n, w); } s.add(this.sign(SIGN[k]!, a, y, c, ry)); }
    }
    { const [x, z, ry] = HEIM; this.heim.position.set(x, L.y(x, z), z); this.heim.rotation.y = ry; this.heim.userData = { k: 'heim', hop: 0 }; s.add(this.heim); this.houses.push(this.heim); this.badge('heim', x, L.y(x, z), z); L.keep(x, z, 1.6); L.see(x, z, 1.1, 3.4); L.keep(x + Math.sin(ry) * 1.7, z + Math.cos(ry) * 1.7, .8); }
    this.walk = new Walkers({ y: (x, z) => { const y = L.y(x, z); return y < -1 ? 0 : Math.min(y, .7); }, solid: [...this.houses.map(h => [h.position.x, h.position.z, 1.5] as [number, number, number]), [-.15, .1, 1.3], ...this.folk.map(e => [e.position.x, e.position.z, .5] as [number, number, number])] });
    for (const [x, z] of LAMPS) { K.lantern(b, x, L.y(x, z), z); L.keep(x, z, .4); L.see(x, z, .2, 2); const p = new T.PointLight(0xffa84e, 0, 6, 1.7); p.position.set(x, L.y(x, z) + 1.35, z); this.lamps.push(p); s.add(p); }
    for (const g of this.houses) { const p = new T.PointLight(0xffa04a, 0, 4.2, 1.8); p.position.set(g.position.x + Math.sin(g.rotation.y) * 1.8, g.position.y + .9, g.position.z + Math.cos(g.rotation.y) * 1.8); this.lamps.push(p); s.add(p); }
    for (const [f, x, z, a] of [['sheep', 1.9, -4.7, .5], ['sheep', 8.6, -2.6, 2], ['hen', -3.7, -1.1, .7], ['hen', -3.2, -1.7, 2.6], ['pig', -3, 6.2, .6]] as const) { K.ANIMALS[f](b, x, L.y(x, z), z, a); L.keep(x, z, .55); }
    const trees: [number, number][] = [];
    for (let i = 0; i < 90; i++) K.wheat(b, -8.9 + R() * 1.7, L.y(-8, 6.4), 5.7 + R() * 1.6, R); L.keep(-8, 6.4, 1.1);
    L.scatter(118, .5, [0, 0, 21], (x, y, z, r) => L.hides(x, z, .55) || y < .1 || (trees.push([x, z]), K.tree(b, x, y, z, r, .85 + r() * .45, r() < .035 ? C.blue : undefined))); L.scatter(95, .34, [0, 0, 20], (x, y, z, r) => { if (y > .1 || r() < .3) K.bush(b, x, y, z, r, .8 + r() * .5); }); L.scatter(16, .28, [0, 0, 14], (x, y, z, r) => K.rock(b, x, y, z, r, .6 + r() * .7));
    L.scatter(330, .1, [0, 0, 19], (x, y, z, r) => { if (y > .1 || r() < .3) K.flower(b, x, y, z, r, .7 + r() * .4); }, false); L.scatter(280, .1, [0, 0, 19], (x, y, z, r) => { if (y > .1 || r() < .3) K.tuft(b, x, y, z, r, undefined, .7 + r() * .5); }, false);
    s.add(b.build(this.mat, this.glow)); this.beasts = new Critters(s, this.mat, { y: (x, z) => L.y(x, z), solid: [...this.houses.map(h => [h.position.x, h.position.z, 1.6] as [number, number, number]), [-.15, .1, 1.3], [-9.4, 1.9, 1.7]], trees }); this.fish = new SeaLife(s, this.mat);
    const n = 64, a = new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? .7 + R() * 2.4 : (R() - .5) * 20), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d')!, gr = x.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.3, '#ffd873aa'); gr.addColorStop(1, '#ffd87300'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    this.flies = new T.Points(g, new T.PointsMaterial({ size: .32, map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); const h = new T.BufferGeometry().setFromPoints(this.lamps.slice(0, LAMPS.length).map(l => l.position.clone().add(new T.Vector3(.3, .2, .3)))); this.halo = new T.Points(h, new T.PointsMaterial({ size: 2.1, map: (this.flies.material as T.PointsMaterial).map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffb050 })); s.add(this.flies, this.halo); this.gl.shadowMap.needsUpdate = true;
  }
  /** Zeichen über dem Haus, damit jedes Kind sofort sieht, was es dort gibt. */
  private badge(k: Spot, x: number, y: number, z: number) { const f = (SIGNS as Record<string, (b: unknown) => void>)[k]; if (!f) return; const b = new K.Bin(); f(b); const g = b.build(this.mat, this.glow); g.traverse(o => { o.castShadow = o.receiveShadow = false; }); g.position.set(x, y + (SIGN_Y as Record<string, number>)[k], z); g.scale.setScalar(k === 'schule' ? 1.5 : 1.25); g.userData = { k, y: g.position.y, i: this.signs.length, s: g.scale.x }; this.signs.push(g); this.scene.add(g); }
  /** Holzschild mit Namen. Die Schrift wird nachgezeichnet, sobald die Spielschrift geladen ist. */
  private sign([a, b]: [string, string], x: number, y: number, z: number, ry: number) {
    const bin = new K.Bin(); for (const q of [-.5, .5]) bin.add(K.cyl(.05, .06, 1, 9), C.wood2, { p: [q, .5, 0] }); bin.add(K.box(1.5, .74, .1, .07, 2), 0xd9a873, { p: [0, 1.02, .04], ao: .1 }); const g = bin.build(this.mat, this.glow), c = document.createElement('canvas'); c.width = 512; c.height = 240; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const draw = () => { const q = c.getContext('2d')!; q.fillStyle = '#fff3dc'; q.beginPath(); q.roundRect(4, 4, 504, 232, 34); q.fill(); q.fillStyle = '#6a4030'; q.textAlign = 'center'; q.font = '800 78px "Baloo 2", sans-serif'; q.fillText(a, 256, 96); q.fillStyle = '#b9483a'; q.font = '800 98px "Baloo 2", sans-serif'; q.fillText(b, 256, 196, 470); t.needsUpdate = true; }; draw(); void document.fonts?.load('800 78px "Baloo 2"').then(draw).catch(() => {});
    const m = new T.Mesh(new T.PlaneGeometry(1.36, .637), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .9 })); m.position.set(0, 1.02, .096); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; return g;
  }
  private light() {
    const t = this.night, m = (a: number, b: number) => a + (b - a) * t; this.hemi.color = mix(DAY.sky, EVE.sky, t); this.hemi.groundColor = mix(DAY.gnd, EVE.gnd, t); this.hemi.intensity = m(DAY.hi, EVE.hi); this.sun.color = mix(DAY.sun, EVE.sun, t); this.sun.intensity = m(DAY.si, EVE.si); this.gl.toneMappingExposure = m(DAY.exp, EVE.exp);
    const bg = mix(DAY.bg, EVE.bg, t), f = this.flight; if (f && !f.done) bg.lerp(mix(SKY[0], SKY[1], t), 1 - f.calm); this.scene.background = bg; (this.scene.fog as T.Fog).color = bg; this.glow.color = mix(DAY.glow, EVE.glow, Math.min(1, t * 1.6)); this.sea.material.uniforms.night.value = t;
    // Laternen gehen nacheinander an. Tagsüber sind sie ganz aus und kosten keine Leistung.
    this.lamps.forEach((l, i) => { const k = Math.max(0, Math.min(1, (t - .25) * 3.2 - i * .14)); l.visible = t > 0; l.intensity = (i < LAMPS.length ? 9 : 5) * k; }); this.halo.visible = t > .3; (this.halo.material as T.PointsMaterial).opacity = Math.max(0, (t - .3) / .7) * .75; this.flies.visible = t > .3; (this.flies.material as T.PointsMaterial).opacity = Math.max(0, (t - .3) / .7);
  }
  setNight(n: boolean) { this.toNight = n ? 1 : 0; if (this.still) { this.night = this.toNight; this.light(); } }
  private fountain(b: InstanceType<typeof K.Bin>) { const y = .31; b.add(K.lathe([[0, 0], [1, 0], [1.04, .08], [1, .34], [.86, .36], [.82, .12], [0, .12]], 40), 0xd9c3ac, { p: [-.15, y, .1], ao: .25 }); b.add(K.cyl(.83, .83, .04, 40), 0x7ab4c8, { p: [-.15, y + .27, .1], ao: 0 }); b.add(K.lathe([[0, .1], [.16, .1], [.1, .5], [.14, .72], [.42, .82], [.46, .9], [.38, .9], [0, .84]], 32), 0xe6d3bd, { p: [-.15, y, .1], ao: .2 }); b.add(K.cyl(.36, .36, .03, 32), 0x8fc4d4, { p: [-.15, y + .885, .1], ao: 0 });
    const w = new K.Bin(); for (let i = 0; i < 6; i++) { const a = i * 1.047; w.add(K.tube([[0, 0, 0], [Math.cos(a) * .2, .2, Math.sin(a) * .2], [Math.cos(a) * .5, -.05, Math.sin(a) * .5], [Math.cos(a) * .6, -.62, Math.sin(a) * .6]], .028, 14), 0xd3ecf2, { ao: 0 }); } for (let i = 0; i < 5; i++) w.add(K.sph(2), 0xe8f6f8, { p: [0, .05 + i * .07, 0], s: .07 - i * .007, ao: 0 }); this.water = w.build(this.mat, this.glow); this.water.position.set(-.15, y + .9, .1); this.scene.add(this.water); }
  setPals(kinds: BuddyKind[]) { for (const p of this.walk.pals) { this.scene.remove(p); wipe(p); } const k = this.walk.kid; this.walk.pals = kinds.map((q, i) => { const p = K.buddy(q, this.mat); p.position.set((k?.position.x ?? START[0]) + (i ? .75 : -.75), .3, (k?.position.z ?? START[1]) - .2 + (i ? -.5 : .5)); p.rotation.y = .75; p.scale.setScalar(.95); p.userData.i = i; this.scene.add(p); return p; }); }
  setKid(look?: Face) { const key = look ? lookKey(look) : ''; if (key === this.kidKey) return; this.kidKey = key; const old = this.walk.kid; if (old) { this.scene.remove(old); wipe(old); this.walk.kid = undefined; } if (!look) return; const g = kid(look, this.mat, this.mat); g.scale.setScalar(1.15); g.position.set(START[0], .3, START[1]); g.rotation.y = .75; g.traverse(o => { o.castShadow = false; }); const sh = new T.Mesh(new T.CircleGeometry(.27, 22), new T.MeshBasicMaterial({ color: 0x3a2a48, transparent: true, opacity: .26, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .015; g.add(sh); g.userData.jump = 1; this.walk.kid = g; this.scene.add(g); }
  /** Das eigene Haus in den Farben des Kindes. */
  setHome(st: HomeStyle) { const key = Object.values(st).join(); if (key === this.styleKey) return; this.styleKey = key; const b = new K.Bin(); homeHouse(b, st); wipe(this.heim); this.heim.clear(); this.heim.add(b.build(this.mat, this.glow)); this.gl.shadowMap.needsUpdate = true; }
  look(h?: Spot) {
    const o = this.orbit; if (!h) { if (this.at) { this.at = undefined; o.go({ ...this.free, shift: [0, 0], up: this.tilt() }); } else o.go({ x: .5, y: .6, z: .9, zoom: this.wide() ? .86 : .92, yaw: Math.PI / 4, up: this.tilt(), shift: [0, 0] }); return; }
    const g = this.houses.find(x => x.userData.k === h); if (!g) return; if (!this.at) this.free = { x: .5, y: .6, z: .9, zoom: o.toZoom, yaw: o.toYaw }; this.at = h; g.userData.hop = 1; const p = this.el.parentElement!, wide = p.clientWidth > p.clientHeight, ry = g.rotation.y;
    // Blickwinkel suchen, bei dem kein anderes Haus davor steht
    const big = h === 'schule', near = h in COUPLES || h === 'luna' || h === 'malik' || h === 'strand', zoom = big ? (wide ? 1.6 : 1.75) : near ? (wide ? 1.95 : 2.15) : wide ? 2.4 : 2.6, far = this.fit() / zoom * .85, free = (yaw: number) => Math.min(...this.houses.filter(x => x !== g).map(x => { const dx = x.position.x - g.position.x, dz = x.position.z - g.position.z, s = Math.sin(yaw), c = Math.cos(yaw), t = dx * s + dz * c; return t < .4 || t > far ? 9 : Math.abs(dx * c - dz * s); }));
    const turnBy = [.28, -.28, .55, -.55, .85, -.85, 1.1, -1.1].find(d => free(ry + d) > 2.3) ?? .28;
    // Haus von vorn zeigen und neben (quer) oder über (hoch) die Spieleliste rücken
    o.go({ x: g.position.x + Math.sin(ry) * .5, y: g.position.y + 1.1, z: g.position.z + Math.cos(ry) * .5, zoom, yaw: ry + turnBy, up: .62, shift: h === 'heim' ? [0, 0] : wide ? [.3, 0] : [0, .28] }); { const d = h in COUPLES ? 2.75 : h === 'schule' ? 3 : h === 'strand' ? 2.7 : near ? 2.7 : 1.95; this.stroll(g.position.x + Math.sin(ry) * d, g.position.z + Math.cos(ry) * d); this.folk.forEach(e => { if (e.userData.house === h) wave(e, 3); }); }
  }
  /** Hinlaufen. Auf eine andere Insel wird das Kind gesetzt, sonst liefe es über das Wasser. */
  private stroll(x: number, z: number) { const isle = (a: number, c: number) => ISLES.findIndex(([, m, n, r]) => Math.hypot(a - m, c - n) < r + .6), k = this.walk.kid; if (k && (isle(k.position.x, k.position.z) !== isle(x, z) || Math.hypot(k.position.x - x, k.position.z - z) > 14)) { const i = isle(x, z), [cx, cz] = i < 0 ? [x * .8, z * .8] : [x - x / Math.hypot(x, z) * .9, z - z / Math.hypot(x, z) * .9]; this.walk.put(cx, cz); } this.walk.go(x, z); }
  private wide() { const p = this.el.parentElement!; return p.clientWidth > p.clientHeight; }
  /** Abstand, bei dem das ganze Dorf im Bild ist. */
  private fit() { const a = this.cam.aspect, f = Math.tan(this.cam.fov * Math.PI / 360); return Math.max(9.6 * (a < 1 ? 1.02 : .98) / (f * a), 9 / f); }
  private tilt() { const p = this.el.parentElement!; return p.clientWidth / Math.max(1, p.clientHeight) < .8 ? 1.05 : .82; }
  turn(by: number) { this.orbit.turn(by); }
  /** Begrüßung: Ein Vogel trägt beide Kinder über das Dorf, danach öffnet sich die Übersicht. */
  fly(looks: Face[], done: () => void) { this.home(); this.orbit.snap(); this.orbit.enabled = false; this.landed = done; if (this.still) { this.orbit.enabled = true; this.landed = undefined; return done(); } this.flight = new Flight(this.scene, this.mat, looks); this.light(); }
  skip() { this.flight?.skip(); }
  /** Nach der Auswahl: aus der Höhe über dem Meer in einem Bogen hinunter ins Dorf. */
  arrive(done: () => void) { this.home(); if (this.still) { this.orbit.snap(); return done(); } const o = this.orbit; o.enabled = false; o.snap(); this.arrival = { t: 0, from: { zoom: .2, yaw: o.toYaw - 1.5, up: .55 }, done }; }
  /** Ganz herauszoomen bis zu Luna, Malik und der Schule, und wieder zurück. */
  overview(on: boolean) { this.look(undefined); if (on) this.orbit.go({ x: 0, y: .6, z: 0, zoom: this.wide() ? .42 : .335, up: .95 }); }
  get zoom() { return this.orbit.toZoom; }
  get sharpness() { return this.sharp.ratio / this.sharp.full; }
  get flying() { return !!this.flight; }
  /** Zurück zur Ausgangsansicht über das ganze Dorf. */
  home() { this.at = undefined; this.look(undefined); }
  private size() { const p = this.el.parentElement!, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.gl.setPixelRatio(this.sharp.ratio); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  private tap(cx: number, cy: number) {
    if (!this.running || this.at) return; const el = this.el, ray = new T.Raycaster(), r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), this.cam);
    const wild = this.beasts.hit(cx, cy, this.cam, r) ?? this.fish.hit(cx, cy, this.cam, r); if (wild) return this.onBeast(wild); const figs = [...this.folk, ...this.walk.pals, ...(this.walk.kid ? [this.walk.kid] : [])], hit = ray.intersectObjects([...this.houses, ...this.signs, ...figs], true)[0]; let o: T.Object3D | null = hit?.object ?? null; while (o && !o.userData.k && !o.userData.G) o = o.parent;
    if (o?.userData.elder) { const u = o.userData; wave(o as T.Group, 2.6); u.jump = 1; return this.onFolk(u.house); } if (o?.userData.G) { o.userData.jump = 1; this.onPal(); return; } if (o) return this.onPick(o.userData.k); // Kinder zielen ungenau: nächstes Haus im Umkreis nehmen
    const v = new T.Vector3(); let best: T.Group | null = null, m = Math.min(r.width, r.height) * .085 * Math.max(.6, Math.min(1.6, this.orbit.zoom)); for (const h of this.houses) { v.copy(h.position); v.y += 1; v.project(this.cam); const q = Math.hypot((v.x + 1) / 2 * r.width + r.left - cx, (1 - v.y) / 2 * r.height + r.top - cy); if (q < m) { m = q; best = h; } } if (best) return this.onPick(best.userData.k);
    // Auf den Boden getippt: Das Kind läuft hin
    const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -.3), new T.Vector3()); const gy = p ? this.land.y(p.x, p.z) : -9; if (p && gy > -1 && gy < .6) { this.stroll(p.x, p.z); this.onStep(); }
  }
  onStep: () => void = () => {};
  /** Bildschirmposition eines Hauses, für Tests und Hinweise. */
  where(h: Spot) { const g = this.houses.find(o => o.userData.k === h)!, v = g.position.clone(); v.y += .9; v.project(this.cam); const r = this.el.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }
  start() { if (this.running) return; this.running = true; this.last = 0; this.raf = requestAnimationFrame(this.tick); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  private tick = (t: number) => {
    if (!this.running) return; this.raf = requestAnimationFrame(this.tick); const raw = this.last ? (t - this.last) / 1000 : .016; if (raw < .014) return; this.last = t; const dt = Math.min(.05, raw), s = t / 1000;
    // Schwächere Geräte: Auflösung stufenweise senken statt ruckeln
this.sharp.frame(raw); this.sea.material.uniforms.t.value = this.still ? 0 : s; if (!this.still) { this.fish.tick(dt, this.orbit.yaw); for (const g of this.signs) { const u = g.userData; g.position.y = u.y + Math.sin(s * 1.5 + u.i) * .09; g.scale.setScalar(u.s * Math.max(1, Math.min(1.7, .8 / this.orbit.zoom))); } } for (const g of this.signs) { g.rotation.y = this.orbit.yaw + (this.still ? 0 : Math.sin(s * .8 + g.userData.i) * .22); g.visible = !this.at || this.at !== g.userData.k; }
    if (this.water && !this.still) { this.water.scale.y = 1 + Math.sin(s * 5) * .05; this.water.rotation.y = s * .4; }
    if (this.night !== this.toNight) { const d = Math.min(.5, raw) / 5; this.night = this.toNight > this.night ? Math.min(1, this.night + d) : Math.max(0, this.night - d); this.light(); }
    
    for (const h of this.houses) if (h.userData.hop > 0) { const u = h.userData; u.hop = Math.max(0, u.hop - dt * 1.3); const k = Math.sin(u.hop * 12) * u.hop * .12; h.scale.set(1 - k * .6, 1 + k, 1 - k * .6); this.gl.shadowMap.needsUpdate = true; }
    this.walk.tick(s, dt, this.still); if (!this.still) { if (!this.flight) this.beasts.tick(s, dt, this.night > .5); this.folk.forEach((e, i) => { if (!e.userData.wave && (s + i * 3.7) % 11 < dt * 1.5) wave(e); kidIdle(e, s, dt); }); }
    if (this.flies.visible && !this.still) { const a = this.flies.geometry.attributes.position as T.BufferAttribute; for (let i = 0; i < a.count; i++) { a.setY(i, a.getY(i) + Math.sin(s * 1.3 + i) * .003); a.setX(i, a.getX(i) + Math.cos(s * .7 + i * 2) * .004); } a.needsUpdate = true; }
    this.cam.fov = 24; if (this.arrival) { const a = this.arrival, o = this.orbit; a.t = Math.min(1, a.t + Math.min(.3, raw) / 3.4); const e = 1 - (1 - a.t) ** 3, m = (q: number, w: number) => q + (w - q) * e; o.zoom = m(a.from.zoom, o.toZoom); o.yaw = m(a.from.yaw, o.toYaw); o.up = m(a.from.up, o.toUp); if (a.t >= 1) { o.enabled = true; this.arrival = undefined; a.done(); } } this.orbit.step(dt, this.cam, this.fit(), this.still); if (this.flight) { this.fly1(Math.min(.3, raw)); return; } const D = this.orbit.D; const fog = this.scene.fog as T.Fog; fog.near = D + 26; fog.far = D + 78; this.cam.near = Math.max(1, D * .12); this.cam.far = D + 110; this.cam.updateProjectionMatrix(); this.gl.render(this.scene, this.cam);
  };
  private fly1(dt: number) { const f = this.flight!, D = this.orbit.D, fog = this.scene.fog as T.Fog; f.step(dt, this.cam, this.cam.aspect < .9); this.light(); const c = f.calm; fog.near = 12 + (D + 1) * c; fog.far = 40 + (D - 4) * c; this.cam.near = .4; this.cam.far = 90 + D * c; this.cam.updateProjectionMatrix(); this.gl.render(this.scene, this.cam); if (!f.done) return; f.end(); this.flight = undefined; this.cam.near = 1; this.cam.fov = 24; this.orbit.enabled = true; this.light(); const g = this.landed; this.landed = undefined; g?.(); }
  /** Tiere, die gerade unterwegs sind, mit Bildschirmposition. Für Tests. */
  wild() { const r = this.el.getBoundingClientRect(), v = new T.Vector3(); return this.beasts.where().map(o => { v.copy(o.p); v.y += .3; v.project(this.cam); return { kind: o.kind, x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }); }
  send(k: Beast | Fish) { if (k === 'delfin' || k === 'wal') this.fish.send(k, this.orbit.yaw); else this.beasts.send(k); }
  /** Standorte von Kind und Kuscheltier. Für den Zitter-Test. */
  spots() { return [this.walk.kid, ...this.walk.pals].filter(Boolean).map(g => [g!.position.x, g!.position.y, g!.position.z, g!.rotation.y]); }
  walkTo(x: number, z: number) { this.stroll(x, z); }
  dispose() { this.stop(); this.ro.disconnect(); this.orbit.dispose(); this.scene.traverse(o => { if (o instanceof T.Mesh) o.geometry.dispose(); }); this.gl.dispose(); }
}
