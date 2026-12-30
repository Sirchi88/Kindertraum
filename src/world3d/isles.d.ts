import type * as T from 'three';
import type { Bin } from './kit.js';
type Make = (b: Bin, R?: () => number) => void;
export const ISLE_HOUSES: Record<'strand' | 'luna' | 'malik' | 'schule', (b: Bin, R: () => number) => void>; export const SIGNS: Record<string, Make>; export const SIGN_Y: Record<string, number>;
export function football(b: Bin, r?: number): void; export function palm(b: Bin, x: number, y: number, z: number, s?: number, ry?: number): void; export function parasol(b: Bin, col?: number, s?: number): void; export function castle(b: Bin, s?: number): void; export function moon(b: Bin, r?: number, col?: number): void;
export function sea(discs: number[][]): T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
