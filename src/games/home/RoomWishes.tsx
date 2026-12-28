import { useEffect, useRef, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { giftImg, ROOM_NAMES } from '../../engine/rewards';
import { setProfile, type Placed } from '../../storage/state';
import { Decorate } from '../../components/Decorate';
import { css, Helper, Icon, shuffle, useTimers } from '../../components/ui';
import { CLOTH } from '../../world3d/look';
import type { Home } from '../../world3d/home';
import { list as join } from '../things';
const COLS: [number, string][] = [[0, 'Rot'], [2, 'Gelb'], [3, 'Grün'], [5, 'Blau'], [7, 'Lila'], [8, 'Rosa']], N = [2, 3, 3, 4, 5], PAINTED = ['bett', 'sofa', 'tisch', 'stuhl', 'schrank', 'lampe', 'teppich', 'kissen', 'zelt', 'ball', 'puppenhaus'], ROOMS = [['#cfe0ea', '#5b98c4'], ['#fbe6b8', '#e58a45'], ['#cfe3d2', '#7fa84a'], ['#dcd3ea', '#9079b5']];
/** Ein Kuscheltier wünscht sich ein Zimmer. Alle Möbel dürfen ausprobiert werden, ab Stufe 3 zählt auch die Farbe. */
export default function RoomWishes({ level, profile, onDone, progress }: GameProps) {
  const h = useRef<Home>(null), later = useTimers(), [who] = useState(() => (profile.skills.zimmer?.played ?? 0) % 2 as 0 | 1), [style] = useState(() => { const [paper, c] = ROOMS[Math.floor(Math.random() * 4)]; return { wall: '#fff0d6', roof: c, door: c, paper, floor: '#dcae78', curtain: c }; }), [items, setItems] = useState<Placed[]>([]), [busy, setBusy] = useState(false);
  const [wish] = useState(() => { const colored = level > 2 ? level - 2 : 0, a = shuffle(PAINTED).slice(0, colored).map(k => ({ k, c: shuffle(COLS)[0] as [number, string] | undefined })), rest = shuffle(Object.keys(ROOM_NAMES).filter(k => !a.some(x => x.k === k))).slice(0, N[level - 1] - colored).map(k => ({ k, c: undefined as [number, string] | undefined })); return [...a, ...rest]; });
  const ok = wish.map(w => items.some(p => p.k === w.k && (!w.c || p.c === w.c[0]))), n = ok.filter(Boolean).length, text = join(wish.map(w => ROOM_NAMES[w.k] + (w.c ? ' in ' + w.c[1] : '')));
  useEffect(() => { later(() => say(`Ich wünsche mir ${text}. Richtest du mir mein Zimmer ein?`), 3400); }, []); useEffect(() => { progress(n, wish.length); if (n) sfx.win(); }, [n]); // eslint-disable-line
  const finish = () => { if (busy) return; if (n < wish.length) { sfx.soft(); const w = wish[ok.indexOf(false)]; say(`Es fehlt noch ${ROOM_NAMES[w.k]}${w.c ? ' in ' + w.c[1] : ''}.`); return; } setBusy(true); h.current?.select(undefined); h.current?.cheer(); say('Oh, ist das schön! Danke, hier bleibe ich.'); later(() => { try { const url = h.current!.st.snap(); setProfile(profile.id, p => ({ pictures: [url, ...p.pictures].slice(0, 24) })); } catch { /* ohne Foto weiter */ } onDone({ mistakes: 0 }); }, 2600); };
  return <div className="wishes fill"><Decorate ref={h} room="zimmer" night={document.documentElement.classList.contains('night')} style={style} profile={profile} list={items} save={f => setItems(l => f(l))} pieces={Object.keys(ROOM_NAMES)}><button type="button" className="wishbar" aria-label="Wünsche anhören" onClick={() => say(`Ich wünsche mir ${text}.`)}><Helper profile={profile} i={who} />{wish.map((w, i) => <span key={w.k} data-wish={w.k} data-c={w.c?.[0] ?? ''} className={ok[i] ? 'ok' : ''}><img src={img(giftImg(w.k))} alt="" />{w.c && <i style={css({ background: CLOTH[w.c[0]] })} />}{ok[i] && <u><Icon n="check" /></u>}</span>)}</button><button type="button" className={`big green ready ${n === wish.length ? 'pulse' : ''}`} onClick={finish}><Icon n="check" />Fertig</button></Decorate></div>;
}
