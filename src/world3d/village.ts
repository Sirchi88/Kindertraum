// Das Dorf. Ein einziges Modell für Tag und Laternenabend: Beim Wechsel wird nur das Licht überblendet.
import * as T from 'three';
import * as K from './kit.js';
import { homeHouse, type HomeStyle } from './furniture.js';
import { kid } from './kid.js';
import { lookKey, type Look as Face } from './look';
import { Orbit } from './orbit';
import { Walkers } from './walker';
import { wipe } from './stage';
import type { HouseId } from '../engine/registry';
import type { BuddyKind } from '../storage/state';
const { C, oval, Land } = K;
type Look = { sun: number; si: number; sky: number; gnd: number; hi: number; exp: number; glow: number; bg: number };
const DAY: Look = { sun: 0xffe0b0, si: 2.7, sky: 0xfff2e0, gnd: 0xb8a2b4, hi: 2.1, exp: .98, glow: 0xe8d9ae, bg: 0xcaa884 };
const EVE: Look = { sun: 0xa9b2ff, si: 1.35, sky: 0x8d8fd0, gnd: 0x5a4262, hi: 1.3, exp: 1.1, glow: 0xffc04a, bg: 0x45456c };
export type Spot = HouseId | 'heim';
const HEIM: [number, number, number] = [4.7, 5.2, .8], START: [number, number] = [.95, 1.95];
const HOUSES: [HouseId, number, number, number][] = [['kuschel', 4.9, 1.5, .5], ['atelier', -4.6, -1.3, 1], ['wald', -1.8, -4.9, .7], ['zahlen', 3.3, -4.3, .75], ['hof', -4.2, 4, .9], ['klang', .7, 5.9, .6]];
const LAMPS: [number, number][] = [[-3.35, .55], [-1.0, -2.95], [3.05, -1.75], [2.75, 3.35], [-2.35, 3.2]];
const mix = (a: number, b: number, t: number) => new T.Color(a).lerp(new T.Color(b), t);

export class Village {
  gl: T.WebGLRenderer; scene = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, 1, 160);
  onPick: (h: Spot) => void = () => {}; onPal: () => void = () => {};
  private hemi = new T.HemisphereLight(); private sun = new T.DirectionalLight(); private glow = new T.MeshBasicMaterial({ toneMapped: false }); private mat = K.paint();
  private lamps: T.PointLight[] = []; private flies!: T.Points; private halo!: T.Points; private houses: T.Group[] = []; private walk!: Walkers; private heim = new T.Group(); private water?: T.Object3D; private land!: InstanceType<typeof Land>;
  private night = 0; private toNight = 0; private orbit!: Orbit; private at?: Spot; private free = { x: 0, y: .6, z: .4, zoom: 1, yaw: Math.PI / 4 };
  private raf = 0; private last = 0; private slow = 0; private ratio = Math.min(devicePixelRatio, 2); private running = false; private ro: ResizeObserver; private still = matchMedia('(prefers-reduced-motion: reduce)').matches; private styleKey = ''; private kidKey = '';
  constructor(private el: HTMLCanvasElement, night: boolean) {
    this.gl = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
    Object.assign(this.gl.shadowMap, { enabled: true, type: T.PCFSoftShadowMap, autoUpdate: false }); this.gl.toneMapping = T.ACESFilmicToneMapping;
    this.build(); this.night = this.toNight = night ? 1 : 0; this.light(); this.size();
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el.parentElement!); this.orbit = new Orbit(el, { roam: 7.5, zoom: [.72, 2.8], up: .82, onTap: (x, y) => this.tap(x, y) }); this.look(undefined); this.orbit.snap();
  }
  private build() {
    const s = this.scene, sun = this.sun, q = 14; s.fog = new T.Fog(0, 40, 80); sun.position.set(-4.8, 20.8, 17.6); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 70 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; s.add(this.hemi, sun);
    const b = new K.Bin(), L = this.land = new Land(b, 77), R = K.rng(9);
    L.s.push({ out: K.smooth(oval(0, 0, 32, 32, 1, 0)), y: 0 }); K.slab(b, L.s[0].out, -.6, 0, C.sand, .1, { ao: 0 });
    L.hill(oval(0, .5, 2.9, 2.5, 4, .07, 12, .85), -.1, .26);
    ([[-4.6, -1.3, 2.4, 2.3], [-1.9, -5.2, 2.7, 1.9], [3.8, -4.4, 2.6, 2.1], [5.5, .9, 2.2, 2.4], [1.1, 5.6, 2.5, 1.8], [4.75, 5.35, 2.1, 1.95], [-4.3, 4.2, 2.3, 2.1]]).forEach(([x, z, a, c], i) => L.hill(oval(x, z, a, c, 11 + i, .06, 12, .72), -.1, .32));
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + .1, r = 9.6 + (i % 3) * 1.2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.hypot(x - HEIM[0] - .5, z - HEIM[1] - .6) < 3.7) continue; L.hill(oval(x, z, 1.7 + (i % 2) * .5, 1.6 + (i % 3) * .3, 30 + i, .06, 11, .62), -.2, Math.max(.45, .95 - (x + z) / 15 + (i % 3) * .4), { boulders: 3, grass: i % 3 ? C.grass : C.grass2 }); }
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = 13.8 + (i % 2) * 1.6, x = Math.cos(a) * r, z = Math.sin(a) * r; L.hill(oval(x, z, 2.2, 2.2, 60 + i, .07, 11, .6), -.2, Math.max(.7, 1.45 - (x + z) / 14 + (i % 3) * .45), { boulders: 2, grass: i % 2 ? C.grass2 : C.grass }); }
    // Äußere Hügelringe: Die Welt ist rundum gleich dicht, egal wohin man sie dreht
    [[17.8, 27, 0], [21.6, 32, .1], [25.6, 38, 0]].forEach(([r, n, o], q) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + o, d = r + (i % 2) * .9, x = Math.cos(a) * d, z = Math.sin(a) * d; L.hill(oval(x, z, 2.35, 2.35, 100 + i + q * 40, .07, 10, .6), -.2, Math.max(.7, 1.5 + q * .35 - (x + z) / 16 + (i % 4) * .4), { boulders: q ? 0 : 1, grass: i % 2 ? C.grass : C.grass2 }); } });
    K.slab(b, K.smooth(oval(-7.6, 1.6, 1, 2.3, 3, .1)), -.05, .035, 0x5b8aa6, .03, { ao: 0 }); L.keep(-7.6, 1.6, 1.8);
    L.patch(oval(-.15, .15, 1.9, 1.55, 5, .06), 0xe0c492, .05); this.fountain(b); L.keep(0, .4, 2.6); L.see(0, .3, 2, 3);
    L.path([[-3.6, 1.4], [-2.6, 2.9], [-.2, 3.45], [2.4, 2.9], [3.3, 1], [3, -1.4], [.8, -2.6], [-1.8, -2.3], [-3.4, -.2], [-3.6, 1.4]], .6, { bed: false }); L.path([[2.7, 3.2], [3.2, 3.9], [3.75, 4.35]], .55, { bed: false });
    for (const [k, x, z, ry] of HOUSES) {
      const y = L.y(x, z), hb = new K.Bin(); (K.HOUSES as Record<string, (b: unknown, r: () => number) => void>)[k](hb, K.rng(k.length * 7)); const g = hb.build(this.mat, this.glow); g.position.set(x, y, z); g.rotation.y = ry; g.userData = { k, hop: 0 }; s.add(g); this.houses.push(g);
      L.keep(x, z, 1.55); L.see(x, z, 1.1, 3.4); for (const o of [1.4, 1.95]) for (const w of [0, .85]) L.keep(x + Math.sin(ry + w) * o, z + Math.cos(ry + w) * o, .6);
    }
    { const [x, z, ry] = HEIM; this.heim.position.set(x, L.y(x, z), z); this.heim.rotation.y = ry; this.heim.userData = { k: 'heim', hop: 0 }; s.add(this.heim); this.houses.push(this.heim); L.keep(x, z, 1.6); L.see(x, z, 1.1, 3.4); L.keep(x + Math.sin(ry) * 1.7, z + Math.cos(ry) * 1.7, .8); }
    this.walk = new Walkers({ y: (x, z) => { const y = L.y(x, z); return y < -1 ? 0 : Math.min(y, .7); }, solid: [...this.houses.map(h => [h.position.x, h.position.z, 1.5] as [number, number, number]), [-.15, .1, 1.3]] });
    for (const [x, z] of LAMPS) { K.lantern(b, x, L.y(x, z), z); L.keep(x, z, .4); L.see(x, z, .2, 2); const p = new T.PointLight(0xffa84e, 0, 6, 1.7); p.position.set(x, L.y(x, z) + 1.35, z); this.lamps.push(p); s.add(p); }
    for (const g of this.houses) { const p = new T.PointLight(0xffa04a, 0, 4.2, 1.8); p.position.set(g.position.x + Math.sin(g.rotation.y) * 1.8, g.position.y + .9, g.position.z + Math.cos(g.rotation.y) * 1.8); this.lamps.push(p); s.add(p); }
    K.ANIMALS.sheep(b, 1.75, L.y(1.75, -3.6), -3.6, .5); K.ANIMALS.hen(b, -2.9, L.y(-2.9, -.9), -.9, .7); K.ANIMALS.pig(b, -2.35, L.y(-2.35, 4.9), 4.9, .6); L.keep(1.75, -3.6, .6); L.keep(-2.9, -.9, .4); L.keep(-2.35, 4.9, .6);
    for (let i = 0; i < 90; i++) K.wheat(b, -6.9 + R() * 1.7, L.y(-6, 5.9), 5.1 + R() * 1.6, R); L.keep(-6, 5.9, 1);
    L.scatter(105, .5, [0, 0, 17], (x, y, z, r) => L.hides(x, z, .55) || K.tree(b, x, y, z, r, .85 + r() * .45, r() < .035 ? C.blue : undefined)); L.scatter(85, .34, [0, 0, 15], (x, y, z, r) => K.bush(b, x, y, z, r, .8 + r() * .5)); L.scatter(16, .28, [0, 0, 12], (x, y, z, r) => K.rock(b, x, y, z, r, .6 + r() * .7));
    L.scatter(300, .1, [0, 0, 13], (x, y, z, r) => K.flower(b, x, y, z, r, .7 + r() * .4), false); L.scatter(280, .1, [0, 0, 13], (x, y, z, r) => K.tuft(b, x, y, z, r, undefined, .7 + r() * .5), false);
    s.add(b.build(this.mat, this.glow));
    const n = 50, a = new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? .7 + R() * 2.4 : (R() - .5) * 15), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d')!, gr = x.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.3, '#ffd873aa'); gr.addColorStop(1, '#ffd87300'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    this.flies = new T.Points(g, new T.PointsMaterial({ size: .32, map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); const h = new T.BufferGeometry().setFromPoints(this.lamps.slice(0, LAMPS.length).map(l => l.position.clone().add(new T.Vector3(.3, .2, .3)))); this.halo = new T.Points(h, new T.PointsMaterial({ size: 2.1, map: (this.flies.material as T.PointsMaterial).map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffb050 })); s.add(this.flies, this.halo); this.gl.shadowMap.needsUpdate = true;
  }
  private light() {
    const t = this.night, m = (a: number, b: number) => a + (b - a) * t; this.hemi.color = mix(DAY.sky, EVE.sky, t); this.hemi.groundColor = mix(DAY.gnd, EVE.gnd, t); this.hemi.intensity = m(DAY.hi, EVE.hi); this.sun.color = mix(DAY.sun, EVE.sun, t); this.sun.intensity = m(DAY.si, EVE.si); this.gl.toneMappingExposure = m(DAY.exp, EVE.exp);
    const bg = mix(DAY.bg, EVE.bg, t); this.scene.background = bg; (this.scene.fog as T.Fog).color = bg; this.glow.color = mix(DAY.glow, EVE.glow, Math.min(1, t * 1.6));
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
    const o = this.orbit; if (!h) { if (this.at) { this.at = undefined; o.go({ ...this.free, shift: [0, 0], up: this.tilt() }); } else o.go({ x: 0, y: .6, z: .4, zoom: 1, yaw: Math.PI / 4, up: this.tilt(), shift: [0, 0] }); return; }
    const g = this.houses.find(x => x.userData.k === h); if (!g) return; if (!this.at) this.free = { x: o.toFocus.x, y: .6, z: o.toFocus.z, zoom: o.toZoom, yaw: o.toYaw }; this.at = h; g.userData.hop = 1; const p = this.el.parentElement!, wide = p.clientWidth > p.clientHeight, ry = g.rotation.y;
    // Blickwinkel suchen, bei dem kein anderes Haus davor steht
    const zoom = wide ? 2 : 2.2, far = this.fit() / zoom * .85, free = (yaw: number) => Math.min(...this.houses.filter(x => x !== g).map(x => { const dx = x.position.x - g.position.x, dz = x.position.z - g.position.z, s = Math.sin(yaw), c = Math.cos(yaw), t = dx * s + dz * c; return t < .4 || t > far ? 9 : Math.abs(dx * c - dz * s); }));
    const turnBy = [.28, -.28, .55, -.55, .85, -.85, 1.1, -1.1].find(d => free(ry + d) > 2.3) ?? .28;
    // Haus von vorn zeigen und neben (quer) oder über (hoch) die Spieleliste rücken
    o.go({ x: g.position.x + Math.sin(ry) * .5, y: g.position.y + 1.1, z: g.position.z + Math.cos(ry) * .5, zoom, yaw: ry + turnBy, up: .62, shift: h === 'heim' ? [0, 0] : wide ? [.3, 0] : [0, .28] }); this.walk.go(g.position.x + Math.sin(ry) * 1.95, g.position.z + Math.cos(ry) * 1.95);
  }
  /** Abstand, bei dem das ganze Dorf im Bild ist. */
  private fit() { const a = this.cam.aspect, f = Math.tan(this.cam.fov * Math.PI / 360); return Math.max(7.6 * (a < 1 ? 1.03 : .98) / (f * a), 6.7 / f); }
  private tilt() { const p = this.el.parentElement!; return p.clientWidth / Math.max(1, p.clientHeight) < .8 ? 1.05 : .82; }
  turn(by: number) { this.orbit.turn(by); }
  /** Anflug nach dem Splash-Screen. */
  intro() { this.at = undefined; this.orbit.go({ x: 0, y: .6, z: .4, zoom: .74, yaw: Math.PI / 4 - 1.25, up: 1.25, shift: [0, 0] }); this.orbit.snap(); this.look(undefined); }
  /** Zurück zur Ausgangsansicht über das ganze Dorf. */
  home() { this.at = undefined; this.look(undefined); }
  private size() { const p = this.el.parentElement!, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.gl.setPixelRatio(this.ratio); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  private tap(cx: number, cy: number) {
    if (!this.running || this.at) return; const el = this.el, ray = new T.Raycaster(), r = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), this.cam);
    const figs = [...this.walk.pals, ...(this.walk.kid ? [this.walk.kid] : [])], hit = ray.intersectObjects([...this.houses, ...figs], true)[0]; let o: T.Object3D | null = hit?.object ?? null; while (o && !o.userData.k && !o.userData.G) o = o.parent;
    if (o?.userData.G) { o.userData.jump = 1; this.onPal(); return; } if (o) return this.onPick(o.userData.k); // Kinder zielen ungenau: nächstes Haus im Umkreis nehmen
    const v = new T.Vector3(); let best: T.Group | null = null, m = Math.min(r.width, r.height) * .085 * Math.min(1.6, this.orbit.zoom); for (const h of this.houses) { v.copy(h.position); v.y += 1; v.project(this.cam); const q = Math.hypot((v.x + 1) / 2 * r.width + r.left - cx, (1 - v.y) / 2 * r.height + r.top - cy); if (q < m) { m = q; best = h; } } if (best) return this.onPick(best.userData.k);
    // Auf den Boden getippt: Das Kind läuft hin
    const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -.3), new T.Vector3()); if (p && Math.hypot(p.x, p.z) < 8 && this.land.y(p.x, p.z) < .6) { this.walk.go(p.x, p.z); this.onStep(); }
  }
  onStep: () => void = () => {};
  /** Bildschirmposition eines Hauses, für Tests und Hinweise. */
  where(h: Spot) { const g = this.houses.find(o => o.userData.k === h)!, v = g.position.clone(); v.y += .9; v.project(this.cam); const r = this.el.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }
  start() { if (this.running) return; this.running = true; this.last = 0; this.raf = requestAnimationFrame(this.tick); }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
  private tick = (t: number) => {
    if (!this.running) return; this.raf = requestAnimationFrame(this.tick); const raw = this.last ? (t - this.last) / 1000 : .016; if (raw < .014) return; this.last = t; const dt = Math.min(.05, raw), s = t / 1000;
    // Schwächere Geräte: Auflösung stufenweise senken statt ruckeln
    this.slow = raw > .034 && raw < .5 ? this.slow + 1 : Math.max(0, this.slow - 1); if (this.slow > 45 && this.ratio > .9) { this.ratio = Math.max(.9, this.ratio * .8); this.slow = 0; this.size(); }
    if (this.water && !this.still) { this.water.scale.y = 1 + Math.sin(s * 5) * .05; this.water.rotation.y = s * .4; }
    if (this.night !== this.toNight) { const d = Math.min(.5, raw) / 5; this.night = this.toNight > this.night ? Math.min(1, this.night + d) : Math.max(0, this.night - d); this.light(); }
    
    for (const h of this.houses) if (h.userData.hop > 0) { const u = h.userData; u.hop = Math.max(0, u.hop - dt * 1.3); const k = Math.sin(u.hop * 12) * u.hop * .12; h.scale.set(1 - k * .6, 1 + k, 1 - k * .6); this.gl.shadowMap.needsUpdate = true; }
    this.walk.tick(s, dt, this.still);
    if (this.flies.visible && !this.still) { const a = this.flies.geometry.attributes.position as T.BufferAttribute; for (let i = 0; i < a.count; i++) { a.setY(i, a.getY(i) + Math.sin(s * 1.3 + i) * .003); a.setX(i, a.getX(i) + Math.cos(s * .7 + i * 2) * .004); } a.needsUpdate = true; }
    this.orbit.step(dt, this.cam, this.fit(), this.still); const D = this.orbit.D; const fog = this.scene.fog as T.Fog; fog.near = D + 13; fog.far = D + 34; this.cam.far = D + 60; this.cam.updateProjectionMatrix(); this.gl.render(this.scene, this.cam);
  };
  dispose() { this.stop(); this.ro.disconnect(); this.orbit.dispose(); this.scene.traverse(o => { if (o instanceof T.Mesh) o.geometry.dispose(); }); this.gl.dispose(); }
}
