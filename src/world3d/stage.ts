// Kleine 3D-Bühne mit demselben Licht wie im Dorf. Für den Figuren-Editor und das eigene Haus.
import * as T from 'three';
import { paint } from './kit.js';
import { Orbit, type OrbitOpts } from './orbit';
export class Stage {
  scene = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, .5, 160); gl: T.WebGLRenderer; mat = paint(); glow: T.MeshBasicMaterial; orbit: Orbit; sun = new T.DirectionalLight(); fit = () => 10; onTick: (s: number, dt: number) => void = () => {}; still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private raf = 0; private last = 0; private ro: ResizeObserver; private ratio = Math.min(devicePixelRatio, 2); private slow = 0; private dead = false;
  constructor(public el: HTMLCanvasElement, night: boolean, bg: number, opts: OrbitOpts, q = 7) {
    this.gl = new T.WebGLRenderer({ canvas: el, antialias: true }); Object.assign(this.gl.shadowMap, { enabled: true, type: T.PCFSoftShadowMap }); this.gl.toneMapping = T.ACESFilmicToneMapping; this.gl.toneMappingExposure = night ? 1.08 : .98; this.glow = new T.MeshBasicMaterial({ color: night ? 0xffc04a : 0xffe2a0, toneMapped: false });
    this.scene.background = new T.Color(bg); this.scene.add(new T.HemisphereLight(night ? 0xa8a8e0 : 0xfff2e0, night ? 0x6a5270 : 0xb8a2b4, night ? 1.6 : 2.1)); const d = this.sun; d.color.set(night ? 0xb9c0ff : 0xffe0b0); d.intensity = night ? 1.5 : 2.6; d.position.set(-4, 13, 9); d.castShadow = true; Object.assign(d.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 40 }); d.shadow.mapSize.set(1536, 1536); d.shadow.bias = -.0006; d.shadow.normalBias = .025; this.scene.add(d);
    this.orbit = new Orbit(el, opts); this.ro = new ResizeObserver(() => this.size()); this.ro.observe(el.parentElement!); this.size(); this.raf = requestAnimationFrame(this.tick);
  }
  private size() { const p = this.el.parentElement!, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; this.gl.setPixelRatio(this.ratio); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  private tick = (t: number) => { if (this.dead) return; this.raf = requestAnimationFrame(this.tick); if (document.hidden) { this.last = 0; return; } const raw = this.last ? (t - this.last) / 1000 : .016, dt = Math.min(.05, raw); this.last = t; this.slow = raw > .034 && raw < .5 ? this.slow + 1 : Math.max(0, this.slow - 1); if (this.slow > 45 && this.ratio > .9) { this.ratio = Math.max(.9, this.ratio * .8); this.slow = 0; this.size(); } this.orbit.step(dt, this.cam, this.fit(), this.still); this.onTick(t / 1000, dt); this.gl.render(this.scene, this.cam); };
  ray(x: number, y: number) { const r = this.el.getBoundingClientRect(), k = new T.Raycaster(); this.cam.updateMatrixWorld(); k.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2), this.cam); return k; }
  floor(x: number, y: number, h = 0) { return this.ray(x, y).ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -h), new T.Vector3()); }
  drop(o: T.Object3D) { this.scene.remove(o); wipe(o); }
  /** Foto der Bühne. */
  snap(size = 640) { const c = document.createElement('canvas'), g = this.gl.domElement, q = Math.min(g.width, g.height); c.width = c.height = size; this.gl.render(this.scene, this.cam); c.getContext('2d')!.drawImage(g, (g.width - q) / 2, (g.height - q) / 2, q, q, 0, 0, size, size); return c.toDataURL('image/jpeg', .85); }
  dispose() { this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.orbit.dispose(); wipe(this.scene); this.gl.dispose(); this.gl.forceContextLoss(); }
}
export const wipe = (o: T.Object3D) => o.traverse(m => { if (m instanceof T.Mesh) m.geometry.dispose(); });
