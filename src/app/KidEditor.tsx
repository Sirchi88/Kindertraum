import { useEffect, useRef, useState } from 'react';
import { BROW, CLOTH, EXTRA, EYE_COL, HAIR, HAIR_COL, lookKey, PANTS, SHOE, SKIN, SOCK, surprise, TOP, type Look } from '../world3d/look';
import { kid, kidIdle } from '../world3d/kid.js';
import { portrait, type Crop } from '../world3d/portrait';
import { Stage } from '../world3d/stage';
import { setProfile, type Profile } from '../storage/state';
import { say, sfx } from '../engine/audio';
import { css, Icon, Round } from '../components/ui';
import type * as T from 'three';
type K = keyof Look; interface Tab { id: string; icon: string; name: string; ask: string; form?: [K, [string, string][]]; col: [K, string[]]; crop: Crop; up: number; zoom: number }
const TABS: Tab[] = [
  { id: 'haut', icon: 'face', name: 'Haut', ask: 'Welche Haut hast du?', col: ['skin', SKIN], crop: 'kopf', up: .82, zoom: 1.35 }, { id: 'haare', icon: 'comb', name: 'Haare', ask: 'Wie sind deine Haare?', form: ['hair', HAIR], col: ['hairCol', HAIR_COL], crop: 'kopf', up: .9, zoom: 1.5 },
  { id: 'augen', icon: 'eye', name: 'Augen', ask: 'Welche Farbe haben deine Augen?', col: ['eye', EYE_COL], crop: 'kopf', up: .95, zoom: 2.1 }, { id: 'brauen', icon: 'brow', name: 'Augenbrauen', ask: 'Wie sehen deine Augenbrauen aus?', form: ['brow', BROW], col: ['browCol', HAIR_COL], crop: 'kopf', up: .95, zoom: 2.1 },
  { id: 'extra', icon: 'bow', name: 'Extras', ask: 'Möchtest du noch etwas auf dem Kopf?', form: ['extra', EXTRA], col: ['extraCol', CLOTH], crop: 'kopf', up: .95, zoom: 1.5 }, { id: 'oberteil', icon: 'shirt', name: 'Oberteil', ask: 'Was ziehst du oben an?', form: ['top', TOP], col: ['topCol', CLOTH], crop: 'rumpf', up: .65, zoom: 1.35 },
  { id: 'hose', icon: 'pants', name: 'Hose', ask: 'Und welche Hose?', form: ['pants', PANTS], col: ['pantsCol', CLOTH], crop: 'beine', up: .5, zoom: 1.35 }, { id: 'socken', icon: 'sock', name: 'Socken', ask: 'Welche Socken magst du?', form: ['sock', SOCK], col: ['sockCol', CLOTH], crop: 'fuss', up: .3, zoom: 1.9 },
  { id: 'schuhe', icon: 'shoe', name: 'Schuhe', ask: 'Und welche Schuhe?', form: ['shoe', SHOE], col: ['shoeCol', CLOTH], crop: 'fuss', up: .28, zoom: 1.9 }
];
/** Für die kleinen Vorschaubilder: Was die Sache verdecken würde, wird weggelassen. */
const clear = (l: Look, id: string): Look => id === 'socken' ? { ...l, pants: 'kurz', top: l.top === 'kleid' ? 'shirt' : l.top, shoe: 'ballerina' } : id === 'hose' && l.top === 'kleid' ? { ...l, top: 'shirt' } : (id === 'haare' || id === 'brauen') && l.extra === 'muetze' ? { ...l, extra: 'ohne' } : l;
/** Bilder nacheinander rechnen, damit das Tippen flüssig bleibt. */
function useThumbs(looks: Look[], crop: Crop) { const [r, set] = useState<string[]>([]), key = looks.map(lookKey).join(); useEffect(() => { let i = 0, t = 0; const out: string[] = []; const next = () => { try { out.push(portrait(looks[i++], 'normal', crop, 180)); } catch { return; } set([...out]); if (i < looks.length) t = window.setTimeout(next, 0); }; if (looks.length) next(); return () => clearTimeout(t); }, [key, crop]); return r; } // eslint-disable-line
export default function KidEditor({ profile, night, onDone }: { profile: Profile; night: boolean; onDone: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), st = useRef<Stage | null>(null), fig = useRef<T.Group | null>(null), [look, setLook] = useState(profile.look), [ti, setTi] = useState(0), [no3d, setNo] = useState(false), tab = TABS[ti], base = clear(look, tab.id), thumbs = useThumbs(tab.form ? tab.form[1].map(([v]) => ({ ...base, [tab.form![0]]: v })) : [], tab.crop);
  useEffect(() => { try { const s = st.current = new Stage(cv.current!, night, night ? 0x4a4470 : 0xf2dfb8, { yaw: .15, up: .18, zoom: [.9, 2.6], roam: 0, glide: false, onTap: () => { if (fig.current) fig.current.userData.jump = 1; sfx.hop(2); } }, 2); s.fit = () => .84 / Math.tan(12 * Math.PI / 180) / Math.min(1, s.cam.aspect * 1.15); s.onTick = (t, dt) => { if (fig.current) kidIdle(fig.current, t, dt); }; } catch { setNo(true); } say(`Hier machst du dich selbst, ${profile.name}! ${TABS[0].ask}`); return () => { st.current?.dispose(); st.current = null; }; }, []); // eslint-disable-line
  useEffect(() => { const s = st.current; if (!s) return; const k = kid(look, s.mat); if (fig.current) { k.userData.seed = fig.current.userData.seed; k.userData.jump = fig.current.userData.jump; s.drop(fig.current); } fig.current = k; s.scene.add(k); }, [look]);
  useEffect(() => { st.current?.orbit.go({ x: 0, y: tab.up, z: 0, zoom: tab.zoom, up: .16, yaw: .15 }); }, [ti]); // eslint-disable-line
  const put = (o: Partial<Look>) => { sfx.tap(); if (fig.current) fig.current.userData.jump = .45; setLook(l => ({ ...l, ...o })); }, go = (i: number) => { sfx.tap(); setTi(i); say(TABS[i].ask); };
  const done = () => { let face = profile.face; try { face = portrait(look, 'winken'); } catch { /* ohne 3D bleibt das alte Bild */ } setProfile(profile.id, () => ({ look, face, made: true })); sfx.win(); say(`Toll siehst du aus, ${profile.name}!`); onDone(); };
  const tabs = (a: number, b: number) => <div className="etabs">{TABS.slice(a, b).map((t, i) => <button type="button" key={t.id} aria-label={t.name} aria-pressed={ti === a + i} onClick={() => go(a + i)}><Icon n={t.icon} /></button>)}</div>;
  return <main className="editor"><div className="estage">{no3d ? <p className="note">Für den Figuren-Editor braucht das Gerät 3D-Grafik.</p> : <canvas ref={cv} aria-label="Deine Figur. Mit dem Finger kannst du sie drehen." />}{tabs(0, 5)}{tabs(5, 9)}<div className="etop"><Round icon="dice" label="Überraschung" tone="quiet" onClick={() => { put(surprise()); if (fig.current) fig.current.userData.jump = 1; }} /></div></div>
    <section className="epanel"><h1>{tab.name}</h1>{tab.form && <div className="forms" key={tab.id} style={{ gridTemplateColumns: `repeat(${tab.form[1].length > 4 ? Math.ceil(tab.form[1].length / 2) : tab.form[1].length}, minmax(0, 120px))` }}>{tab.form[1].map(([v, n], i) => <button type="button" key={v} data-form={v} aria-label={n} aria-pressed={look[tab.form![0]] === v} onClick={() => { put({ [tab.form![0]]: v }); say(n); }}>{thumbs[i] && <img src={thumbs[i]} alt="" />}</button>)}</div>}
      <div className={`swatch ${tab.form ? '' : 'huge'}`}>{tab.col[1].map((c, i) => <button type="button" key={c} aria-label={`Farbe ${i + 1}`} aria-pressed={look[tab.col[0]] === c} style={css({ '--c': c })} onClick={() => put({ [tab.col[0]]: c })} />)}</div>
      <div className="row"><button type="button" className="big green" onClick={done}><Icon n="check" />Fertig</button></div></section></main>;
}
