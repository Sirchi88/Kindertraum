import type { Bin } from './kit.js';
export const GRAND: Record<'pommes' | 'lippenstift', (b: Bin, R: () => number) => void>; export function friesBox(b: Bin, s?: number): void; export function lipstick(b: Bin, col?: number | string, open?: boolean): void; export function digger(b: Bin): void;
