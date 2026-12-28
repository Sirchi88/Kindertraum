// Aussehen einer Kinderfigur. Reine Daten ohne three.js, damit Speicher und Startseite klein bleiben.
export interface Look { skin: string; hair: string; hairCol: string; eye: string; brow: string; browCol: string; top: string; topCol: string; pants: string; pantsCol: string; sock: string; sockCol: string; shoe: string; shoeCol: string; extra: string; extraCol: string }
export const SKIN = ['#fbdcc4', '#f5c9a6', '#e9b088', '#cf9166', '#a96d47', '#7a4a30'];
export const HAIR_COL = ['#f3d58a', '#dcae5c', '#b98246', '#8a5a34', '#5b3a26', '#2f2422', '#c4633a', '#e79aa8', '#8d7fc0'];
export const EYE_COL = ['#6f4a30', '#8f6b3a', '#6d8f4e', '#4f8a8a', '#5a8fc0', '#7c8a96'];
export const CLOTH = ['#cf5440', '#e58a45', '#f0c03e', '#7fa84a', '#4f9a8c', '#5b98c4', '#5a6fa8', '#9079b5', '#e79aa8', '#fff3dc', '#8f5d3d', '#4a4550'];
type Opt = [id: string, name: string];
export const HAIR: Opt[] = [['lang', 'Lange Haare'], ['zoepfe', 'Zwei Zöpfe'], ['flechten', 'Geflochtene Zöpfe'], ['pferdeschwanz', 'Pferdeschwanz'], ['dutt', 'Zwei Knoten'], ['bob', 'Kinnlange Haare'], ['locken', 'Locken'], ['kurz', 'Kurze Haare']];
export const BROW: Opt[] = [['bogen', 'Geschwungen'], ['gerade', 'Gerade'], ['fein', 'Ganz fein'], ['kraeftig', 'Kräftig']];
export const TOP: Opt[] = [['shirt', 'T-Shirt'], ['streifen', 'Streifen-Shirt'], ['herz', 'Herz-Shirt'], ['stern', 'Stern-Shirt'], ['pulli', 'Pullover'], ['kleid', 'Kleid']];
export const PANTS: Opt[] = [['hose', 'Lange Hose'], ['kurz', 'Kurze Hose'], ['rock', 'Rock'], ['latz', 'Latzhose']];
export const SOCK: Opt[] = [['kurz', 'Kurze Socken'], ['knie', 'Kniestrümpfe'], ['ringel', 'Ringelsocken']];
export const SHOE: Opt[] = [['turnschuh', 'Turnschuhe'], ['stiefel', 'Gummistiefel'], ['ballerina', 'Ballerinas']];
export const EXTRA: Opt[] = [['ohne', 'Nichts'], ['brille', 'Brille'], ['sonne', 'Sonnenbrille'], ['reif', 'Haarreif'], ['schleife', 'Schleife'], ['blume', 'Blume im Haar'], ['muetze', 'Mütze']];
export const LOOKS: Record<'malia' | 'nele', Look> = {
  malia: { skin: SKIN[1], hair: 'zoepfe', hairCol: HAIR_COL[3], eye: EYE_COL[0], brow: 'bogen', browCol: HAIR_COL[4], top: 'herz', topCol: CLOTH[8], pants: 'hose', pantsCol: CLOTH[6], sock: 'ringel', sockCol: CLOTH[2], shoe: 'turnschuh', shoeCol: CLOTH[0], extra: 'ohne', extraCol: CLOTH[2] },
  nele: { skin: SKIN[0], hair: 'bob', hairCol: HAIR_COL[1], eye: EYE_COL[4], brow: 'fein', browCol: HAIR_COL[2], top: 'streifen', topCol: CLOTH[4], pants: 'latz', pantsCol: CLOTH[1], sock: 'kurz', sockCol: CLOTH[9], shoe: 'stiefel', shoeCol: CLOTH[2], extra: 'schleife', extraCol: CLOTH[0] }
};
export const lookKey = (l: Look) => Object.values(l).join('|');
/** Prüft und ergänzt gespeicherte Figuren: Unbekanntes wird durch die Vorgabe ersetzt. */
export const fixLook = (l: Partial<Look> | undefined, base: Look): Look => { const r = { ...base }; if (l) for (const k of Object.keys(base) as (keyof Look)[]) if (typeof l[k] === 'string') r[k] = l[k]!; const ok = (v: string, o: Opt[]) => o.some(x => x[0] === v); if (!ok(r.hair, HAIR)) r.hair = base.hair; if (!ok(r.brow, BROW)) r.brow = base.brow; if (!ok(r.top, TOP)) r.top = base.top; if (!ok(r.pants, PANTS)) r.pants = base.pants; if (!ok(r.sock, SOCK)) r.sock = base.sock; if (!ok(r.shoe, SHOE)) r.shoe = base.shoe; if (!ok(r.extra, EXTRA)) r.extra = base.extra; return r; };
export const surprise = (rnd: () => number = Math.random): Look => { const p = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)], h = p(HAIR_COL.slice(0, 7)); return { skin: p(SKIN), hair: p(HAIR)[0], hairCol: h, eye: p(EYE_COL), brow: p(BROW)[0], browCol: h, top: p(TOP)[0], topCol: p(CLOTH), pants: p(PANTS)[0], pantsCol: p(CLOTH), sock: p(SOCK)[0], sockCol: p(CLOTH), shoe: p(SHOE)[0], shoeCol: p(CLOTH), extra: p(EXTRA)[0], extraCol: p(CLOTH) }; };
