import { useRef, useState } from 'react';
import { img } from '../../engine/registry';
import { sfx } from '../../engine/audio';
import { css } from '../../components/ui';
export interface Spot { x: number; y: number }
/** Rubbeln: Das Werkzeug folgt dem Finger und lässt Flecken nach und nach verschwinden. Koordinaten in Prozent der Figur. */
export function Rub({ tool, spots, kind, onClean, onAll }: { tool: string; spots: Spot[]; kind: 'dreck' | 'zahn' | 'kratzer'; onClean?: (n: number) => void; onAll: () => void }) {
  const [life, setLife] = useState(() => spots.map(() => 1)), now = useRef(life), box = useRef<HTMLDivElement>(null), [foam, setFoam] = useState<(Spot & { id: number })[]>([]), last = useRef<[number, number]>([0, 0]), [at, setAt] = useState<[number, number]>(), ended = useRef(false);
  const go = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100, d = Math.hypot(x - last.current[0], y - last.current[1]); setAt([x, y]); if (d < 3) return; last.current = [x, y]; let hit = false; const was = now.current, l = was.map((v, i) => { if (v <= 0 || Math.hypot(spots[i].x - x, spots[i].y - y) > 17) return v; hit = true; return Math.max(0, v - .17); }); if (!hit) return; now.current = l; setLife(l); setFoam(f => [...f.slice(-14), { x: x + Math.random() * 12 - 6, y: y + Math.random() * 12 - 6, id: performance.now() + Math.random() }]); const gone = l.filter(v => v <= 0).length; if (gone > was.filter(v => v <= 0).length) { sfx.hop(gone); onClean?.(gone); } if (gone === l.length && !ended.current) { ended.current = true; onAll(); } };
  return <div className={`rub ${kind}`} ref={box} onPointerDown={e => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* schon losgelassen */ } go(e); }} onPointerMove={e => { if (e.buttons || e.pointerType !== 'mouse') go(e); }} onPointerUp={() => setAt(undefined)} onPointerCancel={() => setAt(undefined)}>
    {spots.map((s, i) => <i key={i} className="spot" style={css({ left: s.x + '%', top: s.y + '%', opacity: life[i] })} />)}{foam.map(f => <i key={f.id} className="foam" style={{ left: f.x + '%', top: f.y + '%' }} />)}<img src={img('p-' + tool)} alt="" draggable={false} className={`tool ${at ? 'on' : ''}`} style={at ? { left: at[0] + '%', top: at[1] + '%' } : undefined} /></div>;
}
