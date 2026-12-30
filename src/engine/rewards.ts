import { WINS } from '../world3d/look';
/** Name jedes Geschenks. Das 3D-Modell dazu steht in world3d/models.js (GIFTS). */
export const GIFT_NAMES: Record<string, string> = { sonnenblume: 'eine Sonnenblume', tulpe: 'eine Tulpe', margerite: 'eine Margerite', glockenblume: 'eine Glockenblume', rose: 'eine Rose', pilz: 'einen Pilz', windrad: 'ein Windrad', vogelhaus: 'ein Vogelhaus', giesskanne: 'eine Gießkanne', kuerbis: 'einen Kürbis', laterne: 'eine Laterne', bank: 'eine kleine Bank' };
/** Möbel und Gartensachen fürs eigene Haus. Die Baupläne stehen in world3d/furniture.js. */
export const ROOM_NAMES: Record<string, string> = { bett: 'ein Bett', sofa: 'ein Sofa', tisch: 'einen Tisch', stuhl: 'einen Stuhl', schrank: 'einen Schrank', regal: 'ein Bücherregal', lampe: 'eine Lampe', teppich: 'einen Teppich', kiste: 'eine Spielkiste', puppenhaus: 'ein Puppenhaus', pferd: 'ein Schaukelpferd', zelt: 'ein Zelt', pflanze: 'eine Pflanze', teddy: 'einen Teddy', ball: 'einen Ball', kloetze: 'Bauklötze', kissen: 'ein Sitzkissen', kueche: 'eine Spielküche', staffelei: 'eine Staffelei', bild: 'ein Bild', uhr: 'eine Uhr', girlande: 'eine Girlande', wandlicht: 'Sternenlichter' };
export const YARD_NAMES: Record<string, string> = { schaukel: 'eine Schaukel', rutsche: 'eine Rutsche', sandkasten: 'einen Sandkasten', teich: 'einen Teich', baum: 'einen Baum', apfelbaum: 'einen Apfelbaum', busch: 'einen Busch', zaun: 'ein Stück Zaun', beet: 'ein Blumenbeet', decke: 'eine Picknickdecke', trampolin: 'ein Trampolin', baumhaus: 'ein Baumhaus', stall: 'einen Hasenstall' };
/** Damit kann jedes Kind sofort loslegen, alles andere gibt es als Geschenk beim Spielen. */
export const STARTER = ['bett', 'teppich', 'lampe', 'bild', 'tisch', 'stuhl', 'schrank', 'pflanze', 'teddy', 'kissen', 'baum', 'busch', 'zaun', 'beet', 'sandkasten', 'schaukel'];
/** Draußen und drinnen erlaubt: die kleinen Geschenke und Spielsachen. */
const BOTH = ['ball', 'teddy', 'kloetze', 'pferd', 'zelt', 'pflanze', 'stuhl', 'tisch', 'decke'];
const NAMES: Record<string, string> = { ...GIFT_NAMES, ...ROOM_NAMES, ...YARD_NAMES };
export const GIFT_KEYS = Object.keys(NAMES).filter(k => !STARTER.includes(k));
export const giftName = (k: string) => NAMES[k] ?? 'ein Geschenk';
export const giftImg = (k: string) => (k in GIFT_NAMES ? 'g-' : 'z-') + k;
export const roomOf = (k: string): 'zimmer' | 'garten' => k in ROOM_NAMES ? 'zimmer' : 'garten';
export const MAX_PIECES = 40;
/** Alles, was ein Kind in diesem Raum aufstellen darf. Neue Geschenke stehen vorn. */
export function available(room: 'zimmer' | 'garten', gifts: string[]): string[] { const own = [...new Set([...[...gifts].reverse(), ...STARTER])]; return own.filter(k => k in NAMES && (roomOf(k) === room || BOTH.includes(k) || k in GIFT_NAMES)); }
/** Drei verschiedene Geschenke. Was das Kind noch nicht hat, kommt zuerst. */
export function offer(owned: string[], rnd: () => number = Math.random): string[] {
  const count = (k: string) => owned.filter(o => o === k).length;
  return GIFT_KEYS.map(k => ({ k, o: count(k) + rnd() * .9 })).sort((a, b) => a.o - b.o).slice(0, 3).map(x => x.k);
}
/** Drei Kleidungsstücke, die das Kind noch nicht gewonnen hat, möglichst verschiedene Arten. */
export function offerWear(wins: string[], rnd: () => number = Math.random): string[] { const left = WINS.filter(w => !wins.includes(w)).map(w => ({ w, r: rnd() })).sort((a, b) => a.r - b.r).map(x => x.w), out: string[] = []; for (const w of left) if (out.length < 3 && !out.some(o => o.split(':')[0] === w.split(':')[0])) out.push(w); for (const w of left) if (out.length < 3 && !out.includes(w)) out.push(w); return out; }
