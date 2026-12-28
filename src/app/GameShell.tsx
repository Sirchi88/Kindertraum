import { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { img, sceneUrl, type GameDef } from '../engine/registry';
import { giftImg, giftName, offer } from '../engine/rewards';
import { clampLevel, freshSkill } from '../engine/difficulty';
import { hush, praise, say, sfx } from '../engine/audio';
import { recordRound, setProfile, type Profile } from '../storage/state';
import { css, Helper, Icon, Kid, Round } from '../components/ui';
class Guard extends Component<{ children: ReactNode; onBack: () => void }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? <div className="note"><p>Das Spiel konnte nicht geladen werden.</p><button className="big" onClick={this.props.onBack}>Zurück</button></div> : this.props.children; } }
export function GameShell({ game, profile, onBack, onHome }: { game: GameDef; profile: Profile; onBack: () => void; onHome: (gift: string) => void }) {
  const [round, setRound] = useState(0), [party, setParty] = useState(false), [pr, setPr] = useState<[number, number]>([0, 0]), View = game.view!;
  const level = useMemo(() => Math.min(game.levels, clampLevel((profile.skills[game.id] ?? freshSkill(profile.tempo)).level, profile.tempo)), [round, game.id]); // Stufe bleibt während einer Runde gleich
  useEffect(() => { const t = setTimeout(() => say(game.intro), 350); return () => { clearTimeout(t); hush(); }; }, [game]);
  return <main className="game" style={{ backgroundImage: `url(${sceneUrl('bg-' + game.back)})` }}>
    <header><Round icon="back" label="Zurück" onClick={onBack} /><h1>{game.name}</h1>{pr[1] > 1 && <span className="meter" role="progressbar" aria-valuenow={pr[0]} aria-valuemax={pr[1]}><i style={{ width: `${pr[0] / pr[1] * 100}%` }} /></span>}<Round icon="voice" label="Anleitung anhören" onClick={() => say(game.intro)} /></header>
    <Guard onBack={onBack}><Suspense fallback={<div className="note"><span className="hopper"><Helper profile={profile} /></span></div>}><section className="field"><View key={round} profile={profile} level={level} progress={(a, b) => setPr([a, b])} onDone={({ mistakes }) => { recordRound(profile.id, game.id, mistakes); setParty(true); }} /></section></Suspense></Guard>
    {['memory', 'puzzle', 'zaehlen', 'farben', 'instrumente'].includes(game.id) && <Helper profile={profile} i={round % 2 as 0 | 1} className="corner" />}
    {party && <Party profile={profile} onAgain={() => { setParty(false); setPr([0, 0]); setRound(r => r + 1); }} onBack={onBack} onHome={onHome} />}
  </main>;
}
function Party({ profile, onAgain, onBack, onHome }: { profile: Profile; onAgain: () => void; onBack: () => void; onHome: (gift: string) => void }) {
  const [gifts] = useState(() => offer(profile.gifts)), [got, setGot] = useState<string>(); useEffect(() => { sfx.win(); say(praise() + ' Such dir etwas für dein eigenes Haus aus.'); }, []);
  const take = (g: string) => { if (got) return; setGot(g); setProfile(profile.id, p => ({ gifts: [...p.gifts, g] })); sfx.drop(); const n = giftName(g); say(`${n[0].toUpperCase() + n.slice(1)} für dein Haus! Wollen wir noch eine Runde spielen?`); };
  return <div className="party" role="dialog" aria-label="Geschafft"><div className="petals" aria-hidden="true">{[...Array(22)].map((_, i) => <i key={i} style={css({ '--x': (i * 37) % 100 + '%', '--t': 2.8 + (i % 5) * .6 + 's', '--w': (i % 7) * -.7 + 's', '--c': ['#eea394', '#f0c03e', '#fffaf0', '#9fb964', '#e58a45'][i % 5] })} />)}</div>
    <div className="card"><div className="cheer"><Helper profile={profile} /><Kid profile={profile} /><Helper profile={profile} i={1} /></div>{!got ? <><h2>Geschafft! Such dir etwas aus.</h2><div className="gifts">{gifts.map(g => <button type="button" key={g} data-gift={g} aria-label={giftName(g)} onClick={() => take(g)}><img src={img(giftImg(g))} alt="" /></button>)}</div></>
      : <><img className="won" src={img(giftImg(got))} alt={giftName(got)} /><div className="row"><button type="button" className="big" onClick={onAgain}><Icon n="again" />Nochmal</button><button type="button" className="big green" onClick={() => onHome(got)}><Icon n="home" />In mein Haus</button><Round icon="back" label="Andere Spiele" onClick={onBack} /></div></>}</div></div>;
}
