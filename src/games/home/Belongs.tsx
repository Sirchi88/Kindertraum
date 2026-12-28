import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { Place } from '../../components/Place';
import { shuffle, useTimers } from '../../components/ui';
import { Big, thing } from '../things';
const PLACES: Record<string, [sprite: string, where: string, things: string[]]> = {
  kuehl: ['p-kuehlschrank', 'in den Kühlschrank', ['p-milch', 'p-kaese', 'p-eier']], schrank: ['z-schrank', 'in den Kleiderschrank', ['w-schal', 'w-muetze', 'w-strohhut']], kiste: ['z-kiste', 'in die Spielkiste', ['z-ball', 'z-kloetze', 'i-auto-blau']], becken: ['p-becken', 'ans Waschbecken', ['p-zahnbuerste', 'p-schwamm']], tisch: ['z-tisch', 'auf den Tisch', ['p-teller', 'p-glas', 'p-tee']]
}, PLAN: [number, number][] = [[2, 2], [3, 2], [3, 3], [4, 2], [5, 3]];
/** Aufräumen: Jede Sache wohnt irgendwo im Haus. */
export default function Belongs({ level, onDone, progress }: GameProps) {
  const [a, n] = PLAN[level - 1], [where] = useState(() => shuffle(Object.keys(PLACES)).slice(0, a)), [items] = useState(() => shuffle(where.flatMap(w => shuffle(PLACES[w][2]).slice(0, n).map(id => ({ id, to: w }))))), later = useTimers();
  return <Place className="tidy" targets={where} items={items} label={i => thing(i.id)} split={.58} maxTarget={260} maxItem={130} item={i => <img src={img(i.id)} alt="" draggable={false} />}
    target={(id, inn) => <><img src={img(PLACES[id][0])} alt="" draggable={false} className={inn.length ? 'pop' : ''} key={inn.length} /><span className="stored">{inn.map(i => <img key={i.id} src={img(i.id)} alt="" />)}</span></>} onTap={i => say(`${Big(thing(i.id))}. Wo gehört das hin?`)} onMiss={(i, f) => say(f > 1 ? 'Schau, wo es wackelt.' : `Hm, da wohnt ${thing(i.id)} nicht.`)}
    onPlace={(i, k, m) => { say(`${Big(thing(i.id))} kommt ${PLACES[i.to][1]}.`); progress(k, items.length); if (k === items.length) later(() => { sfx.win(); say('Alles aufgeräumt!'); later(() => onDone({ mistakes: m }), 1400); }, 1900); }} />;
}
