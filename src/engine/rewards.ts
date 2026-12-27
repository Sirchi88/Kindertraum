/** Name jedes Geschenks. Das 3D-Modell dazu steht in world3d/models.js (GIFTS). */
export const GIFT_NAMES: Record<string, string> = { sonnenblume: 'eine Sonnenblume', tulpe: 'eine Tulpe', margerite: 'eine Margerite', glockenblume: 'eine Glockenblume', rose: 'eine Rose', pilz: 'einen Pilz', windrad: 'ein Windrad', vogelhaus: 'ein Vogelhaus', giesskanne: 'eine Gießkanne', kuerbis: 'einen Kürbis', laterne: 'eine Laterne', bank: 'eine kleine Bank' };
export const GIFT_KEYS = Object.keys(GIFT_NAMES);
export const giftName = (k: string) => GIFT_NAMES[k] ?? 'ein Geschenk';
export const GARDEN_SIZE = 30;
/** Drei verschiedene Geschenke. Was noch nicht im Garten steht, kommt zuerst. */
export function offer(owned: string[], rnd: () => number = Math.random): string[] {
  const count = (k: string) => owned.filter(o => o === k).length;
  return GIFT_KEYS.map(k => ({ k, o: count(k) + rnd() * .9 })).sort((a, b) => a.o - b.o).slice(0, 3).map(x => x.k);
}
/** Der Garten zeigt die neuesten Geschenke. Neue übernehmen den ältesten Platz, die anderen bleiben stehen. */
export function gardenSlots(gifts: string[]): (string | undefined)[] {
  const s: (string | undefined)[] = Array(GARDEN_SIZE).fill(undefined); gifts.forEach((g, i) => { s[i % GARDEN_SIZE] = g; }); return s;
}
