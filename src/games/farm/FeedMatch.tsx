import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { cry, say } from '../../engine/audio';
import { Place } from '../../components/Place';
import { shuffle, useTimers } from '../../components/ui';
import { ANIMAL } from '../names';
export const MENU: Record<string, [food: string, name: string]> = { hase: ['karotte', 'Möhren'], katze: ['fisch', 'Fisch'], baer: ['honig', 'Honig'], kuh: ['heu', 'Heu'], huhn: ['korn', 'Körner'], schwein: ['mais', 'Mais'], igel: ['apfel', 'Äpfel'], ente: ['salat', 'grünen Salat'], fuchs: ['beeren', 'Beeren'] };
const N = [2, 3, 4, 6, 8];
export default function FeedMatch({ level, onDone, progress }: GameProps) {
  const [k] = useState(() => shuffle(Object.keys(MENU)).slice(0, N[level - 1])), [f] = useState(() => shuffle(k)), later = useTimers(), who = (a: string) => ANIMAL[a][0];
  return <Place targets={k} items={f.map(id => ({ id, to: id }))} label={i => MENU[i.id][1]} className="feed" item={i => <img src={img('p-' + MENU[i.id][0])} alt="" draggable={false} />} target={(id, inn) => <>{!inn.length && level < 3 && <span className="wish"><img src={img('p-' + MENU[id][0])} alt="" /></span>}<img src={img('a-' + id)} alt={who(id)} draggable={false} className={inn.length ? 'munch' : ''} />{inn.length > 0 && <img className="meal" src={img('p-' + MENU[id][0])} alt="" />}</>}
    onTap={i => say(MENU[i.id][1])} onMiss={(i, n) => say(n > 1 ? `${MENU[i.id][1]}? Das mag ${who(i.id)}.` : 'Nein danke, sagt das Tier. Wer mag das wohl?')} onPlace={(i, n, m) => { cry(i.id); later(() => say(`Mmh, ${MENU[i.id][1]}! Das schmeckt.`), 500); progress(n, k.length); if (n === k.length) later(() => onDone({ mistakes: m }), 2300); }} />;
}
