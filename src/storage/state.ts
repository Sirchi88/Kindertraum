import { useSyncExternalStore } from 'react';
import { dbGet, dbSet } from './db';
import { adapt, freshSkill, type Skill, type Tempo } from '../engine/difficulty';
import type { LightMode } from '../engine/evening';

export type ProfileId = 'malia' | 'nele';
export type BuddyKind = 'welpe' | 'lumo' | 'tuki' | 'kiko';
export type Slot = 'kopf' | 'augen' | 'hals';
export type Outfit = Partial<Record<Slot, string>>;
export interface Profile {
  id: ProfileId; name: string; buddies: [BuddyKind, BuddyKind]; tempo: Tempo;
  skills: Record<string, Skill>; gifts: string[]; outfits: Partial<Record<BuddyKind, Outfit>>; pictures: string[];
}
export interface Settings { music: number; sfx: number; voice: number; light: LightMode; playMinutes: number }
export interface Save { version: 1; profiles: Record<ProfileId, Profile>; settings: Settings }

const profile = (id: ProfileId, name: string, buddies: [BuddyKind, BuddyKind], tempo: Tempo): Profile => ({ id, name, buddies, tempo, skills: {}, gifts: [], outfits: {}, pictures: [] });
export const freshSave = (): Save => ({
  version: 1,
  profiles: { malia: profile('malia', 'Malia', ['welpe', 'lumo'], 'mittel'), nele: profile('nele', 'Nele', ['tuki', 'kiko'], 'leicht') },
  settings: { music: .35, sfx: .7, voice: 1, light: 'auto', playMinutes: 0 }
});
/** Ergänzt ältere Spielstände um neue Felder, ohne Vorhandenes zu verlieren. */
export function mergeSave(old: Partial<Save> | undefined): Save {
  const f = freshSave(); if (!old) return f;
  return { version: 1, settings: { ...f.settings, ...old.settings }, profiles: { malia: { ...f.profiles.malia, ...old.profiles?.malia }, nele: { ...f.profiles.nele, ...old.profiles?.nele } } };
}
let save = freshSave(); const subs = new Set<() => void>();
let writing: Promise<void> = Promise.resolve();
const emit = () => { subs.forEach(f => f()); const snap = save; writing = writing.then(() => dbSet('save', snap)); };
export const getSave = () => save;
export const loadSave = async () => { save = mergeSave(await dbGet<Save>('save')); subs.forEach(f => f()); };
export const useSave = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, getSave);
export const setSettings = (s: Partial<Settings>) => { save = { ...save, settings: { ...save.settings, ...s } }; emit(); };
export const setProfile = (id: ProfileId, f: (p: Profile) => Partial<Profile>) => { const p = save.profiles[id]; save = { ...save, profiles: { ...save.profiles, [id]: { ...p, ...f(p) } } }; emit(); };
export const resetProfile = (id: ProfileId) => setProfile(id, p => ({ ...freshSave().profiles[id], name: p.name, tempo: p.tempo }));
export const recordRound = (id: ProfileId, game: string, mistakes: number) => setProfile(id, p => ({ skills: { ...p.skills, [game]: adapt(p.skills[game] ?? freshSkill(p.tempo), mistakes, p.tempo) } }));
