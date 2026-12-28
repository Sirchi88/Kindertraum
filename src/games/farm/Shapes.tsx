import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say } from '../../engine/audio';
import { Place } from '../../components/Place';
import { shuffle, useTimers } from '../../components/ui';
export const SHAPE_NAMES: Record<string, string> = { kreis: 'der Kreis', quadrat: 'das Quadrat', dreieck: 'das Dreieck', stern: 'der Stern', herz: 'das Herz', rechteck: 'das Rechteck', oval: 'das Oval', mond: 'der Mond', kreuz: 'das Kreuz', sechseck: 'das Sechseck' };
const N = [3, 4, 6, 8, 10];
export default function Shapes({ level, onDone, progress }: GameProps) {
  const [k] = useState(() => shuffle(Object.keys(SHAPE_NAMES).slice(0, level === 1 ? 5 : level === 2 ? 6 : 10)).slice(0, N[level - 1])), [t] = useState(() => shuffle(k)), later = useTimers();
  return <Place targets={t} items={k.map(id => ({ id, to: id }))} label={i => SHAPE_NAMES[i.id]} className="shapes" maxTarget={210} item={i => <img src={img('f-' + i.id)} alt="" draggable={false} />} target={(id, inn) => <><img src={img('f-' + id)} alt="" className="hole" draggable={false} />{inn.length > 0 && <img src={img('f-' + id)} alt="" className="fit" draggable={false} />}</>}
    onTap={i => say(SHAPE_NAMES[i.id])} onMiss={(i, f) => say(f > 1 ? 'Schau, das richtige Loch wackelt.' : `Das ist ${SHAPE_NAMES[i.id]}. Wo passt es hinein?`)} onPlace={(i, n, m) => { say(`${SHAPE_NAMES[i.id]}!`); progress(n, k.length); if (n === k.length) later(() => onDone({ mistakes: m }), 1400); }} />;
}
