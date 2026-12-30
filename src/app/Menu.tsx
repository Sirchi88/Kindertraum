import { useEffect } from 'react';
import { img } from '../engine/registry';
import { say } from '../engine/audio';
import type { ProfileId, Save } from '../storage/state';
import { css, Helper, Icon, Kid, Round } from '../components/ui';
import { Hold } from '../components/Hold';
/** Das ruhige Startmenü: Wer spielt? */
export function Menu({ save, night, onEnter, onEdit, onGrown }: { save: Save; night: boolean; onEnter: (id: ProfileId) => void; onEdit: (id: ProfileId) => void; onGrown: () => void }) {
  useEffect(() => { const t = setTimeout(() => say('Wer spielt heute?'), 500); return () => clearTimeout(t); }, []);
  return <main className={`menu ${night ? 'dusk' : ''}`}><div className="menusky" aria-hidden="true"><i className="dune a" /><i className="dune b" />{[12, 62, 84].map((x, i) => <img key={x} className="drift" src={img('p-wolke')} alt="" style={css({ left: x + '%', top: [9, 5, 24][i] + '%', '--w': [24, 30, 18][i] + 'vmin', '--d': i * -9 + 's' })} />)}</div>
    <h1>Asobia</h1><h2>Wer spielt?</h2>
    <div className="players">{(['malia', 'nele'] as const).map(id => { const p = save.profiles[id]; return <div key={id} className={`seat ${id}`}><button type="button" className="enter" onClick={() => onEnter(id)}><span className="podest"><Kid profile={p} /><Helper profile={p} /></span><b>{p.name}</b></button><Round icon="pen" label={`Figur von ${p.name} ändern`} tone="quiet" onClick={() => onEdit(id)} /></div>; })}</div>
    <Hold label="Erwachsene" onDone={onGrown} className="grownup"><Icon n="grown" />Erwachsene</Hold></main>;
}
