import type { Bin } from './kit.js';
export interface Size { r: [number, number]; wand?: number; flach?: number; licht?: number }
export type Piece = [name: string, build: (b: Bin, col: number | string) => void, size: Size];
export const ROOM: Record<string, Piece>; export const YARD: Record<string, Piece>; export function piece(k: string): Piece | undefined;
export interface HomeStyle { wall: string; roof: string; door: string; paper: string; floor: string; curtain: string }
export function homeHouse(b: Bin, s: HomeStyle): void; export function roomParts(B: typeof Bin, s: HomeStyle, half: number): { floor: Bin; walls: Bin[] };
