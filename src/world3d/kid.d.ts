import type * as T from 'three';
import type { Look } from './look';
export function kid(look: Look, mat: T.Material, glow?: T.Material, X?: object): T.Group;
export function pose(k: T.Group, p: 'normal' | 'schlaf' | 'jubel' | 'winken'): T.Group;
export function kidIdle(k: T.Group, s: number, dt: number, moving?: boolean): void;
export function wave(k: T.Group, sec?: number): void;
