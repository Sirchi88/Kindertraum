import { useEffect, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { css, fitGrid, Icon, shuffle, useSize, useTimers } from '../../components/ui';
import { Big, COLOR_KEYS, thing } from '../things';
const POOL = ['a-hase', 'a-igel', 'a-eule', 'a-frosch', 'z-teddy', 'i-ball-rot', 'i-auto-blau', 'i-becher-gelb', 'i-ballon-rot', 'i-stern-gelb', 'p-buch', 'p-wecker', 'g-tulpe', 'w-krone', 'm-trommel', 'p-apfel', 'p-kuchen', 'g-pilz', 'p-lok', 'i-klotz-gruen'], N = [3, 4, 5, 6, 8], ROUNDS = 4;
type Kind = 'neu' | 'farbe' | 'tausch';
function make(level: number) { const n = N[level - 1], a = shuffle(POOL).slice(0, n), kinds: Kind[] = level < 2 ? ['neu'] : level < 4 ? ['neu', 'farbe'] : ['neu', 'farbe', 'tausch']; let kind = shuffle(kinds)[0], b = [...a], hot: number[]; const tinted = a.flatMap((k, i) => k.startsWith('i-') ? [i] : []); if (kind === 'farbe' && !tinted.length) kind = 'neu';
  if (kind === 'neu') { const i = Math.floor(Math.random() * n); b[i] = shuffle(POOL.filter(k => !a.includes(k)))[0]; hot = [i]; } else if (kind === 'farbe') { const i = shuffle(tinted)[0], [, k, c] = a[i].split('-'); b[i] = `i-${k}-${shuffle(COLOR_KEYS.filter(x => x !== c))[0]}`; hot = [i]; } else { const [i, j] = shuffle([...a.keys()]); b = [...a]; [b[i], b[j]] = [a[j], a[i]]; hot = [i, j]; } return { a, b, hot, kind }; }
/** Erst anschauen, dann geht der Vorhang zu. Was ist danach anders? */
export default function Changed({ level, onDone, progress }: GameProps) {
  const [set] = useState(() => [...Array(ROUNDS)].map(() => make(level))), [r, setR] = useState(0), [step, setStep] = useState<'schau' | 'zu' | 'such' | 'ja'>('schau'), [miss, setMiss] = useState(0), [here, setHere] = useState(0), [off, setOff] = useState<number>(), later = useTimers(), [ref, s] = useSize<HTMLDivElement>(), q = set[r], show = step === 'schau' || step === 'zu' ? q.a : q.b, G = fitGrid(q.a.length, s.w * .94, s.h * .94, 220);
  useEffect(() => { if (r) say('Schau wieder ganz genau hin.'); }, [r]);
  const close = () => { setStep('zu'); sfx.flip(); say('Vorhang zu!'); later(() => { setStep('such'); sfx.flip(); say('Was hat sich verändert?'); }, 2000); };
  const pick = (i: number) => { if (step === 'schau') { say(Big(thing(q.a[i]))); return; } if (step !== 'such') return; if (!q.hot.includes(i)) { sfx.soft(); setMiss(miss + 1); setHere(here + 1); setOff(i); later(() => setOff(undefined), 500); say(here > 0 ? 'Schau, wo es wackelt.' : `${Big(thing(q.b[i]))} war vorher auch da.`); return; }
    setStep('ja'); sfx.win(); say(q.kind === 'neu' ? `Ja! Hier war vorher ${thing(q.a[i])}.` : q.kind === 'farbe' ? `Ja! ${Big(thing(q.b[i]))} hat jetzt eine andere Farbe.` : `Ja! ${Big(thing(q.b[q.hot[0]]))} und ${thing(q.b[q.hot[1]])} haben getauscht.`); progress(r + 1, ROUNDS); later(() => { if (r + 1 === ROUNDS) return onDone({ mistakes: miss }); setR(r + 1); setStep('schau'); setHere(0); }, 3600); };
  return <div className={`changed fill col ${step}`}><div className="theatre" ref={ref}><div className="choir" style={css({ gridTemplateColumns: `repeat(${G.cols},${G.size}px)`, gridAutoRows: G.size + 'px' })}>{G.size > 0 && show.map((k, i) => <button type="button" key={i} data-hot={step === 'such' && q.hot.includes(i)} aria-label={thing(k)} className={`${step === 'ja' && q.hot.includes(i) ? 'yes' : ''} ${off === i || (here > 1 && step === 'such' && q.hot.includes(i)) ? 'hint' : ''}`} onClick={() => pick(i)}><img src={img(k)} alt="" draggable={false} /></button>)}</div><i className="drape l" /><i className="drape r" /></div>
    <button type="button" className="big" style={{ visibility: step === 'schau' ? 'visible' : 'hidden' }} onClick={close}><Icon n="eye" />Alles gemerkt!</button></div>;
}
