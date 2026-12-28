import type * as T from 'three';
export type Beast = 'vogel' | 'eule' | 'fuchs' | 'hase' | 'igel' | 'schmetterling';
/** Ein Tier, Blickrichtung +z. userData.run(sekunde) bewegt Flügel oder Beine. */
export function beast(kind: Beast, mat: T.Material, tint?: number): T.Group; export function greatBird(mat: T.Material): T.Group;
