import { useCallback, useEffect, useRef, useState } from 'react';
import { GAMES, gamesOf, HOUSE_INFO, img, type HouseId } from '../engine/registry';
import { applyVolume, hush, say, setCalm, sfx, unlock } from '../engine/audio';
import { isEvening } from '../engine/evening';
import { useSave, type ProfileId } from '../storage/state';
import { Buddy, Helper, Icon, Round } from '../components/ui';
import { Gate, Parents } from '../parents/Parents';
import { GameShell } from './GameShell';
import { World } from './World';
type View = { at: 'start' } | { at: 'dorf'; who: ProfileId; garden?: boolean } | { at: 'haus'; who: ProfileId; house: HouseId } | { at: 'spiel'; who: ProfileId; game: string } | { at: 'eltern' };
/** Prüft jede halbe Minute und beim Zurückkehren in die App, ob es Abend ist. */
function useEvening(mode: 'auto' | 'tag' | 'abend') { const [n, set] = useState(() => isEvening(new Date(), mode)); useEffect(() => { const f = () => set(isEvening(new Date(), mode)); f(); const t = setInterval(f, 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); }; }, [mode]); return n; }
export function App() {
  const save = useSave(), [view, setView] = useState<View>({ at: 'start' }), [has3d, setHas] = useState<boolean>(), [gate, setGate] = useState<null | 'eltern' | 'pause'>(null), [tired, setTired] = useState(false), [pic, setPic] = useState<string>(), night = useEvening(save.settings.light), used = useRef(0), first = useRef(true);
  const who = 'who' in view ? save.profiles[view.who] : undefined, limit = save.settings.playMinutes;
  const back = useCallback((v: View): View => v.at === 'spiel' ? { at: 'haus', who: v.who, house: GAMES.find(g => g.id === v.game)!.house } : v.at === 'haus' ? { at: 'dorf', who: v.who } : { at: 'start' }, []);
  const goBack = useCallback(() => { hush(); setPic(undefined); setView(back); }, [back]);
  useEffect(() => { document.documentElement.classList.toggle('night', night); document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#35335a' : '#c8ab7e'); setCalm(night); if (first.current) { first.current = false; return; } if (view.at === 'dorf') say(night ? 'Schau, es wird Abend. Die Laternen gehen an.' : 'Guten Morgen! Die Sonne ist da.'); }, [night]);
  useEffect(() => { applyVolume(); }, [save.settings]);
  useEffect(() => { const f = () => unlock(); addEventListener('pointerdown', f); addEventListener('contextmenu', stopMenu); return () => { removeEventListener('pointerdown', f); removeEventListener('contextmenu', stopMenu); }; }, []);
  // Zurück-Taste (Android) führt eine Ebene nach oben statt aus der App heraus
  useEffect(() => { const push = () => { try { history.pushState({ k: 1 }, ''); } catch { /* eingebettete Vorschau */ } }; push(); const f = () => { goBack(); push(); }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, [goBack]);
  useEffect(() => { used.current = 0; setTired(false); if (!limit) return; const t = setInterval(() => { if (!document.hidden) used.current += 5; if (used.current >= limit * 60) setTired(true); }, 5000); return () => clearInterval(t); }, [limit]);
  const enter = (id: ProfileId) => { unlock(); sfx.drop(); setView({ at: 'dorf', who: id }); say(`Hallo ${save.profiles[id].name}! ${night ? 'Es ist Abend im Dorf. Wohin möchtest du?' : 'Wohin gehen wir heute?'}`); };
  const open = (h: HouseId) => { if (view.at !== 'dorf') return; sfx.drop(); say(HOUSE_INFO[h].hello); setView({ at: 'haus', who: view.who, house: h }); };
  const game = view.at === 'spiel' ? GAMES.find(g => g.id === view.game) : undefined;
  return <div className={`app at-${view.at}`}>
    <World night={night} active={view.at !== 'spiel' && view.at !== 'eltern'} pals={who?.buddies ?? []} gifts={who?.gifts ?? []} look={view.at === 'haus' ? view.house : view.at === 'dorf' && view.garden ? 'garten' : undefined} onPick={open} onReady={setHas} />
    {has3d === undefined && view.at !== 'spiel' && <div className="loading"><span>Das Dorf wacht auf …</span></div>}
    {view.at === 'start' && <main className="start"><h1>Kuschelwelt</h1><div className="kids">{(['malia', 'nele'] as const).map(id => { const p = save.profiles[id]; return <button type="button" key={id} className={id} onClick={() => enter(id)}><span className="pair"><Helper profile={p} /><Helper profile={p} i={1} /></span><b>{p.name}</b></button>; })}</div><div className="corner-btn"><Round icon="gear" label="Elternbereich" tone="quiet" onClick={() => setGate('eltern')} /></div></main>}
    {view.at === 'dorf' && who && <><nav className="hud"><Round icon="back" label="Zur Auswahl" onClick={goBack} /><span className="chip"><Buddy kind={who.buddies[0]} outfit={who.outfits[who.buddies[0]]} />{who.name}</span><span className="grow" />{view.garden ? <Round icon="home" label="Ganzes Dorf" onClick={() => setView({ at: 'dorf', who: who.id })} /> : <button type="button" className="chip" aria-label="Mein Garten" onClick={() => { sfx.tap(); say(who.gifts.length ? 'Das ist dein Garten!' : 'Hier wächst bald dein Garten.'); setView({ at: 'dorf', who: who.id, garden: true }); }}><img src={img('g-tulpe')} alt="" />{who.gifts.length}</button>}</nav>
      {has3d === false && <div className="flat">{(Object.keys(HOUSE_INFO) as HouseId[]).map(h => <button type="button" key={h} aria-label={HOUSE_INFO[h].name} onClick={() => open(h)}><img src={img('h-' + h)} alt="" /></button>)}</div>}</>}
    {view.at === 'haus' && who && <main className="house"><div className="sheet"><header><Round icon="back" label="Zurück ins Dorf" onClick={goBack} /><h1>{HOUSE_INFO[view.house].name}</h1></header><div className="games">{gamesOf(view.house).map(g => <button type="button" key={g.id} data-game={g.id} onClick={() => { sfx.drop(); setView({ at: 'spiel', who: who.id, game: g.id }); }}><img src={img(g.icon)} alt="" className={g.icon.startsWith('b-') ? 'zoomed' : ''} /><b>{g.name}</b><small>{g.about}</small></button>)}</div>
      {view.house === 'atelier' && who.pictures.length > 0 && <div className="gallery" aria-label="Meine Bilder">{who.pictures.map((p, i) => <button type="button" key={p.length + '-' + i} aria-label={`Bild ${i + 1} ansehen`} onClick={() => { sfx.tap(); setPic(p); }}><img src={p} alt="" /></button>)}</div>}</div></main>}
    {pic && <button type="button" className="bigpic" aria-label="Bild schließen" onClick={() => setPic(undefined)}><img src={pic} alt="Dein gemaltes Bild" /></button>}
    {game && who && <GameShell key={game.id + who.id} game={game} profile={who} onBack={goBack} onGarden={() => { hush(); setView({ at: 'dorf', who: who.id, garden: true }); }} />}
    {view.at === 'eltern' && <Parents onClose={() => setView({ at: 'start' })} />}
    {tired && view.at !== 'eltern' && (view.at !== 'spiel') && !gate && <div className="tired" role="dialog" aria-label="Pause"><div className="cheer"><Buddy kind={(who ?? save.profiles.nele).buddies[0]} className="sleep" /><Buddy kind={(who ?? save.profiles.nele).buddies[1]} className="sleep" /></div><h2>Die Kuscheltiere sind müde und ruhen sich aus.</h2><button type="button" className="big" onClick={() => setGate('pause')}><Icon n="gear" />Für Eltern</button></div>}
    {gate && <Gate onClose={() => setGate(null)} onPass={() => { if (gate === 'eltern') setView({ at: 'eltern' }); else { used.current = 0; setTired(false); } setGate(null); }} />}
  </div>;
}
const stopMenu = (e: Event) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); };
