import { useMemo, useState } from 'react';
import type { GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { setProfile } from '../../storage/state';
import { Icon, Round, useSize, useTimers } from '../../components/ui';
import { MOTIFS, type Motif } from './motifs';
import { Palette } from './Palette';
const INK = '#5a3a2a';
interface Region { id: string; d: string; side: 1 | -1 | 0; line?: string }
/** Flächen, die an der Mittellinie beginnen, sind über beide Hälften eine Fläche. Die übrigen lassen sich links und rechts verschieden ausmalen. */
export const regions = (m: Motif): Region[] => m.shapes.flatMap((s, i): Region[] => s.line ? [{ id: i + 'l', d: s.d, side: 0, line: s.f }] : s.d.startsWith('M0 ') ? [{ id: String(i), d: s.d, side: 0 }] : [{ id: i + 'a', d: s.d, side: 1 }, { id: i + 'b', d: s.d, side: -1 }]);
const at = (side: number) => `translate(400 0)${side < 0 ? ' scale(-1 1)' : ''}`;
const Art = ({ m, fill = {}, tap }: { m: Motif; fill?: Record<string, string>; tap?: (id: string) => void }) => <svg viewBox="0 0 800 800" strokeLinejoin="round" strokeLinecap="round"><rect width="800" height="800" fill={fill.bg ?? '#fffaf0'} onPointerDown={() => tap?.('bg')} />
  {regions(m).map(r => <g key={r.id} data-r={r.line ? undefined : r.id} fill={r.line ? 'none' : fill[r.id] ?? '#fffaf0'} stroke={r.line ? INK : INK} strokeWidth={r.line ? 11 : 9} onPointerDown={r.line ? undefined : () => tap?.(r.id)} style={r.line ? { pointerEvents: 'none' } : undefined}>{(r.side ? [r.side] : [1, -1]).map(s => <path key={s} d={r.d} transform={at(s)} />)}</g>)}</svg>;
export default function Coloring({ profile, onDone, progress }: GameProps) {
  const [m, setM] = useState<Motif>(), [ops, setOps] = useState<[string, string][]>([]), [color, setColor] = useState('#cf5440'), [done, setDone] = useState<string>(), [ref, s] = useSize<HTMLDivElement>(), later = useTimers(), size = Math.floor(Math.min(s.w, s.h)), fill = useMemo(() => Object.fromEntries(ops), [ops]);
  const open = (x: Motif) => { sfx.drop(); setM(x); setOps([]); say(`${x.name[0].toUpperCase() + x.name.slice(1)}! Welche Farben nimmst du?`); };
  const tap = (id: string) => { sfx.hop(ops.length % 8); const n: [string, string][] = [...ops, [id, color]]; setOps(n); const all = regions(m!).filter(r => !r.line); progress(all.filter(r => n.some(o => o[0] === r.id)).length, all.length); };
  const finish = () => { if (!ops.length) { say('Tippe auf eine Farbe und dann auf das Bild.'); sfx.soft(); return; } const c = document.createElement('canvas'); c.width = c.height = 640; const x = c.getContext('2d')!; x.scale(.8, .8); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = INK; x.fillStyle = fill.bg ?? '#fffaf0'; x.fillRect(0, 0, 800, 800);
    for (const r of regions(m!)) { x.lineWidth = r.line ? 11 : 9; for (const q of r.side ? [r.side] : [1, -1]) { x.save(); x.translate(400, 0); x.scale(q, 1); const p = new Path2D(r.d); if (!r.line) { x.fillStyle = fill[r.id] ?? '#fffaf0'; x.fill(p); } x.stroke(p); x.restore(); } }
    const url = c.toDataURL('image/jpeg', .82); setDone(url); setProfile(profile.id, p => ({ pictures: [url, ...p.pictures].slice(0, 24) })); sfx.win(); say('Wie schön bunt! Das Bild hängt jetzt in deiner Galerie.'); later(() => onDone({ mistakes: 0 }), 3000); };
  return <div className={`draw fill ${done ? 'finished' : ''}`}><div className="easel" ref={ref}>{!m ? <div className="books">{MOTIFS.map(x => <button type="button" key={x.id} data-motif={x.id} aria-label={x.name} onClick={() => open(x)}><Art m={x} /></button>)}</div> : <div className="paper tint" style={{ width: size, height: size }}>{done ? <img className="alive" src={done} alt={m.name} /> : <Art m={m} fill={fill} tap={tap} />}</div>}</div>
    {m && !done && <div className="kit"><Palette color={color} pick={setColor} /><div className="tools"><Round icon="back" label="Anderes Bild" onClick={() => { setM(undefined); progress(0, 0); }} /><Round icon="undo" label="Zurücknehmen" disabled={!ops.length} onClick={() => setOps(o => o.slice(0, -1))} /><Round icon="trash" label="Neu anfangen" disabled={!ops.length} onClick={() => setOps([])} /><button type="button" className="big done" onClick={finish}><Icon n="check" />Fertig</button></div></div>}</div>;
}
