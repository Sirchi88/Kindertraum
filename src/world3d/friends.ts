// Luna und Malik, die Freunde auf den Nachbarinseln. Stilisierte Spielfiguren aus demselben Baukasten wie die Kinder.
import type * as T from 'three';
import { kid } from './kid.js';
import { CLOTH, EYE_COL, HAIR_COL, SKIN, type Look } from './look';
export type Friend = 'luna' | 'malik';
export const FRIENDS: Record<Friend, Look> = {
  luna: { skin: SKIN[0], hair: 'locken', hairCol: HAIR_COL[0], eye: EYE_COL[4], brow: 'bogen', browCol: HAIR_COL[1], top: 'stern', topCol: CLOTH[8], pants: 'rock', pantsCol: CLOTH[7], sock: 'ringel', sockCol: CLOTH[2], shoe: 'turnschuh', shoeCol: CLOTH[0], extra: 'ohne', extraCol: CLOTH[8] },
  malik: { skin: SKIN[2], hair: 'kurz', hairCol: HAIR_COL[5], eye: EYE_COL[0], brow: 'kraeftig', browCol: HAIR_COL[5], top: 'trikot', topCol: CLOTH[3], pants: 'kurz', pantsCol: CLOTH[9], sock: 'knie', sockCol: CLOTH[3], shoe: 'turnschuh', shoeCol: CLOTH[1], extra: 'ohne', extraCol: CLOTH[2] }
};
export const friend = (k: Friend, mat: T.Material, look = FRIENDS[k], x: object = {}): T.Group => kid(look, mat, mat, { ...x, eye: k === 'luna' ? 1.22 : 1.08, smile: k === 'luna' ? 1 : .7 });
