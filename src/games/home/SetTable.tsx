import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say } from '../../engine/audio';
import { Place } from '../../components/Place';
import { Helper, shuffle, useTimers } from '../../components/ui';
const THINGS: Record<string, string> = { teller: 'der Teller', loeffel: 'der Löffel', glas: 'das Glas', gabel: 'die Gabel', suppe: 'die Suppe', kuchen: 'der Kuchen' };
const SET = [['teller', 'glas', 'loeffel'], ['gabel', 'teller', 'loeffel', 'glas'], ['gabel', 'teller', 'loeffel', 'glas', 'suppe', 'kuchen'], ['gabel', 'teller', 'loeffel', 'glas', 'suppe', 'kuchen'], ['gabel', 'teller', 'loeffel', 'glas', 'suppe', 'kuchen']];
/** Ab Stufe 2 decken die Kinder für beide Kuscheltiere. */
export default function SetTable({ level, profile, onDone, progress }: GameProps) {
  const [seat, setSeat] = useState(0), [miss, setMiss] = useState(0), seats = level === 1 ? 1 : 2, s = SET[level - 1], [order] = useState(() => [shuffle(s), shuffle(s)]), later = useTimers();
  return <div className="table fill"><Helper key={seat} profile={profile} i={seat as 0 | 1} className="diner" /><Place key={'p' + seat} targets={s} items={order[seat].map(id => ({ id, to: id }))} label={i => THINGS[i.id]} className="setting" split={.56} item={i => <img src={img('p-' + i.id)} alt="" draggable={false} />} target={(id, inn) => <img src={img('p-' + id)} alt="" draggable={false} className={inn.length ? 'pop' : level > 3 ? 'dark faint' : 'dark'} />}
    onTap={i => say(THINGS[i.id])} onMiss={(i, f) => say(f > 1 ? 'Schau, wo es wackelt.' : `Das ist ${THINGS[i.id]}. Suche den passenden Umriss.`)} onPlace={(i, n, m) => { say(THINGS[i.id] + '!'); progress(seat * s.length + n, seats * s.length); if (n === s.length) later(() => { if (seat + 1 < seats) { setMiss(m); setSeat(1); say('Danke! Und jetzt noch für das andere Kuscheltier.'); } else { say('Guten Appetit!'); later(() => onDone({ mistakes: miss + m }), 1300); } }, 1200); }} /></div>;
}
