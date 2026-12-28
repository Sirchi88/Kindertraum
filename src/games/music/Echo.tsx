import { useEffect, useRef, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { hz, note, say, sfx } from '../../engine/audio';
import { css, fitGrid, useSize, useTimers } from '../../components/ui';
const CHOIR = ['baer', 'katze', 'ente', 'frosch', 'huhn'], TONE = [0, 4, 7, 12, 16], COL = ['#c24a3a', '#ecb92f', '#6f9f42', '#5f86b8', '#9079b5'], START = [1, 2, 2, 3, 4], ROUNDS = 4;
/** Der Tierchor singt vor, das Kind tippt die Melodie nach. Jede Runde kommt ein Ton dazu. */
export default function Echo({ level, onDone, progress }: GameProps) {
  const n = level === 1 ? 3 : level < 4 ? 4 : 5, [song] = useState(() => { const s: number[] = []; while (s.length < START[level - 1] + ROUNDS) { const k = Math.floor(Math.random() * n); if (k !== s[s.length - 1] || level > 3) s.push(k); } return s; }), [r, setR] = useState(0), [mine, setMine] = useState(false), [lit, setLit] = useState<number>(), pos = useRef(0), miss = useRef(0), later = useTimers(), [ref, s] = useSize<HTMLDivElement>(), len = START[level - 1] + r, G = fitGrid(n, s.w, s.h, 270);
  const sing = (k: number) => { note(hz(TONE[k]), 'floete', .8); note(hz(TONE[k]), 'xylophon', .4); setLit(k); later(() => setLit(l => l === k ? undefined : l), 380); };
  const show = (wait: number) => { setMine(false); pos.current = 0; const gap = level < 3 ? 800 : 620; for (let i = 0; i < len; i++) later(() => sing(song[i]), wait + i * gap); later(() => setMine(true), wait + len * gap); }; useEffect(() => { show(r ? 900 : 3800); }, [r]);
  const tap = (k: number) => { if (!mine) return; sing(k); if (song[pos.current] !== k) { miss.current++; setMine(false); later(() => { sfx.soft(); say('Fast! Hör noch einmal zu.'); }, 350); show(2300); return; } if (++pos.current < len) return; setMine(false); progress(r + 1, ROUNDS); later(sfx.win, 450); if (r + 1 === ROUNDS) later(() => onDone({ mistakes: miss.current }), 1500); else later(() => setR(r + 1), 1300); };
  return <div className="voices echo fill"><div className="turn" data-mine={mine}>{mine ? 'Jetzt du!' : 'Hör zu …'}</div><div className="choir" ref={ref} style={css({ gridTemplateColumns: `repeat(${G.cols},${G.size}px)`, gridAutoRows: G.size + 'px' })}>{G.size > 0 && CHOIR.slice(0, n).map((a, k) => <button type="button" key={a} data-k={k} data-next={mine && song[pos.current] === k} aria-label={`Ton ${k + 1}`} className={lit === k ? 'lit' : ''} style={css({ '--c': COL[k] })} onPointerDown={() => tap(k)}><img src={img('a-' + a)} alt="" draggable={false} /></button>)}</div></div>;
}
