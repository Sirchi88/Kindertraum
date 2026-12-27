import { useState } from 'react';
import { GAMES, HOUSE_INFO } from '../engine/registry';
import { eveningStart } from '../engine/evening';
import { NUM, say, sfx } from '../engine/audio';
import { resetProfile, setProfile, setSettings, useSave, type ProfileId } from '../storage/state';
import { Buddy, Round } from '../components/ui';
/** Kleine Aufgabe für Erwachsene. Zahlen stehen als Wörter da, damit Zahlenkenntnis allein nicht reicht. */
export function Gate({ onPass, onClose }: { onPass: () => void; onClose: () => void }) {
  const [[a, b], setQ] = useState(() => [6 + Math.floor(Math.random() * 4), 4 + Math.floor(Math.random() * 5)]), [v, setV] = useState('');
  const key = (d: string) => { sfx.tap(); const n = v + d, r = String(a * b); if (n.length < r.length) return setV(n); if (n === r) onPass(); else { setV(''); setQ([6 + Math.floor(Math.random() * 4), 4 + Math.floor(Math.random() * 5)]); } };
  return <div className="gate" role="dialog" aria-label="Nur für Eltern"><div className="card"><h2>Nur für Eltern</h2><p>Wie viel ist {NUM[a]} mal {NUM[b]}?</p><output>{v || '…'}</output><div className="pad">{[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => <button type="button" key={d} onClick={() => key(String(d))}>{d}</button>)}<Round icon="back" label="Abbrechen" tone="quiet" onClick={onClose} /><button type="button" onClick={() => key('0')}>0</button></div></div></div>;
}
const Slide = ({ id, label, value, set, done }: { id: string; label: string; value: number; set: (n: number) => void; done?: () => void }) => <label className="slide" htmlFor={id}><span>{label}</span><input id={id} type="range" min="0" max="1" step=".05" value={value} onChange={e => set(+e.target.value)} onPointerUp={done} /><output>{value ? Math.round(value * 100) + ' %' : 'Aus'}</output></label>;
const Pick = <T extends string | number>({ label, value, opts, set }: { label: string; value: T; opts: [T, string][]; set: (v: T) => void }) => <fieldset className="pick"><legend>{label}</legend>{opts.map(([v, n]) => <button type="button" key={v} aria-pressed={v === value} onClick={() => set(v)}>{n}</button>)}</fieldset>;
export function Parents({ onClose }: { onClose: () => void }) {
  const { profiles, settings: s } = useSave(), [ask, setAsk] = useState<ProfileId>(), e = eveningStart(new Date()), clock = `${Math.floor(e)}:${String(Math.floor(e % 1 * 60)).padStart(2, '0')}`;
  return <main className="parents"><header><Round icon="back" label="Zurück" onClick={onClose} /><h1>Elternbereich</h1></header>
    <section><h2>Tag und Laternenabend</h2><Pick label="Licht im Dorf" value={s.light} opts={[['auto', 'Automatisch'], ['tag', 'Immer Tag'], ['abend', 'Immer Laternen']]} set={light => setSettings({ light })} /><p>Automatisch heißt: Laternen ab Sonnenuntergang, spätestens ab 19 Uhr, bis 6:30 Uhr. Heute gehen sie um {clock} Uhr an.</p></section>
    <section><h2>Ton</h2><Slide id="v-music" label="Musik" value={s.music} set={music => setSettings({ music })} /><Slide id="v-sfx" label="Geräusche" value={s.sfx} set={x => setSettings({ sfx: x })} done={sfx.drop} /><Slide id="v-voice" label="Stimme" value={s.voice} set={voice => setSettings({ voice })} done={() => say('So klingt die Stimme.')} /></section>
    <section><h2>Spielzeit</h2><Pick label="Pause vorschlagen nach" value={s.playMinutes} opts={[[0, 'Nie'], [15, '15 Min.'], [30, '30 Min.'], [45, '45 Min.']]} set={playMinutes => setSettings({ playMinutes })} /><p>Ein laufendes Spiel darf immer zu Ende gespielt werden.</p></section>
    {(['malia', 'nele'] as const).map(id => { const p = profiles[id], played = GAMES.filter(g => p.skills[g.id]); return <section key={id}><h2><Buddy kind={p.buddies[0]} /><Buddy kind={p.buddies[1]} />{p.name}</h2>
      <label className="text" htmlFor={'name-' + id}><span>Name</span><input id={'name-' + id} maxLength={14} defaultValue={p.name} onBlur={ev => { const name = ev.target.value.trim(); if (name) setProfile(id, () => ({ name })); else ev.target.value = p.name; }} /></label>
      <Pick label="Schwierigkeit" value={p.tempo} opts={[['leicht', 'Leicht'], ['mittel', 'Mittel'], ['knifflig', 'Knifflig']]} set={tempo => setProfile(id, () => ({ tempo }))} /><p>Innerhalb dieser Stufe passt sich jedes Spiel langsam an.</p>
      {played.length ? <ul>{played.map(g => <li key={g.id}><span>{g.name}<small>{HOUSE_INFO[g.house].name}</small></span><b>{p.skills[g.id].played}× gespielt{g.levels > 1 && `, Stufe ${p.skills[g.id].level}`}</b></li>)}</ul> : <p>Noch nichts gespielt.</p>}
      {ask === id ? <div className="row"><span>Spielstand, Garten und Bilder von {p.name} wirklich löschen?</span><button type="button" className="big" onClick={() => { resetProfile(id); setAsk(undefined); }}>Löschen</button><button type="button" className="big green" onClick={() => setAsk(undefined)}>Behalten</button></div> : <button type="button" className="link" onClick={() => setAsk(id)}>Spielstand zurücksetzen</button>}</section>; })}
    <p className="foot">Alle Daten bleiben auf diesem Gerät. Keine Werbung, keine Käufe, keine Anmeldung.</p></main>;
}
