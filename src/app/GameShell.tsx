import { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { img, sceneUrl, type GameDef } from '../engine/registry';
import { giftImg, giftName, offer, offerWear } from '../engine/rewards';
import { clampLevel, freshSkill } from '../engine/difficulty';
import { hush, praise, say, sfx } from '../engine/audio';
import { addStars, getSave, recordRound, setProfile, STAR_CARD, type Profile } from '../storage/state';
import { css, Helper, Icon, Kid, Round } from '../components/ui';
import { wearing, winName } from '../world3d/look';
class Guard extends Component<{ children: ReactNode; onBack: () => void }, { bad: boolean }> { state = { bad: false }; static getDerivedStateFromError() { return { bad: true }; } render() { return this.state.bad ? <div className="note"><p>Das Spiel konnte nicht geladen werden.</p><button className="big" onClick={this.props.onBack}>Zurück</button></div> : this.props.children; } }
const Loaded = ({ onReady }: { onReady: () => void }) => { useEffect(onReady, []); return null; }; // eslint-disable-line
type Snap = typeof import('../world3d/portrait')['portrait'];
export function GameShell({ game, profile, onBack, onHome, rest }: { game: GameDef; profile: Profile; onBack: () => void; onHome: (gift: string) => void; /** führt go sofort aus oder nach einer fälligen Bewegungspause */ rest: (go: () => void) => void }) {
  const [round, setRound] = useState(0), [party, setParty] = useState(false), [pr, setPr] = useState<[number, number]>([0, 0]), [ready, setReady] = useState(false), [shown, setShown] = useState(false), [open, setOpen] = useState(false), View = game.view!;
  const level = useMemo(() => Math.min(game.levels, clampLevel((profile.skills[game.id] ?? freshSkill(profile.tempo)).level, profile.tempo)), [round, game.id]); // Stufe bleibt während einer Runde gleich
  // Übergang: Das Zeichen des Spiels steht groß im Bild, bis alles geladen ist. Dann öffnet es sich weich zum Spiel.
  useEffect(() => { const t = setTimeout(() => setShown(true), 750); return () => { clearTimeout(t); hush(); }; }, []);
  useEffect(() => { if (!ready || !shown) return; say(game.intro); const t = setTimeout(() => setOpen(true), 650); return () => clearTimeout(t); }, [ready, shown]); // eslint-disable-line
  return <main className={`game back-${game.back}`} style={{ backgroundImage: `url(${sceneUrl('bg-' + game.back)})` }}>
    <header><Round icon="close" label="Spiel schließen" onClick={onBack} /><h1>{game.name}</h1>{pr[1] > 1 && <span className="meter" role="progressbar" aria-valuenow={pr[0]} aria-valuemax={pr[1]}><i style={{ width: `${pr[0] / pr[1] * 100}%` }} /></span>}<Round icon="voice" label="Anleitung anhören" onClick={() => say(game.intro)} /></header>
    <Guard onBack={onBack}><Suspense fallback={null}><section className="field"><View key={round} profile={profile} level={level} progress={(a, b) => setPr([a, b])} onDone={({ mistakes }) => { recordRound(profile.id, game.id, mistakes); addStars(profile.id, mistakes); setParty(true); }} /></section><Loaded onReady={() => setReady(true)} /></Suspense></Guard>
    {!open && <div className={`curtain back-${game.back} ${ready && shown ? 'open' : ''}`} aria-hidden="true"><div><img src={img(game.icon)} alt="" className={game.icon.startsWith('b-') ? 'zoomed' : ''} /><b>{game.name}</b></div></div>}
    {party && <Party profile={profile} onAgain={() => rest(() => { setParty(false); setPr([0, 0]); setRound(r => r + 1); })} onBack={onBack} onHome={onHome} />}
  </main>;
}
const Stars = ({ n }: { n: number }) => <div className="starcard" role="img" aria-label={`${n} von ${STAR_CARD} Sternen`}>{[...Array(STAR_CARD)].map((_, i) => <img key={i} src={img('i-stern-gelb')} alt="" className={i < n ? 'on' : ''} style={css({ '--i': i })} />)}</div>;
function Party({ profile, onAgain, onBack, onHome }: { profile: Profile; onAgain: () => void; onBack: () => void; onHome: (gift: string) => void }) {
  // Volle Sternenkarte: Statt eines Möbelstücks gibt es etwas zum Anziehen
  const [stars] = useState(profile.stars), [wear] = useState(() => stars >= STAR_CARD ? offerWear(profile.wins) : []), [snap, setSnap] = useState<{ f: Snap }>(), [flat, setFlat] = useState(!wear.length), [gifts] = useState(() => offer(profile.gifts)), [got, setGot] = useState<string>(), [won, setWon] = useState<string>(), [on, setOn] = useState(false), dress = !flat;
  useEffect(() => { sfx.win(); say(praise() + (wear.length ? ' Deine Sternenkarte ist voll! Such dir etwas zum Anziehen aus.' : ' Such dir etwas für dein eigenes Haus aus.')); if (wear.length) import('../world3d/portrait').then(m => { m.portrait(profile.look, 'normal', 'ganz', 64); setSnap({ f: m.portrait }); }).catch(() => setFlat(true)); }, []); // eslint-disable-line
  const take = (g: string) => { if (got) return; setGot(g); setProfile(profile.id, p => ({ gifts: [...p.gifts, g] })); sfx.drop(); const n = giftName(g); say(`${n[0].toUpperCase() + n.slice(1)} für dein Haus! Wollen wir noch eine Runde spielen?`); };
  const win = (w: string) => { if (won) return; setWon(w); setProfile(profile.id, p => ({ wins: [...p.wins, w], stars: 0 })); sfx.win(); say(`${winName(w)}! Das gehört jetzt dir. Möchtest du es gleich anziehen?`); };
  const put = () => { if (!won || !snap) return; const look = wearing(getSave().profiles[profile.id].look, won); setProfile(profile.id, () => ({ look, face: snap.f(look, 'winken') })); setOn(true); sfx.drop(); say('Das steht dir super!'); };
  const go = <div className="row"><button type="button" className="big" onClick={onAgain}><Icon n="again" />Nochmal</button>{got && <button type="button" className="big green" onClick={() => onHome(got)}><Icon n="home" />In mein Haus</button>}{won && !on && <button type="button" className="big green" onClick={put}><Icon n="shirt" />Anziehen</button>}<Round icon="close" label="Andere Spiele" onClick={onBack} /></div>;
  return <div className="party" role="dialog" aria-label="Geschafft"><div className="petals" aria-hidden="true">{[...Array(22)].map((_, i) => <i key={i} style={css({ '--x': (i * 37) % 100 + '%', '--t': 2.8 + (i % 5) * .6 + 's', '--w': (i % 7) * -.7 + 's', '--c': ['#eea394', '#f0c03e', '#fffaf0', '#9fb964', '#e58a45'][i % 5] })} />)}</div>
    <div className="card"><div className="cheer"><Kid profile={profile} /><Helper profile={profile} /></div><Stars n={won ? 0 : stars} />
      {dress ? !won ? <><h2>Sternenkarte voll! Was gefällt dir?</h2><div className="gifts wears">{wear.map(w => <button type="button" key={w} data-wear={w} aria-label={winName(w)} onClick={() => win(w)}>{snap && <img src={snap.f(wearing(profile.look, w), 'normal', 'ganz', 300)} alt="" />}</button>)}</div></> : <><h2>{winName(won)}</h2>{!on && snap && <img className="won" src={snap.f(wearing(profile.look, won), 'jubel', 'ganz', 420)} alt="" />}{go}</>
        : !got ? <><h2>Geschafft! Such dir etwas aus.</h2><div className="gifts">{gifts.map(g => <button type="button" key={g} data-gift={g} aria-label={giftName(g)} onClick={() => take(g)}><img src={img(giftImg(g))} alt="" /></button>)}</div></>
          : <><img className="won" src={img(giftImg(got))} alt={giftName(got)} />{go}</>}</div></div>;
}
