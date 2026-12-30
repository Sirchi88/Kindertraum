import type * as T from 'three';
type N3 = number | number[];
export interface PartOpts { p?: number[]; r?: number[]; s?: N3; ao?: number; glow?: number }
type Rnd = () => number; type Pts = [number, number][];
export const C: Record<'grass' | 'grass2' | 'moss' | 'sage' | 'rock' | 'rock2' | 'sand' | 'slab' | 'cream' | 'terra' | 'terra2' | 'wood' | 'wood2' | 'straw' | 'leaf' | 'leaf2' | 'leaf3' | 'sky' | 'blue' | 'rose', number>;
export const rng: (s: number) => Rnd;
export function paint(): T.MeshStandardMaterial;
export class Bin { add(g: T.BufferGeometry, color: T.ColorRepresentation, o?: PartOpts): this; at(x: number, y: number, z: number, ry: number, s: number, fn: (b: Bin) => void): void; build(mat: T.Material, glow: T.Material): T.Group }
export const box: (w: number, h: number, d: number, r?: number, q?: number) => T.BufferGeometry; export const cyl: (a: number, b: number, h: number, n?: number) => T.BufferGeometry; export const sph: (d?: number) => T.BufferGeometry; export function lump(e: number, bump: number, seed: number, d?: number): T.BufferGeometry;
export const oval: (cx: number, cz: number, rx: number, rz: number, seed?: number, wob?: number, n?: number, e?: number) => Pts; export const smooth: (p: Pts, n?: number, closed?: boolean) => Pts;
export function slab(b: Bin, out: Pts, y0: number, y1: number, color: number, bev?: number, o?: PartOpts): void;
export class Land { constructor(b: Bin, seed: number); s: { out: Pts; y: number }[]; hill(p: Pts, y0: number, y1: number, o?: { cap?: number; rock?: number; grass?: number; boulders?: number }): Pts; patch(p: Pts, color: number, h?: number): void; y(x: number, z: number): number; see(x: number, z: number, side: number, len: number): void; hides(x: number, z: number, r: number): boolean; keep(x: number, z: number, r: number): void; scatter(n: number, r: number, area: number[], fn: (x: number, y: number, z: number, R: Rnd) => unknown, hold?: boolean): void; path(p: Pts, w?: number, o?: { bed?: false | number }): Pts }
type Plant = (b: Bin, x: number, y: number, z: number, R: Rnd, s?: number, col?: number) => void;
export const tree: Plant, bush: Plant, flower: Plant, rock: Plant; export function tuft(b: Bin, x: number, y: number, z: number, R: Rnd, col?: number, s?: number): void; export function wheat(b: Bin, x: number, y: number, z: number, R: Rnd): void;
export function shroom(b: Bin, x: number, y: number, z: number, s?: number, col?: number, glow?: number): void; export function lantern(b: Bin, x: number, y: number, z: number): void;
export const HOUSES: Record<string, (b: Bin, R: Rnd) => void>; export const ANIMALS: Record<'sheep' | 'pig' | 'hen', (b: Bin, x: number, y: number, z: number, ry: number, s?: number) => void>;
export function buddy(kind: string, mat: T.Material): T.Group; export function idle(p: T.Group, s: number, dt: number): void;

export const lathe: (p: Pts, n?: number) => T.BufferGeometry; export const tube: (p: number[][], r: number, n?: number, closed?: boolean) => T.BufferGeometry;
export function bridge(b: Bin, x: number, y: number, z: number, ry: number, len?: number): void;
