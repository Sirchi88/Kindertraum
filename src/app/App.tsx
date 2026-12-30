import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { GAMES, gamesOf, HOUSE_INFO, HOUSE_ORDER, img, type GameDef, type HouseId } from '../engine/registry';
import { applyVolume, hush, say, setCalm, setPlace, sfx, unlock } from '../engine/audio';
import { isEvening } from '../engine/evening';
import { useSave, type ProfileId } from '../storage/state';
import { Helper, Icon, Kid, Round } from '../components/ui';
import { GameCards } from '../components/GameCards';
import { Hold } from '../components/Hold';
import { Parents } from '../parents/Parents';
import { GameShell } from './GameShell';
import { Menu } from './Menu';
import { CloudGate, Splash } from './Splash';
import { World } from './World';
import type { Spot, Village } from '../world3d/village';
import type { Couple } from '../world3d/parlor';
const KidEditor = lazy(() => import('./KidEditor')), HomeView = lazy(() => import('./HomeView')), ParlorView = lazy(() => import('./ParlorView')), MoveBreak = lazy(() => import('./MoveBreak'));
const dorf = () => (window as unknown as { dorf?: Village }).dorf;
type View = { at: 'start' } | { at: 'dorf'; who: ProfileId } | { at: 'figur'; who: ProfileId; from?: 'start' } | { at: 'heim'; who: ProfileId; gift?: string } | { at: 'haus'; who: ProfileId; house: HouseId } | { at: 'spiele'; who: ProfileId; house: HouseId } | { at: 'spiel'; who: ProfileId; game: string; list?: boolean } | { at: 'stube'; who: ProfileId; house: Couple } | { at: 'eltern' };
/** Prüft jede halbe Minute und beim Zurückkehren in die App, ob es Abend ist. */
function useEvening(mode: 'auto' | 'tag' | 'abend') { const [n, set] = useState(() => isEvening(new Date(), mode)); useEffect(() => { const f = () => set(isEvening(new Date(), mode)); f(); const t = setInterval(f, 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); }; }, [mode]); return n; }
export function App() {
  const save = useSave(), [view, setView] = useState<View>({ at: 'start' }), [has3d, setHas] = useState<boolean>(), [tired, setTired] = useState(false), [pic, setPic] = useState<string>(), night = useEvening(save.settings.light), used = useRef(0), [splash, setSplash] = useState(true), [dive, setDive] = useState(false), [gate, setGate] = useState(false), first = useRef(true);
  const [ask, setAsk] = useState<null | 'haus' | 'spiele'>(null), [school, setSchool] = useState(false), [far, setFar] = useState(false);
  // Bewegungspause: gezählt wird nur echte Spielzeit. Ist sie um, darf das laufende Spiel noch zu Ende gespielt werden.
  const moved = useRef(0), [due, setDue] = useState(false), [resume, setResume] = useState<{ go?: () => void }>();
  const who = 'who' in view ? save.profiles[view.who] : undefined, limit = save.settings.playMinutes, after = save.settings.moveAfter, playing = !!who && !resume && view.at !== 'figur';
  const back = useCallback((v: View): View => v.at === 'spiel' ? { at: v.list ? 'spiele' : 'haus', who: v.who, house: GAMES.find(g => g.id === v.game)!.house } : v.at === 'stube' ? { at: 'haus', who: v.who, house: v.house } : v.at === 'haus' || v.at === 'heim' || v.at === 'spiele' || (v.at === 'figur' && !v.from) ? { at: 'dorf', who: v.who } : { at: 'start' }, []);
  const goBack = useCallback(() => { hush(); setPic(undefined); setAsk(null); setView(back); }, [back]);
  useEffect(() => { document.documentElement.classList.toggle('night', night); document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#343b66' : '#a9d6d8'); setCalm(night); if (first.current) { first.current = false; return; } if (view.at === 'dorf') say(night ? 'Schau, es wird Abend. Die Laternen gehen an.' : 'Guten Morgen! Die Sonne ist da.'); }, [night]); // eslint-disable-line
  useEffect(() => { applyVolume(); }, [save.settings]);
  useEffect(() => { setPlace(splash ? 'still' : resume ? 'pause' : view.at === 'start' || view.at === 'figur' || view.at === 'eltern' ? 'menu' : view.at === 'spiel' ? (GAMES.find(g => g.id === view.game)!.house === 'klang' ? 'still' : 'spiel') : 'dorf'); }, [splash, resume, view]);
  useEffect(() => { const f = () => unlock(); addEventListener('pointerdown', f); addEventListener('click', f); addEventListener('contextmenu', stopMenu); return () => { removeEventListener('pointerdown', f); removeEventListener('click', f); removeEventListener('contextmenu', stopMenu); }; }, []);
  // Zurück-Taste (Android) führt eine Ebene nach oben statt aus der App heraus
  useEffect(() => { const push = () => { try { history.pushState({ k: 1 }, ''); } catch { /* eingebettete Vorschau */ } }; push(); const f = () => { goBack(); push(); }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, [goBack]);
  useEffect(() => { used.current = 0; setTired(false); if (!limit) return; const t = setInterval(() => { if (!document.hidden) used.current += 5; if (used.current >= limit * 60) setTired(true); }, 5000); return () => clearInterval(t); }, [limit]);
  useEffect(() => { moved.current = 0; setDue(false); }, [after]);
  useEffect(() => { if (!after || !playing || due) return; const t = setInterval(() => { if (!document.hidden) moved.current += 1; if (moved.current >= after * 60) setDue(true); }, 1000); return () => clearInterval(t); }, [after, playing, due]);
  useEffect(() => { if (due && who && !resume && !gate && !tired && !['spiel', 'figur'].includes(view.at)) setResume({}); }, [due, view, resume, gate, tired]); // eslint-disable-line
  const rest = (go: () => void) => { if (due && who) setResume({ go }); else go(); }, rested = () => { const r = resume; moved.current = 0; setDue(false); setResume(undefined); r?.go?.(); };
  useEffect(() => { if (view.at === 'dorf' || view.at === 'start') { setSchool(false); setAsk(null); } if (view.at !== 'dorf') setFar(false); }, [view]);
  const enter = (id: ProfileId, edit = !save.profiles[id].made) => { unlock(); sfx.drop(); hush(); if (edit) return setView({ at: 'figur', who: id, from: 'start' }); arrive(id); };
  /** Hineinfliegen: Die Wolken gehen auf, die Kamera schwebt vom Meer ins Dorf. */
  const arrive = (id: ProfileId) => { setGate(true); setView({ at: 'dorf', who: id }); say(`Hallo ${save.profiles[id].name}! ${night ? 'Es ist Abend auf der Insel. Wohin möchtest du?' : 'Wohin gehen wir heute?'}`); };
  useEffect(() => { if (!gate) return; if (has3d) dorf()?.arrive(() => {}); const t = setTimeout(() => setGate(false), 2300); return () => clearTimeout(t); }, [gate]); // eslint-disable-line
  const home = (gift?: string) => { if (!who) return; hush(); setDive(!gift); setView({ at: 'heim', who: who.id, gift }); };
  useEffect(() => { if (!dive) return; const t = setTimeout(() => setDive(false), 1000); return () => clearTimeout(t); }, [dive]);
  /** Die Schule ist nur für Malia, und nur zusammen mit einem Erwachsenen. */
  const mayLearn = (to: 'haus' | 'spiele') => { if (who?.id !== 'malia') { sfx.soft(); say('Die Schule ist für große Kinder. Dorthin geht Malia. Such dir ein anderes Haus aus!'); return false; } if (school) return true; sfx.pick(); setAsk(to); say('Die Schule! Frag erst Mama oder Papa, ob ihr zusammen hineingeht.'); return false; };
  const open = (h: Spot) => { if (view.at !== 'dorf') return; if (h === 'schule' && !mayLearn('haus')) return; sfx.drop(); if (h === 'heim') return home(); say(HOUSE_INFO[h].hello); setView({ at: 'haus', who: view.who, house: h }); };
  const passed = () => { if (!who || !ask) return; setSchool(true); setAsk(null); say(HOUSE_INFO.schule.hello); setView({ at: ask, who: who.id, house: 'schule' }); };
  const start = (g: GameDef, list = false) => { if (!who) return; if (g.view) setView({ at: 'spiel', who: who.id, game: g.id, list }); else home(); };
  const game = view.at === 'spiel' ? GAMES.find(g => g.id === view.game) : undefined;
  return <div className={`app at-${view.at}`}>
    <World night={night} active={splash || (['dorf', 'haus'].includes(view.at) && !resume && !ask) || dive} who={who} look={view.at === 'haus' ? view.house : view.at === 'heim' ? 'heim' : undefined} onPick={open} onReady={setHas} />
    {view.at === 'start' && !splash && <Menu save={save} night={night} onEnter={id => enter(id)} onEdit={id => enter(id, true)} onGrown={() => setView({ at: 'eltern' })} />}
    {view.at === 'dorf' && who && <><nav className="hud"><Round icon="close" label="Zur Auswahl" onClick={goBack} /><button type="button" className="chip mychip" aria-label="Meine Figur ändern" onClick={() => { sfx.tap(); setView({ at: 'figur', who: who.id }); }}><Kid profile={who} head /><span>{who.name}</span></button><span className="grow" /><button type="button" className="chip pickgames" aria-label="Alle Spiele" onClick={() => { sfx.drop(); setView({ at: 'spiele', who: who.id, house: 'kuschel' }); say('Such dir ein Spiel aus!'); }}><Icon n="grid" /><span>Spiele</span></button><button type="button" className="chip" aria-label="Mein Haus" onClick={() => { sfx.tap(); home(); }}><img src={img('h-heim')} alt="" /></button></nav>
      {has3d && <div className="farbtn"><Round icon={far ? 'plus' : 'minus'} label={far ? 'Zurück ins Dorf' : 'Die ganze Insel zeigen'} tone="quiet" onClick={() => { dorf()?.overview(!far); setFar(!far); }} /></div>}
      {has3d === false && <div className="flat">{HOUSE_ORDER.filter(h => h !== 'schule' || who.id === 'malia').map(h => <button type="button" key={h} aria-label={HOUSE_INFO[h].name} onClick={() => open(h)}><img src={img('h-' + h)} alt="" /></button>)}</div>}</>}
    <Suspense fallback={<div className="wait" />}>{view.at === 'figur' && who && <KidEditor key={who.id} profile={who} night={night} onClose={goBack} onDone={() => view.from ? arrive(who.id) : setView({ at: 'dorf', who: who.id })} />}{view.at === 'heim' && who && !dive && <HomeView profile={who} night={night} gift={view.gift} onBack={goBack} />}{view.at === 'stube' && who && <ParlorView profile={who} who={view.house} night={night} onBack={goBack} />}</Suspense>
    {view.at === 'haus' && who && <main className="house"><div className="sheet"><header><img src={img('s-' + view.house)} alt="" /><h1>{HOUSE_INFO[view.house].name}</h1><Round icon="close" label="Zurück ins Dorf" onClick={goBack} /></header>
      <GameCards list={gamesOf(view.house)} onPick={g => start(g)} first={view.house === 'pommes' || view.house === 'lippenstift' ? { key: view.house, pics: [`e-opa-${view.house}`, `e-oma-${view.house}-wink`], name: 'Komm herein!', go: () => setView({ at: 'stube', who: who.id, house: view.house as Couple }) } : undefined} />
      {view.house === 'atelier' && who.pictures.length > 0 && <div className="gallery" aria-label="Meine Bilder">{who.pictures.map((p, i) => <button type="button" key={p.length + '-' + i} aria-label={`Bild ${i + 1} ansehen`} onClick={() => { sfx.tap(); setPic(p); }}><img src={p} alt="" /></button>)}</div>}</div></main>}
    {view.at === 'spiele' && who && <main className={`allgames back-${view.house}`}><header><h1>{HOUSE_INFO[view.house].name}</h1><Round icon="close" label="Zurück ins Dorf" onClick={goBack} /></header>
      <nav className="cats" aria-label="Häuser">{HOUSE_ORDER.filter(h => h !== 'schule' || who.id === 'malia').map(h => <button type="button" key={h} data-cat={h} aria-label={HOUSE_INFO[h].name} aria-pressed={h === view.house} onClick={e => { if (h === 'schule' && !mayLearn('spiele')) return; sfx.tap(); say(HOUSE_INFO[h].name); setView({ ...view, house: h }); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }}><img src={img('s-' + h)} alt="" /></button>)}</nav>
      <GameCards list={gamesOf(view.house)} onPick={g => start(g, true)} /></main>}
    {pic && <button type="button" className="bigpic" aria-label="Bild schließen" onClick={() => setPic(undefined)}><img src={pic} alt="Dein gemaltes Bild" /></button>}
    {game && who && <GameShell key={game.id + who.id} game={game} profile={who} onBack={goBack} onHome={home} rest={rest} />}
    {view.at === 'eltern' && <Parents onClose={() => setView({ at: 'start' })} />}
    {gate && who && <CloudGate name={who.name} night={night} />}
    {ask && who && <div className="askgrown" role="dialog" aria-label="Frag Mama oder Papa"><div className="card"><Round icon="close" label="Schließen" tone="cardx" onClick={() => { hush(); setAsk(null); }} /><img src={img('h-schule')} alt="" /><h2>Frag Mama oder Papa!</h2><p>In die Schule geht ihr zusammen.</p><Hold label="Wir sind zusammen da" onDone={passed} className="wide"><Icon n="grown" />Wir sind zusammen da</Hold><small>Für Erwachsene: Knopf zwei Sekunden gedrückt halten.</small></div></div>}
    {resume && who && <Suspense fallback={<div className="wait" />}><MoveBreak profile={who} minutes={save.settings.moveFor} night={night} onDone={rested} /></Suspense>}
    {tired && view.at !== 'eltern' && view.at !== 'spiel' && !resume && <div className="tired" role="dialog" aria-label="Pause"><div className="cheer"><Helper profile={who ?? save.profiles.malia} className="sleep" /></div><h2>Dein Kuscheltier ist müde und ruht sich aus.</h2><Hold label="Weiterspielen" onDone={() => { used.current = 0; setTired(false); }} className="wide"><Icon n="grown" />Für Erwachsene</Hold></div>}
    {splash && <Splash save={save} night={night} has3d={has3d} village={dorf} onDone={() => { unlock(); setSplash(false); }} />}
  </div>;
}
const stopMenu = (e: Event) => { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); };
