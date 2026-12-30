// Übungen der Bewegungspause. a = Sekunden seit Beginn. Die Haltungen überschreiben, was kidIdle gesetzt hat.
import type * as T from 'three';
export const MOVES = [
  { id: 'hampel', name: 'Hampelmann', say: 'Wir hüpfen wie ein Hampelmann! Arme hoch, Beine auseinander.' },
  { id: 'vogel', name: 'Fliegen wie ein Vogel', say: 'Breite deine Flügel aus und flieg durch das Zimmer!' },
  { id: 'frosch', name: 'Hüpfen wie ein Frosch', say: 'Geh tief in die Hocke, und dann hüpf wie ein Frosch!' },
  { id: 'baum', name: 'Groß wie ein Baum', say: 'Streck dich ganz hoch, wie ein Baum. Der Wind wiegt dich hin und her.' },
  { id: 'elefant', name: 'Stampfen wie ein Elefant', say: 'Stampf mit den Füßen wie ein großer Elefant!' },
  { id: 'flamingo', name: 'Stehen wie ein Flamingo', say: 'Steh auf einem Bein wie ein Flamingo. Und jetzt das andere!' },
  { id: 'kreisel', name: 'Drehen wie ein Kreisel', say: 'Dreh dich langsam im Kreis, mit offenen Armen.' },
  { id: 'zehen', name: 'Zehen kitzeln', say: 'Beug dich vor und kitzel deine Zehen. Und wieder hoch!' },
  { id: 'wackel', name: 'Wackelpudding', say: 'Schüttel alles aus! Arme, Beine und den ganzen Bauch.' }
] as const;
export type Move = (typeof MOVES)[number]['id'];
const S = Math.sin, up = (a: number, f: number) => Math.max(0, S(a * f)), wave = (a: number, f: number) => .5 - .5 * Math.cos(a * f);
export function moveKid(k: T.Group, m: Move, a: number) {
  const u = k.userData as { G: T.Group; arms: T.Group[]; legs: T.Group[]; head: T.Group }, [L, R] = u.arms, [l, r] = u.legs, G = u.G; G.rotation.set(0, 0, 0); G.position.x = 0; l.rotation.z = r.rotation.z = 0; L.rotation.x = R.rotation.x = 0;
  const arms = (z: number, x = 0) => { L.rotation.z = -z; R.rotation.z = z; L.rotation.x = R.rotation.x = x; };
  if (m === 'hampel') { const w = wave(a, 7); arms(.35 + w * 2.4); l.rotation.z = -w * .42; r.rotation.z = w * .42; G.position.y = up(a, 14) * .12 + S(a * 7) ** 2 * .06; }
  else if (m === 'vogel') { arms(1.45 + S(a * 5) * .55); G.rotation.z = S(a * 1.4) * .16; G.position.y = .05 + wave(a, 5) * .07; G.position.x = S(a * 1.4) * .12; l.rotation.x = .25; }
  else if (m === 'frosch') { const p = (a * .75) % 1, h = p < .45 ? -S(p / .45 * Math.PI) * .13 : S((p - .45) / .55 * Math.PI) * .5; G.position.y = Math.max(-.1, h); G.scale.y *= 1 + Math.min(0, h) * 1.5; arms(p < .45 ? .5 : 2.2, p < .45 ? -.6 : 0); l.rotation.z = -.3; r.rotation.z = .3; l.rotation.x = r.rotation.x = p < .45 ? -.8 : 0; }
  else if (m === 'baum') { arms(2.75 + S(a * 1.6) * .08); G.rotation.z = S(a * 1.2) * .2; }
  else if (m === 'elefant') { const s = S(a * 4); l.rotation.x = -Math.max(0, s) * 1.1; r.rotation.x = -Math.max(0, -s) * 1.1; G.rotation.z = s * .1; arms(.15, -1.25 + S(a * 2) * .3); G.position.y = Math.abs(s) * .04; }
  else if (m === 'flamingo') { const left = Math.floor(a / 5) % 2 === 0, k2 = Math.min(1, (a % 5) * 2, (5 - a % 5) * 2); (left ? l : r).rotation.x = -1.25 * k2; arms(1.5 + S(a * 2) * .1); G.rotation.z = (left ? -1 : 1) * .07 * k2 + S(a * 2.4) * .03; }
  else if (m === 'kreisel') { G.rotation.y = a * 2.2; arms(1.5); G.position.y = Math.abs(S(a * 5)) * .05; l.rotation.x = S(a * 5) * .3; r.rotation.x = -S(a * 5) * .3; }
  else if (m === 'zehen') { const w = wave(a, 1.5); G.rotation.x = w * 1.05; arms(.2 + (1 - w) * 2.4, -w * 1.15); G.position.y = -w * .02; }
  else { G.rotation.z = S(a * 17) * .06; G.rotation.y = S(a * 6) * .25; arms(.7 + S(a * 15) * .35, S(a * 13) * .5); l.rotation.x = S(a * 14) * .25; r.rotation.x = -S(a * 14) * .25; G.position.y = Math.abs(S(a * 9)) * .05; }
}
export function moveBuddy(b: T.Group, m: Move, a: number) {
  const u = b.userData as { G: T.Group; A: T.Group; H: T.Group }, G = u.G; G.rotation.set(0, 0, 0);
  if (m === 'frosch') { const p = (a * .75 + .08) % 1; G.position.y = p < .45 ? 0 : S((p - .45) / .55 * Math.PI) * .42; } else if (m === 'baum' || m === 'vogel') { G.rotation.z = S(a * 1.3 - .3) * .2; u.A.rotation.z = 2.5; } else if (m === 'kreisel') G.rotation.y = -a * 2.2; else if (m === 'zehen') G.rotation.x = wave(a, 1.5) * .6; else if (m === 'wackel') G.rotation.z = S(a * 16) * .13; else if (m === 'flamingo') { G.rotation.z = S(a * 2) * .08; u.A.rotation.z = 1.7; } else { G.position.y = Math.abs(S(a * (m === 'elefant' ? 4 : 7))) * .16; u.A.rotation.z = m === 'hampel' ? .5 + wave(a, 7) * 2.2 : .6; }
}
