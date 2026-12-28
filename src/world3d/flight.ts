// Der Begrüßungsflug: Ein großer Vogel trägt beide Kinder über das Dorf, die Kamera fliegt hinterher und steigt am Ende zur Übersicht auf.
import * as T from 'three';
import * as K from './kit.js';
import { greatBird } from './fauna.js';
import { kid } from './kid.js';
import { wipe } from './stage';
import type { Look } from './look';
const V = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
const PATH = new T.CatmullRomCurve3([V(-21, 10.5, -10), V(-16, 7, -8.2), V(-10.6, 5.2, -6.6), V(-4.6, 4.1, -3.7), V(.6, 3.6, -1.7), V(6.4, 3.9, -1.9), V(11.6, 4.7, -1.8), V(15, 5.4, 1.8), V(13, 5.7, 6.6), V(8, 5.6, 8.2), V(2.2, 5.6, 4.6), V(-4, 7, -2), V(-12, 10.5, -11), V(-20, 14, -20)]);
export const FLIGHT = 8.2; const LEAVE = 5.9; // Sekunden: ganzer Flug, Beginn des Aufstiegs
const ease = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export class Flight {
  t = 0; private bird: T.Group; private clouds: T.Group; private kids: T.Group[]; private from = new T.Vector3(); private look = new T.Quaternion(); private eye = new T.Vector3(); private aim = new T.Vector3(); private roll = 0; private left = false; private fov0 = 24;
  constructor(private scene: T.Scene, mat: T.Material, looks: Look[]) {
    this.bird = greatBird(mat); this.bird.scale.setScalar(1.05); const G = this.bird.userData.G as T.Group;
    this.kids = looks.map((l, i) => { const k = kid(l, mat, mat); k.scale.setScalar(.62); k.position.set(0, .19, i ? -.4 : .1); k.userData.legs.forEach((g: T.Group, j: number) => { g.rotation.x = -1.15; g.rotation.z = j ? .85 : -.85; }); k.traverse(o => { o.castShadow = false; }); G.add(k); return k; });
    const b = new K.Bin(), R = K.rng(5); for (const [x, y, z, s] of [[-17, 6.2, -5.6, 1.3], [-14.6, 8.6, -11.6, 1.5], [-13.4, 4.4, -11.2, 1.1], [9, 8.4, -6.6, 1.3], [21, 10, 9, 1.5], [-1, 9.4, -8, 1.5], [7, 8.7, 3.4, 1]]) for (let i = 0; i < 6; i++) { const r = s * (.55 + R() * .35); b.add(K.sph(4), 0xffffff, { p: [x + (i - 2.5) * s * .5, y + R() * .35 * s, z + (R() - .5) * s * .8], s: [r, r * .72, r * .8], ao: .05 }); }
    const fluff = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: 0xb8c8d6, emissiveIntensity: .5 }); this.clouds = b.build(fluff, fluff); this.clouds.traverse(o => { o.castShadow = o.receiveShadow = false; }); scene.add(this.bird, this.clouds); this.place(0);
  }
  /** 0 = Himmel des Fluges, 1 = gewohnte Dorfstimmung */
  get calm() { return ease((this.t - LEAVE + .3) / 2.2); }
  get done() { return this.t >= FLIGHT; }
  skip() { if (this.t < LEAVE) { this.t = LEAVE; } }
  private u(t: number) { return Math.min(1, .015 + t / 9.4); }
  private place(t: number) { const u = this.u(t), p = PATH.getPointAt(u), q = PATH.getPointAt(Math.min(1, u + .012)), d = q.clone().sub(p), r = PATH.getPointAt(Math.min(1, u + .05)).sub(q); this.bird.position.copy(p); this.bird.position.y += Math.sin(t * 4.6) * .08; const yaw = Math.atan2(d.x, d.z), next = Math.atan2(r.x, r.z), bend = Math.atan2(Math.sin(next - yaw), Math.cos(next - yaw)); this.roll += (-bend * 1.5 - this.roll) * .08; this.bird.rotation.set(0, yaw, 0, 'YXZ'); this.bird.userData.G.rotation.set(-Math.atan2(d.y, Math.hypot(d.x, d.z)) * .7, 0, Math.max(-.6, Math.min(.6, this.roll)), 'YXZ'); return { p, d: d.normalize() }; }
  /** Setzt die Kamera. orbit = Kameraposition der Übersicht, in die der Flug mündet. */
  step(dt: number, cam: T.PerspectiveCamera, tall: boolean) {
    this.t += dt; const t = this.t, home = cam.position.clone(), rest = cam.quaternion.clone(); this.bird.userData.run(t * (t % 2.6 > 1.7 ? .55 : 1.15)); const { p, d } = this.place(t);
    this.kids.forEach((k, i) => { const a = k.userData.arms, up = ease((t - 1.4 - i * .5) * 2) * (1 - ease((t - 3.4 - i * .5) * 2)) + ease((t - 4.4) * 2); a[0].rotation.z = -.5 - up * 1.9 - Math.sin(t * 7 + i) * .14 * up; a[1].rotation.z = .5 + up * 1.9 + Math.sin(t * 7 + i) * .14 * up; k.userData.head.rotation.y = Math.sin(t * 1.3 + i * 2) * .45; });
    if (t < LEAVE) { // Unterwegs schwenkt die Kamera einmal nach vorn, damit man die Gesichter sieht
      const front = ease((t - 2.1) / 1.3) * (1 - ease((t - 4.1) / 1.3)), back = (tall ? 6.4 : 5.6) + front * (tall ? 1.6 : .4), turn = front * 2.55 + Math.sin(t * .75 + .6) * .25 * (1 - front), h = new T.Vector3(d.x, 0, d.z).normalize(), want = p.clone().addScaledVector(h, -Math.cos(turn) * back).addScaledVector(V(h.z, 0, -h.x), Math.sin(turn) * back); want.y = p.y + (tall ? 2.5 : 1.9) - front * (tall ? 1.2 : 1); const aim = p.clone().addScaledVector(d, 2.2 * (1 - front)); aim.y -= (tall ? 1 : .55) * (1 - front) - front * .35; const k = 1 - Math.exp(-dt * 20); if (t < .2) { this.eye.copy(want); this.aim.copy(aim); } this.eye.lerp(want, k); this.aim.lerp(aim, k); cam.position.copy(this.eye); cam.lookAt(this.aim); cam.fov = tall ? 58 : 42; this.from.copy(cam.position); this.look.copy(cam.quaternion); this.fov0 = cam.fov; this.left = true; }
    else { if (!this.left) { this.from.copy(p).addScaledVector(d, -5).y += 2; const m = new T.Matrix4().lookAt(this.from, p, V(0, 1, 0)); this.look.setFromRotationMatrix(m); this.fov0 = tall ? 58 : 42; this.left = true; } const e = ease((t - LEAVE) / (FLIGHT - LEAVE)); cam.position.lerpVectors(this.from, home, e); cam.position.y += Math.sin(e * Math.PI) * 3; cam.quaternion.slerpQuaternions(this.look, rest, ease(e * 1.1)); cam.fov = 2 * Math.atan(Math.tan(this.fov0 * Math.PI / 360) + (Math.tan(24 * Math.PI / 360) - Math.tan(this.fov0 * Math.PI / 360)) * e) * 180 / Math.PI; }
    const c = 1 - ease((t - LEAVE) / 1.4); this.clouds.visible = c > .02; this.clouds.scale.setScalar(1); this.clouds.position.y = (1 - c) * 9;
  }
  end() { this.scene.remove(this.bird, this.clouds); wipe(this.bird); wipe(this.clouds); }
}
