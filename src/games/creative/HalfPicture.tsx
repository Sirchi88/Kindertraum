import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { setProfile } from '../../storage/state';
import { css, Icon, Round, shuffle, useSize, useTimers } from '../../components/ui';
import { COL, MOTIFS } from './motifs';
type Op = { t: 's'; c: string; w: number; e: boolean; p: [number, number][] } | { t: 'f'; i: number; c: string };
const NAMES: Record<string, string> = { rot: 'Rot', orange: 'Orange', gelb: 'Gelb', gruen: 'Grün', dunkelgruen: 'Dunkelgrün', blau: 'Blau', lila: 'Lila', rosa: 'Rosa', braun: 'Braun', beige: 'Beige', dunkel: 'Dunkelbraun', weiss: 'Weiß' }, WIDTHS = [12, 26, 52], INK = '#5a3a2a', LINE = 7;
const stroke = (x: CanvasRenderingContext2D, o: Op & { t: 's' }, from = 0) => { // weiche Linie durch die Mittelpunkte
  x.globalCompositeOperation = o.e ? 'destination-out' : 'source-over'; x.strokeStyle = x.fillStyle = o.c; x.lineWidth = o.w; x.lineCap = x.lineJoin = 'round'; const p = o.p;
  if (p.length === 1) { x.beginPath(); x.arc(p[0][0], p[0][1], o.w / 2, 0, 7); x.fill(); return; } const m = (i: number): [number, number] => [(p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2];
  x.beginPath(); const s = Math.max(1, from); x.moveTo(...(s === 1 ? p[0] : m(s - 1))); for (let i = s; i < p.length; i++) { if (i === 1) x.lineTo(...m(1)); else x.quadraticCurveTo(p[i - 1][0], p[i - 1][1], ...m(i)); } x.lineTo(...p[p.length - 1]); x.stroke();
};
export default function HalfPicture({ level, onDone, profile, progress }: GameProps) {
  const [motif] = useState(() => { const pool = MOTIFS.filter(m => m.min <= level), last = profile.skills.halbebilder?.played ?? 0; return level < 3 ? pool[last % pool.length] : shuffle(pool)[0]; });
  const [ops, setOps] = useState<Op[]>([]), [color, setColor] = useState<string>(motif.shapes[0].f), [w, setW] = useState(level < 3 ? 2 : 1), [tool, setTool] = useState<'pen' | 'bucket' | 'rubber'>('pen'), [peek, setPeek] = useState(false), [done, setDone] = useState<string>();
  const [ref, s] = useSize<HTMLDivElement>(), cv = useRef<HTMLCanvasElement>(null), live = useRef<(Op & { t: 's' }) | null>(null), later = useTimers(), size = Math.floor(Math.min(s.w, s.h)), paths = useMemo(() => motif.shapes.map(x => new Path2D(x.d)), [motif]);
  const fills = useMemo(() => { const f: Record<number, string> = {}; for (const o of ops) if (o.t === 'f') f[o.i] = o.c; return f; }, [ops]);
  useEffect(() => { const c = cv.current; if (!c) return; const x = c.getContext('2d')!; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.scale(c.width / 400, c.height / 800); for (const o of ops) if (o.t === 's') stroke(x, o); x.globalCompositeOperation = 'source-over'; }, [ops, size]);
  const pos = (e: { clientX: number; clientY: number }): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 400, (e.clientY - r.top) / r.height * 800]; };
  const down = (e: React.PointerEvent) => {
    if (done || live.current || !e.isPrimary) return; e.preventDefault(); const p = pos(e);
    if (tool === 'bucket') { const x = document.createElement('canvas').getContext('2d')!; for (let i = paths.length - 1; i >= 0; i--) if (!motif.shapes[i].line && x.isPointInPath(paths[i], ...p)) { sfx.drop(); setOps(o => [...o, { t: 'f', i, c: color }]); return; } sfx.soft(); return; }
    cv.current!.setPointerCapture(e.pointerId); live.current = { t: 's', c: color, w: WIDTHS[w] * (tool === 'rubber' ? 1.6 : 1), e: tool === 'rubber', p: [p] }; stroke(cv.current!.getContext('2d')!, live.current);
  };
  const move = (e: React.PointerEvent) => { const l = live.current; if (!l) return; const ev = e.nativeEvent.getCoalescedEvents?.() ?? [], n = l.p.length; for (const q of ev.length ? ev : [e]) { const p = pos(q), z = l.p[l.p.length - 1]; if (Math.hypot(p[0] - z[0], p[1] - z[1]) > 2) l.p.push(p); } if (l.p.length > n) stroke(cv.current!.getContext('2d')!, l, n); };
  const up = () => { const l = live.current; if (!l) return; live.current = null; setOps(o => [...o, l]); };
  const finish = () => {
    if (!ops.some(o => o.t === 'f' || !o.e)) { say('Schau mal, hier fehlt noch etwas. Mal die andere Hälfte dazu.'); sfx.soft(); return; }
    const c = document.createElement('canvas'); c.width = c.height = 640; const x = c.getContext('2d')!; x.scale(.8, .8); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 800, 800); x.lineJoin = x.lineCap = 'round'; x.lineWidth = LINE; x.strokeStyle = INK;
    x.save(); x.translate(400, 0); x.save(); x.beginPath(); x.rect(0, 0, 400, 800); x.clip(); paths.forEach((p, i) => { if (fills[i]) { x.fillStyle = fills[i]; x.fill(p); x.stroke(p); } }); x.drawImage(cv.current!, 0, 0, 400, 800); x.restore();
    x.scale(-1, 1); paths.forEach((p, i) => { const q = motif.shapes[i]; if (q.line) { x.strokeStyle = q.f; x.lineWidth = 11; x.stroke(p); x.lineWidth = LINE; x.strokeStyle = INK; } else { x.fillStyle = q.f; x.fill(p); x.stroke(p); } }); x.restore();
    const url = c.toDataURL('image/jpeg', .82); setDone(url); setProfile(profile.id, p => ({ pictures: [url, ...p.pictures].slice(0, 24) })); progress(1, 1); sfx.win(); say(`Fertig ist ${motif.name}! Den hast du ganz toll gemalt.`.replace(/Den hast/, 'Das hast')); later(() => onDone({ mistakes: 0 }), 3200);
  };
  const guide = level === 1 ? { o: .75, dash: '', tint: .2 } : level === 2 ? { o: .6, dash: '14 16', tint: .1 } : level === 3 ? { o: .45, dash: '3 22', tint: 0 } : { o: 0, dash: '', tint: 0 }, show = guide.o > 0 || peek;
  return <div className={`draw fill ${done ? 'finished' : ''}`}><div className="easel" ref={ref}><div className="paper" style={{ width: size, height: size }}>
    {done ? <img className="alive" src={done} alt={motif.name} /> : <>
      <svg viewBox="0 0 800 800" className="under"><g transform="translate(400 0)">{motif.shapes.map((q, i) => fills[i] ? <path key={i} d={q.d} fill={fills[i]} stroke={INK} strokeWidth={LINE} strokeLinejoin="round" /> : guide.tint > 0 && !q.line ? <path key={i} d={q.d} fill={q.f} opacity={guide.tint} /> : null)}</g></svg>
      <canvas ref={cv} width={Math.max(2, Math.round(size * 1))} height={Math.max(2, Math.round(size * 2))} style={{ cursor: 'crosshair' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Malfläche für die fehlende Hälfte" />
      <svg viewBox="0 0 800 800" className="over" strokeLinejoin="round" strokeLinecap="round"><g transform="translate(400 0) scale(-1 1)">{motif.shapes.map((q, i) => <path key={i} d={q.d} fill={q.line ? 'none' : q.f} stroke={q.line ? q.f : INK} strokeWidth={q.line ? 11 : LINE} />)}</g>
        {show && <g transform="translate(400 0)" opacity={peek ? .55 : guide.o}>{motif.shapes.map((q, i) => <path key={i} d={q.d} fill="none" stroke="#a5866c" strokeWidth={6} strokeDasharray={peek ? '10 14' : guide.dash} />)}</g>}<path d="M400 20V780" stroke="#cbb08e" strokeWidth="4" strokeDasharray="2 14" /></svg></>}
  </div></div>
    {!done && <div className="kit"><div className="colors">{Object.entries(COL).map(([k, c]) => <button type="button" key={k} data-col={k} aria-label={NAMES[k]} aria-pressed={color === c && tool !== 'rubber'} style={css({ '--c': c })} onClick={() => { sfx.pick(); setColor(c); if (tool === 'rubber') setTool('pen'); }} />)}</div>
      <div className="tools"><Round icon="pen" label="Stift" on={tool === 'pen'} onClick={() => setTool('pen')} />{level <= 3 && <Round icon="bucket" label="Farbeimer" on={tool === 'bucket'} onClick={() => setTool('bucket')} />}<Round icon="rubber" label="Radierer" on={tool === 'rubber'} onClick={() => setTool('rubber')} />
        <span className="widths">{WIDTHS.map((v, i) => <button type="button" key={v} aria-label={['Dünn', 'Mittel', 'Dick'][i]} aria-pressed={w === i} onClick={() => { sfx.tap(); setW(i); }}><i style={{ width: 10 + i * 9, height: 10 + i * 9, background: color }} /></button>)}</span>
        {level > 3 && <Round icon="eye" label="Hilfe zeigen" on={peek} onClick={() => { setPeek(true); later(() => setPeek(false), 4000); }} />}<Round icon="undo" label="Zurücknehmen" disabled={!ops.length} onClick={() => setOps(o => o.slice(0, -1))} /><Round icon="trash" label="Neu anfangen" disabled={!ops.length} onClick={() => setOps([])} /><button type="button" className="big done" onClick={finish}><Icon n="check" />Fertig</button></div></div>}
  </div>;
}
