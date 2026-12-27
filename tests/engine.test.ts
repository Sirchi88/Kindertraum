import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { adapt, freshSkill } from '../src/engine/difficulty';
import { eveningStart, isEvening, sunset } from '../src/engine/evening';
import { GIFTS } from '../src/world3d/models.js';
import { GARDEN_SIZE, gardenSlots, GIFT_KEYS, offer } from '../src/engine/rewards';
import { GAMES, HOUSE_INFO } from '../src/engine/registry';
import { mergeSave } from '../src/storage/state';
import { columns, deal, PAIRS } from '../src/games/forest/memoryLogic';
import { edges, GRID } from '../src/games/forest/puzzleLogic';
import { snake, specials, STONES, target } from '../src/games/numbers/diceLogic';
import { ANIMALS } from '../src/games/names';
import { MOTIFS } from '../src/games/creative/motifs';
describe('Schwierigkeit', () => {
  it('steigt nach zwei leichten Runden und bleibt in der Spanne', () => { let s = freshSkill('leicht'); for (let i = 0; i < 20; i++) s = adapt(s, 0, 'leicht'); expect(s.level).toBe(3); expect(s.played).toBe(20); });
  it('sinkt sanft nach zwei schweren Runden', () => { let s = freshSkill('mittel'); s = adapt(s, 9, 'mittel'); expect(s.level).toBe(3); s = adapt(s, 9, 'mittel'); expect(s.level).toBe(2); });
});
describe('Laternenabend (Zeitzone Berlin)', () => {
  it('kennt den Sonnenuntergang auf etwa 20 Minuten genau', () => { expect(sunset(new Date(2026, 11, 21, 12))).toBeCloseTo(16.3, 0); expect(sunset(new Date(2026, 5, 21, 12))).toBeCloseTo(21.6, 0); });
  it('schaltet im Winter früh und im Sommer spätestens um 19 Uhr', () => { expect(isEvening(new Date(2026, 11, 27, 15, 30))).toBe(false); expect(isEvening(new Date(2026, 11, 27, 17))).toBe(true); expect(eveningStart(new Date(2026, 6, 1))).toBe(19); expect(isEvening(new Date(2026, 6, 1, 18, 55))).toBe(false); expect(isEvening(new Date(2026, 6, 1, 19))).toBe(true); });
  it('endet morgens und lässt sich fest einstellen', () => { expect(isEvening(new Date(2026, 6, 1, 5))).toBe(true); expect(isEvening(new Date(2026, 6, 1, 7))).toBe(false); expect(isEvening(new Date(2026, 6, 1, 12), 'abend')).toBe(true); expect(isEvening(new Date(2026, 6, 1, 23), 'tag')).toBe(false); });
});
describe('Belohnungen', () => { it('jedes Geschenk hat ein Modell und ein Bild', () => { expect(Object.keys(GIFTS)).toEqual(GIFT_KEYS); for (const g of GIFT_KEYS) expect(existsSync(`public/sprites/g-${g}.webp`)).toBe(true); }); it('bietet drei verschiedene, zuerst fehlende Geschenke', () => { const o = offer(['tulpe', 'tulpe', 'rose']); expect(new Set(o).size).toBe(3); expect(o).not.toContain('tulpe'); }); it('füllt den Garten reihum', () => { const g = Array(GARDEN_SIZE + 1).fill('rose'); g[GARDEN_SIZE] = 'pilz'; const s = gardenSlots(g); expect(s[0]).toBe('pilz'); expect(s[1]).toBe('rose'); }); });
describe('Speicher', () => { it('ergänzt alte Stände ohne Verlust', () => { const m = mergeSave({ profiles: { malia: { gifts: ['rose'] } } } as never); expect(m.profiles.malia.gifts).toEqual(['rose']); expect(m.profiles.malia.name).toBe('Malia'); expect(m.profiles.nele.gifts).toEqual([]); }); });
describe('Spiele', () => {
  it('jedes Haus hat ein Spiel, jede Grafik ist da', () => { for (const h of Object.keys(HOUSE_INFO)) expect(GAMES.some(g => g.house === h)).toBe(true); expect(new Set(GAMES.map(g => g.id)).size).toBe(GAMES.length); for (const g of GAMES) { expect(existsSync(`public/sprites/${g.icon}.webp`), g.icon).toBe(true); expect(existsSync(`public/scenes/bg-${g.back}.webp`), g.back).toBe(true); } });
  it('Memory hat immer genau Paare und passt in den Bildschirm', () => { for (let l = 1; l <= 5; l++) { const d = deal(l, ANIMALS); expect(d.length).toBe(PAIRS[l - 1] * 2); for (const c of d) expect(d.filter(x => x.kind === c.kind).length).toBe(2); const { cols, size } = columns(d.length, 370, 600); expect(cols * size + (cols - 1) * 12).toBeLessThanOrEqual(370); expect(size).toBeGreaterThan(60); } });
  it('Puzzlekanten passen zusammen', () => { for (const [c, r] of GRID) { const e = edges(c, r); e.forEach((k, i) => { if (i % c < c - 1) expect(k[1] + e[i + 1][3]).toBe(0); if (i + c < c * r) expect(k[2] + e[i + c][0]).toBe(0); }); } });
  it('Würfelweg geht nie zurück und endet im Ziel', () => { expect(target(7, 6, 9)).toBe(8); for (let l = 1; l <= 5; l++) for (const k of Object.keys(specials(l))) expect(+k).toBeLessThan(STONES[l - 1] - 1); expect(snake(20, .5).pts.length).toBeGreaterThan(snake(20, 2).pts.length); });
  it('es gibt genug Motive für jede Stufe', () => { expect(MOTIFS.filter(m => m.min === 1).length).toBeGreaterThanOrEqual(5); });
});
