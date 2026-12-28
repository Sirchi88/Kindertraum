import { useEffect, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { say, sfx } from '../../engine/audio';
import { Buddy, shuffle, useTimers } from '../../components/ui';
import { WARDROBE } from './DressUp';
import { Rub } from './Care';
import type { Outfit } from '../../storage/state';
const ASK = ['Der Wecker klingelt! Tippe dein Kuscheltier wach.', 'Guten Morgen! Wasch die Flecken mit dem Schwamm weg.', 'Jetzt Zähne putzen. Immer schön hin und her.', 'Was möchte dein Kuscheltier heute anziehen?'];
export default function Morning({ profile, level, onDone, progress }: GameProps) {
  const [step, setStep] = useState(0), [taps, setTaps] = useState(0), [who] = useState(() => profile.buddies[(profile.skills.morgen?.played ?? 0) % 2]), [fit, setFit] = useState<Outfit>({}), [wear] = useState(() => shuffle(WARDROBE).slice(0, level < 3 ? 3 : 5)), later = useTimers(), need = level < 3 ? 3 : 5;
  const [mud] = useState(() => shuffle([{ x: 36, y: 34 }, { x: 64, y: 30 }, { x: 50, y: 72 }, { x: 30, y: 64 }, { x: 70, y: 66 }, { x: 42, y: 88 }]).slice(0, level + 2));
  useEffect(() => { progress(step, 4); if (step) say(ASK[step]); }, [step]);
  const next = () => { sfx.win(); later(() => setStep(s => s + 1), 1000); }, wake = () => { if (taps >= need) return; const t = taps + 1; setTaps(t); sfx.hop(t); if (t === need) { say('Gäääähn. Guten Morgen!'); next(); } };
  const awake = taps >= need || step > 0;
  return <div className="morning fill"><div className="steps" aria-hidden="true">{['wecker', 'schwamm', 'zahnbuerste'].map((k, i) => <span key={k} className={step > i ? 'ok' : step === i ? 'now' : ''}><img src={img('p-' + k)} alt="" /></span>)}<span className={step === 3 ? 'now' : ''}><img src={img('w-schal')} alt="" /></span></div>
    <div className="stagebox"><div className={`figure ${step === 0 && !awake ? 'dozing' : ''}`} role={step === 0 ? 'button' : undefined} aria-label={step === 0 ? 'Aufwecken' : undefined} data-step={step} onPointerDown={step === 0 ? wake : undefined}>
      {awake ? <Buddy key={'w' + step} kind={who} outfit={fit} className="pop" /> : <span className="buddy" key={taps}><img src={img(`b-${who}-schlaf`)} alt="" draggable={false} /></span>}
      {step === 0 && !awake && <b className="zzz">z<i>z</i><u>z</u></b>}{step === 1 && <Rub key="a" tool="schwamm" kind="dreck" spots={mud} onAll={() => { say('Alles sauber!'); next(); }} />}{step === 2 && <Rub key="b" tool="zahnbuerste" kind="zahn" spots={[{ x: 42, y: 45 }, { x: 50, y: 48 }, { x: 58, y: 45 }]} onAll={() => { say('Blitzblank!'); next(); }} />}</div>
      {step === 0 && <button type="button" className={`alarm ${awake ? '' : 'ring'}`} aria-label="Wecker" onClick={wake}><img src={img('p-wecker')} alt="" /></button>}</div>
    {step >= 3 && <div className="wearrow">{wear.map(([k, slot, name]) => <button type="button" key={k} data-wear={k} aria-label={name} disabled={step > 3} onClick={() => { setFit({ [slot]: k }); sfx.drop(); say(`${name}! Fertig für den Tag.`); setStep(4); later(() => onDone({ mistakes: 0 }), 2200); }}><img src={img('w-' + k)} alt="" /></button>)}</div>}</div>;
}
