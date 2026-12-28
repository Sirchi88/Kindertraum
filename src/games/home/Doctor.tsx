import { useEffect, useRef, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx, thump } from '../../engine/audio';
import { shuffle, startDrag, useTimers } from '../../components/ui';
import { ANIMAL, ANIMALS } from '../names';
import { Rub } from './Care';
type Ill = { tool: string; ask: string; well: string; at: [number, number]; mark: string };
const ILLS: Ill[] = [{ tool: 'pflaster', ask: 'Aua, ein Kratzer am Bauch! Was hilft?', well: 'Das Pflaster klebt. Schon besser!', at: [50, 65], mark: 'scratch' }, { tool: 'thermometer', ask: 'Die Stirn ist ganz warm. Womit messen wir Fieber?', well: 'Nur ein bisschen Fieber. Jetzt ausruhen!', at: [50, 22], mark: 'hot' }, { tool: 'tee', ask: 'Der Hals kratzt. Was tut gut?', well: 'Mmh, warmer Tee. Das tut gut!', at: [50, 52], mark: 'cough' }, { tool: 'salbe', ask: 'Die Pfote hat eine Beule. Was hilft?', well: 'Die Salbe kühlt so schön!', at: [25, 66], mark: 'bump' }];
const NAMES: Record<string, string> = { stethoskop: 'Das Stethoskop', pflaster: 'Das Pflaster', thermometer: 'Das Thermometer', tee: 'Der Tee', salbe: 'Die Salbe' };
export default function Doctor({ level, onDone, progress }: GameProps) {
  const total = level < 3 ? 2 : 3, [list] = useState(() => { const a = shuffle(ANIMALS), b = shuffle(ILLS); return [...Array(total)].map((_, i) => ({ a: a[i], ill: b[i] })); }), [n, setN] = useState(0), [step, setStep] = useState<'horch' | 'hilf' | 'reib' | 'gut'>('horch'), [miss, setMiss] = useState(0), [bad, setBad] = useState(0), fig = useRef<HTMLDivElement>(null), later = useTimers(), { a, ill } = list[n], who = ANIMAL[a][0];
  const [tools, setTools] = useState<string[]>([]); useEffect(() => { setTools(shuffle([ill.tool, ...shuffle(ILLS.filter(x => x !== ill)).slice(0, level < 3 ? 1 : level < 5 ? 2 : 3).map(x => x.tool)])); if (n) say(`Der Nächste bitte! Hier kommt ${who}. Hör zuerst das Herz ab.`); }, [n]);
  const well = () => { setStep('gut'); sfx.win(); say(ill.well); progress(n + 1, total); later(() => { if (n + 1 === total) onDone({ mistakes: miss }); else { setN(n + 1); setStep('horch'); setBad(0); } }, 2600); };
  const use = (t: string, x: number, y: number, tap: boolean, back: () => void) => { back(); const r = fig.current!.getBoundingClientRect(), on = tap || (x > r.left && x < r.right && y > r.top && y < r.bottom); if (!on) return;
    if (step === 'horch') { if (t !== 'stethoskop') return; [0, .28, .9, 1.18, 1.8, 2.08].forEach((q, i) => thump(i % 2 ? 62 : 80, .9, q)); later(() => { setStep('hilf'); say(ill.ask); }, 2500); return; }
    if (step !== 'hilf') return; if (t === ill.tool) { sfx.drop(); if (t === 'salbe') { setStep('reib'); say('Reib die Salbe vorsichtig ein.'); } else well(); } else { sfx.soft(); setMiss(miss + 1); setBad(bad + 1); say(`${NAMES[t]}? Hm, das hilft hier nicht.${bad ? ' Schau, was wackelt.' : ''}`); } };
  return <div className="doctor fill"><div className="stagebox"><div className={`figure ${step}`} ref={fig} key={n}><img src={img('a-' + a)} alt={who} draggable={false} className={step === 'gut' ? 'happy' : 'patient'} />
      {step === 'hilf' && <i className={`mark ${ill.mark}`} style={{ left: ill.at[0] + '%', top: ill.at[1] + '%' }} />}{step === 'gut' && ill.tool === 'pflaster' && <img className="stuck" src={img('p-pflaster')} alt="" style={{ left: ill.at[0] + '%', top: ill.at[1] + '%' }} />}{step === 'horch' && <i className="mark heart" style={{ left: '50%', top: '66%' }} />}
      {step === 'reib' && <Rub tool="salbe" kind="kratzer" spots={[{ x: 25, y: 66 }]} onAll={well} />}</div></div>
    <div className="toolrow">{(step === 'horch' ? ['stethoskop'] : step === 'hilf' ? tools : []).map(t => <div key={t} role="button" tabIndex={0} aria-label={NAMES[t]} data-tool={t} className={`peg ${bad > 1 && t === ill.tool ? 'hint' : ''}`} onKeyDown={e => { if (e.key === 'Enter') use(t, 0, 0, true, () => {}); }}><img src={img('p-' + t)} alt="" draggable={false} onPointerDown={e => startDrag(e, { lift: 1.25, onStart: sfx.pick, onDrop: (x, y, tap, back) => use(t, x, y, tap, back) })} /></div>)}</div></div>;
}
