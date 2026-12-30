// Lässt Kind und Kuscheltier durch die Welt laufen: weich, um Häuser herum, das Kuscheltier hinterher.
import * as T from 'three';
import { idle } from './kit.js';
import { kidIdle } from './kid.js';
export interface Ground { y: (x: number, z: number) => number; solid: [x: number, z: number, r: number][] }
const turn = (g: T.Object3D, to: number, k: number) => { const d = Math.atan2(Math.sin(to - g.rotation.y), Math.cos(to - g.rotation.y)); if (Math.abs(d) > .01) g.rotation.y += d * Math.min(1, k); };
export class Walkers {
  kid?: T.Group; pals: T.Group[] = []; private to?: T.Vector3; private then?: () => void; private stuck = 0;
  constructor(private ground: Ground, private speed = 2.7) {}
  /** Nächster freier Punkt: Ziele in einem Haus rutschen an dessen Rand. Sonst liefe die Figur ewig dagegen und zitterte. */
  private free(x: number, z: number, more = .08): [number, number] { for (let n = 0; n < 3; n++) for (const [a, b, r] of this.ground.solid) { const d = Math.hypot(x - a, z - b), R = r + more; if (d < R) { const q = d || 1, ux = d ? (x - a) / q : 0, uz = d ? (z - b) / q : 1; x = a + ux * R; z = b + uz * R; } } return [x, z]; }
  go(x: number, z: number, then?: () => void) { const [a, b] = this.free(x, z); this.to = new T.Vector3(a, 0, b); this.then = then; this.stuck = 0; }
  /** Setzt Kind und Kuscheltier sofort an eine Stelle, zum Beispiel auf eine andere Insel. */
  put(x: number, z: number) { const [a, b] = this.free(x, z); this.to = undefined; [this.kid, ...this.pals].forEach((g, i) => { if (!g) return; const [u, v] = i ? this.free(a - .8, b + .5) : [a, b]; g.position.set(u, this.ground.y(u, v) + .012, v); g.userData.go = false; }); }
  /** Ein Schritt. Hindernisse werden in einem Bogen umlaufen, die Richtung dreht sich dabei weich. */
  private step(g: T.Object3D, x: number, z: number, v: number, dt: number, stop: number) {
    const u = g.userData, dx = x - g.position.x, dz = z - g.position.z, l = Math.hypot(dx, dz); let moving = false;
    if (l > stop) {
      let vx = dx / l, vz = dz / l; for (const [a, b, r] of this.ground.solid) { const ox = g.position.x - a, oz = g.position.z - b, d = Math.hypot(ox, oz) || 1, near = r + .55; if (d > near || d > l + r) continue; const nx = ox / d, nz = oz / d, dot = vx * nx + vz * nz; if (dot >= 0) continue; const side = u.side ??= Math.sign(nx * vz - nz * vx) || 1, k = Math.min(1, (near - d) / .45); vx += (-nz * side - vx) * k; vz += (nx * side - vz) * k; const q = Math.hypot(vx, vz) || 1; vx /= q; vz /= q; }
      const s = Math.min(l - stop * .9, v * dt), px = g.position.x, pz = g.position.z, [nx, nz] = this.free(px + vx * s, pz + vz * s, 0); moving = Math.hypot(nx - px, nz - pz) > s * .2; g.position.x = nx; g.position.z = nz; if (moving) turn(g, Math.atan2(nx - px, nz - pz), dt * 8);
    } if (!moving || l < .6) u.side = undefined;
    const y = this.ground.y(g.position.x, g.position.z) + .012; if (Math.abs(y - g.position.y) > .002) g.position.y += (y - g.position.y) * Math.min(1, dt * 12); return moving;
  }
  tick(s: number, dt: number, still = false) {
    const k = this.kid; if (!k) return; let walking = false; if (this.to) { walking = this.step(k, this.to.x, this.to.z, this.speed, dt, .06); this.stuck += dt; if (!walking || this.stuck > 20) { this.to = undefined; const f = this.then; this.then = undefined; f?.(); } }
    if (!still || walking) kidIdle(k, s, dt, walking);
    // Das Kuscheltier läuft erst los, wenn es ein Stück entfernt ist, und bleibt dann ruhig stehen.
    this.pals.forEach((p, i) => { const a = k.rotation.y + Math.PI + (i ? -.75 : .75), gone = Math.hypot(p.position.x - k.position.x, p.position.z - k.position.z), u = p.userData; if (gone > 1.5) u.go = true; if (u.go) { const [x, z] = this.free(k.position.x + Math.sin(a) * .9, k.position.z + Math.cos(a) * .9); if (!this.step(p, x, z, this.speed * (gone > 2.4 ? 1.15 : .95), dt, .12) && !this.to) u.go = false; } const up = u.go ? Math.abs(Math.sin(s * 9 + i)) * .12 : 0; u.lift = (u.lift ?? 0) + (up - (u.lift ?? 0)) * Math.min(1, dt * 14); if (!u.go) turn(p, k.rotation.y, dt * 3); if (!still) idle(p, s, dt); });
  }
}
