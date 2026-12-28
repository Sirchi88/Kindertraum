import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say } from '../../engine/audio';
import { Place } from '../../components/Place';
import { shuffle, useTimers } from '../../components/ui';
import { ANIMAL, ANIMALS } from '../names';
const N = [3, 4, 6, 8, 10];
export default function Shadows({ level, onDone, progress }: GameProps) {
  const [k] = useState(() => shuffle(ANIMALS).slice(0, N[level - 1])), [t] = useState(() => shuffle(k)), later = useTimers();
  return <Place targets={t} items={k.map(id => ({ id, to: id }))} label={i => ANIMAL[i.id][0]} className="shadows" item={i => <img src={img('a-' + i.id)} alt="" draggable={false} />} target={(id, inn) => <img src={img('a-' + id)} alt="" draggable={false} className={inn.length ? 'pop' : 'dark'} />}
    onTap={i => say(ANIMAL[i.id][0])} onMiss={(_, f) => say(f > 1 ? 'Schau mal, welcher Schatten wackelt.' : 'Hm, der Schatten sieht anders aus.')} onPlace={(i, n, m) => { say(`Genau, ${ANIMAL[i.id][0]}!`); progress(n, k.length); if (n === k.length) later(() => onDone({ mistakes: m }), 1400); }} />;
}
