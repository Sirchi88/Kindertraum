import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { NUM, say, sfx } from '../../engine/audio';
import { shuffle, useTimers } from '../../components/ui';
import { Trace } from '../Trace';
import { STROKES } from './digits';
const POOL = [[1, 2, 3], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6, 7], [2, 3, 4, 5, 6, 7, 8, 9], [0, 2, 3, 4, 5, 6, 7, 8, 9]], TOL = [24, 21, 18, 16, 14];
/** Ziffern nachfahren. Danach erscheinen so viele Äpfel, wie die Ziffer sagt. */
export default function WriteNumbers({ level, onDone, progress }: GameProps) {
  const [nums] = useState(() => shuffle(POOL[level - 1]).slice(0, 3)), [r, setR] = useState(0), [ok, setOk] = useState(false), [lifts, setLifts] = useState(0), later = useTimers(), d = nums[r];
  const done = (n: number) => { const all = lifts + n; setLifts(all); setOk(true); sfx.win(); say(`${NUM[d]}! Toll geschrieben.`); progress(r + 1, 3); later(() => { if (r + 1 === 3) return onDone({ mistakes: Math.max(0, Math.floor(all / 3) - 1) }); setR(r + 1); setOk(false); say(`Und jetzt die ${NUM[nums[r + 1]]}. Fang beim Stern an.`); }, 2300); };
  return <div className="fill"><Trace id={`${r}-${d}`} strokes={STROKES[d]} tol={TOL[level - 1]} onDone={done}><span className={`many ${ok ? 'show' : ''}`}>{[...Array(d)].map((_, i) => <img key={i} src={img('p-apfel')} alt="" />)}</span></Trace></div>;
}
