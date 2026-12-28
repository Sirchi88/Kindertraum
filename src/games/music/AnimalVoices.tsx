import { useEffect, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { cry, say, sfx } from '../../engine/audio';
import { css, fitGrid, shuffle, useSize, useTimers } from '../../components/ui';
import { ANIMAL } from '../names';
export const SOUND: Record<string, string> = { schaf: 'Mäh', kuh: 'Muh', huhn: 'Gack gack', ente: 'Quak quak', schwein: 'Grunz', katze: 'Miau', frosch: 'Quaak', eule: 'Schuhu', baer: 'Brumm' };
const N = [2, 3, 4, 5, 6], ROUNDS = 5;
export default function AnimalVoices({ level, onDone, progress }: GameProps) {
  const pool = Object.keys(SOUND).slice(0, level < 3 ? 6 : 9), [quiz] = useState(() => shuffle(pool).slice(0, ROUNDS).map(a => ({ a, all: shuffle([a, ...shuffle(pool.filter(x => x !== a && !(a === 'ente' && x === 'frosch') && !(a === 'frosch' && x === 'ente'))).slice(0, N[level - 1] - 1)]) }))), [r, setR] = useState(0), [ok, setOk] = useState(false), [miss, setMiss] = useState(0), [off, setOff] = useState<string[]>([]), [loud, setLoud] = useState(false), later = useTimers(), [ref, s] = useSize<HTMLDivElement>(), q = quiz[r], G = fitGrid(q.all.length, s.w, s.h, 250);
  const play = () => { setLoud(true); const t = cry(q.a); later(() => setLoud(false), t * 1000 + 200); }; useEffect(() => { later(play, r ? 300 : 3800); }, [r]);
  const pick = (a: string) => { if (ok || off.includes(a)) return; if (a !== q.a) { sfx.soft(); setMiss(miss + 1); setOff([...off, a]); say(`${ANIMAL[a][0]} macht ${SOUND[a]}. Hör noch einmal hin.`); later(play, 3000); return; } setOk(true); cry(a); progress(r + 1, ROUNDS); later(() => say(`Ja, ${ANIMAL[a][0]} macht ${SOUND[a]}!`), 900); later(() => { if (r + 1 === ROUNDS) onDone({ mistakes: miss }); else { setR(r + 1); setOk(false); setOff([]); } }, 3400); };
  return <div className="voices fill"><button type="button" className={`horn ${loud ? 'loud' : ''}`} aria-label="Geräusch anhören" onClick={play}><img src={img('m-trichter')} alt="" /></button><div className="choir" ref={ref} style={css({ gridTemplateColumns: `repeat(${G.cols},${G.size}px)`, gridAutoRows: G.size + 'px' })}>{G.size > 0 && q.all.map(a => <button type="button" key={r + a} data-a={a} data-ok={a === q.a} aria-label={ANIMAL[a][0]} className={`${off.includes(a) ? 'off' : ''} ${ok && a === q.a ? 'yes' : ''}`} onClick={() => pick(a)}><img src={img('a-' + a)} alt="" draggable={false} /></button>)}</div></div>;
}
