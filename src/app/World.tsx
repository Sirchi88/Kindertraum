import { useEffect, useRef, useState } from 'react';
import type { Spot, Village } from '../world3d/village';
import { sceneUrl } from '../engine/registry';
import type { Profile } from '../storage/state';
import { cry, say, sfx } from '../engine/audio';
interface Props { night: boolean; active: boolean; who?: Profile; look?: Spot; onPick: (h: Spot) => void; onReady: (has3d: boolean) => void }
/** Hält das Dorf über die ganze Laufzeit am Leben, damit es nur einmal gebaut wird. */
export function World(p: Props) {
  const cv = useRef<HTMLCanvasElement>(null), v = useRef<Village | null>(null), [st, setSt] = useState<'load' | 'ok' | 'no'>('load'), pick = useRef(p.onPick); pick.current = p.onPick;
  useEffect(() => { let off = false; void (async () => { try { const { Village } = await import('../world3d/village'); await new Promise(r => setTimeout(r, 60)); if (off) return; v.current = new Village(cv.current!, p.night); v.current.onPick = h => pick.current(h); v.current.onPal = sfx.pick; v.current.onStep = sfx.tap; v.current.onBeast = cry; v.current.onFolk = h => { sfx.pick(); say(h === 'luna' ? 'Hihi! Ich bin Luna! Komm rein, wir machen Quatsch!' : h === 'malik' ? 'Hey, ich bin Malik! Spielst du mit mir Fußball?' : h === 'pommes' ? 'Huhu! Hier sind Oma und Opa Pommes!' : 'Hallo mein Schatz! Hier sind Oma und Opa Lippenstift!'); }; (window as unknown as { dorf: Village }).dorf = v.current; setSt('ok'); p.onReady(true); } catch { if (!off) { setSt('no'); p.onReady(false); } } })(); return () => { off = true; v.current?.dispose(); v.current = null; }; }, []);
  const w = p.who, pals = w?.buddy;
  useEffect(() => { v.current?.setNight(p.night); }, [p.night, st]); useEffect(() => { v.current?.setKid(w?.look); }, [w?.look, st]); useEffect(() => { v.current?.setPals(w ? [w.buddy] : []); }, [pals, st]); useEffect(() => { if (w) v.current?.setHome(w.home.style); }, [w?.home.style, st]); useEffect(() => { v.current?.look(p.look); }, [p.look, st]);
  useEffect(() => { if (p.active) v.current?.start(); else v.current?.stop(); }, [p.active, st]);
  return <div className={`world ${st}`} style={{ visibility: p.active ? 'visible' : 'hidden', backgroundImage: `url(${sceneUrl(p.night ? 'dorf-abend' : 'dorf-tag')})` }}>{st !== 'no' && <canvas ref={cv} aria-label="Die Insel. Tippe auf ein Haus. Mit dem Finger kannst du es drehen." />}</div>;
}
