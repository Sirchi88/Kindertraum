// Ab und zu taucht rund um die Insel ein Delfin oder ein Wal auf. Antippen macht einen Extrasprung oder eine große Fontäne.
import * as T from 'three';
import * as K from './kit.js';
import { wipe } from './stage';
export type Fish = 'delfin' | 'wal';
const SEA = -.42;
function dolphin(mat: T.Material) {
  const R = new T.Group(), b = new K.Bin(), c = 0x5f93ab, l = 0xe9f2ee; const P: [number, number, number, number][] = [[-.95, -.02, .07, .08], [-.6, .06, .2, .2], [-.15, .1, .3, .3], [.3, .08, .3, .3], [.65, .02, .22, .22], [.88, -.03, .13, .12]];
  const n = 44; for (let i = 0; i < n; i++) { const t = i / (n - 1) * (P.length - 1), k = Math.min(P.length - 2, Math.floor(t)), f = t - k, e = f * f * (3 - 2 * f), q = P[k].map((v, j) => v + (P[k + 1][j] - v) * (j ? e : f)); b.add(K.sph(4), c, { p: [0, q[1], q[0]], s: [q[2] * .92, q[3], .09], ao: .1 }); if (t > 1 && t < 4.6) b.add(K.sph(3), l, { p: [0, q[1] - q[3] * .28, q[0]], s: [q[2] * .78, q[3] * .78, .08], ao: 0 }); }
  b.add(K.lump(.9, 0, 1, 4), c, { p: [0, -.06, 1.05], s: [.075, .055, .2], ao: 0 }); b.add(K.lump(.9, 0, 1, 4), 0x4f8299, { p: [0, .47, -.02], s: [.035, .2, .15], r: [-.5, 0, 0], ao: 0 }); for (const q of [-1, 1]) { b.add(K.lump(.9, 0, 1, 4), 0x4f8299, { p: [q * .34, -.08, .32], s: [.2, .035, .1], r: [0, q * .5, -q * .5], ao: 0 }); b.add(K.lump(.9, 0, 1, 4), 0x4f8299, { p: [q * .17, -.02, -1.06], s: [.2, .03, .11], r: [0, -q * .5, 0], ao: 0 }); b.add(K.sph(3), 0x2a1d1a, { p: [q * .2, .06, .72], s: [.02, .035, .035], ao: 0 }); b.add(K.sph(2), 0xffffff, { p: [q * .215, .075, .735], s: .012, ao: 0 }); }
  R.add(b.build(mat, mat)); return R;
}
function whale(mat: T.Material) {
  const R = new T.Group(), b = new K.Bin(), c = 0x4f7f9c, l = 0xdfe9e6; b.add(K.lump(.9, .01, 2, 7), c, { p: [0, 0, .2], s: [1.05, .85, 1.5], ao: .15 }); b.add(K.lump(.9, .01, 2, 6), l, { p: [0, -.22, .35], s: [.95, .7, 1.42], ao: 0 }); b.add(K.tube([[0, .05, -1.05], [0, .15, -1.7], [0, .65, -2.2]], .34, 16), c, { ao: 0 }); for (const q of [-1, 1]) { b.add(K.lump(.9, 0, 1, 5), c, { p: [q * .42, .92, -2.32], s: [.48, .09, .27], r: [.4, -q * .5, q * .35], ao: 0 }); b.add(K.lump(.9, 0, 1, 5), 0x42708c, { p: [q * 1.05, -.2, .35], s: [.42, .09, .25], r: [0, q * .5, -q * .45], ao: 0 }); b.add(K.sph(4), 0xffffff, { p: [q * .83, .14, 1.05], s: [.08, .13, .12], ao: 0 }); b.add(K.sph(4), 0x2a1d1a, { p: [q * .88, .14, 1.1], s: [.06, .09, .08], ao: 0 }); b.add(K.sph(3), 0xee9c8c, { p: [q * .84, -.06, 1.12], s: [.06, .06, .1], ao: 0 }); }
  R.add(b.build(mat, mat)); const w = new K.Bin(); w.add(K.cyl(.1, .07, .8, 14), 0xe6f4f8, { p: [0, .4, 0], ao: 0 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; w.add(K.tube([[0, .75, 0], [Math.cos(a) * .3, 1.05, Math.sin(a) * .3], [Math.cos(a) * .55, .6, Math.sin(a) * .55]], .055, 10), 0xe6f4f8, { ao: 0 }); w.add(K.sph(3), 0xf4fbff, { p: [Math.cos(a) * .55, .55, Math.sin(a) * .55], s: .09, ao: 0 }); } const jet = w.build(mat, mat); jet.position.set(0, .8, .25); R.add(jet); R.userData.jet = jet; return R;
}
interface One { g: T.Group; kind: Fish; a: number; r: number; dir: number; at: number; len: number; joy: number; ring: T.Mesh }
export class SeaLife {
  list: One[] = []; private wait = 4; private n = Math.floor(Math.random() * 2);
  constructor(private scene: T.Scene, private mat: T.Material) {}
  /** a = Winkel um die Insel. Ohne Angabe irgendwo, wo die Kamera hinschaut. */
  send(kind: Fish, a: number) { const g = kind === 'wal' ? whale(this.mat) : dolphin(this.mat); g.scale.setScalar(kind === 'wal' ? 1.25 : 1.35); g.traverse(o => { o.castShadow = false; }); const ring = new T.Mesh(new T.RingGeometry(.7, 1, 40), new T.MeshBasicMaterial({ color: 0xf6fbf8, transparent: true, opacity: 0, depthWrite: false })); ring.rotation.x = -Math.PI / 2; this.scene.add(g, ring); this.list.push({ g, kind, a, r: kind === 'wal' ? 23 : 20.6, dir: Math.random() < .5 ? -1 : 1, at: 0, len: kind === 'wal' ? 9 : 5.4, joy: 0, ring }); }
  tick(dt: number, yaw: number) {
    this.wait -= dt; if (this.wait <= 0 && !this.list.length) { const k: Fish = this.n++ % 3 === 2 ? 'wal' : 'delfin'; this.send(k, yaw + (Math.random() < .6 ? 0 : Math.PI) + (Math.random() - .5) * .7); this.wait = 9 + Math.random() * 10; }
    for (const o of [...this.list]) {
      o.at += dt / o.len; if (o.at >= 1 && !o.joy) { this.scene.remove(o.g, o.ring); wipe(o.g); wipe(o.ring); this.list.splice(this.list.indexOf(o), 1); continue; } o.joy = Math.max(0, o.joy - dt); const t = Math.min(1, o.at);
      if (o.kind === 'delfin') { const hops = 3, p = (t * hops) % 1, w = o.a + o.dir * (t - .5) * .62, h = Math.sin(p * Math.PI), up = o.joy > 0 ? 1.7 : 1; o.g.position.set(Math.sin(w) * o.r, SEA - .75 + h * 2.1 * up, Math.cos(w) * o.r); o.g.rotation.set(-Math.cos(p * Math.PI) * .95, w + o.dir * Math.PI / 2, o.joy > 0 ? o.joy * 4.8 : 0, 'YXZ'); const q = p < .5 ? p : 1 - p; o.ring.scale.setScalar(.5 + q * 2.6); (o.ring.material as T.MeshBasicMaterial).opacity = Math.max(0, .75 - q * 2.4); o.ring.position.set(o.g.position.x, SEA + .04, o.g.position.z); }
      else { const w = o.a + o.dir * (t - .5) * .16, up = Math.min(1, t * 5, (1 - t) * 5), e = up * up * (3 - 2 * up); o.g.position.set(Math.sin(w) * o.r, SEA - 1.9 + e * 1.95 + Math.sin(t * 22) * .08, Math.cos(w) * o.r); o.g.rotation.set((1 - e) * .5 * (t < .5 ? -1 : 1), w + o.dir * Math.PI / 2 - o.dir * .55, 0, 'YXZ'); const j = o.g.userData.jet as T.Object3D, k = Math.max(o.joy > 0 ? 1.5 : 0, Math.max(0, Math.sin((t - .22) * 15)) * (t > .2 && t < .8 ? 1 : 0)); j.visible = k > .05; j.scale.set(.7 + k * .5, Math.max(.05, k * 1.25), .7 + k * .5); o.ring.scale.setScalar(1.9 + Math.sin(t * 22) * .1); (o.ring.material as T.MeshBasicMaterial).opacity = e * .4; o.ring.position.set(o.g.position.x, SEA + .04, o.g.position.z); }
    }
  }
  hit(cx: number, cy: number, cam: T.Camera, r: DOMRect): Fish | undefined { const v = new T.Vector3(); for (const o of this.list) { v.copy(o.g.position).project(cam); if (Math.hypot((v.x + 1) / 2 * r.width + r.left - cx, (1 - v.y) / 2 * r.height + r.top - cy) < Math.max(46, r.height * .07)) { o.joy = 1.3; return o.kind; } } return undefined; }
}
