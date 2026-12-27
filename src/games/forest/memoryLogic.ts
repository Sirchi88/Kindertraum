import { shuffle } from '../../components/ui';
export interface Card { id: number; kind: string }
export const PAIRS = [2, 3, 4, 6, 8];
export const deal = (level: number, kinds: string[], rnd = Math.random): Card[] => { const k = shuffle(kinds, rnd).slice(0, PAIRS[level - 1]); return shuffle([...k, ...k], rnd).map((kind, id) => ({ id, kind })); };
/** Spaltenzahl, bei der die Karten am größten werden. */
export function columns(n: number, w: number, h: number, gap = 12) { let best = 1, size = 0, score = 0; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min((w - gap * (c - 1)) / c, (h - gap * (r - 1)) / r / 1.15); const q = s * (n % c ? 1 : 1.25); /* volle Reihen sehen ruhiger aus */ if (q > score) { score = q; size = s; best = c; } } return { cols: best, size: Math.floor(Math.max(0, size)) }; }
