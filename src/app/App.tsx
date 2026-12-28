import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { GAMES, gamesOf, HOUSE_INFO, img, type HouseId } from '../engine/registry';
import { applyVolume, hush, say, setCalm, sfx, unlock } from '../engine/audio';
import { isEvening } from '../engine/evening';
import { useSave, type ProfileId } from '../storage/state';
import { Buddy, Helper, Icon, Kid, Round } from '../components/ui';
import { Gate, Parents } from '../parents/Parents';
import { GameShell } from './GameShell';
import { Splash } from './Splash';
import { World } from './World';
import type { Spot, Village } from '../world3d/village';
import type { Couple } from '../world3d/parlor';
const KidEditor = lazy(() => import('./KidEditor')), HomeView = lazy(() => import('./HomeView')), ParlorView = lazy(() => import('./ParlorView'));
const dorf = () => (window as unknown as { dorf?: Village }).dorf;
type View = { at: 'start' } | { at: 'dorf'; who: ProfileId } | { at: 'figur'; who: ProfileId } | { at: 'heim'; who: ProfileId; gift?: string } | { at: 'haus'; who: ProfileId; house: HouseId } | { at: 'spiel'; who: ProfileId; game: string } | { at: 'stube'; who: ProfileId; house: Couple } | { at: 'eltern' };
/** Prüft jede halbe Minute und beim Zurückkehren in die App, ob es Abend ist. */
function useEvening(mode: 'auto' | 'tag' | 'abend') { const [n, set] = useState(() => isEvening(new Date(), mode)); useEffect(() => { const f = () => set(isEvening(new Date(), mode)); f(); const t = setInterval(f, 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); }; }, [mode]); return n; }
export function App() {
  const save = useSave(), [view, setView] = useState<View>({ at: 'start' }), [has3d, setHas] = useState<boolean>(), [gate, setGate] = useState<null | 'eltern' | 'pause'>(null), [tired, setTired] = useState(false), [pic, setPic] = useState<string>(), night = useEvening(save.settings.light), used = useRef(0), [splash, setSplash] = useState(true), [dive, setDive] = useState(false), first = useRef(true);
  const who = 'who' in view ? save.profiles[view.who] : undefined, limit = save.settings.playMinutes;
  const back = useCallback((v: View): View => v.at === 'spiel' ? { at: 'haus', who: v.who, house: GAMES.find(g => g.id === v.game)!.house } : v.at === 'stube' ? { at: 'haus', who: v.who, house: v.house } : v.at === 'haus' || v.at === 'heim' ? { at: 'dorf', who: v.who } : { at: 'start' }, []);
  const goBack = useCallback(() => { hush(); setPic(undefined); setView(back); }, [back]);
  useEffect(() => { document.documentElement.classList.toggle('night', night); document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#35335a' : '#c8ab7e'); setCalm(night); if (first.current) { first.current = false; return; } if (view.at === 'dorf') say(night ? 'Schau, es wird Abend. Die Laternen gehen an.' : 'Guten Morgen! Die Sonne ist da.'); }, [night]);
  useEffect(() => { applyVolume(); }, [save.settings]);
  useEffect(() => { const f = () => unlock(); addEventListener('pointerdown', f); addEventListener('contextmenu', stopMenu); return () => { removeEventListener('pointerdown', f); removeEventListener('contextmenu', stopMenu); }; }, []);
  // Zurück-Taste (Android) führt eine Ebene nach oben statt aus der App heraus
  useEffect(() => { const push = () => { try { history.pushState({ k: 1 }, ''); } catch { /* eingebettete Vorschau */ } }; push(); const f = () => { goBack(); push(); }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, [goBack]);
  useEffect(() => { used.current = 0; setTired(false); if (!limit) return; const t = setInterval(() => { if (!document.hidden) used.current += 5; if (used.current >= limit * 60) setTired(true); }, 5000); return () => clearInterval(t); }, [limit]);
  const enter = (id: ProfileId, edit = !save.profiles[id].made) => { unlock(); sfx.drop(); if (edit) return setView({ at: 'figur', who: id }); setView({ at: 'dorf', who: id }); say(`Hallo ${save.profiles[id].name}! ${night ? 'Es ist Abend im Dorf. Wohin möchtest du?' : 'Wohin gehen wir heute?'}`); };
  const home = (gift?: string) => { if (!who) return; hush(); setDive(!gift); setView({ at: 'heim', who: who.id, gift }); };
  useEffect(() => { if (!dive) return; const t = setTimeout(() => setDive(false), 1000); return () => clearTimeout(t); }, [dive]);
  const open = (h: Spot) => { if (view.at !== 'dorf') return; sfx.drop(); if (h === 'heim') return home(); say(HOUSE_INFO[h].hello); setView({ at: 'haus', who: view.who, house: h }); };
  const game = view.at === 'spiel' ? GAMES.find(g => g.id === view.game) : undefined;
  return <div className={`app at-${view.at}`}>
    <World night={night} active={['start', 'dorf', 'haus'].includes(view.at) || dive} who={who} look={view.at === 'haus' ? view.house : view.at === 'heim' ? 'heim' : undefined} onPick={open} onReady={setHas} />
    {view.at === 'start' && !splash && <main className="start"><h1>Kindertraum</h1><div className="kids">{(['malia', 'nele'] as const).map(id => { const p = save.profiles[id]; return <div key={id} className={`seat ${id}`}><button type="button" className="enter" onClick={() => enter(id)}><span className="pair"><Helper profile={p} /><Kid profile={p} /><Helper profile={p} i={1} /></span><b>{p.name}</b></button><Round icon="pen" label={`Figur von ${p.name} ändern`} tone="quiet" onClick={() => enter(id, true)} /></div>; })}</div><div className="corner-btn"><Round icon="gear" label="Elternbereich" tone="quiet" onClick={() => setGate('eltern')} /></div></main>}
    {view.at === 'dorf' && who && <><nav className="hud"><Round icon="back" label="Zur Auswahl" onClick={goBack} /><button type="button" className="chip" aria-label="Meine Figur ändern" onClick={() => { sfx.tap(); setView({ at: 'figur', who: who.id }); }}><Kid profile={who} head />{who.name}</button><span className="grow" /><Round icon="again" label="Ganzes Dorf zeigen" tone="quiet" onClick={() => dorf()?.home()} /><button type="button" className="chip" aria-label="Mein Haus" onClick={() => { sfx.tap(); home(); }}><img src={img('h-heim')} alt="" /></button></nav>
      {has3d === false && <div className="flat">{(Object.keys(HOUSE_INFO) as HouseId[]).map(h => <button type="button" key={h} aria-label={HOUSE_INFO[h].name} onClick={() => open(h)}><img src={img('h-' + h)} alt="" /></button>)}</div>}</>}
    <Suspense fallback={<div className="wait" />}>{view.at === 'figur' && who && <KidEditor key={who.id} profile={who} night={night} onDone={() => setView({ at: 'dorf', who: who.id })} />}{view.at === 'heim' && who && !dive && <HomeView profile={who} night={night} gift={view.gift} onBack={goBack} />}{view.at === 'stube' && who && <ParlorView profile={who} who={view.house} night={night} onBack={goBack} />}</Suspense>
    {view.at === 'haus' && who && <main className="house"><div className="sheet"><header><Round icon="back" label="Zurück ins Dorf" onClick={goBack} /><h1>{HOUSE_INFO[view.house].name}</h1></header><div className="games">{(view.house === 'pommes' || view.house === 'lippenstift') && <button type="button" className="visit" data-visit={view.house} onClick={() => { sfx.drop(); setView({ at: 'stube', who: who.id, house: view.house as Couple }); }}><span><img src={img(`e-opa-${view.house}`)} alt="" /><img src={img(`e-oma-${view.house}-wink`)} alt="" /></span><span><b>Komm herein!</b><small>Drinnen alles antippen und entdecken</small></span></button>}{gamesOf(view.house).map(g => <button type="button" key={g.id} data-game={g.id} onClick={() => { sfx.drop(); if (g.view) setView({ at: 'spiel', who: who.id, game: g.id }); else home(); }}><img src={img(g.icon)} alt="" className={g.icon.startsWith('b-') ? 'zoomed' : ''} /><b>{g.name}</b><small>{g.about}</small></button>)}</div>
      {view.house === 'atelier' && who.pictures.length > 0 && <div className="gallery" aria-label="Meine Bilder">{who.pictures.map((p, i) => <button type="button" key={p.length + '-' + i} aria-label={`Bild ${i + 1} ansehen`} onClick={() => { sfx.tap(); setPic(p); }}><img src={p} alt="" /></button>)}</div>}</div></main>}
    {pic && <button type="button" className="bigpic" aria-label="Bild schließen" onClick={() => setPic(undefined)}><img src={pic} alt="Dein gemaltes Bild" /></button>}
    {game && who && <GameShell key={game.id + who.id} game={game} profile={who} onBack={goBack} onHome={home} />}
    {view.at === 'eltern' && <Parents onClose={() => setView({ at: 'start' })} />}
    {tired && view.at !== 'eltern' && (view.at !== 'spiel') && !gate && <div className="tired" role="dialog" aria-label="Pause"><div className="cheer"><Buddy kind={(who ?? save.profiles.nele).buddies[0]} className="sleep" /><Buddy kind={(who ?? save.profiles.nele).buddies[1]} className="sleep" /></div><h2>Die Kuscheltiere sind müde und ruhen sich aus.</h2><button type="button" className="big" onClick={() => setGate('pause')}><Icon n="gear" />Für Eltern</button></div>}
    {splash && <Splash save={save} night={night} has3d={has3d} village={dorf} onDone={() => setSplash(false)} />}
    {gate && <Gate onClose={() => setGate(null)} onPass={() => { if (gate === 'eltern') setView({ at: 'eltern' }); else { used.current = 0; setTired(false); } setGate(null); }} />}
  </div>;
}
const stopMenu = (e: Event) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); };
