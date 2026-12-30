import { useEffect, useRef } from 'react';
import { img } from '../../engine/registry';
import type { Elder } from '../../world3d/elders.js';
/** Ruft f bei jedem Bild auf. dt in Sekunden, nach Pausen begrenzt. */
export function useFrame(f: (dt: number, t: number) => void) { const r = useRef(f); r.current = f; useEffect(() => { let id = 0, last = 0; const k = (t: number) => { id = requestAnimationFrame(k); const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; r.current(dt, t / 1000); }; id = requestAnimationFrame(k); return () => cancelAnimationFrame(id); }, []); }
/** Großeltern, Luna oder Malik als Bild. */
export const Folk = ({ who, mood = '', className = '' }: { who: Elder | 'luna' | 'malik'; mood?: '' | '-wink' | '-jubel'; className?: string }) => <img className={`folk ${className}`} src={img(`e-${who}${mood}`)} alt="" draggable={false} />;
const pics = new Map<string, HTMLImageElement>();
/** Bild für Zeichenflächen, wird nur einmal geladen. */
export const pic = (url: string) => { let i = pics.get(url); if (!i) { i = new Image(); i.src = url; pics.set(url, i); } return i; };
export const ready = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;
export const pickOne = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
