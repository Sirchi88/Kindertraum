/** Namen mit Artikel zu den Bildern in public/sprites. */
import { ANIMAL } from './names';
const T: Record<string, string> = {
  'p-brot': 'das Brot', 'p-milch': 'die Milch', 'p-kaese': 'der Käse', 'p-ei': 'das Ei', 'p-eier': 'die Eier', 'p-banane': 'die Banane', 'p-birne': 'die Birne', 'p-erdbeere': 'die Erdbeere', 'p-tomate': 'die Tomate', 'p-gurke': 'die Gurke', 'p-kartoffel': 'die Kartoffel', 'p-zwiebel': 'die Zwiebel', 'p-trauben': 'die Trauben', 'p-karotte': 'die Möhre', 'p-apfel': 'der Apfel', 'p-mais': 'der Mais', 'p-salat': 'der Salat', 'p-beeren': 'die Beeren', 'g-kuerbis': 'der Kürbis', 'p-honig': 'der Honig', 'p-kuchen': 'der Kuchen',
  'p-teller': 'der Teller', 'p-glas': 'das Glas', 'p-tee': 'die Tasse', 'p-zahnbuerste': 'die Zahnbürste', 'p-schwamm': 'der Schwamm', 'p-buch': 'das Buch', 'p-wecker': 'der Wecker', 'p-telefon': 'das Telefon', 'p-hammer': 'der Hammer', 'p-tuer': 'die Tür', 'p-hahn': 'der Wasserhahn', 'p-lok': 'die Lokomotive', 'p-schirm': 'der Regenschirm', 'p-eimer': 'der Eimer', 'p-schere': 'die Schere', 'p-regen': 'der Regen', 'p-wind': 'der Wind', 'p-sonne': 'die Sonne', 'z-uhr': 'die Uhr',
  'w-schal': 'der Schal', 'w-muetze': 'die Mütze', 'w-strohhut': 'der Strohhut', 'w-kette': 'die Kette', 'w-krone': 'die Krone', 'w-sonnenbrille': 'die Sonnenbrille', 'z-kloetze': 'die Bauklötze', 'z-teddy': 'der Teddy', 'z-pferd': 'das Schaukelpferd', 'z-ball': 'der Ball', 'm-trommel': 'die Trommel', 'm-floete': 'die Flöte', 'm-xylophon': 'das Xylophon', 'm-klavier': 'das Klavier', 'm-glocke': 'die Glocke',
  'f-kreis': 'der Kreis', 'f-oval': 'das Oval', 'f-quadrat': 'das Quadrat', 'f-dreieck': 'das Dreieck', 'f-stern': 'der Stern', 'f-herz': 'das Herz', 'f-rechteck': 'das Rechteck', 'f-mond': 'der Mond'
};
const ITEM: Record<string, string> = { ball: 'der Ball', auto: 'das Auto', becher: 'der Becher', stern: 'der Stern', klotz: 'der Würfel', ballon: 'der Luftballon', fisch: 'der Fisch' };
export const thing = (k: string): string => k.startsWith('a-') ? ANIMAL[k.slice(2)][0] : k.startsWith('i-') ? ITEM[k.split('-')[1]] : T[k] ?? k;
export const Big = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Aufzählung: „a, b und c“ */
export const list = (a: string[]) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
export const COLOR_KEYS = ['rot', 'gelb', 'blau', 'gruen'];
