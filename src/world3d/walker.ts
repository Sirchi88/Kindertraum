// Lässt Kind und Kuscheltiere durch die Welt laufen: weich, ohne durch Häuser zu gehen, die Kuscheltiere hinterher.
import * as T from 'three';
import { idle } from './kit.js';
import { kidIdle } from './kid.js';
export interface Ground { y: (x: number, z: number) => number; solid: [x: number, z: number, r: number][] }
const turn = (g: T.Object3D, to: number, k: number) => { const d = Math.atan2(Math.sin(to - g.rotation.y), Math.cos(to - g.rotation.y)); g.rotation.y += d * Math.min(1, k); };
export class Walkers {
  kid?: T.Group; pals: T.Group[] = []; private to?: T.Vector3; private then?: () => void; private stuck = 0;
  constructor(private ground: Ground, private speed = 2.7) {}
  go(x: number, z: number, then?: () => void) { this.to = new T.Vector3(x, 0, z); this.then = then; this.stuck = 0; }
  private step(g: T.Object3D, x: number, z: number, v: number, dt: number, stop: number) {
    let dx = x - g.position.x, dz = z - g.position.z; const l = Math.hypot(dx, dz); let moving = false; if (l > stop) { const s = Math.min(l - stop, v * dt); dx /= l; dz /= l; let nx = g.position.x + dx * s, nz = g.position.z + dz * s; for (const [a, b, r] of this.ground.solid) { const ox = nx - a, oz = nz - b, d = Math.hypot(ox, oz); if (d < r) { const side = Math.sign(ox * dz - oz * dx) || 1, px = ox / (d || 1), pz = oz / (d || 1); nx = a + px * r + pz * side * -s * .9 * -1; nz = b + pz * r - px * side * s * .9; } } moving = Math.hypot(nx - g.position.x, nz - g.position.z) > s * .15; turn(g, Math.atan2(nx - g.position.x, nz - g.position.z), dt * 9); g.position.x = nx; g.position.z = nz; }
    const y = this.ground.y(g.position.x, g.position.z) + .012; g.position.y += (y - g.position.y) * Math.min(1, dt * 12); return moving ? l : -1;
  }
  tick(s: number, dt: number, still = false) {
    const k = this.kid; if (!k) return; let walking = false; if (this.to) { const l = this.step(k, this.to.x, this.to.z, this.speed, dt, .06); walking = l >= 0; this.stuck += dt; if (l < 0 || this.stuck > 14) { this.to = undefined; const f = this.then; this.then = undefined; f?.(); } }
    if (!still || walking) kidIdle(k, s, dt, walking); this.pals.forEach((p, i) => { const a = k.rotation.y + Math.PI + (i ? -.75 : .75), d = this.to ? .85 : .95, l = this.step(p, k.position.x + Math.sin(a) * d, k.position.z + Math.cos(a) * d, this.speed * .95, dt, this.to ? .1 : .45); p.userData.lift = l >= 0 ? Math.abs(Math.sin(s * 9 + i)) * .12 : 0; if (l < 0) turn(p, k.rotation.y, dt * 3); if (!still) idle(p, s, dt); });
  }
}
