export const STONES = [9, 13, 17, 21, 26], FACES = [3, 6, 6, 6, 6];
export type Special = 'blume' | 'pilz';
/** Blumensteine und Pilz-Trampoline (hüpfen zwei Steine weiter). Es geht nie zurück. */
export function specials(level: number, rnd = Math.random): Record<number, Special> { const n = STONES[level - 1], out: Record<number, Special> = {}; for (let i = 2; i < n - 3; i += 3) out[i + Math.floor(rnd() * 2)] = Object.keys(out).length % 2 ? 'pilz' : 'blume'; return out; }
export const target = (at: number, roll: number, n: number) => Math.min(n - 1, at + roll);
/** Schlangenweg in Bildschirmrichtungen (u rechts, v unten), passend zum Seitenverhältnis. */
export function snake(n: number, aspect: number): { pts: [number, number][]; w: number; h: number } {
  const gap = 1.25, rowGap = 2.3; let best = { r: 2, e: Infinity }; for (let r = 2; r <= 7; r++) { const w = (n / r) * gap, h = (r - 1) * rowGap * .72 + 3.4, e = Math.max(w / aspect, h); if (e < best.e) best = { r, e }; }
  const half = Math.max(1.3, ((n / best.r) * gap - 1.2) / 2), pts: [number, number][] = []; for (let r = 0; r < best.r; r++) { const v = (r - (best.r - 1) / 2) * rowGap, d = r % 2 ? 1 : -1; pts.push([half * d, v], [0, v + .25 * d], [-half * d, v]); } return { pts, w: half * 2 + 1.6, h: (best.r - 1) * rowGap };
}
