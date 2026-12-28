import { useRef, useState, type ReactNode } from 'react';
import { css, fitGrid, startDrag, useSize } from './ui';
import { sfx } from '../engine/audio';
export interface Item { id: string; to: string; scale?: number }
interface Props { items: Item[]; targets: string[]; split?: number; maxItem?: number; maxTarget?: number; className?: string; /** Ziele und Dinge möglichst in einer Reihe */ row?: boolean; label: (i: Item) => string;
  item: (i: Item) => ReactNode; target: (id: string, inside: Item[]) => ReactNode; onPlace: (i: Item, count: number, misses: number) => void; onMiss: (i: Item, times: number) => void; onTap?: (i: Item) => void }
/** Grundgerüst für „zieh es an seinen Platz“: oben Ziele, unten Dinge. Falsches gleitet sanft zurück, nach zwei Versuchen winkt das richtige Ziel. */
export function Place(p: Props) {
  const [done, setDone] = useState<number[]>([]), [misses, setMisses] = useState(0), [fails, setFails] = useState<Record<number, number>>({}), [hint, setHint] = useState<string>(), [top, st] = useSize<HTMLDivElement>(), [low, sl] = useSize<HTMLDivElement>(), refs = useRef<Record<string, HTMLDivElement | null>>({});
  const grid = (n: number, s: { w: number; h: number }, max: number) => p.row && s.w / n > 96 ? { cols: n, size: Math.floor(Math.min(s.w / n, s.h, max)) } : fitGrid(n, s.w, s.h, max), T = grid(p.targets.length, st, p.maxTarget ?? 230), I = grid(p.items.length, sl, p.maxItem ?? 150);
  const drop = (k: number, x: number, y: number, tap: boolean, back: () => void) => {
    const it = p.items[k]; if (tap) { back(); p.onTap?.(it); return; } let best: string | undefined, d = Infinity; for (const id of p.targets) { const r = refs.current[id]?.getBoundingClientRect(); if (!r) continue; const q = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2); if (q < d && q < Math.max(r.width, r.height) * .72) { d = q; best = id; } }
    if (!best) return back(); if (best === it.to) { const l = [...done, k]; setDone(l); setHint(undefined); sfx.drop(); p.onPlace(it, l.length, misses); return; }
    back(); sfx.soft(); const f = (fails[k] ?? 0) + 1; setFails({ ...fails, [k]: f }); setMisses(misses + 1); if (f > 1) setHint(it.to); p.onMiss(it, f);
  };
  return <div className={`place fill ${p.className ?? ''}`} style={css({ '--split': p.split ?? .55 })}>
    <div className="targets" ref={top} style={css({ gridTemplateColumns: `repeat(${T.cols},${T.size}px)`, gridAutoRows: T.size + 'px' })}>{T.size > 0 && p.targets.map(id => <div key={id} data-target={id} ref={e => { refs.current[id] = e; }} className={`target ${hint === id ? 'hint' : ''}`}>{p.target(id, p.items.filter((x, k) => done.includes(k) && x.to === id))}</div>)}</div>
    <div className="supply" ref={low} style={css({ gridTemplateColumns: `repeat(${I.cols},${I.size}px)`, gridAutoRows: I.size + 'px' })}>{I.size > 0 && p.items.map((it, k) => done.includes(k) ? <span key={k} /> : <div key={k} role="img" aria-label={p.label(it)} data-to={it.to} className="give" style={css({ '--q': it.scale ?? 1 })} onPointerDown={e => startDrag(e, { lift: 1.12, onStart: sfx.pick, onDrop: (x, y, t, b) => drop(k, x, y, t, b) })}>{p.item(it)}</div>)}</div>
  </div>;
}
