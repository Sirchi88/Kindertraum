import type * as T from 'three';
export type Elder = 'opa-pommes' | 'oma-pommes' | 'opa-lippenstift' | 'oma-lippenstift';
export const ELDERS: Elder[]; export const COUPLES: Record<'pommes' | 'lippenstift', [Elder, Elder]>; export function elder(who: Elder, mat: T.Material, glow?: T.Material, bare?: boolean): T.Group;
