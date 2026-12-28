import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { setProfile } from '../../storage/state';
import { Icon, Round, useSize, useTimers } from '../../components/ui';
import { Palette } from './Palette';
type Pen = 'pen' | 'brush' | 'crayon' | 'rainbow' | 'rubber'; interface Stroke { t: Pen; c: string; w: number; p: [number, number][] }
const WIDTHS = [12, 28, 60], PAPER = '#fffaf0', PX = 1000;
const PENS: [Pen, string][] = [['pen', 'Stift'], ['brush', 'Pinsel'], ['crayon', 'Wachsmalstift'], ['rainbow', 'Regenbogen'], ['rubber', 'Radierer']];
const grain = (c: string) => { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d')!; x.fillStyle = c; let s = 7; for (let i = 0; i < 128 * 128; i++) { s = (s * 16807) % 2147483647; if (s % 100 < 72) x.fillRect(i % 128, Math.floor(i / 128), 1.5, 1.5); } return k; };
function paint(x: CanvasRenderingContext2D, s: Stroke) {
  x.save(); x.lineCap = x.lineJoin = 'round'; x.lineWidth = s.w * (s.t === 'rubber' ? 1.5 : 1); const c = s.t === 'rubber' ? PAPER : s.c; x.strokeStyle = c; const p = s.p.length === 1 ? [s.p[0], [s.p[0][0] + .1, s.p[0][1]] as [number, number]] : s.p;
  if (s.t === 'crayon') x.strokeStyle = x.createPattern(grain(c), 'repeat')!; if (s.t === 'brush') { x.globalAlpha = .55; x.shadowColor = c; x.shadowBlur = s.w * .35; }
  const mid = (i: number): [number, number] => [(p[i][0] + p[i - 1][0]) / 2, (p[i][1] + p[i - 1][1]) / 2];
  if (s.t === 'rainbow') { let len = 0; for (let i = 1; i < p.length; i++) { len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); x.strokeStyle = `hsl(${len * .5 % 360} 52% 64%)`; x.beginPath(); x.moveTo(...(i === 1 ? p[0] : mid(i - 1))); x.quadraticCurveTo(...p[i - 1], ...mid(i)); x.stroke(); } }
  else { x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length; i++) x.quadraticCurveTo(...p[i - 1], ...mid(i)); x.lineTo(...p[p.length - 1]); x.stroke(); } x.restore();
}
export default function FreeDraw({ profile, onDone }: GameProps) {
  const [ops, setOps] = useState<Stroke[]>([]), [pen, setPen] = useState<Pen>('brush'), [color, setColor] = useState('#5b98c4'), [w, setW] = useState(1), [done, setDone] = useState<string>(), [ref, s] = useSize<HTMLDivElement>(), base = useRef<HTMLCanvasElement>(null), top = useRef<HTMLCanvasElement>(null), live = useRef<Stroke | null>(null), drawn = useRef<Stroke[]>([]), later = useTimers(), size = Math.floor(Math.min(s.w, s.h));
  const clear = (c: HTMLCanvasElement | null) => c?.getContext('2d')!.clearRect(0, 0, PX, PX);
  useEffect(() => { const c = base.current; if (!c) return; const x = c.getContext('2d')!, more = ops.length > drawn.current.length && drawn.current.every((o, i) => o === ops[i]); if (!more) clear(c); for (const o of more ? ops.slice(drawn.current.length) : ops) paint(x, o); drawn.current = ops; clear(top.current); }, [ops]);
  const pos = (e: { clientX: number; clientY: number }): [number, number] => { const r = top.current!.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * PX, (e.clientY - r.top) / r.height * PX]; }, show = () => { clear(top.current); if (live.current) paint(top.current!.getContext('2d')!, live.current); };
  const down = (e: React.PointerEvent) => { if (done || live.current || !e.isPrimary) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* schon losgelassen */ } live.current = { t: pen, c: color, w: WIDTHS[w], p: [pos(e)] }; show(); };
  const move = (e: React.PointerEvent) => { const l = live.current; if (!l) return; const ev = e.nativeEvent.getCoalescedEvents?.() ?? []; for (const q of ev.length ? ev : [e]) { const p = pos(q), z = l.p[l.p.length - 1]; if (Math.hypot(p[0] - z[0], p[1] - z[1]) > 3) l.p.push(p); } show(); };
  const up = () => { const l = live.current; if (!l) return; live.current = null; setOps(o => [...o, l]); };
  const finish = () => { if (!ops.some(o => o.t !== 'rubber')) { say('Mal zuerst etwas. Einen Strich, einen Kreis, was du magst!'); sfx.soft(); return; } const c = document.createElement('canvas'); c.width = c.height = 640; const x = c.getContext('2d')!; x.fillStyle = PAPER; x.fillRect(0, 0, 640, 640); x.drawImage(base.current!, 0, 0, 640, 640); const url = c.toDataURL('image/jpeg', .82); setDone(url); setProfile(profile.id, p => ({ pictures: [url, ...p.pictures].slice(0, 24) })); sfx.win(); say('Was für ein tolles Bild! Es hängt jetzt in deiner Galerie.'); later(() => onDone({ mistakes: 0 }), 3000); };
  return <div className={`draw free fill ${done ? 'finished' : ''}`}><div className="easel" ref={ref}><div className="paper" style={{ width: size, height: size }}>{done ? <img className="alive" src={done} alt="Dein Bild" /> : <><canvas ref={base} width={PX} height={PX} /><canvas ref={top} width={PX} height={PX} className="live" aria-label="Malfläche" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} /></>}</div></div>
    {!done && <div className="kit"><Palette color={pen === 'rubber' || pen === 'rainbow' ? '' : color} pick={c => { setColor(c); if (pen === 'rubber' || pen === 'rainbow') setPen('pen'); }} /><div className="tools">{PENS.map(([k, n]) => <Round key={k} icon={k} label={n} on={pen === k} onClick={() => { setPen(k); say(n); }} />)}</div>
      <div className="tools"><span className="widths">{WIDTHS.map((v, i) => <button type="button" key={v} aria-label={['Dünn', 'Mittel', 'Dick'][i]} aria-pressed={w === i} onClick={() => { sfx.tap(); setW(i); }}><i style={{ width: 10 + i * 9, height: 10 + i * 9, background: color }} /></button>)}</span><Round icon="undo" label="Zurücknehmen" disabled={!ops.length} onClick={() => setOps(o => o.slice(0, -1))} /><Round icon="trash" label="Neu anfangen" disabled={!ops.length} onClick={() => setOps([])} /><button type="button" className="big done" onClick={finish}><Icon n="check" />Fertig</button></div></div>}</div>;
}
