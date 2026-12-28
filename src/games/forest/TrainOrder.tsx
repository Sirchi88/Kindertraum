import { useEffect, useRef, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { cry, noise, say, sfx } from '../../engine/audio';
import { Place } from '../../components/Place';
import { css, fitGrid, Icon, shuffle, useSize, useTimers } from '../../components/ui';
import { ANIMAL, ANIMALS } from '../names';
import { Big, list } from '../things';
const N = [2, 3, 4, 5, 6], ROUNDS = 2;
/** Tiere fahren Zug. Nach dem Tunnel sind alle ausgestiegen: Wer saß in welchem Wagen? */
export default function TrainOrder({ level, onDone, progress }: GameProps) {
  const n = N[level - 1], [sets] = useState(() => [...Array(ROUNDS)].map(() => { const a = shuffle(ANIMALS).slice(0, n); return { a, mix: shuffle(a) }; })), [r, setR] = useState(0), [step, setStep] = useState<'schau' | 'weg' | 'leg'>('schau'), miss = useRef(0), later = useTimers(), [ref, s] = useSize<HTMLDivElement>(), q = sets[r], G = fitGrid(n + 1, s.w, s.h, 210);
  useEffect(() => { if (step === 'schau') later(() => say(`${r ? 'Neue Fahrt! ' : ''}Vorn sitzt ${list(q.a.map(a => ANIMAL[a][0])).replace(', ', ', dann ')}.`), r ? 300 : 3600); }, [r]); // eslint-disable-line
  const go = () => { setStep('weg'); noise('lok'); say('Tschüss, bis gleich!'); later(() => { setStep('leg'); say('Alle sind ausgestiegen. Setz die Tiere wieder in ihre Wagen.'); }, 2600); };
  if (step === 'leg') return <Place key={'l' + r} className="train" row targets={q.a.map((_, i) => String(i))} items={q.mix.map(a => ({ id: a, to: String(q.a.indexOf(a)) }))} label={i => ANIMAL[i.id][0]} split={.5} maxTarget={200} item={i => <img src={img('a-' + i.id)} alt="" draggable={false} />} target={(id, inn) => <Wagon no={+id + 1}>{inn.map(i => <img key={i.id} src={img('a-' + i.id)} alt="" className="rider pop" />)}</Wagon>}
    onTap={i => { cry(i.id); }} onMiss={(i, f) => say(f > 1 ? 'Schau, welcher Wagen wackelt.' : `Hm, da saß ${ANIMAL[i.id][0]} nicht.`)} onPlace={(_, k, m) => { progress(r * n + k, ROUNDS * n); if (k < n) return; miss.current += m; later(() => { noise('lok'); say('Genau so saßen sie! Der Zug fährt weiter.'); }, 400); later(() => { if (r + 1 === ROUNDS) return onDone({ mistakes: miss.current }); setR(r + 1); setStep('schau'); }, 3400); }} />;
  return <div className={`ride fill col ${step}`}><div className="rail" ref={ref} style={css({ gridTemplateColumns: `repeat(${G.cols},${G.size}px)`, gridAutoRows: G.size + 'px' })}>{G.size > 0 && <><span className="wagon"><img src={img('p-lok')} alt="Lokomotive" /></span>{q.a.map((a, i) => <Wagon key={a} no={i + 1}><button type="button" data-seat={a} aria-label={ANIMAL[a][0]} onClick={() => { cry(a); say(Big(ANIMAL[a][0])); }}><img src={img('a-' + a)} alt="" className="rider" /></button></Wagon>)}</>}</div><button type="button" className="big" disabled={step !== 'schau'} onClick={go}><Icon n="next" />Abfahren!</button></div>;
}
const Wagon = ({ no, children }: { no: number; children: React.ReactNode }) => <span className="wagon">{children}<img src={img('p-wagen')} alt="" className="car" /><b>{no}</b></span>;
