// Kamera zum Anfassen: ein Finger dreht und gleitet über die Welt, zwei Finger zoomen, drehen und schieben. Mit weichem Nachlauf.
import * as T from 'three';
export interface OrbitOpts { yaw?: number; up?: number; zoom?: [number, number]; roam?: number; glide?: boolean; /** Neigung beim Ziehen nach oben und unten, wenn der Drehpunkt fest bleibt */ tilt?: [number, number]; onTap?: (x: number, y: number) => void; /** true = der Finger gehört einem Gegenstand, die Kamera bleibt stehen */ grab?: (x: number, y: number) => boolean; onDrag?: (x: number, y: number) => void; onDrop?: () => void }
const near = (a: number, to: number) => to + Math.round((a - to) / (Math.PI * 2)) * Math.PI * 2;
export class Orbit {
  yaw: number; zoom = 1; up: number; focus = new T.Vector3(); shift = [0, 0]; toYaw: number; toZoom = 1; toUp: number; toFocus = new T.Vector3(); toShift = [0, 0]; D = 20; touched = false; enabled = true;
  private vy = 0; private vx = 0; private vz = 0; private P = new Map<number, { x: number; y: number }>(); private off: (() => void)[] = []; private far = 0; private held = false; private start = { x: 0, y: 0 }; private stamp = 0;
  constructor(private el: HTMLElement, public o: OrbitOpts = {}) {
    this.yaw = this.toYaw = o.yaw ?? Math.PI / 4; this.up = this.toUp = o.up ?? .82; el.style.touchAction = 'none'; const on = (t: EventTarget, k: string, f: (e: never) => void) => { t.addEventListener(k, f as unknown as EventListener, { passive: false }); this.off.push(() => t.removeEventListener(k, f as unknown as EventListener)); };
    on(el, 'pointerdown', (e: PointerEvent) => { if (!this.enabled || e.button > 0) return; try { el.setPointerCapture(e.pointerId); } catch { /* schon losgelassen */ } if (!this.P.size) { this.far = 0; this.start = { x: e.clientX, y: e.clientY }; this.held = !!o.grab?.(e.clientX, e.clientY); this.vx = this.vy = this.vz = 0; this.toYaw = this.yaw; } else if (this.held) return; this.P.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
    on(el, 'pointermove', (e: PointerEvent) => this.move(e)); const end = (e: PointerEvent) => { if (!this.P.delete(e.pointerId)) return; if (this.P.size) return; if (this.held) { this.held = false; if (this.far > 9) o.onDrop?.(); else o.onTap?.(e.clientX, e.clientY); } else if (this.far < 12 && e.type === 'pointerup') o.onTap?.(e.clientX, e.clientY); if (performance.now() - this.stamp > 90) this.vx = this.vy = this.vz = 0; };
    on(el, 'pointerup', end); on(el, 'pointercancel', end); on(el, 'wheel', (e: WheelEvent) => { if (!this.enabled) return; e.preventDefault(); this.scale(Math.exp(-e.deltaY * .0012)); });
  }
  private scale(k: number) { const [a, b] = this.o.zoom ?? [.8, 2.4]; this.toZoom = Math.min(b, Math.max(a, this.toZoom * k)); this.touched = true; }
  private pan(dx: number, dy: number) { const w = 2 * Math.tan(.2094) * this.D / Math.max(1, this.el.clientHeight), s = Math.sin(this.yaw), c = Math.cos(this.yaw), f = dy * w * 1.35, r = dx * w; this.toFocus.x += -s * f - c * r; this.toFocus.z += -c * f + s * r; this.limit(); }
  private limit() { const R = this.o.roam ?? 7, l = Math.hypot(this.toFocus.x, this.toFocus.z); if (l > R) { this.toFocus.x *= R / l; this.toFocus.z *= R / l; } }
  private move(e: PointerEvent) {
    const p = this.P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; this.far = Math.max(this.far, Math.hypot(e.clientX - this.start.x, e.clientY - this.start.y)); if (this.held) { p.x = e.clientX; p.y = e.clientY; if (this.far > 9) this.o.onDrag?.(e.clientX, e.clientY); return; } if (this.far < 9 && this.P.size < 2) return;
    const now = performance.now(), dt = Math.max(8, Math.min(60, now - this.stamp)); this.stamp = now;
    if (this.P.size === 1) { this.touched = true; const k = 3.6 / Math.max(320, Math.min(900, this.el.clientWidth)); this.toYaw -= dx * k; this.vy = this.vy * .6 - dx * k / dt * 1000 * .4; if (this.o.glide !== false) { this.pan(0, dy); this.vz = this.vz * .6 + dy / dt * 1000 * .4; } else { const [lo, hi] = this.o.tilt ?? [.12, 1.3]; this.toUp = Math.min(hi, Math.max(lo, this.toUp + dy * .004)); } p.x = e.clientX; p.y = e.clientY; return; }
    const q = [...this.P.entries()].find(([i]) => i !== e.pointerId)![1], a0 = Math.atan2(p.y - q.y, p.x - q.x), l0 = Math.hypot(p.x - q.x, p.y - q.y), a1 = Math.atan2(e.clientY - q.y, e.clientX - q.x), l1 = Math.hypot(e.clientX - q.x, e.clientY - q.y); this.far = 99; if (l0 > 20) { this.scale(l1 / l0); this.toYaw += Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)); } if (this.o.glide !== false) this.pan(dx / 2, dy / 2); p.x = e.clientX; p.y = e.clientY;
  }
  /** Fährt weich zu einer Ansicht. Beim Drehen wird immer der kürzere Weg genommen. */
  go(v: { x?: number; y?: number; z?: number; zoom?: number; yaw?: number; up?: number; shift?: [number, number] }) { this.vx = this.vy = this.vz = 0; if (v.x !== undefined) this.toFocus.set(v.x, v.y ?? this.toFocus.y, v.z ?? 0); if (v.zoom) this.toZoom = v.zoom; if (v.up) this.toUp = v.up; if (v.yaw !== undefined) { this.toYaw = v.yaw; this.yaw = near(this.yaw, v.yaw); } if (v.shift) this.toShift = v.shift; }
  turn(by: number) { this.toYaw += by; this.touched = true; }
  snap() { this.yaw = this.toYaw; this.zoom = this.toZoom; this.up = this.toUp; this.focus.copy(this.toFocus); this.shift = [...this.toShift]; }
  /** Setzt die Kamera. fit = Abstand, bei dem alles im Bild ist. */
  step(dt: number, cam: T.PerspectiveCamera, fit: number, still = false) {
    if (!this.P.size) { const f = Math.exp(-dt * 2.6); this.vy *= f; this.vz *= f; if (Math.abs(this.vy) > .01) this.toYaw += Math.max(-7, Math.min(7, this.vy)) * dt; if (Math.abs(this.vz) > 4) this.pan(0, Math.max(-2200, Math.min(2200, this.vz)) * dt); }
    const e = still ? 1 : 1 - Math.exp(-dt * (this.P.size ? 16 : 5)); this.yaw += (this.toYaw - this.yaw) * e; this.zoom += (this.toZoom - this.zoom) * e; this.up += (this.toUp - this.up) * e; this.focus.lerp(this.toFocus, e); this.shift = this.shift.map((s, i) => s + (this.toShift[i] - s) * e);
    const D = this.D = fit / this.zoom, n = Math.hypot(1, this.up); cam.position.set(this.focus.x + Math.sin(this.yaw) * D / n, this.focus.y + this.up * D / n, this.focus.z + Math.cos(this.yaw) * D / n); cam.lookAt(this.focus); const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; if (Math.abs(this.shift[0]) + Math.abs(this.shift[1]) > .001) cam.setViewOffset(w, h, this.shift[0] * w, this.shift[1] * h, w, h); else cam.clearViewOffset();
  }
  dispose() { this.off.forEach(f => f()); }
}
