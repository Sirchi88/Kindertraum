// Ab und zu huscht ein Tier durchs Dorf: Vögel ziehen vorbei, Fuchs, Hase und Igel laufen von Busch zu Busch. Antippen macht ein kleines Geräusch.
import * as T from 'three';
import { beast, type Beast } from './fauna.js';
import { wipe } from './stage';
export interface Field { y: (x: number, z: number) => number; solid: [x: number, z: number, r: number][]; trees: [x: number, z: number][] }
interface One { g: T.Group; kind: Beast; from: T.Vector3; to: T.Vector3; mid: T.Vector3; len: number; at: number; v: number; air: boolean; phase: number; joy: number }
const DAY: Beast[] = ['vogel', 'fuchs', 'vogel', 'hase', 'schmetterling', 'fuchs', 'vogel', 'igel'], EVE: Beast[] = ['eule', 'igel', 'fuchs', 'eule', 'hase'];
const R = 9.2;
export class Critters {
  list: One[] = []; private wait = 2.5; private n = Math.floor(Math.random() * 5);
  constructor(private scene: T.Scene, private mat: T.Material, private field: Field) {}
  /** Freier Weg quer durchs Dorf, der an Häusern und Bäumen vorbeiführt. */
  private route(): [T.Vector3, T.Vector3] { let best: [T.Vector3, T.Vector3] | undefined, few = 99; for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, b = a + 1.1 + Math.random() * 2.2, p = new T.Vector3(Math.cos(a) * R, 0, Math.sin(a) * R), q = new T.Vector3(Math.cos(b) * R, 0, Math.sin(b) * R), d = q.clone().sub(p), l = d.length(); d.divideScalar(l); const near = (x: number, z: number) => { const t = Math.max(0, Math.min(l, (x - p.x) * d.x + (z - p.z) * d.z)); return Math.hypot(p.x + d.x * t - x, p.z + d.z * t - z); }; if (this.field.solid.some(([x, z, r]) => near(x, z) < r + .35)) continue; const hits = this.field.trees.filter(([x, z]) => near(x, z) < .5).length; if (hits < few) { few = hits; best = [p, q]; if (!hits) break; } } return best ?? [new T.Vector3(-R, 0, 1), new T.Vector3(-2, 0, 9)]; }
  send(kind: Beast) {
    const air = ['vogel', 'eule', 'schmetterling'].includes(kind), flock = kind === 'vogel' ? 1 + Math.floor(Math.random() * 3) : 1, a = Math.random() * 6.283, tint = Math.floor(Math.random() * 4);
    for (let i = 0; i < flock; i++) {
      const g = beast(kind, this.mat, tint + i), off = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .9; let from: T.Vector3, to: T.Vector3, mid: T.Vector3; g.scale.setScalar(kind === 'vogel' ? 1.15 : air ? 1.2 : 1.25);
      if (air) { const far = kind === 'schmetterling' ? 6 : 15, h = kind === 'schmetterling' ? 1.5 : 3.4 + Math.random(); from = new T.Vector3(Math.cos(a) * far, h + 1.2, Math.sin(a) * far); to = new T.Vector3(Math.cos(a + 2.6) * far, h + 1.5, Math.sin(a + 2.6) * far); mid = new T.Vector3(Math.random() * 4 - 2, h - .5, Math.random() * 4 - 2); const s = new T.Vector3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(off); for (const v of [from, to, mid]) v.add(s); from.addScaledVector(from.clone().setY(0).normalize(), Math.abs(off)); }
      else { [from, to] = this.route(); mid = from.clone().lerp(to, .5); }
      this.scene.add(g); this.list.push({ g, kind, from, to, mid, len: from.distanceTo(mid) + mid.distanceTo(to), at: 0, v: { vogel: 3.6, eule: 2.6, schmetterling: 1.1, fuchs: 3.4, hase: 2.7, igel: .95 }[kind], air, phase: Math.random() * 9, joy: 0 });
    }
  }
  tick(s: number, dt: number, night: boolean) {
    this.wait -= dt; if (this.wait <= 0 && this.list.length < 4) { const l = night ? EVE : DAY; this.send(l[this.n++ % l.length]); this.wait = 6 + Math.random() * 8; }
    for (const o of [...this.list]) {
      o.at += o.v * (o.joy > 0 ? 1.7 : 1) * dt / o.len; if (o.at >= 1) { this.scene.remove(o.g); wipe(o.g); this.list.splice(this.list.indexOf(o), 1); continue; }
      const t = o.at, p = (k: number) => o.from.clone().multiplyScalar((1 - k) ** 2).addScaledVector(o.mid, 2 * k * (1 - k)).addScaledVector(o.to, k * k), q = p(t), d = p(Math.min(1, t + .01)).sub(q), u = o.g.userData; if (o.joy > 0) o.joy = Math.max(0, o.joy - dt);
      if (o.air) { if (o.kind === 'schmetterling') { q.y += Math.sin(s * 3 + o.phase) * .35; q.x += Math.sin(s * 1.7 + o.phase) * .5; } else q.y += Math.sin(s * 1.6 + o.phase) * .25; o.g.position.copy(q); u.G.rotation.z = o.joy > 0 ? (1.4 - o.joy) / 1.4 * 6.283 : Math.sin(s * 1.6 + o.phase) * .12; }
      else { const y = Math.max(0, this.field.y(q.x, q.z)); o.g.position.x = q.x; o.g.position.z = q.z; o.g.position.y += (Math.min(y, 1.2) + .02 - o.g.position.y) * Math.min(1, dt * 11); u.G.position.x = 0; }
      o.g.rotation.y = Math.atan2(d.x, d.z); u.run(s + o.phase); if (!o.air && o.joy > 0) u.G.position.y += Math.sin((1.4 - o.joy) / 1.4 * Math.PI) * .7;
      const k = Math.min(1, t * 14, (1 - t) * 14); u.G.scale.setScalar((u.base ??= u.G.scale.x) * Math.max(.02, k));
    }
  }
  /** Großzügig getroffen: Kinderfinger sind schneller als genau. */
  hit(cx: number, cy: number, cam: T.Camera, r: DOMRect): Beast | undefined { const v = new T.Vector3(); let best: One | undefined, m = Math.max(40, Math.min(r.width, r.height) * .085); for (const o of this.list) { v.copy(o.g.position); v.y += .3; v.project(cam); const d = Math.hypot((v.x + 1) / 2 * r.width + r.left - cx, (1 - v.y) / 2 * r.height + r.top - cy); if (d < m) { m = d; best = o; } } if (best) best.joy = 1.4; return best?.kind; }
  where() { return this.list.map(o => ({ kind: o.kind, at: o.at, p: o.g.position })); }
}
