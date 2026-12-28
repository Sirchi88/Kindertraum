import { useEffect, useState } from 'react';
import { img, sceneUrl } from '../engine/registry';
import type { Save } from '../storage/state';
import { css, Helper, Kid } from '../components/ui';
/** Begrüßung beim Öffnen: Die eigenen Figuren und ihre Kuscheltiere warten auf dem Hügel, bis das Dorf fertig ist. */
export function Splash({ save, night, ready, onOpen, onDone }: { save: Save; night: boolean; ready: boolean; onOpen: () => void; onDone: () => void }) {
  const [seen, setSeen] = useState(false), [out, setOut] = useState(false), { malia, nele } = save.profiles;
  useEffect(() => { const t = setTimeout(() => setSeen(true), 3200); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!seen || !ready) return; setOut(true); onOpen(); const t = setTimeout(onDone, 1100); return () => clearTimeout(t); }, [seen, ready]); // eslint-disable-line
  return <div className={`splash ${night ? 'dusk' : ''} ${out ? 'out' : ''}`} role="status" aria-label="Kindertraum wird geladen" onPointerDown={() => setSeen(true)}>
    <i className="orb" />{[...Array(16)].map((_, i) => <i key={i} className="star" style={css({ left: (i * 61 + 7) % 100 + '%', top: (i * 37 + 5) % 46 + '%', '--d': (i % 5) * .5 + 's', '--s': 6 + (i % 3) * 5 + 'px' })} />)}
    {[0, 1, 2].map(i => <img key={i} className={`cloud c${i + 1}`} src={img('p-wolke')} alt="" />)}
    <h1>{[...'Kindertraum'].map((c, i) => <span key={i} style={css({ '--i': i })}>{c}</span>)}</h1>
    <div className="hill" style={{ backgroundImage: `url(${sceneUrl('splash')})` }}><div className="crew"><Helper profile={malia} /><Kid profile={malia} /><Helper profile={malia} i={1} /><Helper profile={nele} i={1} /><Kid profile={nele} /><Helper profile={nele} /></div></div>
  </div>;
}
