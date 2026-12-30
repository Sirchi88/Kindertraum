import { useEffect, useRef, type PointerEvent as PE } from 'react';
import { img } from '../engine/registry';
import { useSize } from '../components/ui';
import { pic, ready, useFrame } from './grand/kit';
export interface View { x: CanvasRenderingContext2D; w: number; h: number; dt: number; t: number }
export interface Pt { x: number; y: number }
/** Zeichenfläche für Spiele, die in jedem Bild neu gemalt werden. Alle Maße in Bildschirmpunkten. probe liefert den Tests den Spielstand. */
export function Board({ draw, down, move, up, label, probe, className = '' }: { draw: (v: View) => void; down?: (p: Pt, w: number, h: number) => void; move?: (p: Pt, w: number, h: number) => void; up?: (p: Pt, w: number, h: number) => void; label: string; probe?: () => unknown; className?: string }) {
  const [box, s] = useSize<HTMLDivElement>(), cv = useRef<HTMLCanvasElement>(null), on = useRef<number | null>(null), q = Math.min(2, globalThis.devicePixelRatio || 1);
  useEffect(() => { (cv.current as unknown as { probe?: () => unknown }).probe = probe; });
  useFrame((dt, t) => { const c = cv.current, x = c?.getContext('2d'); if (!c || !x || !s.w) return; if (c.width !== Math.round(s.w * q) || c.height !== Math.round(s.h * q)) { c.width = Math.round(s.w * q); c.height = Math.round(s.h * q); } x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, s.w, s.h); x.lineCap = x.lineJoin = 'round'; draw({ x, w: s.w, h: s.h, dt, t }); });
  const at = (e: PE): Pt => { const r = cv.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }, end = (e: PE) => { if (on.current !== e.pointerId) return; on.current = null; up?.(at(e), s.w, s.h); };
  return <div className={`board ${className}`} ref={box}><canvas ref={cv} role="img" aria-label={label} onPointerDown={e => { if (on.current !== null || e.button > 0) return; on.current = e.pointerId; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* schon losgelassen */ } down?.(at(e), s.w, s.h); }} onPointerMove={e => { if (on.current === e.pointerId) move?.(at(e), s.w, s.h); }} onPointerUp={end} onPointerCancel={end} /></div>;
}
/** Lädt Bilder vor, die erst später im Spiel auftauchen. */
export const warm = (keys: string[]) => { for (const k of keys) pic(img(k)); };
/** Zeichnet ein fertiges Bild mittig an (cx, cy), w breit. */
export function stamp(x: CanvasRenderingContext2D, key: string, cx: number, cy: number, w: number, rot = 0, alpha = 1, flipY = 1) { const i = pic(key.includes('/') || key.startsWith('data:') ? key : img(key)); if (!ready(i)) return; const h = w * i.naturalHeight / i.naturalWidth; x.save(); x.globalAlpha *= alpha; x.translate(cx, cy); if (rot) x.rotate(rot); if (flipY < 0) x.scale(1, -1); x.drawImage(i, -w / 2, -h / 2, w, h); x.restore(); }
export const shade = (x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry = rx * .35, a = .2) => { x.fillStyle = `rgba(90,55,30,${a})`; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); };
export interface Bit { x: number; y: number; vx: number; vy: number; r: number; c: string; life: number }
/** Kleine Teilchen: Sand, Spritzer, Funken. */
export const burst = (l: Bit[], x: number, y: number, n: number, c: string | string[], v = 160, r = 4) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = (.3 + Math.random() * .7) * v; l.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k - v * .6, r: r * (.6 + Math.random() * .8), c: typeof c === 'string' ? c : c[i % c.length], life: 1 }); } if (l.length > 260) l.splice(0, l.length - 260); };
export const bits = (l: Bit[], x: CanvasRenderingContext2D, dt: number, g = 520) => { for (let i = l.length - 1; i >= 0; i--) { const b = l[i]; b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt * 1.5; if (b.life <= 0) { l.splice(i, 1); continue; } x.globalAlpha = Math.min(1, b.life * 2); x.fillStyle = b.c; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); } x.globalAlpha = 1; };
export const far = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
