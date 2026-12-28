import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { cry, say, sfx } from '../../engine/audio';
import { css, useSize, useTimers } from '../../components/ui';
import { columns } from '../forest/memoryLogic';
import { shuffle } from '../../components/ui';
import { SOUND } from './AnimalVoices';
import { ANIMAL } from '../names';
const N = [2, 3, 4, 5, 6];
/** Memory nur mit den Ohren: Die Trommeln verraten erst beim passenden Paar, wer darin steckt. */
export default function SoundMemory({ level, onDone, progress }: GameProps) {
  const [cards] = useState(() => { const k = shuffle(Object.keys(SOUND).filter(x => x !== 'ente')).slice(0, N[level - 1]); return shuffle([...k, ...k]); }), [open, setOpen] = useState<number[]>([]), [found, setFound] = useState<string[]>([]), [heard] = useState(() => new Set<number>()), [miss, setMiss] = useState(0), [hint, setHint] = useState<number>(), [ref, s] = useSize<HTMLDivElement>(), later = useTimers(), { cols, size } = columns(cards.length, s.w - 8, s.h - 8);
  const tap = (i: number) => { if (open.length === 2 || open.includes(i) || found.includes(cards[i])) return; const wait = cry(cards[i]) * 1000 + 350, now = [...open, i]; setOpen(now); setHint(undefined); const mate = cards.findIndex((c, k) => k !== i && c === cards[i]); if (now.length === 1) { if (heard.has(mate) && miss >= 2) later(() => setHint(mate), wait + 700); heard.add(i); return; } const [a, b] = now, knew = heard.has(cards.findIndex((c, k) => k !== a && c === cards[a])); heard.add(i);
    later(() => { if (cards[a] === cards[b]) { const f = [...found, cards[a]]; setFound(f); sfx.drop(); say(`Zweimal ${ANIMAL[cards[a]][0]}!`); progress(f.length, cards.length / 2); if (f.length === cards.length / 2) later(() => onDone({ mistakes: Math.max(0, miss - 1) }), 1500); } else { if (knew) setMiss(miss + 1); sfx.soft(); } setOpen([]); }, wait); };
  return <div className="fill center" ref={ref}><div className="memory drums" style={css({ '--s': size + 'px', gridTemplateColumns: `repeat(${cols},${size}px)` })}>{size > 0 && cards.map((c, i) => <button type="button" key={i} data-kind={c} aria-label={found.includes(c) ? ANIMAL[c][0] : `Trommel ${i + 1}`} className={`${open.includes(i) ? 'sing' : ''} ${found.includes(c) ? 'ok' : ''} ${hint === i ? 'hint' : ''}`} onPointerDown={() => tap(i)}><img src={img('m-trommel')} alt="" draggable={false} />{found.includes(c) && <img className="out" src={img('a-' + c)} alt="" />}</button>)}</div></div>;
}
