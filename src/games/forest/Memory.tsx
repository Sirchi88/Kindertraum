import { useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { css, useSize, useTimers } from '../../components/ui';
import { ANIMAL, ANIMALS } from '../names';
import { columns, deal } from './memoryLogic';
export default function Memory({ level, onDone, progress }: GameProps) {
  const [cards] = useState(() => deal(level, ANIMALS)), [open, setOpen] = useState<number[]>([]), [found, setFound] = useState<string[]>([]), [seen] = useState(() => new Set<number>()), [miss, setMiss] = useState(0), [hint, setHint] = useState<number>();
  const [ref, s] = useSize<HTMLDivElement>(), later = useTimers(), { cols, size } = columns(cards.length, s.w - 8, s.h - 8);
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || found.includes(cards[i].kind)) return; sfx.flip(); setHint(undefined); const now = [...open, i]; setOpen(now);
    if (now.length < 2) { // Hilfe nach mehreren Fehlversuchen: die schon gesehene Partnerkarte wackelt
      const mate = cards.findIndex((c, k) => k !== i && c.kind === cards[i].kind); if (miss >= 3 && seen.has(mate)) later(() => setHint(mate), 900); seen.add(i); return; }
    const [a, b] = now, known = seen.has(cards.findIndex((c, k) => k !== a && c.kind === cards[a].kind)); seen.add(i);
    if (cards[a].kind === cards[b].kind) { const f = [...found, cards[a].kind]; later(() => { sfx.drop(); setFound(f); setOpen([]); progress(f.length, cards.length / 2); const n = ANIMAL[cards[a].kind][0]; say(n[0].toUpperCase() + n.slice(1) + '!'); if (f.length === cards.length / 2) later(() => onDone({ mistakes: Math.max(0, miss - 1) }), 900); }, 420); }
    else { if (known) setMiss(m => m + 1); later(() => { setOpen([]); sfx.soft(); }, level < 3 ? 1500 : 1100); }
  };
  return <div className="fill center" ref={ref}><div className="memory" style={css({ '--s': size + 'px', gridTemplateColumns: `repeat(${cols}, ${size}px)` })}>
    {size > 0 && cards.map((c, i) => { const up = open.includes(i) || found.includes(c.kind); return <button type="button" key={c.id} data-kind={c.kind} className={`mcard ${up ? 'up' : ''} ${found.includes(c.kind) ? 'ok' : ''} ${hint === i ? 'hint' : ''}`} aria-label={up ? ANIMAL[c.kind][0] : 'Verdeckte Karte'} onPointerDown={() => flip(i)}><span className="in"><span className="bk"><i /></span><span className="ft"><img src={img('a-' + c.kind)} alt="" draggable={false} /></span></span></button>; })}
  </div></div>;
}
