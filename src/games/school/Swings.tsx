import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { useTimers } from '../../components/ui';
import { Trace } from '../Trace';
import { SWINGS } from './letters';
/** Schwungübungen: Die Biene fliegt Hügel, Wellen, Zickzack und Schlaufen bis zur Blume. */
export default function Swings({ level, onDone, progress }: GameProps) {
  const list = SWINGS[level - 1], [r, setR] = useState(0), [ok, setOk] = useState(false), [bad, setBad] = useState(0), later = useTimers();
  const done = (lifts: number) => { setOk(true); sfx.win(); say(['Sssumm! Die Biene ist bei der Blume.', 'Lecker, Nektar!', 'Toll geschwungen!'][r % 3]); progress(r + 1, 3); const b = bad + Math.floor(lifts / 3); setBad(b); later(() => { if (r + 1 === 3) return onDone({ mistakes: b }); setOk(false); setR(r + 1); say(list[r + 1].name); }, 2200); };
  return <div className="fill"><Trace id={'s' + level + r} strokes={[list[r].d]} vb={[262, 120]} tol={[26, 23, 20, 18, 17][level - 1]} pen="n-biene" penSize={34} thin onDone={done}><img className={`bloom ${ok ? 'on' : ''}`} src={img(['g-sonnenblume', 'g-tulpe', 'g-margerite'][r % 3])} alt="" /></Trace></div>;
}
