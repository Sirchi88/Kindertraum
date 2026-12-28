import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { TRACES } from '../src/games/creative/traces';
import { adapt, freshSkill } from '../src/engine/difficulty';
import { eveningStart, isEvening, sunset } from '../src/engine/evening';
import { GIFTS } from '../src/world3d/models.js';
import { piece, ROOM, YARD } from '../src/world3d/furniture.js';
import { fixLook, LOOKS, surprise } from '../src/world3d/look';
import { available, GIFT_KEYS, GIFT_NAMES, giftImg, offer, ROOM_NAMES, STARTER, YARD_NAMES } from '../src/engine/rewards';
import { GAMES, HOUSE_INFO } from '../src/engine/registry';
import { mergeSave } from '../src/storage/state';
import { columns, deal, PAIRS } from '../src/games/forest/memoryLogic';
import { edges, GRID } from '../src/games/forest/puzzleLogic';
import { snake, specials, STONES, target } from '../src/games/numbers/diceLogic';
import { ANIMALS } from '../src/games/names';
import { MOTIFS } from '../src/games/creative/motifs';
import { DOTS, dotsFor } from '../src/games/creative/dots';
import { STROKES } from '../src/games/numbers/digits';
import { MENU } from '../src/games/farm/FeedMatch';
import { SHAPE_NAMES } from '../src/games/farm/Shapes';
import { SOUND } from '../src/games/music/AnimalVoices';
import { CRIES } from '../src/engine/audio';
import { STORIES } from '../src/games/grand/stories';
import { fitGrid } from '../src/components/ui';
describe('Schwierigkeit', () => {
  it('steigt nach zwei leichten Runden und bleibt in der Spanne', () => { let s = freshSkill('leicht'); for (let i = 0; i < 20; i++) s = adapt(s, 0, 'leicht'); expect(s.level).toBe(3); expect(s.played).toBe(20); });
  it('sinkt sanft nach zwei schweren Runden', () => { let s = freshSkill('mittel'); s = adapt(s, 9, 'mittel'); expect(s.level).toBe(3); s = adapt(s, 9, 'mittel'); expect(s.level).toBe(2); });
});
describe('Laternenabend (Zeitzone Berlin)', () => {
  it('kennt den Sonnenuntergang auf etwa 20 Minuten genau', () => { expect(sunset(new Date(2026, 11, 21, 12))).toBeCloseTo(16.3, 0); expect(sunset(new Date(2026, 5, 21, 12))).toBeCloseTo(21.6, 0); });
  it('schaltet im Winter früh und im Sommer spätestens um 19 Uhr', () => { expect(isEvening(new Date(2026, 11, 27, 15, 30))).toBe(false); expect(isEvening(new Date(2026, 11, 27, 17))).toBe(true); expect(eveningStart(new Date(2026, 6, 1))).toBe(19); expect(isEvening(new Date(2026, 6, 1, 18, 55))).toBe(false); expect(isEvening(new Date(2026, 6, 1, 19))).toBe(true); });
  it('endet morgens und lässt sich fest einstellen', () => { expect(isEvening(new Date(2026, 6, 1, 5))).toBe(true); expect(isEvening(new Date(2026, 6, 1, 7))).toBe(false); expect(isEvening(new Date(2026, 6, 1, 12), 'abend')).toBe(true); expect(isEvening(new Date(2026, 6, 1, 23), 'tag')).toBe(false); });
});
describe('Belohnungen', () => { it('jedes Stück hat Bauplan, Namen und Bild', () => { expect(Object.keys(GIFTS)).toEqual(Object.keys(GIFT_NAMES)); expect(Object.keys(ROOM)).toEqual(Object.keys(ROOM_NAMES)); expect(Object.keys(YARD)).toEqual(Object.keys(YARD_NAMES)); for (const g of [...GIFT_KEYS, ...STARTER]) { expect(piece(g), g).toBeTruthy(); expect(existsSync(`public/sprites/${giftImg(g)}.webp`), g).toBe(true); } });
  it('bietet drei verschiedene, zuerst fehlende Geschenke', () => { const o = offer(['tulpe', 'tulpe', 'rose']); expect(new Set(o).size).toBe(3); expect(o).not.toContain('tulpe'); expect(o.some(k => STARTER.includes(k))).toBe(false); }); it('neue Geschenke stehen vorn und im passenden Raum', () => { expect(available('garten', ['sofa', 'rutsche'])[0]).toBe('rutsche'); expect(available('garten', ['sofa'])).not.toContain('sofa'); expect(available('zimmer', ['sofa'])).toContain('sofa'); }); });
describe('Kinderfigur', () => { it('alte Spielstände bekommen Figur und Haus, Unbekanntes wird ersetzt', () => { const s = mergeSave({ profiles: { malia: { gifts: ['rose'], look: { hair: 'gibtsnicht', eye: '#123456' } } } } as never); expect(s.profiles.malia.gifts).toEqual(['rose']); expect(s.profiles.malia.look.hair).toBe(LOOKS.malia.hair); expect(s.profiles.malia.look.eye).toBe('#123456'); expect(s.profiles.nele.home.zimmer.length).toBeGreaterThan(0); expect(s.profiles.malia.made).toBe(false); }); it('Überraschung liefert gültige Figuren', () => { for (let i = 0; i < 40; i++) { const l = surprise(); expect(fixLook(l, LOOKS.nele)).toEqual(l); } }); });
describe('Speicher', () => { it('ergänzt alte Stände ohne Verlust', () => { const m = mergeSave({ profiles: { malia: { gifts: ['rose'] } } } as never); expect(m.profiles.malia.gifts).toEqual(['rose']); expect(m.profiles.malia.name).toBe('Malia'); expect(m.profiles.nele.gifts).toEqual([]); }); });
describe('Spiele', () => {
  it('jedes Haus hat ein Spiel, jede Grafik ist da', () => { for (const h of Object.keys(HOUSE_INFO)) expect(GAMES.some(g => g.house === h)).toBe(true); expect(new Set(GAMES.map(g => g.id)).size).toBe(GAMES.length); for (const g of GAMES) { expect(existsSync(`public/sprites/${g.icon}.webp`), g.icon).toBe(true); expect(existsSync(`public/scenes/bg-${g.back}.webp`), g.back).toBe(true); } });
  it('Memory hat immer genau Paare und passt in den Bildschirm', () => { for (let l = 1; l <= 5; l++) { const d = deal(l, ANIMALS); expect(d.length).toBe(PAIRS[l - 1] * 2); for (const c of d) expect(d.filter(x => x.kind === c.kind).length).toBe(2); const { cols, size } = columns(d.length, 370, 600); expect(cols * size + (cols - 1) * 12).toBeLessThanOrEqual(370); expect(size).toBeGreaterThan(60); } });
  it('Puzzlekanten passen zusammen', () => { for (const [c, r] of GRID) { const e = edges(c, r); e.forEach((k, i) => { if (i % c < c - 1) expect(k[1] + e[i + 1][3]).toBe(0); if (i + c < c * r) expect(k[2] + e[i + c][0]).toBe(0); }); } });
  it('Würfelweg geht nie zurück und endet im Ziel', () => { expect(target(7, 6, 9)).toBe(8); for (let l = 1; l <= 5; l++) for (const k of Object.keys(specials(l))) expect(+k).toBeLessThan(STONES[l - 1] - 1); expect(snake(20, .5).pts.length).toBeGreaterThan(snake(20, 2).pts.length); });
  it('jedes Haus hat mindestens vier Spiele, jede Nummer gibt es nur einmal', () => { for (const h of Object.keys(HOUSE_INFO)) expect(GAMES.filter(g => g.house === h).length, h).toBeGreaterThanOrEqual(4); expect(new Set(GAMES.map(g => g.no)).size).toBe(GAMES.length); });
  it('Punktebilder: jede Stufe hat zwei, kein Punkt liegt zu nah am nächsten', () => { for (let l = 1; l <= 5; l++) expect(dotsFor(l).length, `Stufe ${l}`).toBeGreaterThanOrEqual(2); for (const d of DOTS) d.pts.forEach((p, i) => { expect(d.pts.length).toBeLessThanOrEqual(16); d.pts.forEach((q, j) => { if (j > i) expect(Math.hypot(p[0] - q[0], p[1] - q[1]), d.name).toBeGreaterThan(7.6); }); }); });
  it('alle Ziffern, Futter, Formen und Tierstimmen sind vollständig', () => { for (let i = 0; i < 10; i++) expect(STROKES[i].length).toBeGreaterThan(0); for (const [a, [f]] of Object.entries(MENU)) { expect(ANIMALS).toContain(a); expect(existsSync(`public/sprites/p-${f}.webp`), f).toBe(true); } for (const s of Object.keys(SHAPE_NAMES)) expect(existsSync(`public/sprites/f-${s}.webp`), s).toBe(true); for (const a of [...Object.keys(SOUND), ...ANIMALS]) expect(CRIES[a], a).toBeDefined(); });
  it('das Raster passt immer in die Fläche', () => { for (let n = 1; n < 13; n++) { const { cols, size } = fitGrid(n, 370, 300); expect(cols * size).toBeLessThanOrEqual(370); expect(Math.ceil(n / cols) * size).toBeLessThanOrEqual(300); } });
  it('es gibt genug Motive für jede Stufe', () => { expect(MOTIFS.filter(m => m.min === 1).length).toBeGreaterThanOrEqual(5); });
});

describe('Alle 56 Spiele', () => {
  it('Nummern 1 bis 56 lückenlos, acht je Dorfhaus, vier bei den Großeltern, jedes hat eine eigene Mechanik oder Szene', () => { expect(GAMES.map(g => g.no)).toEqual([...Array(56)].map((_, i) => i + 1)); for (const h of Object.keys(HOUSE_INFO)) expect(GAMES.filter(g => g.house === h).length, h).toBe(h === 'pommes' || h === 'lippenstift' ? 4 : 8); expect(GAMES.filter(g => !g.view).map(g => g.id)).toEqual(['meinhaus']); expect(new Set(GAMES.map(g => g.id)).size).toBe(56); });
  it('jedes im Quelltext genannte Bild ist vorhanden', () => { const dir = 'src/games', miss: string[] = []; for (const f of readdirSync(dir, { recursive: true }) as string[]) { if (!/tsx?$/.test(f)) continue; for (const m of readFileSync(`${dir}/${f}`, 'utf8').matchAll(/'((?:[aghkmpqwz]|korb)-[a-z]+|e-[a-z]+-[a-z]+|i-[a-z]+-(?:rot|gelb|blau|gruen))'/g)) if (!existsSync(`public/sprites/${m[1]}.webp`) && !existsSync(`public/scenes/${m[1]}.webp`)) miss.push(f + ': ' + m[1]); } expect(miss).toEqual([]); });
  it('jede Zeichenvorlage-Stufe hat genug Auswahl', () => { for (let l = 1; l <= 5; l++) expect(TRACES.filter(t => t.min <= l).length).toBeGreaterThanOrEqual(2); });
  it('jede Geschichte hat fünf vollständige Seiten, und die richtige Antwort kommt darin vor', () => { for (const s of STORIES) { expect(s.pages.length, s.id).toBe(5); const seen = s.pages.flatMap(p => [p.act.k, p.act.do === 'tippen' ? p.act.to : '', ...p.items.map(i => i.k)]); for (const p of s.pages) expect(existsSync(`public/scenes/bg-${p.back}.webp`), p.back).toBe(true); expect(s.quiz.length).toBe(2); for (const q of s.quiz) { expect(seen).toContain(q.right); expect(q.wrong.length).toBe(3); for (const w of q.wrong) expect(seen, `${s.id}: ${w}`).not.toContain(w); } } });
});
