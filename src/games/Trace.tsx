import { useMemo, useRef, useState, type ReactNode } from 'react';
import { img } from '../engine/registry';
import { sfx } from '../engine/audio';
import { useSize } from '../components/ui';
type Props = { id: string; strokes: string[]; vb?: [number, number]; tol: number; pen?: string; penSize?: number; thin?: boolean; /** 2 = breite Bahn, 1 = nur Punkte */ guide?: 1 | 2; children?: ReactNode; onDone: (lifts: number) => void };
const P = 10;
/** Tafel zum Nachfahren. Jedes neue Zeichen (id) beginnt mit frischer Kreide, die Tafel selbst bleibt stehen. */
export function Trace(p: Props) {
  const [ref, s] = useSize<HTMLDivElement>(), [vw, vh] = p.vb ?? [100, 140], W = vw + P * 2, H = vh + P * 2, h = Math.min(s.h, s.w * H / W);
  return <div className={`write fill center ${p.thin ? 'thin' : ''} g${p.guide ?? 2}`} ref={ref}><div className="slate" style={{ height: h, width: h * W / H }}><Chalk key={p.id} {...p} />{p.children}</div></div>;
}
/** Striche der Reihe nach, der Stift zeigt den Anfang. vb = Größe des Schreibfelds. */
function Chalk({ id, strokes, vb = [100, 140], tol, pen = 'i-stern-gelb', penSize = 22, guide = 2, onDone }: Props) {
  const [st, setSt] = useState(0), [at, setAt] = useState(0), svg = useRef<SVGSVGElement>(null), g = useRef({ down: false, pos: 0, st: 0, lifts: 0, last: null as [number, number] | null }).current, W = vb[0] + P * 2, H = vb[1] + P * 2;
  const pts = useMemo(() => strokes.map(p => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', p); const L = e.getTotalLength(), n = Math.max(1, Math.round(L / 4)); return [...Array(n + 1)].map((_, i) => { const q = e.getPointAtLength(L * i / n); return [q.x, q.y] as const; }); }), [id]); // eslint-disable-line
  const ok = st >= pts.length, way = pts[Math.min(st, pts.length - 1)], poly = (p: readonly (readonly [number, number])[]) => p.map(q => q.join()).join(' ');
  const go = (e: React.PointerEvent) => { const w = pts[g.st]; if (!g.down || !w) return; const b = svg.current!.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W - P, y = (e.clientY - b.top) / b.height * H - P; let k = g.pos; const [lx, ly] = g.last ?? [x, y], n = Math.ceil(Math.hypot(x - lx, y - ly) / 8) || 1; g.last = [x, y]; /* schnelle Finger: auch die Punkte zwischen zwei Meldungen zählen */ for (let q = 1; q <= n; q++) { const X = lx + (x - lx) * q / n, Y = ly + (y - ly) * q / n, end = Math.min(w.length, k + 9); for (let i = k; i < end; i++) if (Math.hypot(w[i][0] - X, w[i][1] - Y) < tol) k = i; } if (k === g.pos) return; if (Math.floor(k / 9) > Math.floor(g.pos / 9)) sfx.hop(Math.floor(k / 9) % 8); g.pos = k; setAt(k); if (k < w.length - 1) return; g.pos = 0; g.down = false; g.st++; setAt(0); setSt(g.st); if (g.st === pts.length) onDone(g.lifts); else sfx.drop(); };
  const a = way[Math.min(at, way.length - 1)], z = way[way.length - 1], nx = way[Math.min(way.length - 1, at + 3)];
  return <svg ref={svg} viewBox={`${-P} ${-P} ${W} ${H}`} data-trace={id} onPointerDown={e => { g.down = true; g.last = null; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* schon losgelassen */ } go(e); }} onPointerMove={go} onPointerUp={() => { if (g.down) g.lifts++; g.down = false; }} onPointerCancel={() => { g.down = false; }}>
    {guide === 2 && strokes.map((p, i) => <path key={i} d={p} className="lane" />)}{strokes.map((p, i) => <path key={'d' + i} d={p} className="dash" />)}{pts.map((p, i) => i < st && <polyline key={i} points={poly(p)} className="ink" />)}{!ok && at > 0 && <polyline points={poly(way.slice(0, at + 1))} className="ink" />}
    {!ok && <><circle cx={z[0]} cy={z[1]} r="4" className="goal" />{strokes.length > 1 && pts.map((p, i) => i > st && <circle key={'n' + i} cx={p[0][0]} cy={p[0][1]} r="3" className="later" />)}<image href={img(pen)} x={a[0] - penSize / 2} y={a[1] - penSize / 2} width={penSize} height={penSize} className="pen" transform={pen.startsWith('n-') && nx[0] < a[0] - 1 ? `translate(${a[0] * 2} 0) scale(-1 1)` : undefined} /></>}</svg>;
}
