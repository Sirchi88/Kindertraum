import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { NUM, say, sfx } from '../../engine/audio';
import { css, shuffle, useSize, useTimers } from '../../components/ui';
import { ANIMAL, ANIMALS } from '../names';
import { Dots, Fingers } from '../Amount';
const MAX = [3, 5, 7, 10, 10], ROUNDS = 3;
const make = (level: number, not?: number) => {
  let n: number; do n = 1 + Math.floor(Math.random() * MAX[level - 1]); while (n === not || (level > 2 && n < 3)); const [kind, other] = shuffle(ANIMALS), extra = level >= 4 ? 2 + Math.floor(Math.random() * (level === 5 ? 4 : 2)) : 0;
  const herd = shuffle([...Array(n).fill(kind), ...Array(extra).fill(other)] as string[]), near = shuffle([n - 2, n - 1, n + 1, n + 2].filter(x => x > 0 && x <= Math.max(3, MAX[level - 1]))).slice(0, level < 3 ? 2 : 3);
  return { n, kind, herd, opts: [n, ...near].sort((a, b) => a - b), jit: herd.map(() => [Math.random() - .5, Math.random() - .5]) };
};
export default function CountAnimals({ level, onDone, progress }: GameProps) {
  const [r, setR] = useState(() => make(level)), [round, setRound] = useState(0), [hit, setHit] = useState<number[]>([]), [miss, setMiss] = useState(0), [wrong, setWrong] = useState<number[]>([]), [ok, setOk] = useState(false), /** Erst die Menge zeigen, dann die geschriebene Zahl dazu finden */ [step, setStep] = useState<'menge' | 'zahl'>('menge'), hands = round % 2 === 0, [ref, s] = useSize<HTMLDivElement>(), later = useTimers();
  const N = r.herd.length, plural = ANIMAL[r.kind][1], all = hit.length === r.n;
  let cols = 1, size = 0; for (let c = 1; c <= N; c++) { const k = Math.min(s.w / c, s.h / Math.ceil(N / c)); if (k > size) { size = k; cols = c; } } const rows = Math.ceil(N / cols), cw = s.w / cols, ch = s.h / rows; size = Math.min(size * .88, 210);
  const tap = (i: number) => { if (ok || step === 'zahl') return; if (r.herd[i] !== r.kind) { sfx.soft(); say(`Das ist ${ANIMAL[r.herd[i]][0]}. Wir zählen die ${plural}.`); return; } if (hit.includes(i)) { sfx.tap(); return; } const h = [...hit, i]; setHit(h); sfx.hop(h.length - 1); say(h.length === r.n ? `${NUM[h.length]}. Wie viele sind es? ${hands ? 'Zeig die richtigen Finger.' : 'Such den richtigen Würfel.'}` : NUM[h.length]); };
  const next = () => { if (round + 1 === ROUNDS) return onDone({ mistakes: miss }); const q = make(level, r.n); setR(q); setRound(round + 1); setHit([]); setWrong([]); setOk(false); setStep('menge'); say(`Wie viele ${ANIMAL[q.kind][1]} siehst du?`); };
  const answer = (v: number) => {
    if (ok || wrong.includes(v)) return; if (v !== r.n) { sfx.soft(); setMiss(m => m + 1); setWrong(w => [...w, v]); if (step === 'zahl') { say(`Das ist die ${NUM[v]}. Such die ${NUM[r.n]}.`); return; } setHit([]); say('Fast! Zähl noch einmal mit mir. Tippe jedes Tier an.'); return; }
    sfx.drop(); if (step === 'menge') { setOk(true); say(`Ja, ${NUM[r.n]} ${r.n === 1 ? '' : plural}! Und welche Zahl ist das?`); later(() => { setOk(false); setWrong([]); setStep('zahl'); }, 1100); return; }
    setOk(true); say(`Genau, das ist die ${NUM[r.n]}!`); progress(round + 1, ROUNDS); later(next, 1900);
  };
  return <div className="col fill"><div className="ask">{step === 'menge' ? <>Wie viele <img src={img('a-' + r.kind)} alt={plural} /> siehst du?</> : <>{hands ? <Fingers n={r.n} /> : <Dots n={r.n} />} Welche Zahl ist das?</>}</div>
    <div className="meadow" ref={ref}>{s.w > 0 && r.herd.map((k, i) => { const c = i % cols, y = Math.floor(i / cols), inRow = Math.min(cols, N - y * cols), off = (cols - inRow) * cw / 2, no = hit.indexOf(i); return <button type="button" key={round + '-' + i} data-animal={k} className={`beast ${no >= 0 ? 'hit' : ''} ${ok && k === r.kind ? 'dance' : ''}`} aria-label={ANIMAL[k][0]} onPointerDown={() => tap(i)} style={css({ width: size, height: size, left: off + c * cw + (cw - size) / 2 + r.jit[i][0] * (cw - size) * .8, top: y * ch + (ch - size) / 2 + r.jit[i][1] * (ch - size) * .8, '--d': i * .12 + 's' })}><img src={img('a-' + k)} alt="" draggable={false} />{no >= 0 && <b>{no + 1}</b>}</button>; })}</div>
    <div className={`blocks ${step}`} key={step + round} data-step={step} data-want={r.n}>{r.opts.map((v, i) => <button type="button" key={v} data-n={v} className={`block c${i} ${wrong.includes(v) ? 'off' : ''} ${ok && v === r.n ? 'yes' : ''} ${all && !ok && v === r.n && wrong.length ? 'hint' : ''}`} aria-label={NUM[v]} onClick={() => answer(v)}>{step === 'zahl' ? v : hands ? <Fingers n={v} /> : <Dots n={v} />}</button>)}</div></div>;
}
