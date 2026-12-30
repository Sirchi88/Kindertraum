import { useEffect, useRef, useState } from 'react';
import type * as T from 'three';
import { Stage } from '../world3d/stage';
import { kid, kidIdle } from '../world3d/kid.js';
import { buddy, idle } from '../world3d/kit.js';
import { MOVES, moveBuddy, moveKid } from '../world3d/moves';
import { say, sfx } from '../engine/audio';
import type { Profile } from '../storage/state';
import { css, Helper, Icon, Kid } from '../components/ui';
import { Hold } from '../components/Hold';
const EACH = 20;
/** Bewegungspause: Die eigene Figur macht Übungen vor. Danach geht das Spielen weiter. Erwachsene können durch langes Drücken abbrechen. */
export default function MoveBreak({ profile, minutes, night, onDone }: { profile: Profile; minutes: number; night: boolean; onDone: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), [flat, setFlat] = useState(false), n = Math.max(1, Math.round(minutes * 60 / EACH)), [order] = useState(() => { const o = MOVES.map((_, i) => i), from = Math.floor(Math.random() * o.length); return [...o.slice(from), ...o.slice(0, from)]; }), [t, setT] = useState(0), step = Math.min(n - 1, Math.floor(t / EACH)), end = t >= n * EACH, move = MOVES[order[step % order.length]], now = useRef(move), over = useRef(false); now.current = move; over.current = end;
  useEffect(() => { let st: Stage | undefined; try { st = new Stage(cv.current!, night, night ? 0x4a4f7a : 0xbfe0dc, { yaw: .1, up: .2, zoom: [1, 1], roam: 0, glide: false, tilt: [.1, .5] }, 3); } catch { setFlat(true); return; } const s = st, k = kid(profile.look, s.mat) as T.Group, b = buddy(profile.buddy, s.mat); s.meadow(); k.position.set(-.32, 0, 0); b.position.set(.62, 0, .12); b.scale.setScalar(.85); s.scene.add(k, b); s.orbit.go({ x: 0, y: .78, z: 0, zoom: 1, up: .2, yaw: .1 }); s.orbit.snap(); s.fit = () => 1.18 / Math.tan(12 * Math.PI / 180) / Math.min(1, s.cam.aspect * 1.02);
    let a = 0; s.onTick = (time, dt) => { a += dt; kidIdle(k, time, dt); idle(b, time, dt); if (!over.current) { moveKid(k, now.current.id, a); moveBuddy(b, now.current.id, a); } else { k.userData.jump ||= .9; b.userData.jump ||= .9; } }; return () => s.dispose(); }, []); // eslint-disable-line
  useEffect(() => { const i = setInterval(() => { if (!document.hidden) setT(v => v + .5); }, 500); return () => clearInterval(i); }, []);
  useEffect(() => { if (end) { sfx.win(); say('Super bewegt! Jetzt geht es weiter.'); const i = setTimeout(onDone, 4200); return () => clearTimeout(i); } say((step ? '' : 'Bewegungspause! Steh auf und mach mit. ') + move.say); return undefined; }, [step, end]); // eslint-disable-line
  return <div className={`movebreak ${night ? 'dusk' : ''}`} role="dialog" aria-label="Bewegungspause">{flat ? <div className={`flatmove m-${move.id}`}><Kid profile={profile} /><Helper profile={profile} /></div> : <canvas ref={cv} aria-hidden="true" />}
    <div className="movetop"><h2>{end ? 'Super gemacht!' : move.name}</h2><div className="sunway" aria-hidden="true"><i style={css({ '--p': Math.min(1, t / (n * EACH)) })} /></div></div>
    {end ? <button type="button" className="big green" onClick={onDone}><Icon n="play" />Weiter spielen</button> : <Hold label="Pause beenden, nur für Erwachsene" onDone={onDone} className="mini"><Icon n="grown" /></Hold>}</div>;
}
