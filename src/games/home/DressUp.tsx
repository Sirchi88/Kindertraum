import { useRef, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { setProfile, type BuddyKind, type Slot } from '../../storage/state';
import { Buddy, Icon, startDrag } from '../../components/ui';
export const WARDROBE: [string, Slot, string][] = [['muetze', 'kopf', 'Die Mütze'], ['strohhut', 'kopf', 'Der Strohhut'], ['krone', 'kopf', 'Die Krone'], ['partyhut', 'kopf', 'Der Partyhut'], ['kranz', 'kopf', 'Der Blumenkranz'], ['brille', 'augen', 'Die Brille'], ['sonnenbrille', 'augen', 'Die Sonnenbrille'], ['schal', 'hals', 'Der Schal'], ['fliege', 'hals', 'Die Fliege'], ['kette', 'hals', 'Die Perlenkette']];
export default function DressUp({ profile, onDone }: GameProps) {
  const [who, setWho] = useState<BuddyKind>(profile.buddies[0]), [hop, setHop] = useState(0), [tried, setTried] = useState(0), stage = useRef<HTMLDivElement>(null), fit = profile.outfits[who] ?? {};
  const wear = (k: string, slot: Slot, name: string) => { const on = fit[slot] === k; setProfile(profile.id, p => ({ outfits: { ...p.outfits, [who]: { ...p.outfits[who], [slot]: on ? undefined : k } } })); if (on) sfx.soft(); else { sfx.drop(); say(`${name}! Steht dir gut.`); setTried(t => t + 1); setHop(h => h + 1); } };
  return <div className="dress fill"><div className="who">{profile.buddies.map(b => <button type="button" key={b} aria-pressed={b === who} aria-label={b} onClick={() => { sfx.tap(); setWho(b); }}><Buddy kind={b} /></button>)}</div>
    <div className="model" ref={stage}><Buddy key={who + hop} kind={who} outfit={fit} className="pop" /></div>
    <div className="shelf">{WARDROBE.map(([k, slot, name]) => <div key={k} role="button" tabIndex={0} aria-label={name} aria-pressed={fit[slot] === k} data-wear={k} className="peg" onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') wear(k, slot, name); }}><img src={img('w-' + k)} alt="" draggable={false} onPointerDown={e => startDrag(e, { lift: 1.3, onStart: sfx.pick, onDrop: (x, y, tap, back) => { back(); const r = stage.current!.getBoundingClientRect(); if (tap || (x > r.left && x < r.right && y > r.top && y < r.bottom && fit[slot] !== k)) wear(k, slot, name); } })} /></div>)}</div>
    <button type="button" className="big done" disabled={!tried} onClick={() => onDone({ mistakes: 0 })}><Icon n="check" />Fertig</button></div>;
}
