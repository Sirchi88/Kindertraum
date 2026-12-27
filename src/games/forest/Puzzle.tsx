import { useMemo, useState } from 'react';
import { sceneUrl, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { css, shuffle, startDrag, useSize, useTimers } from '../../components/ui';
import { edges, GRID, outline } from './puzzleLogic';
const PICS: [string, string][] = [['schafteich', 'Die Schafe am Teich!'], ['hofleben', 'Kuh, Huhn und Schwein auf dem Bauernhof!'], ['waldfest', 'Igel, Eule und Fuchs im Zauberwald!'], ['hasengarten', 'Drei Hasen im Möhrengarten!'], ['laternennacht', 'Gute Nacht, Bär und Eule!'], ['froschkonzert', 'Die Frösche machen Musik!']];
export default function Puzzle({ level, onDone, progress, profile }: GameProps) {
  const [pic] = useState(() => PICS[((profile.skills.puzzle?.played ?? 0)) % PICS.length]), [cols, rows] = GRID[level - 1], n = cols * rows;
  const [sh] = useState(() => edges(cols, rows)), [slots] = useState(() => shuffle([...Array(n).keys()])), [spread] = useState(() => slots.map(() => [Math.random() - .5, Math.random() - .5]));
  const [home, setHome] = useState<number[]>([]), [top, setTop] = useState<number[]>([]), [free, setFree] = useState<Record<number, [number, number]>>({}), [miss, setMiss] = useState(0), [hint, setHint] = useState<number>(), [ref, s] = useSize<HTMLDivElement>(), later = useTimers();
  const L = useMemo(() => { // Tafel und Ablage: übereinander im Hochformat, nebeneinander im Querformat
    const wide = s.w > s.h * 1.15, fit = (bw: number) => { const bh = bw * .75; const bx = wide ? 14 : (s.w - bw) / 2, by = wide ? (s.h - bh) / 2 : 12, tray = wide ? { x: bw + 34, y: 4, w: s.w - bw - 38, h: s.h - 8 } : { x: 4, y: bh + 34, w: s.w - 8, h: s.h - bh - 38 };
    const pw = bw / cols, ph = bh / rows; let tc = 1, sc = 0; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), k = Math.min(tray.w / c / pw, tray.h / r / ph); if (k > sc) { sc = k; tc = c; } } return { bw, bh, bx, by, tray, pw, ph, tc, tr: Math.ceil(n / tc), sc }; };
    // Tafel so groß wie möglich, aber zwischen den Teilen in der Ablage bleibt Luft für die Nasen
    let bw = Math.min(wide ? s.w * .6 : s.w - 28, (wide ? s.h - 28 : s.h * .54) * 4 / 3), l = fit(bw); for (let i = 0; i < 12 && l.sc < 1.2; i++) l = fit(bw *= .95); return l;
  }, [s.w, s.h, cols, rows, n]);
  const { pw, ph } = L, t = Math.min(pw, ph) * .3, m = t * 1.15, url = sceneUrl('p-' + pic[0]);
  const spot = (i: number): [number, number] => { if (home.includes(i)) return [L.bx + (i % cols) * pw, L.by + Math.floor(i / cols) * ph]; if (free[i]) return [free[i][0] * s.w, free[i][1] * s.h]; const k = slots.indexOf(i), cw = L.tray.w / L.tc, ch = L.tray.h / L.tr, jx = Math.max(0, cw - pw) * .5, jy = Math.max(0, ch - ph) * .5; return [Math.min(s.w - pw, Math.max(0, L.tray.x + (k % L.tc) * cw + (cw - pw) / 2 + spread[k][0] * jx)), Math.min(s.h - ph, Math.max(0, L.tray.y + Math.floor(k / L.tc) * ch + (ch - ph) / 2 + spread[k][1] * jy))]; };
  return <div className="fill" ref={ref}>{s.w > 0 && <>
    <div className="pboard" style={{ left: L.bx, top: L.by, width: L.bw, height: L.bh }}><img src={url} alt="" draggable={false} style={{ opacity: level <= 2 ? .42 : level <= 4 ? .24 : .12 }} />
      <svg viewBox={`${m} ${m} ${L.bw} ${L.bh}`}>{sh.map((e, i) => <path key={i} className={hint === i ? 'hint' : ''} transform={`translate(${(i % cols) * pw} ${Math.floor(i / cols) * ph})`} d={outline(pw, ph, e, t, m)} />)}</svg></div>
    {sh.map((e, i) => { const [x, y] = spot(i), ok = home.includes(i), d = outline(pw, ph, e, t, m), W = pw + 2 * m, H = ph + 2 * m; return <div key={i} data-piece={i} className={`piece ${ok ? 'ok' : ''}`} style={css({ left: x - m, top: y - m, width: W, height: H, zIndex: ok ? 1 : 10 + top.indexOf(i) })}
      onPointerDown={ok ? undefined : ev => { const el = ev.currentTarget; startDrag(ev, { lift: 1.04, onStart: () => { sfx.pick(); setTop(o => [...o.filter(k => k !== i), i]); }, onDrop: (cx, cy, tap, back) => {
        const r = ref.current!.getBoundingClientRect(), px = cx - r.left - pw / 2, py = cy - r.top - ph / 2, hx = L.bx + (i % cols) * pw, hy = L.by + Math.floor(i / cols) * ph; el.style.translate = ''; el.style.scale = ''; el.style.transition = 'none'; if (tap) return back();
        if (Math.hypot(px - hx, py - hy) < Math.min(pw, ph) * (level < 3 ? .5 : .36)) { const h = [...home, i]; setHome(h); sfx.drop(); setHint(undefined); progress(h.length, n); if (h.length === n) later(() => { say(pic[1]); later(() => onDone({ mistakes: Math.floor(miss / Math.max(2, n / 3)) }), 2300); }, 300); }
        else { setFree(f => ({ ...f, [i]: [Math.max(0, Math.min(r.width - pw, px)) / r.width, Math.max(0, Math.min(r.height - ph, py)) / r.height] })); if (px + pw / 2 > L.bx && px + pw / 2 < L.bx + L.bw && py + ph / 2 > L.by && py + ph / 2 < L.by + L.bh) { setMiss(q => q + 1); if (miss % 3 === 2) { setHint(i); say('Schau mal, hier passt es hin.'); } } } } }); }}>
      <svg viewBox={`0 0 ${W} ${H}`}><defs><clipPath id={`pc${i}`}><path d={d} /></clipPath></defs><g clipPath={`url(#pc${i})`}><image href={url} x={m - (i % cols) * pw} y={m - Math.floor(i / cols) * ph} width={L.bw} height={L.bh} preserveAspectRatio="none" /></g><path className="grab" d={d} /></svg></div>; })}
  </>}</div>;
}
