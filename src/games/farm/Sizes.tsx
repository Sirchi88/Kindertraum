import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say } from '../../engine/audio';
import { Place } from '../../components/Place';
import { shuffle, useTimers } from '../../components/ui';
import { ANIMAL, ANIMALS } from '../names';
const N = [2, 3, 3, 4, 5], ROUNDS = 3, HOMES = ['h-kuschel', 'h-wald', 'h-hof'], WORD: Record<number, string[]> = { 2: ['klein', 'groß'], 3: ['klein', 'mittel', 'groß'], 4: ['ganz klein', 'klein', 'groß', 'ganz groß'], 5: ['ganz klein', 'klein', 'mittel', 'groß', 'ganz groß'] };
export default function Sizes({ level, onDone, progress }: GameProps) {
  const n = N[level - 1], [r, setR] = useState(0), [miss, setMiss] = useState(0), [kinds] = useState(() => shuffle(ANIMALS)), later = useTimers(), [sets] = useState(() => [...Array(ROUNDS)].map(() => ({ t: level < 3 ? [...Array(n).keys()] : shuffle([...Array(n).keys()]), i: shuffle([...Array(n).keys()]) }))), q = (k: number) => 1 - (n - 1 - k) * (n > 3 ? .15 : .23), a = kinds[r];
  return <Place key={r} targets={sets[r].t.map(String)} items={sets[r].i.map(k => ({ id: String(k), to: String(k), scale: q(k) }))} label={i => `${ANIMAL[a][0]}, ${WORD[n][+i.id]}`} className="sizes" row split={.52} maxItem={190} item={() => <img src={img('a-' + a)} alt="" draggable={false} />} target={(id, inn) => <span className="home" style={{ scale: String(q(+id)) }}><img src={img(HOMES[r % 3])} alt={'Haus: ' + WORD[n][+id]} draggable={false} />{inn.length > 0 && <img className="guest" src={img('a-' + a)} alt="" />}</span>}
    onTap={i => say(WORD[n][+i.id])} onMiss={(_, f) => say(f > 1 ? 'Schau, welches Haus wackelt.' : 'Dieses Haus passt noch nicht. Ist es zu groß oder zu klein?')} onPlace={(i, c, m) => { say(WORD[n][+i.id] + '!'); progress(r * n + c, n * ROUNDS); if (c === n) later(() => { if (r + 1 === ROUNDS) onDone({ mistakes: miss + m }); else { setMiss(miss + m); setR(r + 1); } }, 1400); }} />;
}
