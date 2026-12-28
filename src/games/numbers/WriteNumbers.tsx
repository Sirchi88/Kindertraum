import { useEffect, useMemo, useRef, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { NUM, say, sfx } from '../../engine/audio';
import { shuffle, useSize, useTimers } from '../../components/ui';
import { STROKES } from './digits';
const POOL = [[1, 2, 3], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6, 7], [2, 3, 4, 5, 6, 7, 8, 9], [0, 2, 3, 4, 5, 6, 7, 8, 9]], TOL = [24, 21, 18, 16, 14];
export default function WriteNumbers({ level, onDone, progress }: GameProps) {
  const [nums] = useState(() => shuffle(POOL[level - 1]).slice(0, 3)), [r, setR] = useState(0), [st, setSt] = useState(0), [at, setAt] = useState(0), [ok, setOk] = useState(false), [ref, s] = useSize<HTMLDivElement>(), svg = useRef<SVGSVGElement>(null), down = useRef(false), pos = useRef(0), lifts = useRef(0), later = useTimers(), d = nums[r], strokes = STROKES[d];
  const pts = useMemo(() => strokes.map(p => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', p); const L = e.getTotalLength(), n = Math.round(L / 4); return [...Array(n + 1)].map((_, i) => { const q = e.getPointAtLength(L * i / n); return [q.x, q.y] as const; }); }), [d]), way = pts[st] ?? pts[pts.length - 1], poly = (p: readonly (readonly [number, number])[]) => p.map(q => q.join()).join(' ');
  useEffect(() => { if (r) say(`Und jetzt die ${NUM[d]}. Fang beim Stern an.`); }, [r]);
  const go = (e: React.PointerEvent) => { if (!down.current || ok) return; const b = svg.current!.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 120 - 10, y = (e.clientY - b.top) / b.height * 160 - 10; let k = pos.current; for (let i = k; i < Math.min(way.length, k + 9); i++) if (Math.hypot(way[i][0] - x, way[i][1] - y) < TOL[level - 1]) k = i; if (k === pos.current) return; if (Math.floor(k / 9) > Math.floor(pos.current / 9)) sfx.hop(Math.floor(k / 9) % 8); pos.current = k; setAt(k);
    if (k < way.length - 1) return; pos.current = 0; setAt(0); down.current = false; if (st + 1 < strokes.length) { sfx.drop(); setSt(st + 1); return; } setSt(strokes.length); setOk(true); sfx.win(); say(`${NUM[d]}! Toll geschrieben.`); progress(r + 1, 3); later(() => { if (r + 1 === 3) onDone({ mistakes: Math.max(0, Math.floor(lifts.current / 3) - 1) }); else { setR(r + 1); setSt(0); setOk(false); } }, 2300); };
  const h = Math.min(s.h, s.w * 1.33);
  return <div className="write fill center" ref={ref}><div className="slate" style={{ height: h, width: h * .75 }}><svg ref={svg} viewBox="-10 -10 120 160" data-digit={d} onPointerDown={e => { down.current = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* schon losgelassen */ } go(e); }} onPointerMove={go} onPointerUp={() => { if (down.current) lifts.current++; down.current = false; }} onPointerCancel={() => { down.current = false; }}>
    {strokes.map((p, i) => <path key={i} d={p} className="lane" />)}{strokes.map((p, i) => <path key={'d' + i} d={p} className="dash" />)}{pts.map((p, i) => i < st && <polyline key={i} points={poly(p)} className="ink" />)}{!ok && at > 0 && <polyline points={poly(way.slice(0, at + 1))} className="ink" />}
    {!ok && <><circle cx={way[way.length - 1][0]} cy={way[way.length - 1][1]} r="4" className="goal" /><image href={img('i-stern-gelb')} x={way[at][0] - 11} y={way[at][1] - 11} width="22" height="22" className="pen" /></>}</svg>
    <span className={`many ${ok ? 'show' : ''}`}>{[...Array(d)].map((_, i) => <img key={i} src={img('p-apfel')} alt="" />)}</span></div></div>;
}
