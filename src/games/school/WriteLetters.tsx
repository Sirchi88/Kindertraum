import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { shuffle, useTimers } from '../../components/ui';
import { Trace } from '../Trace';
import { LETTERS, WORDS } from './letters';
const POOL = ['ILTO', 'EFHAL', 'AMNOK', 'SKWBD', 'BDSWKMN'], TOL = [24, 21, 18, 16, 15];
/** Druckbuchstaben nachfahren. Zu jedem Buchstaben gibt es ein Wort mit Bild. */
export default function WriteLetters({ level, onDone, progress }: GameProps) {
  const [list] = useState(() => shuffle([...POOL[level - 1]]).slice(0, 3)), [r, setR] = useState(0), [ok, setOk] = useState(false), [bad, setBad] = useState(0), later = useTimers(), c = list[r], [word, pic] = WORDS[c];
  const done = (lifts: number) => { setOk(true); sfx.win(); say(`${c}! ${c}, wie ${word}.`); progress(r + 1, 3); const b = bad + Math.max(0, Math.floor((lifts - LETTERS[c].length) / 3)); setBad(b); later(() => { if (r + 1 === 3) return onDone({ mistakes: b }); setOk(false); setR(r + 1); say(`Und jetzt das ${list[r + 1]}, wie ${WORDS[list[r + 1]][0]}.`); }, 2700); };
  return <div className="letters fill"><Trace id={c + r} strokes={LETTERS[c]} tol={TOL[level - 1]} pen="p-stifte" guide={level < 4 ? 2 : 1} onDone={done} /><button type="button" className={`wordcard ${ok ? 'show' : ''}`} aria-label={word} onClick={() => say(`${c}, wie ${word}.`)}><img src={img(pic)} alt="" className={pic.startsWith('e-') ? 'folkpic' : ''} /><b><u>{word[0]}</u>{word.slice(1)}</b></button></div>;
}
