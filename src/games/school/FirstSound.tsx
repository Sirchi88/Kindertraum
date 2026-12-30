import { useEffect, useRef, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { shuffle, startDrag, useTimers } from '../../components/ui';
import { ANCHOR_SOUNDS as ANCHOR, SOUNDS } from './letters';
const PAIRS = [['M', 'K'], ['S', 'B'], ['F', 'H'], ['T', 'L', 'M'], ['K', 'H', 'F', 'B']], EACH = [2, 3, 4, 3, 3];
/** Womit fängt das Wort an? Bilder in den Ranzen mit dem passenden Buchstaben ziehen. */
export default function FirstSound({ level, onDone, progress }: GameProps) {
  const [bags] = useState(() => { const all = level < 4 ? PAIRS[Math.floor(Math.random() * 3)] : level === 4 ? shuffle(Object.keys(SOUNDS)).slice(0, 3) : shuffle(Object.keys(SOUNDS)).slice(0, 4); return all; }), [items] = useState(() => shuffle(bags.flatMap(b => shuffle(SOUNDS[b]).slice(0, EACH[level - 1]).map(([p, w]) => ({ p, w, b }))))), [at, setAt] = useState(0), [miss, setMiss] = useState(0), [glad, setGlad] = useState(''), [wob, setWob] = useState(''), box = useRef<HTMLDivElement>(null), later = useTimers(), it = items[at];
  useEffect(() => { later(() => say(`${items[0].w}. Womit fängt das an?`, true), 1600); }, []); // eslint-disable-line
  const drop = (b: string, back: () => void) => { if (b === it.b) { sfx.drop(); setGlad(b); say(`${it.w}. ${b}, wie ${it.w}. Richtig!`); progress(at + 1, items.length); setAt(at + 1); later(() => setGlad(''), 700); if (at + 1 === items.length) { later(() => sfx.win(), 900); later(() => onDone({ mistakes: miss }), 2900); } else later(() => say(`${items[at + 1].w}. Womit fängt das an?`, true), 1300); return; } back(); setMiss(m => m + 1); setWob(b); later(() => setWob(''), 600); sfx.soft(); say(`Hör genau hin: ${it.w}. ${it.w} fängt nicht mit ${b} an.`); };
  return <div className="anlaut fill" data-want={it?.b ?? ''}><div className="onepic">{it && <div key={at} className="soundpic" role="button" tabIndex={0} aria-label={it.w} onPointerDown={e => startDrag(e, { lift: 1.1, onStart: sfx.pick, onDrop: (x, y, tap, back) => { if (tap) { back(); say(`${it.w}. Womit fängt ${it.w} an?`); return; } const hit = [...box.current!.children].find(c => { const r = c.getBoundingClientRect(); return x > r.left - 14 && x < r.right + 14 && y > r.top - 20 && y < r.bottom + 30; }) as HTMLElement | undefined; if (!hit) return back(); drop(hit.dataset.bag!, back); } })}><img src={img(it.p)} alt="" draggable={false} /></div>}</div>
    <div className="bags" ref={box}>{bags.map(b => <button type="button" key={b} data-bag={b} aria-label={`${b} wie ${ANCHOR[b]}`} className={`${glad === b ? 'glad' : ''} ${wob === b ? 'wob' : ''}`} onClick={() => say(`${b}, wie ${ANCHOR[b]}.`)}><img src={img('n-ranzen')} alt="" /><b>{b}</b></button>)}</div></div>;
}
