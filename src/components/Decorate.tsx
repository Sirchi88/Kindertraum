import { useEffect, useRef, useState, type ReactNode, type Ref, useImperativeHandle } from 'react';
import { Home, type Room } from '../world3d/home';
import { CLOTH } from '../world3d/look';
import { giftImg, GIFT_NAMES, giftName, MAX_PIECES } from '../engine/rewards';
import { img } from '../engine/registry';
import { say, sfx } from '../engine/audio';
import type { Placed, Profile, Style } from '../storage/state';
import { css, Round } from './ui';
/** Stücke, die immer gleich aussehen und deshalb keine Farbwahl brauchen. */
const PLAIN = ['teddy', 'staffelei', 'wandlicht', 'teich', 'baum', 'apfelbaum', 'busch', 'beet', ...Object.keys(GIFT_NAMES)], WALL = ['bild', 'uhr', 'girlande', 'wandlicht'];
export const pieceName = (k: string) => giftName(k).replace(/^(eine[nm]?|ein) (kleine )?/, '').replace(/^./, c => c.toUpperCase());
interface Props { ref?: Ref<Home>; room: Room; night: boolean; style: Style; profile: Profile; list: Placed[]; save: (f: (l: Placed[]) => Placed[]) => void; pieces: string[]; gift?: string; /** ersetzt die Auswahl unten, z. B. durch Wandfarben */ panel?: ReactNode; onSelect?: () => void; children?: ReactNode }
/** Einrichten mit dem Finger: 3D-Raum oben, Sachen und Farben unten (quer: daneben). */
export function Decorate({ ref, room, night, style, profile, list, save, pieces, gift, panel, onSelect, children }: Props) {
  const cv = useRef<HTMLCanvasElement>(null), h = useRef<Home | null>(null), [sel, setSel] = useState<number>(), [no3d, setNo] = useState(false), fresh = useRef(gift), cur = list.find(p => p.id === sel), S = useRef({ save, list, onSelect }); S.current = { save, list, onSelect };
  const change = (o: Partial<Placed>) => { sfx.tap(); save(l => l.map(p => p.id === sel ? { ...p, ...o } : p)); }; useImperativeHandle(ref, () => h.current!, [room, night]);
  const add = (k: string) => { const v = h.current, l = S.current.list; if (!v) return; if (l.length >= MAX_PIECES) { say('Jetzt ist es hier richtig voll. Räum erst etwas weg.'); return; } const id = Math.max(0, ...l.map(p => p.id)) + 1, at = v.spot(k); sfx.drop(); S.current.save(q => [...q, { id, k, ...at, c: k === 'zaun' ? 9 : id * 5 % CLOTH.length }]); v.select(id); };
  useEffect(() => { let v: Home; try { v = h.current = new Home(cv.current!, night, room, style, profile.look, [profile.buddy]); } catch { setNo(true); return; } (window as unknown as { heim?: Home }).heim = v; v.onSelect = id => { setSel(id); S.current.onSelect?.(); if (id !== undefined) sfx.pick(); }; v.onMove = p => { sfx.drop(); S.current.save(l => l.map(q => q.id === p.id ? p : q)); }; v.onTouch = sfx.pick; v.set(S.current.list); if (fresh.current) { const k = fresh.current; fresh.current = undefined; add(k); } return () => { v.dispose(); h.current = null; }; }, [room, night]); // eslint-disable-line
  useEffect(() => { h.current?.set(list); }, [list]); useEffect(() => { h.current?.setStyle(style); }, [style]); useEffect(() => { setSel(undefined); }, [room]);
  return <><div className="ostage">{no3d ? <p className="note">Dafür braucht das Gerät 3D-Grafik.</p> : <canvas key={room + night} ref={cv} aria-label="Raum in 3D. Mit dem Finger drehst du ihn und schiebst Sachen herum." />}{children}
    {cur && <div className="acts">{!WALL.includes(cur.k) && <Round icon="spin" label="Drehen" onClick={() => change({ r: (cur.r + 1) % 8 })} />}<Round icon="trash" label="Wegräumen" tone="quiet" onClick={() => { save(l => l.filter(p => p.id !== sel)); h.current?.select(undefined); }} /><Round icon="check" label="Fertig" tone="ok" onClick={() => { h.current?.select(undefined); h.current?.cheer(); }} /></div>}</div>
    <section className="tray">{panel ?? (cur && !PLAIN.includes(cur.k) ? <div className="paints"><div><b>{pieceName(cur.k)}</b><div className="swatch">{CLOTH.map((c, i) => <button type="button" key={c} aria-label={`Farbe ${i + 1}`} aria-pressed={(cur.c ?? 0) === i} style={css({ '--c': c })} onClick={() => change({ c: i })} />)}</div></div></div>
      : <div className="pieces">{pieces.map(k => <button type="button" key={k} data-piece={k} aria-label={pieceName(k)} onClick={() => { add(k); say(pieceName(k)); }}><img src={img(giftImg(k))} alt="" draggable={false} /></button>)}</div>)}</section></>;
}
