import { useEffect, useMemo, useRef, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { hz, noise, note, say, sfx, thump } from '../../engine/audio';
import { css, Icon, Kid, useSize, useTimers } from '../../components/ui';
import { clamp, Folk, useFrame } from './kit';
interface Slot { k: string; /** Mitte in Steinbreiten, von der Hausmitte aus */ x: number; /** Unterkante in Steinhöhen */ y: number; w: number; h: number }
const S = (k: string, x: number, y: number, w = 1, h = 1): Slot => ({ k, x, y, w, h });
const PLANS: Slot[][] = [
  [S('q-tuerwand', -.5, 0), S('q-fensterwand', .5, 0), S('q-dach', 0, 1, 2.5, 1.07)],
  [S('q-tuerwand', -.5, 0), S('q-fensterwand', .5, 0), S('q-dach', 0, 1, 2.5, 1.07), S('q-kamin', .62, 1.5, .5, .74)],
  [S('q-tuerwand', -.5, 0), S('q-mauer', .5, 0), S('q-fensterwand', -.5, 1), S('q-fensterwand', .5, 1), S('q-dach', 0, 2, 2.5, 1.07)],
  [S('q-tuerwand', -.5, 0), S('q-mauer', .5, 0), S('q-fensterwand', -.5, 1), S('q-fensterwand', .5, 1), S('q-dach', 0, 2, 2.5, 1.07), S('q-kamin', .62, 2.5, .5, .74)],
  [S('q-fensterwand', -1, 0), S('q-tuerwand', 0, 0), S('q-fensterwand', 1, 0), S('q-mauer', -.5, 1), S('q-fensterwand', .5, 1), S('q-dach', 0, 2, 2.5, 1.07), S('q-kamin', .62, 2.5, .5, .74)]
], TOL = [.62, .54, .46, .4, .34], NAME: Record<string, string> = { 'q-tuerwand': 'die Wand mit der Tür', 'q-fensterwand': 'die Wand mit dem Fenster', 'q-mauer': 'eine Mauer', 'q-dach': 'das Dach', 'q-kamin': 'der Schornstein' };
/** Opas Baustelle: Der Kran wird mit Knöpfen gesteuert. Fahren, greifen, fahren, absetzen, bis das Haus steht. */
export default function Crane({ level, profile, onDone, progress }: GameProps) {
  const plan = PLANS[level - 1], [set, setSet] = useState(0), [carry, setCarry] = useState(false), [move, setMove] = useState<'frei' | 'greifen' | 'setzen' | 'fertig'>('frei'), st = useRef({ x: .2, v: 0, y: 0, a: 0, av: 0 }), dir = useRef(0), miss = useRef(0), later = useTimers(), [ref, s] = useSize<HTMLDivElement>(), rig = useRef<HTMLDivElement>(null), cable = useRef<HTMLDivElement>(null), hum = useRef(0), wide = s.w > s.h * 1.2;
  const top = Math.max(...plan.map(p => p.y + p.h)), ground = s.h * (wide ? .93 : .76), U = Math.min((ground * .8) / (top + 1.25), s.w * (wide ? .115 : .17)), truck = wide ? .13 : .18, house = .72, slot = plan[set] as Slot | undefined, rail = s.h * .035, target = slot ? house + slot.x * U / Math.max(1, s.w) : 0, tw = Math.min(U * 2, s.w * .4), ww = slot ? Math.min(slot.w * U, tw * .62) : 0, wt = slot ? ground - tw * .36 - ww * slot.h / slot.w : 0;
  const text = useMemo(() => 'Fahr mit den Pfeilen über den Laster und drück auf Greifen.', []);
  useEffect(() => { later(() => say(text), 5200); }, []); // eslint-disable-line
  const act = () => {
    if (move !== 'frei' || !slot || !s.w) return; const o = st.current; dir.current = 0;
    if (!carry) { if (Math.abs(o.x - truck) * s.w > tw * .42) { sfx.soft(); say(o.x > truck ? 'Fahr weiter nach links, bis über den Laster.' : 'Fahr weiter nach rechts, bis über den Laster.'); return; } setMove('greifen'); note(hz(2), 'weich', .3); return; }
    const off = (o.x - target) * s.w / U; if (Math.abs(off) > TOL[level - 1]) { miss.current++; sfx.soft(); say(off > 0 ? 'Noch ein Stück nach links.' : 'Noch ein Stück nach rechts.'); return; } setMove('setzen'); note(hz(2), 'weich', .3);
  };
  const low = !slot ? 0 : move === 'greifen' ? wt - rail - U * .32 : ground - (slot.y + slot.h) * U - rail - U * .32;
  useFrame((dt, t) => {
    const o = st.current; if (!s.w) return; const want = move === 'frei' ? dir.current * .34 : 0, v0 = o.v; o.v += (want - o.v) * Math.min(1, dt * 7); o.x = clamp(o.x + o.v * dt, .08, .92); if (o.x <= .08 || o.x >= .92) o.v = 0; if (Math.abs(o.v) > .06 && t > hum.current) { hum.current = t + .22; thump(95, .16); }
    if (move === 'setzen') o.x += (target - o.x) * Math.min(1, dt * 7); if (move === 'greifen') o.x += (truck - o.x) * Math.min(1, dt * 7);
    o.av += (-o.a * 26 - o.av * 2.4 - (o.v - v0) / Math.max(.004, dt) * 2.3) * dt; o.a = clamp(o.a + o.av * dt, -.45, .45);
    const goal = move === 'greifen' || move === 'setzen' ? low : s.h * .015; o.y += Math.max(-s.h * .75 * dt, Math.min(s.h * .62 * dt, goal - o.y));
    if (move === 'greifen' && Math.abs(o.y - low) < 3) { setCarry(true); setMove('frei'); thump(180, .5); say(`Das ist ${NAME[slot!.k]}. Fahr dahin, wo es leuchtet, und drück auf Absetzen.`); } if (move === 'setzen' && Math.abs(o.y - low) < 3 && Math.abs(o.x - target) * s.w < 3) placed();
    if (rig.current) rig.current.style.transform = `translateX(${o.x * s.w}px)`; if (cable.current) { cable.current.style.rotate = o.a + 'rad'; cable.current.style.setProperty('--l', o.y + 'px'); }
  });
  const placed = () => { const n = set + 1; setCarry(false); setSet(n); setMove('frei'); st.current.av = 0; noise('klatsch', .5); thump(75, .9); progress(n, plan.length); if (n < plan.length) { sfx.drop(); say('Sitzt! Hol das nächste Teil.'); return; } setMove('fertig'); later(() => { sfx.win(); say('Das Haus steht! Opa hebt den Daumen. Prima gebaut!'); }, 500); later(() => onDone({ mistakes: Math.floor(miss.current / 2) }), 4200); };
  const hold = (d: number) => ({ onPointerDown: (e: React.PointerEvent<HTMLElement>) => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* losgelassen */ } dir.current = d; }, onPointerUp: () => { dir.current = 0; }, onPointerCancel: () => { dir.current = 0; }, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') dir.current = d; }, onKeyUp: () => { dir.current = 0; }, onBlur: () => { dir.current = 0; } });
  const part = (p: Slot, cls: string, i: number) => <img key={cls + i} src={img(p.k)} alt="" draggable={false} className={`brickpart ${p.k === 'q-dach' ? 'roof' : ''} ${cls}`} style={css({ left: house * s.w + (p.x - p.w / 2) * U + 'px', top: ground - (p.y + p.h) * U + 'px', width: p.w * U + 'px', height: p.h * U + 'px', zIndex: p.k === 'q-kamin' ? 1 : 2 })} />;
  return <div className="site fill"><div className="plot" ref={ref} data-target={target.toFixed(3)} data-truck={truck} data-carry={carry} data-set={set}>{s.w > 0 && <><img className="air" src={img('p-sonne')} alt="" style={{ left: '9%', top: '13%' }} /><img className="air flott" src={img('p-wolke')} alt="" style={{ left: '34%', top: '19%' }} /><img className="air flott b" src={img('p-wolke')} alt="" style={{ left: '66%', top: '10%' }} /><i className="erdreich" style={{ top: ground }} />{plan.map((p, i) => i >= set && part(p, `ghostpart ${i === set && carry ? 'next' : ''}`, i))}{plan.map((p, i) => i < set && part(p, 'built', i))}
    <div className="lorry" style={{ left: truck * s.w - tw * .28, top: ground - tw * .83, width: tw }}><img src={img('p-laster')} alt="" /></div>{slot && !carry && move !== 'fertig' && <img className={`brickpart waiting ${slot.k === 'q-dach' ? 'roof' : ''}`} src={img(slot.k)} alt="" style={{ left: truck * s.w - ww / 2, top: wt, width: ww, height: slot ? ww * slot.h / slot.w : 0 }} />}
    <i className="jib" style={{ top: rail }} /><div className="rig" ref={rig} style={{ top: rail }}><i className="trolley" /><div className="cable" ref={cable}><i /><img className="hook" src={img('q-haken')} alt="" style={{ width: U * .42 }} />{carry && slot && <img className={`brickpart ${slot.k === 'q-dach' ? 'roof' : ''}`} src={img(slot.k)} alt="" style={{ left: -slot.w * U / 2, top: `calc(var(--l) + ${U * .32}px)`, width: slot.w * U, height: slot.h * U }} />}</div></div>
    <div className="builders"><Folk who="opa-lippenstift" mood={move === 'fertig' ? '-jubel' : ''} /><Kid profile={profile} /></div></>}</div>
    <div className="levers"><button type="button" className="big" aria-label="Nach links fahren" {...hold(-1)}><Icon n="back" /></button><button type="button" className={`big ${carry ? 'green' : 'grabbtn'}`} disabled={move !== 'frei'} onClick={act}>{carry ? 'Absetzen' : 'Greifen'}</button><button type="button" className="big" aria-label="Nach rechts fahren" {...hold(1)}><Icon n="next" /></button></div></div>;
}
