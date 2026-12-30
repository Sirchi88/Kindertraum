import { useEffect, useRef, useState } from 'react';
import { img, shotUrl, type GameDef } from '../engine/registry';
import { sfx } from '../engine/audio';
import { css, Icon } from './ui';
/** Große Spielkarten zum Durchwischen: Bild aus dem Spiel, Zeichen und Name. first = eine Karte, die vorn steht. */
export function GameCards({ list, onPick, first }: { list: GameDef[]; onPick: (g: GameDef) => void; first?: { key: string; pics: string[]; name: string; go: () => void } }) {
  const box = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), n = list.length + (first ? 1 : 0), key = list.map(g => g.id).join();
  const look = () => { const b = box.current; if (!b) return; const c = [...b.children] as HTMLElement[], m = b.scrollLeft + b.clientWidth / 2; let best = 0, d = 1e9; c.forEach((e, i) => { const q = Math.abs(e.offsetLeft + e.offsetWidth / 2 - m); if (q < d) { d = q; best = i; } }); if (b.scrollLeft < 4) best = 0; else if (b.scrollLeft > b.scrollWidth - b.clientWidth - 4) best = c.length - 1; setAt(best); };
  useEffect(() => { box.current?.scrollTo({ left: 0 }); setAt(0); }, [key]);
  const go = (d: number) => { const b = box.current, e = b?.children[Math.max(0, Math.min(n - 1, at + d))] as HTMLElement | undefined; if (!b || !e) return; sfx.tap(); b.scrollTo({ left: e.offsetLeft - (b.clientWidth - e.offsetWidth) / 2, behavior: 'smooth' }); };
  return <div className="cards"><div className="cardrow" ref={box} onScroll={look}>
    {first && <button type="button" className="gcard visit" data-visit={first.key} onClick={() => { sfx.drop(); first.go(); }}><span className="shot folkshot">{first.pics.map(p => <img key={p} src={img(p)} alt="" />)}</span><b>{first.name}</b></button>}
    {list.map((g, i) => <button type="button" key={g.id} className="gcard" data-game={g.id} style={css({ '--d': Math.min(i, 5) * .05 + 's' })} onClick={() => { sfx.drop(); onPick(g); }}><span className="shot"><img src={shotUrl(g.id)} alt="" loading={i > 3 ? 'lazy' : undefined} onError={e => { e.currentTarget.style.visibility = 'hidden'; }} /><i><img src={img(g.icon)} alt="" className={g.icon.startsWith('b-') ? 'zoomed' : ''} /></i></span><b>{g.name}</b></button>)}</div>
    <div className="cardnav"><button type="button" aria-label="Vorherige Spiele" disabled={at === 0} onClick={() => go(-1)}><Icon n="back" /></button><span aria-hidden="true">{[...Array(n)].map((_, i) => <i key={i} className={i === at ? 'on' : ''} />)}</span><button type="button" aria-label="Weitere Spiele" disabled={at >= n - 1} onClick={() => go(1)}><Icon n="next" /></button></div></div>;
}
