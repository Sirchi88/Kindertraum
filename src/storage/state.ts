import { useSyncExternalStore } from 'react';
import { dbGet, dbSet } from './db';
import { adapt, freshSkill, type Skill, type Tempo } from '../engine/difficulty';
import type { LightMode } from '../engine/evening';
import { fixLook, LOOKS, type Look } from '../world3d/look';

export type ProfileId = 'malia' | 'nele';
export type BuddyKind = 'welpe' | 'lumo' | 'tuki' | 'kiko' | 'mimi' | 'hoppel';
export const BUDDIES: [BuddyKind, string][] = [['welpe', 'Bello, der Welpe'], ['lumo', 'Lumo, das Fühlertier'], ['tuki', 'Tuki, der Tukan'], ['kiko', 'Kiko, der Affe'], ['mimi', 'Mimi, die Katze'], ['hoppel', 'Hoppel, der Hase']];
export type Slot = 'kopf' | 'augen' | 'hals';
export type Outfit = Partial<Record<Slot, string>>;
/** Ein Stück im eigenen Haus. r = Drehung in Achteln, c = Farbe. An der Wand: x = Stelle, z = Höhe, r = welche Wand. */
export interface Placed { id: number; k: string; x: number; z: number; r: number; c?: number }
export interface Style { wall: string; roof: string; door: string; paper: string; floor: string; curtain: string }
export interface HomeState { style: Style; zimmer: Placed[]; garten: Placed[] }
export interface Profile {
  id: ProfileId; name: string; /** Das eine Kuscheltier, das immer mitkommt. */ buddy: BuddyKind; tempo: Tempo;
  skills: Record<string, Skill>; gifts: string[]; outfits: Partial<Record<BuddyKind, Outfit>>; pictures: string[];
  look: Look; /** Hat das Kind seine Figur schon selbst gestaltet? */ made: boolean; /** fertiges Bild der Figur */ face?: string; home: HomeState;
  /** Gewonnene Kleidung, siehe look.ts */ wins: string[]; /** Sterne auf der Karte bis zum nächsten Kleidungsstück */ stars: number;
}
/** Eigenes Lied der Eltern. Die Datei selbst liegt getrennt im Gerätespeicher unter „lied:id“. */
export interface Track { id: string; name: string; menu: boolean; dorf: boolean; pause: boolean }
export interface Settings { music: number; sfx: number; voice: number; light: LightMode; playMinutes: number; /** Bewegungspause nach so vielen Minuten, 0 = aus */ moveAfter: number; /** Dauer der Bewegungspause in Minuten */ moveFor: number; /** Musik in der Bewegungspause */ moveMusic: boolean; tracks: Track[] }
export interface Save { version: 1; profiles: Record<ProfileId, Profile>; settings: Settings }

const freshHome = (id: ProfileId): HomeState => ({ style: id === 'malia' ? { wall: '#fff0d6', roof: '#cf6a7a', door: '#5b98c4', paper: '#f6d3cf', floor: '#dcae78', curtain: '#cf6a7a' } : { wall: '#fbe6b8', roof: '#4f9a8c', door: '#e58a45', paper: '#cfe3d2', floor: '#dcae78', curtain: '#f0c03e' },
  zimmer: [{ id: 1, k: 'bett', x: -1.9, z: -1.5, r: 0, c: id === 'malia' ? 8 : 5 }, { id: 2, k: 'teppich', x: .5, z: .5, r: 0, c: id === 'malia' ? 7 : 2 }, { id: 3, k: 'lampe', x: -.8, z: -2.3, r: 0, c: 2 }, { id: 4, k: 'bild', x: 1.6, z: 1.55, r: 0, c: 0 }],
  garten: [{ id: 1, k: 'baum', x: -3.1, z: -.9, r: 0 }, { id: 2, k: 'zaun', x: 2.9, z: 1.7, r: 1, c: 9 }, { id: 3, k: 'beet', x: 2.7, z: -1, r: 0 }] });
const profile = (id: ProfileId, name: string, buddy: BuddyKind, tempo: Tempo): Profile => ({ id, name, buddy, wins: [], stars: 0, tempo, skills: {}, gifts: [], outfits: {}, pictures: [], look: LOOKS[id], made: false, home: freshHome(id) });
export const freshSave = (): Save => ({
  version: 1,
  profiles: { malia: profile('malia', 'Malia', 'welpe', 'mittel'), nele: profile('nele', 'Nele', 'tuki', 'leicht') },
  settings: { music: .35, sfx: .7, voice: 1, light: 'auto', playMinutes: 0, moveAfter: 0, moveFor: 2, moveMusic: true, tracks: [] }
});
/** Früher gab es zwei Kuscheltiere: Das erste bleibt Begleiter, die Kleidung aller bleibt erhalten. */
const merge = (f: Profile, o?: Partial<Profile> & { buddies?: BuddyKind[] }): Profile => ({ ...f, ...o, buddy: [o?.buddy, o?.buddies?.[0]].find(k => BUDDIES.some(b => b[0] === k)) ?? f.buddy, wins: o?.wins ?? [], look: fixLook(o?.look, f.look), home: { ...f.home, ...o?.home, style: { ...f.home.style, ...o?.home?.style } } });
/** Ergänzt ältere Spielstände um neue Felder, ohne Vorhandenes zu verlieren. */
export function mergeSave(old: Partial<Save> | undefined): Save {
  const f = freshSave(); if (!old) return f;
  return { version: 1, settings: { ...f.settings, ...old.settings }, profiles: { malia: merge(f.profiles.malia, old.profiles?.malia), nele: merge(f.profiles.nele, old.profiles?.nele) } };
}
let save = freshSave(); const subs = new Set<() => void>();
let writing: Promise<void> = Promise.resolve();
const emit = () => { subs.forEach(f => f()); const snap = save; writing = writing.then(() => dbSet('save', snap)); };
export const getSave = () => save;
export const loadSave = async () => { save = mergeSave(await dbGet<Save>('save')); subs.forEach(f => f()); };
export const useSave = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, getSave);
export const setSettings = (s: Partial<Settings>) => { save = { ...save, settings: { ...save.settings, ...s } }; emit(); };
export const setProfile = (id: ProfileId, f: (p: Profile) => Partial<Profile>) => { const p = save.profiles[id]; save = { ...save, profiles: { ...save.profiles, [id]: { ...p, ...f(p) } } }; emit(); };
export const resetProfile = (id: ProfileId) => setProfile(id, p => ({ ...freshSave().profiles[id], name: p.name, tempo: p.tempo, look: p.look, made: p.made, face: p.face }));
export const recordRound = (id: ProfileId, game: string, mistakes: number) => setProfile(id, p => ({ skills: { ...p.skills, [game]: adapt(p.skills[game] ?? freshSkill(p.tempo), mistakes, p.tempo) } }));
/** Ein Stern je Runde, zwei für eine gute Runde. Nach STAR_CARD Sternen gibt es etwas zum Anziehen. */
export const STAR_CARD = 6;
export const addStars = (id: ProfileId, mistakes: number) => setProfile(id, p => ({ stars: Math.min(STAR_CARD, p.stars + (mistakes <= 1 ? 2 : 1)) }));
