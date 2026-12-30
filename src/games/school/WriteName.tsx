import { useMemo, useState } from 'react';
import type { GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { Icon, Kid, useTimers } from '../../components/ui';
import { Trace } from '../Trace';
import { LETTERS, spell } from './letters';
/** Der eigene Name, Buchstabe für Buchstabe. Fertige Buchstaben wandern oben auf die Zeile. */
export default function WriteName({ level, profile, onDone, progress }: GameProps) {
  const list = useMemo(() => spell(profile.name), [profile.name]), [at, setAt] = useState(0), [bad, setBad] = useState(0), later = useTimers(), end = at >= list.length;
  const done = (lifts: number) => { const c = list[at], b = bad + Math.max(0, Math.floor((lifts - LETTERS[c].length) / 3)); setBad(b); sfx.drop(); progress(at + 1, list.length); say(`${c}!`); later(() => { setAt(at + 1); if (at + 1 < list.length) return say(`Jetzt das ${list[at + 1]}.`); sfx.win(); say(`${profile.name}! Du hast deinen Namen geschrieben!`); }, 900); };
  if (!list.length) return <div className="note"><p>Hier steht noch kein Name. Mama oder Papa können ihn im Bereich für Erwachsene eintragen.</p><button type="button" className="big green" onClick={() => onDone({ mistakes: 0 })}><Icon n="check" />Gut</button></div>;
  return <div className="nameplay fill"><div className="nameline" aria-label={list.slice(0, at).join('')}>{list.map((c, i) => <svg key={i} viewBox="-10 -14 120 154" className={i < at ? 'on' : i === at ? 'now' : ''}>{LETTERS[c].map((d, k) => <path key={k} d={d} />)}</svg>)}</div>{end ? <div className="nameend"><Kid profile={profile} /><button type="button" className="big green" onClick={() => onDone({ mistakes: bad })}><Icon n="check" />Fertig</button></div> : <Trace id={list[at] + at} strokes={LETTERS[list[at]]} tol={[24, 21, 18, 16, 15][level - 1]} pen="p-stifte" guide={level < 4 ? 2 : 1} onDone={done} />}</div>;
}
