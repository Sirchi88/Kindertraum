import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from 'react';
import { img } from '../engine/registry';
import { sfx } from '../engine/audio';
import type { BuddyKind, Outfit, Profile } from '../storage/state';
const P: Record<string, ReactNode> = {
  back: <path d="M15 4 7 12l8 8" />, next: <path d="m9 4 8 8-8 8" />, home: <path d="M4 11.5 12 4l8 7.5M6.5 10v9.5h11V10M10.5 19v-5h3v5" />, voice: <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />,
  again: <path d="M19 12a7 7 0 1 1-2.2-5.1M19.5 3.5v4.4h-4.4" />, check: <path d="m5 12.5 5 5L19.5 7" />, undo: <path d="M8 5 4 9l4 4M4.5 9H14a5 5 0 0 1 0 10H9" />, trash: <path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7" />, gear: <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M5.6 18.4l2.2-2.2M16.2 7.8l2.2-2.2" />,
  pen: <path d="m5 19 1-4.5L16 4.5l3.5 3.5L9.5 18 5 19ZM14 6.5 17.5 10" />, bucket: <path d="m5 12 7-7 7 7-6.5 6.5a1.5 1.5 0 0 1-2 0ZM5 12h14M9.5 3.5l3 3M20 15.5c1 1.5 1.5 2.3 1.5 3a1.5 1.5 0 0 1-3 0c0-.7.5-1.5 1.5-3Z" />, rubber: <path d="M9 19 4 14l9.5-9.500L20 11l-8 8H9ZM8.500 9.500 15 16M12 19h8" />, eye: <path d="M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6ZM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5Z" />,
  brush: <path d="M19.500 4.500 11 13M8.500 12.500c2 0 3.500 1.500 3.500 3.500 0 3-3 4-7 3.500 1.500-1 .5-2.500 1-4.500.3-1.500 1.300-2.500 2.500-2.500Z" />, crayon: <path d="M8 20h8V10l-2.500-6h-3L8 10ZM8 12.500h8M8 17h8" />, rainbow: <path d="M3 18a9 9 0 0 1 18 0M6.500 18a5.500 5.500 0 0 1 11 0M10 18a2 2 0 0 1 4 0" />,
  face: <path d="M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17ZM9 10v1M15 10v1M8.500 14.500a4.500 4.500 0 0 0 7 0" />, comb: <path d="M4 8.500A3.500 3.500 0 0 1 7.500 5h9A3.500 3.500 0 0 1 20 8.500V11H4ZM6 11v8M10 11v8M14 11v8M18 11v8" />, brow: <path d="M4 10c3.500-4.500 11-5 16-1.500M7 16.500a5.500 5.500 0 0 1 10 0" />, shirt: <path d="M8.500 4 3.500 7l2 4.500L8 10.500V20h8v-9.500l2.500 1L20.500 7l-5-3a3.500 3.500 0 0 1-7 0Z" />, pants: <path d="M7 4h10l1.500 16H14l-2-10-2 10H5.500Z" />, sock: <path d="M9 3.500h7V13l-6 6.500a3.300 3.300 0 0 1-5-4.500L9 12ZM9 7h7" />, shoe: <path d="M3.500 18.500v-9c2 1.500 4 1.500 5.500 0l5 4.500 4.500.800a2.500 2.500 0 0 1 2 2.500v1.200ZM11 12l-1.500 1.500" />, bow: <path d="M12 12 5 7.500v9ZM12 12l7-4.500v9ZM12 9.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400Z" />,
  dice: <path d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3ZM8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" />, spin: <path d="M20 12c0 2.500-3.600 4.500-8 4.500S4 14.500 4 12s3.600-4.500 8-4.500c2 0 3.800.4 5.200 1.100M17.800 4.500v4.300h-4.300" />, roller: <path d="M5 4.500h12v5H5ZM17 7h3v5h-8v3M10.500 15h3v5.500h-3Z" />, tree: <path d="M12 3.500a5 5 0 0 0-5 5.500 4 4 0 0 0 1.500 7.500h7A4 4 0 0 0 17 9a5 5 0 0 0-5-5.500ZM12 11v9.500" />, bed: <path d="M4 5v14M4 15.500h16V19M20 15.500V13a3 3 0 0 0-3-3H9.500v5.500M7 12.300h.01" />,
  rec: <circle cx="12" cy="12" r="6" fill="currentColor" />, stop: <rect x="7" y="7" width="10" height="10" rx="1.500" fill="currentColor" />, play: <path d="M8 5.500v13l10.500-6.500Z" fill="currentColor" />, moon: <path d="M19 14.500A8 8 0 0 1 9.500 5a8 8 0 1 0 9.500 9.500Z" />, sun: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" />
};
export const Icon = ({ n }: { n: keyof typeof P | string }) => <svg viewBox="0 0 24 24" className="ic" aria-hidden="true">{P[n]}</svg>;
export const Round = ({ icon, label, onClick, tone = '', on, disabled }: { icon: string; label: string; onClick: () => void; tone?: string; on?: boolean; disabled?: boolean }) =>
  <button type="button" className={`round ${tone}`} aria-label={label} aria-pressed={on} disabled={disabled} onClick={() => { sfx.tap(); onClick(); }}><Icon n={icon} /></button>;
export const Buddy = ({ kind, outfit, className = '', style }: { kind: BuddyKind; outfit?: Outfit; className?: string; style?: CSSProperties }) =>
  <span className={`buddy ${className}`} style={style}><img src={img('b-' + kind)} alt="" draggable={false} />{outfit && (['hals', 'augen', 'kopf'] as const).map(s => outfit[s] && <img key={s} src={img(`o-${kind}-${outfit[s]}`)} alt="" draggable={false} />)}</span>;
/** Das Kind selbst, so wie es sich im Editor gestaltet hat. kopf = runder Ausschnitt fürs Schild. */
export const Kid = ({ profile, className = '', head = false }: { profile: Profile; className?: string; head?: boolean }) => <span className={`${head ? 'head' : 'kid'} ${className}`}><img src={profile.face ?? img('k-' + profile.id)} alt="" draggable={false} /></span>;
export const Helper = ({ profile, i = 0, className = '' }: { profile: Profile; i?: 0 | 1; className?: string }) => <Buddy kind={profile.buddies[i]} outfit={profile.outfits[profile.buddies[i]]} className={`idle ${className}`} />;
/** Größe eines Elements, für Layouts die in jede Bildschirmform passen müssen. */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null), [s, set] = useState({ w: 0, h: 0 });
  useEffect(() => { const el = ref.current!; const f = () => set(o => o.w === el.clientWidth && o.h === el.clientHeight ? o : { w: el.clientWidth, h: el.clientHeight }); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  return [ref, s] as const;
}
/** Ziehen mit Finger, Stift oder Maus. onDrop bekommt die Mitte des Elements in Bildschirmkoordinaten und ob es nur ein Tipp war. */
export function startDrag(e: PE<HTMLElement>, o: { onStart?: () => void; onDrop: (x: number, y: number, tap: boolean, back: () => void) => void; lift?: number }) {
  if (e.button > 0 || !e.isPrimary) return; const el = e.currentTarget, id = e.pointerId, x0 = e.clientX, y0 = e.clientY; e.preventDefault(); try { el.setPointerCapture(id); } catch { /* Zeiger schon losgelassen */ }
  let far = 0; el.style.transition = 'none'; el.classList.add('drag'); o.onStart?.();
  const move = (m: PointerEvent) => { if (m.pointerId !== id) return; const dx = m.clientX - x0, dy = m.clientY - y0; far = Math.max(far, Math.hypot(dx, dy)); el.style.translate = `${dx}px ${dy}px`; el.style.scale = String(o.lift ?? 1.1); };
  const back = () => { el.style.transition = 'translate .35s cubic-bezier(.3,1.4,.5,1), scale .2s'; el.style.translate = ''; el.style.scale = ''; };
  const end = (m: PointerEvent) => { if (m.pointerId !== id) return; el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); const s = el.style.scale; el.style.scale = ''; const r = el.getBoundingClientRect(); el.style.scale = s; el.classList.remove('drag'); if (m.type === 'pointercancel') return back(); o.onDrop(r.left + r.width / 2, r.top + r.height / 2, far < 9, back); };
  el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
export const shuffle = <T,>(a: readonly T[], rnd = Math.random): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const useTimers = () => { const t = useRef<number[]>([]); useEffect(() => () => t.current.forEach(clearTimeout), []); return (f: () => void, ms: number) => { t.current.push(window.setTimeout(f, ms)); }; };
export const css = (o: Record<string, string | number>) => o as CSSProperties;
/** Spalten und Kästchengröße, bei denen n Dinge möglichst groß in w × h passen. */
export function fitGrid(n: number, w: number, h: number, max = 999) { let cols = 1, size = 0; for (let c = 1; c <= n; c++) { const s = Math.min(w / c, h / Math.ceil(n / c)); if (s > size) { size = s; cols = c; } } return { cols, size: Math.floor(Math.min(size, max)) }; }
