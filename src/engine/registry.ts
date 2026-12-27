// Zentrales Verzeichnis: Ein neues Spiel = ein Eintrag hier + eine Datei unter src/games.
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { Profile } from '../storage/state';
export type HouseId = 'kuschel' | 'atelier' | 'wald' | 'zahlen' | 'hof' | 'klang';
export interface GameProps { profile: Profile; level: number; onDone: (r: { mistakes: number }) => void; progress: (done: number, total: number) => void }
export interface GameDef { id: string; no: number; name: string; house: HouseId; about: string; icon: string; back: string; ages: [number, number]; levels: number; mechanic: string; intro: string; view: LazyExoticComponent<ComponentType<GameProps>> }
export const HOUSE_INFO: Record<HouseId, { name: string; hello: string }> = {
  kuschel: { name: 'Kuschelhaus', hello: 'Willkommen im Kuschelhaus!' }, atelier: { name: 'Kreativatelier', hello: 'Hier wird gemalt!' }, wald: { name: 'Zauberwald', hello: 'Pst, wir sind im Zauberwald.' },
  zahlen: { name: 'Zahlenland', hello: 'Hier wird gezählt und gewürfelt!' }, hof: { name: 'Abenteuerhof', hello: 'Auf dem Hof gibt es viel zu tun!' }, klang: { name: 'Klangwelt', hello: 'Hier klingt alles!' }
};
export const GAMES: GameDef[] = [
  { id: 'anziehen', no: 1, name: 'Kuscheltier anziehen', house: 'kuschel', about: 'Mützen, Brillen und Schals anprobieren', icon: 'b-kiko', back: 'zimmer', ages: [3, 7], levels: 1, mechanic: 'Ziehen und Ablegen', intro: 'Zieh dein Kuscheltier an! Tippe auf eine Sache oder zieh sie hinüber.', view: lazy(() => import('../games/home/DressUp')) },
  { id: 'halbebilder', no: 9, name: 'Halbe Bilder', house: 'atelier', about: 'Die fehlende Hälfte malen', icon: 'halb', back: 'tisch', ages: [3, 7], levels: 5, mechanic: 'Zeichnen', intro: 'Schau mal, hier fehlt eine Hälfte. Malst du sie dazu?', view: lazy(() => import('../games/creative/HalfPicture')) },
  { id: 'memory', no: 17, name: 'Tier-Memory', house: 'wald', about: 'Gleiche Tiere finden', icon: 'a-fuchs', back: 'wald', ages: [3, 7], levels: 5, mechanic: 'Karten umdrehen', intro: 'Dreh zwei Karten um. Findest du die gleichen Tiere?', view: lazy(() => import('../games/forest/Memory')) },
  { id: 'puzzle', no: 19, name: 'Tier-Puzzle', house: 'wald', about: 'Bilder zusammensetzen', icon: 'a-eule', back: 'tisch', ages: [3, 7], levels: 5, mechanic: 'Teile verschieben', intro: 'Schieb die Teile an ihren Platz. Welches Bild ist das?', view: lazy(() => import('../games/forest/Puzzle')) },
  { id: 'zaehlen', no: 25, name: 'Zähle die Tiere', house: 'zahlen', about: 'Antippen und mitzählen', icon: 'a-schaf', back: 'wiese', ages: [3, 6], levels: 5, mechanic: 'Antippen und zählen', intro: 'Kannst du die Tiere zählen? Tippe jedes Tier einmal an.', view: lazy(() => import('../games/numbers/CountAnimals')) },
  { id: 'wuerfel', no: 28, name: 'Würfel-Abenteuer', house: 'zahlen', about: 'Würfeln und losziehen', icon: 'wuerfel', back: 'wiese', ages: [3, 7], levels: 5, mechanic: 'Brettspiel in 3D', intro: 'Tippe auf den Würfel! Dein Kuscheltier hüpft so viele Steine weiter.', view: lazy(() => import('../games/numbers/DiceTrail')) },
  { id: 'farben', no: 33, name: 'Farben sortieren', house: 'hof', about: 'Alles in den richtigen Korb', icon: 'korb-gelb', back: 'hof', ages: [3, 6], levels: 5, mechanic: 'Ziehen und Ablegen', intro: 'Welche Farbe passt zu welchem Korb? Zieh alles hinein.', view: lazy(() => import('../games/farm/SortColors')) },
  { id: 'instrumente', no: 44, name: 'Instrumente entdecken', house: 'klang', about: 'Spielen, aufnehmen, anhören', icon: 'm-xylophon', back: 'musik', ages: [3, 7], levels: 1, mechanic: 'Musik machen', intro: 'Such dir ein Instrument aus und spiel darauf los!', view: lazy(() => import('../games/music/Instruments')) }
];
export const gamesOf = (h: HouseId) => GAMES.filter(g => g.house === h);
// In der Ein-Datei-Vorschau (tools/single.mjs) liegen die Bilder direkt in der Seite.
const file = (p: string): string => (globalThis as { bilder?: Record<string, string> }).bilder?.[p] ?? import.meta.env.BASE_URL + p;
export const img = (k: string) => file(`sprites/${k}.webp`);
export const sceneUrl = (k: string) => file(`scenes/${k}.webp`);
