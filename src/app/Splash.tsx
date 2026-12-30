import { useEffect, useRef, useState } from 'react';
import { img, sceneUrl } from '../engine/registry';
import type { Save } from '../storage/state';
import { css, Helper, Icon, Kid } from '../components/ui';
import type { Village } from '../world3d/village';
/** Begrüßung: Über den Wolken geht der Titel auf, dann fliegen beide Kinder auf einem großen Vogel über die Insel. Danach wartet alles auf einen Tipp. Ohne 3D stehen sie stattdessen auf dem Hügel. */
export function Splash({ save, night, has3d, village, onDone }: { save: Save; night: boolean; has3d?: boolean; village: () => Village | undefined; onDone: () => void }) {
  const [stage, setStage] = useState<'wolken' | 'flug' | 'huegel' | 'aus'>('wolken'), [ready, setReady] = useState(false), [seen, setSeen] = useState(false), done = useRef(false), { malia, nele } = save.profiles;
  const finish = () => { if (done.current) return; done.current = true; setStage('aus'); setTimeout(onDone, 450); };
  useEffect(() => { const t = setTimeout(() => setSeen(true), 1700); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!seen || has3d === undefined || stage !== 'wolken') return; const v = has3d ? village() : undefined; if (v) { setStage('flug'); v.fly([malia.look, nele.look], () => setReady(true)); return; } setStage('huegel'); const t = setTimeout(() => setReady(true), 2400); return () => clearTimeout(t); }, [seen, has3d]); // eslint-disable-line
  const tap = () => { if (ready) finish(); else if (stage === 'flug') village()?.skip(); else if (stage === 'huegel') setReady(true); else setSeen(true); };
  return <div className={`splash ${night ? 'dusk' : ''} ${stage} ${ready ? 'ready' : ''}`} role="button" tabIndex={0} aria-label={ready ? 'Tippen zum Starten' : 'Asobia wird geladen'} onClick={tap} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') tap(); }}>
    <div className="himmel"><i className="orb" />{[...Array(16)].map((_, i) => <i key={i} className="star" style={css({ left: (i * 61 + 7) % 100 + '%', top: (i * 37 + 5) % 46 + '%', '--d': (i % 5) * .5 + 's', '--s': 6 + (i % 3) * 5 + 'px' })} />)}
      <Puffs /></div>
    {stage === 'huegel' && <div className="hill" style={{ backgroundImage: `url(${sceneUrl('splash')})` }}><div className="crew"><Helper profile={malia} /><Kid profile={malia} /><Kid profile={nele} /><Helper profile={nele} /></div></div>}
    <h1 key={String(ready)}>{[...'Asobia'].map((c, i) => <span key={i} style={css({ '--i': i })}>{c}</span>)}</h1>
    {ready && <span className="tapme"><Icon n="play" />Tippen zum Starten</span>}
  </div>;
}
const Puffs = () => <>{[...Array(9)].map((_, i) => <img key={i} className="puff" src={img('p-wolke')} alt="" style={css({ left: [-14, 60, 22, -10, 66, 30, -20, 52, 10][i] + '%', top: [8, 14, 30, 46, 52, 64, 74, 80, 88][i] + '%', '--w': [42, 50, 34, 60, 66, 54, 80, 86, 70][i] + 'vmax', '--x': (i % 2 ? 70 : -70) + 'vw', '--d': (i % 4) * .4 + 's' })} />)}</>;
/** Kurzer Wolkenvorhang beim Hineinfliegen in die Welt. */
export const CloudGate = ({ name, night }: { name: string; night: boolean }) => <div className={`splash gate2 flug ${night ? 'dusk' : ''}`} aria-hidden="true"><div className="himmel"><Puffs /></div><h2>Hallo {name}!</h2></div>;
