export const GRID: [number, number][] = [[2, 1], [2, 2], [3, 2], [4, 3], [5, 4]];
export type Edge = -1 | 0 | 1;
/** Nase (1) oder Bucht (-1) je Kante [oben, rechts, unten, links]. Nachbarn passen immer zusammen. */
export function edges(cols: number, rows: number, rnd = Math.random): [Edge, Edge, Edge, Edge][] {
  const v = [...Array(rows)].map(() => [...Array(cols - 1)].map((): Edge => rnd() > .5 ? 1 : -1)), h = [...Array(rows - 1)].map(() => [...Array(cols)].map((): Edge => rnd() > .5 ? 1 : -1)); const neg = (e: Edge) => (-e || 0) as Edge;
  return [...Array(rows * cols)].map((_, i) => { const x = i % cols, y = Math.floor(i / cols); return [y ? neg(h[y - 1][x]) : 0, x < cols - 1 ? v[y][x] : 0, y < rows - 1 ? h[y][x] : 0, x ? neg(v[y][x - 1]) : 0]; });
}
/** Umriss eines Teils. t = Größe der Nase, m = Rand um das Teil. */
export function outline(w: number, h: number, e: [Edge, Edge, Edge, Edge], t: number, m: number): string {
  const side = (x: number, y: number, dx: number, dy: number, L: number, k: Edge) => { const q = (a: number, b: number) => `${(x + dx * a + dy * b).toFixed(1)} ${(y + dy * a - dx * b).toFixed(1)}`; if (!k) return `L${q(L, 0)}`; const c = L / 2, b = t * k; return `L${q(c - t * .5, 0)}C${q(c - t * .2, b * .12)} ${q(c - t * .95, b * .4)} ${q(c - t * .6, b * .8)}C${q(c - t * .35, b * 1.1)} ${q(c + t * .35, b * 1.1)} ${q(c + t * .6, b * .8)}C${q(c + t * .95, b * .4)} ${q(c + t * .2, b * .12)} ${q(c + t * .5, 0)}L${q(L, 0)}`; };
  return `M${m} ${m}${side(m, m, 1, 0, w, e[0])}${side(m + w, m, 0, 1, h, e[1])}${side(m + w, m + h, -1, 0, w, e[2])}${side(m, m + h, 0, -1, h, e[3])}Z`;
}
