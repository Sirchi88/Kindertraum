// Figuren und Gegenstände der Minispiele. Werden mit tools/render.mjs zu Bildern gerendert
// und (Geschenke) zusätzlich als echte Modelle in den Garten gestellt.
import * as T from 'three';
import { C, sph, cyl, box, lump, lathe, tube, shroom, flower, lantern } from './kit.js';
const cone = (r, h, n = 14) => new T.ConeGeometry(r, h, n), torus = (r, t) => new T.TorusGeometry(r, t, 10, 30), DARK = 0x2f2421;

const A = {
  schaf: { c: 0x8a6a58, body: C.cream, ear: 'side', wool: 1 }, schwein: { c: 0xf0ae9a, ear: 'tri', snout: 0xe08f7c }, kuh: { c: 0xfff0dc, ear: 'side', snout: 0xf0b8a4, horns: 1, spots: 0x8a5a40 },
  huhn: { c: 0xfff3dd, beak: C.straw, comb: 1 }, ente: { c: 0xf2c84b, beak: 0xe88a3c, tuft: 1 }, hase: { c: 0xd9b48c, belly: C.cream, ear: 'long' }, fuchs: { c: 0xd9783f, belly: C.cream, ear: 'tri', cheeks: C.cream, tail: 1 },
  frosch: { c: 0x86ae4e, belly: 0xd7dfa0, frog: 1 }, igel: { c: 0xe8c79c, spikes: 0x8a5f42 }, eule: { c: 0x9c7452, belly: 0xf1d9b0, owl: 1, beak: C.straw }, baer: { c: 0x9a6a45, belly: 0xe2bd8c, ear: 'round', muzzle: 0xe2bd8c }, katze: { c: 0xb9a79c, belly: C.cream, ear: 'tri', muzzle: C.cream, tail: 1 }
};
export const ANIMAL_KEYS = Object.keys(A);
export function critter(b, kind) {
  const a = A[kind], body = a.body ?? a.c;
  if (a.wool) { b.add(lump(.9, .12, 7, 6), body, { p: [0, .34, 0], s: [.33, .3, .3] }); b.add(lump(.9, .14, 3, 5), body, { p: [0, .98, -.03], s: [.24, .13, .2] }); }
  else b.add(sph(5), body, { p: [0, .31, 0], s: [.28, .3, .25] });
  if (a.belly) b.add(sph(4), a.belly, { p: [0, .29, .08], s: [.2, .22, .19], ao: .1 });
  for (const q of [-1, 1]) { b.add(sph(3), a.beak ? (a.owl ? C.straw : 0xe88a3c) : a.wool ? a.c : body, { p: [q * .14, .05, .12], s: [.1, .06, .14] }); b.add(sph(3), body, { p: [q * .27, .34, .05], s: [.07, .16, .09], r: [0, 0, q * .45] }); }
  if (a.spikes) for (let i = 0; i < 90; i++) { const t = Math.acos(1 - 2 * (i + .5) / 90), f = i * 2.39996, v = [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; if (v[2] > .3) continue; const up = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...v)), e = new T.Euler().setFromQuaternion(up); b.add(cone(.06, .24, 5), a.spikes, { p: [v[0] * .38, .55 + v[1] * .52, v[2] * .34 - .03], r: [e.x, e.y, e.z], ao: .1 }); }
  b.add(sph(6), a.c, { p: [0, .74, .03], s: [.33, .29, .29], ao: .18 });
  const eye = (x, y, z, s = 1) => { b.add(sph(3), DARK, { p: [x, y, z], s: [.043 * s, .055 * s, .03], ao: 0 }); b.add(sph(1), 0xffffff, { p: [x + .014, y + .02 * s, z + .025], s: .013 * s, ao: 0 }); };
  if (a.owl) for (const q of [-1, 1]) { b.add(sph(4), a.belly, { p: [q * .125, .78, .23], s: [.15, .16, .09], ao: 0 }); eye(q * .115, .78, .315, 1.25); b.add(cone(.08, .2), a.c, { p: [q * .22, 1.02, 0], r: [0, 0, -q * .35] }); }
  else if (a.frog) for (const q of [-1, 1]) { b.add(sph(4), a.c, { p: [q * .17, 1.0, .1], s: .115 }); eye(q * .17, 1.01, .205, 1.1); }
  else for (const q of [-1, 1]) eye(q * .125, .79, .297);
  if (a.ear === 'side') for (const q of [-1, 1]) b.add(sph(3), a.c, { p: [q * .36, .8, 0], s: [.14, .065, .08], r: [0, 0, -q * .3] });
  if (a.ear === 'tri') for (const q of [-1, 1]) { b.add(cone(.105, .22), a.c, { p: [q * .19, 1.03, .02], r: [.1, 0, -q * .3] }); b.add(cone(.06, .14), a.snout ?? 0xf0b8a4, { p: [q * .185, 1.02, .075], r: [.1, 0, -q * .3], ao: 0 }); }
  if (a.ear === 'long') for (const q of [-1, 1]) { b.add(sph(3), a.c, { p: [q * .13, 1.2, 0], s: [.075, .26, .055], r: [0, 0, -q * .15] }); b.add(sph(2), 0xf0b8a4, { p: [q * .13, 1.2, .04], s: [.04, .19, .03], r: [0, 0, -q * .15], ao: 0 }); }
  if (a.ear === 'round') for (const q of [-1, 1]) { b.add(sph(3), a.c, { p: [q * .24, .99, 0], s: [.1, .1, .06] }); b.add(sph(2), a.belly, { p: [q * .24, .985, .04], s: [.06, .06, .03], ao: 0 }); }
  if (a.snout) { b.add(sph(4), a.snout, { p: [0, .67, .28], s: [.16, .11, .09], ao: 0 }); for (const q of [-1, 1]) b.add(sph(1), 0x9c5a4c, { p: [q * .055, .68, .365], s: [.02, .03, .012], ao: 0 }); }
  if (a.horns) for (const q of [-1, 1]) b.add(cone(.05, .16), 0xe0c49a, { p: [q * .17, 1.04, .02], r: [0, 0, -q * .45], ao: 0 });
  if (a.spots) { b.add(sph(3), a.spots, { p: [.17, .83, .19], s: [.13, .15, .115], ao: 0 }); eye(.125, .79, .315); b.add(sph(3), a.spots, { p: [-.16, .4, .14], s: [.13, .12, .115], ao: 0 }); }
  if (a.muzzle || a.cheeks) { const m = a.muzzle ?? a.cheeks; for (const q of [-1, 1]) b.add(sph(3), m, { p: [q * .075, .665, .27], s: [.1, .08, .07], ao: 0 }); b.add(sph(2), DARK, { p: [0, .72, .335], s: [.045, .032, .028], ao: 0 }); }
  if (kind === 'schaf' || kind === 'hase' || kind === 'igel') { b.add(sph(2), kind === 'igel' ? DARK : 0xe08f7c, { p: [0, .7, .325], s: [.036, .026, .02], ao: 0 }); }
  if (!a.beak) b.add(tube([[-.06, .625, .325], [0, .605, .335], [.06, .625, .325]], .009, 8), 0x5a3528, { ao: 0 });
  if (a.beak) b.add(cone(a.owl ? .05 : .075, a.owl ? .13 : .17, 10), a.beak, { p: [0, .7, .36], r: [a.owl ? 2.5 : 1.6, 0, 0], ao: 0 });
  if (a.comb) for (let i = 0; i < 3; i++) b.add(sph(2), C.terra, { p: [0, 1.04, .1 - i * .09], s: [.035, .075, .055], ao: 0 });
  if (a.tuft) b.add(tube([[0, 1, 0], [.02, 1.1, 0], [.09, 1.13, 0]], .025, 8), a.c);
  if (a.tail) { b.add(tube([[.15, .15, -.18], [.42, .15, -.15], [.47, .42, -.12]], .07, 14), a.c); b.add(sph(2), C.cream, { p: [.47, .46, -.12], s: [.08, .1, .08], ao: 0 }); }
  for (const q of [-1, 1]) b.add(sph(2), 0xeb9a85, { p: [q * .22, .68, .23], s: [.045, .03, .025], ao: 0 });
}

// ---- Gegenstände in vier Farben ----
export const COLORS = { rot: 0xc24a3a, gelb: 0xecb92f, blau: 0x4c8dbd, gruen: 0x6f9f42 };
const star = r => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 1.571, q = i % 2 ? r * .52 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return new T.ExtrudeGeometry(s, { depth: .1, bevelThickness: .08, bevelSize: .08, bevelSegments: 4 }); };
export const ITEMS = {
  ball(b, c) { b.add(sph(6), c, { p: [0, .4, 0], s: .4 }); b.add(torus(.4, .035), C.cream, { p: [0, .4, 0], r: [1.2, .3, 0], ao: 0 }); b.add(sph(2), C.cream, { p: [-.12, .62, .32], s: [.07, .05, .03], ao: 0 }); },
  auto(b, c) { b.add(box(.95, .32, .5, .13, 3), c, { p: [0, .32, 0] }); b.add(box(.52, .32, .44, .13, 3), c, { p: [-.04, .56, 0] }); b.add(box(.4, .2, .46, .05), 0xcfe4ea, { p: [-.04, .57, 0], ao: 0 }); for (const x of [-.28, .28]) for (const z of [-.24, .24]) { b.add(cyl(.14, .14, .12, 18), 0x4a3a36, { p: [x, .15, z], r: [1.571, 0, 0], ao: 0 }); b.add(cyl(.065, .065, .14, 12), C.cream, { p: [x, .15, z], r: [1.571, 0, 0], ao: 0 }); } },
  becher(b, c) { b.add(lathe([[0, 0], [.26, 0], [.3, .05], [.33, .6], [.31, .64], [.28, .6], [.25, .1], [0, .08]], 28), c, {}); b.add(torus(.16, .05), c, { p: [.4, .33, 0], ao: 0 }); b.add(torus(.315, .03), C.cream, { p: [0, .42, 0], r: [1.571, 0, 0], ao: 0 }); },
  stern(b, c) { b.add(star(.42), c, { p: [0, .46, 0], ao: .2 }); for (const q of [-1, 1]) b.add(sph(2), DARK, { p: [q * .1, .5, .19], s: [.032, .045, .02], ao: 0 }); },
  klotz(b, c) { b.add(box(.64, .64, .64, .1, 3), c, { p: [0, .33, 0] }); b.add(sph(4), C.cream, { p: [0, .33, .3], s: [.17, .17, .05], ao: 0 }); b.add(sph(3), C.cream, { p: [.3, .33, 0], s: [.05, .17, .17], ao: 0 }); },
  ballon(b, c) { b.add(lump(1, 0, 1, 6), c, { p: [0, .62, 0], s: [.33, .4, .33] }); b.add(cone(.06, .08), c, { p: [0, .2, 0], ao: 0 }); b.add(tube([[0, .18, 0], [.05, .08, 0], [-.04, -.02, 0], [.03, -.12, 0]], .012, 14), C.wood2, { ao: 0 }); b.add(sph(2), 0xffffff, { p: [-.12, .78, .25], s: [.05, .08, .03], ao: 0 }); },
  fisch(b, c) { b.add(sph(5), c, { p: [0, .36, 0], s: [.4, .28, .2] }); b.add(cone(.24, .3, 4), c, { p: [.46, .36, 0], r: [0, 0, 1.571], s: [1, 1, .4] }); b.add(cone(.13, .2, 4), c, { p: [.02, .66, 0], s: [1.4, 1, .3] }); b.add(sph(3), C.cream, { p: [-.2, .43, .15], s: .075, ao: 0 }); b.add(sph(2), DARK, { p: [-.215, .43, .21], s: .038, ao: 0 }); }
};
export function basket(b, c) { b.add(lathe([[0, 0], [.52, 0], [.66, .55], [.6, .58], [.48, .08], [0, .08]], 30), 0xc08a50, { ao: .35 }); for (let i = 0; i < 3; i++) b.add(torus(.545 + i * .045, .035), i % 2 ? 0xd3a065 : 0xa8733e, { p: [0, .12 + i * .15, 0], r: [1.571, 0, 0], ao: 0 }); b.add(torus(.65, .075), c, { p: [0, .56, 0], r: [1.571, 0, 0], ao: 0 }); b.add(star(.17), c, { p: [0, .3, .56], r: [-.22, 0, 0], ao: 0 }); }

// ---- Geschenke für den eigenen Garten ----
const petal = (b, y, r, n, c, mid, s = .1) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; b.add(sph(2), c, { p: [Math.cos(a) * r, y + Math.sin(a) * r, .02], s: [s, s * .62, .035], r: [0, 0, a], ao: 0 }); } b.add(sph(3), mid, { p: [0, y, .04], s: [r * .75, r * .75, .06], ao: 0 }); };
const stem = (b, h) => { b.add(cyl(.028, .035, h, 8), C.moss, { p: [0, h / 2, 0] }); for (const q of [-1, 1]) b.add(sph(2), C.leaf2, { p: [q * .11, h * .35, .02], s: [.12, .045, .03], r: [0, 0, q * .6], ao: 0 }); };
export const GIFTS = {
  sonnenblume: ['eine Sonnenblume', b => { stem(b, .8); petal(b, .86, .2, 12, C.straw, 0x7d4a2c, .11); }],
  tulpe: ['eine Tulpe', b => { stem(b, .55); b.add(lathe([[0, 0], [.13, .04], [.17, .18], [.13, .32], [.1, .3], [0, .1]], 14), 0xd9604f, { p: [0, .52, 0], ao: .15 }); }],
  margerite: ['eine Margerite', b => { stem(b, .5); petal(b, .56, .14, 9, 0xfff6e6, C.straw, .09); }],
  glockenblume: ['eine Glockenblume', b => { b.add(tube([[0, 0, 0], [0, .5, 0], [.12, .7, 0], [.25, .64, 0]], .025, 14), C.moss); for (const [x, y] of [[.25, .5], [.08, .56], [-.08, .4]]) b.add(lathe([[0, .16], [.05, .15], [.08, .05], [.12, 0], [.09, .02], [0, .1]], 12), 0x7c93cf, { p: [x, y, .02], ao: 0 }); }],
  rose: ['eine Rose', b => { stem(b, .5); b.add(lump(.9, .12, 4, 5), 0xe58a86, { p: [0, .58, 0], s: .16 }); b.add(torus(.08, .035), 0xf0a7a0, { p: [0, .68, .05], r: [1.1, 0, 0], ao: 0 }); }],
  pilz: ['einen Pilz', b => shroom(b, 0, 0, 0, 1.25, C.terra)],
  windrad: ['ein Windrad', b => { b.add(cyl(.025, .03, .85, 8), C.wood, { p: [0, .42, 0] }); ['rot', 'gelb', 'blau', 'gruen'].forEach((k, i) => { const a = i * 1.571 + .4; b.add(sph(3), COLORS[k], { p: [Math.cos(a) * .17, .85 + Math.sin(a) * .17, .06], s: [.17, .085, .035], r: [0, 0, a + .35], ao: 0 }); }); b.add(sph(2), C.cream, { p: [0, .85, .1], s: .045, ao: 0 }); }],
  vogelhaus: ['ein Vogelhaus', b => { b.add(cyl(.04, .05, .5, 8), C.wood2, { p: [0, .25, 0] }); b.add(box(.36, .34, .3, .05), 0xf0d7a4, { p: [0, .64, 0] }); for (const q of [-1, 1]) b.add(box(.34, .06, .42, .025), C.terra, { p: [q * .11, .87, 0], r: [0, 0, -q * .7] }); b.add(cyl(.075, .075, .02, 16), 0x5a3826, { p: [0, .67, .155], r: [1.571, 0, 0], ao: 0 }); b.add(cyl(.015, .015, .1, 6), C.wood2, { p: [0, .55, .19], r: [1.571, 0, 0], ao: 0 }); }],
  giesskanne: ['eine Gießkanne', b => { b.add(cyl(.2, .23, .36, 20), 0x6fa0a8, { p: [0, .19, 0] }); b.add(tube([[.18, .12, 0], [.34, .26, 0], [.44, .44, 0]], .04, 12), 0x6fa0a8, { ao: 0 }); b.add(cone(.09, .1), 0x8fbcc2, { p: [.46, .47, 0], r: [0, 0, 2.5], ao: 0 }); b.add(tube([[-.16, .32, 0], [-.36, .34, 0], [-.34, .1, 0], [-.2, .08, 0]], .032, 16), 0x8fbcc2, { ao: 0 }); }],
  kuerbis: ['einen Kürbis', b => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.add(sph(3), i % 2 ? 0xe08a3c : 0xd97b30, { p: [Math.cos(a) * .13, .2, Math.sin(a) * .13], s: [.16, .2, .16] }); } b.add(cyl(.03, .05, .15, 7), C.moss, { p: [0, .43, 0], r: [0, 0, .2] }); }],
  laterne: ['eine Laterne', b => { b.add(box(.3, .06, .3, .02), C.wood2, { p: [0, .03, 0] }); b.add(box(.22, .32, .22, .06, 2), 0xffffff, { p: [0, .22, 0], glow: 1, ao: 0 }); for (const x of [-.12, .12]) for (const z of [-.12, .12]) b.add(box(.03, .34, .03, .01), C.wood2, { p: [x, .22, z] }); b.add(cone(.23, .16, 4), C.terra, { p: [0, .46, 0], r: [0, .785, 0] }); b.add(torus(.06, .015), C.wood2, { p: [0, .57, 0], ao: 0 }); }],
  bank: ['eine kleine Bank', b => { for (const z of [-.05, .1]) b.add(box(.78, .06, .13, .025), C.wood, { p: [0, .26, z] }); for (const y of [.42, .56]) b.add(box(.78, .1, .05, .025), 0xbd7d48, { p: [0, y, -.15], r: [-.12, 0, 0] }); for (const x of [-.3, .3]) { b.add(box(.07, .26, .24, .025), C.wood2, { p: [x, .13, .02] }); b.add(box(.07, .4, .05, .02), C.wood2, { p: [x, .42, -.17] }); } }]
};

// ---- Verkleiden: sitzt im Koordinatensystem der Begleiter (Kopfmitte y=.66) ----
export const OUTFITS = {
  muetze: ['kopf', 'Mütze', b => { b.add(new T.SphereGeometry(.285, 24, 12, 0, 6.284, 0, 1.45), 0x6f9aa8, { p: [0, .72, 0], s: [1.03, 1, .95], ao: .1 }); b.add(torus(.27, .05), C.cream, { p: [0, .76, .0], r: [1.62, 0, 0], ao: 0 }); b.add(lump(.9, .1, 3, 4), C.cream, { p: [0, 1.03, 0], s: .08, ao: 0 }); }],
  strohhut: ['kopf', 'Strohhut', b => { b.add(lathe([[0, .2], [.13, .2], [.19, .16], [.21, 0], [.42, -.03], [.42, -.06], [.2, -.03], [0, 0]], 30), 0xe8c06a, { p: [0, .87, -.02], r: [-.12, 0, 0], ao: .1 }); b.add(torus(.205, .028), C.terra, { p: [0, .9, -.02], r: [1.45, 0, 0], ao: 0 }); }],
  krone: ['kopf', 'Krone', b => { b.add(cyl(.2, .18, .1, 24), 0xf0b93a, { p: [0, .92, 0], ao: 0 }); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .22; b.add(cone(.06, .15, 8), 0xf0b93a, { p: [Math.sin(a) * .18, 1.02, Math.cos(a) * .18], ao: 0 }); b.add(sph(2), [COLORS.rot, COLORS.blau][i % 2], { p: [Math.sin(a) * .185, 1.1, Math.cos(a) * .185], s: .028, ao: 0 }); } }],
  partyhut: ['kopf', 'Partyhut', b => { b.add(cone(.17, .38, 24), 0xe0826a, { p: [0, 1.06, 0], ao: 0 }); for (const [y, r] of [[.94, .145], [1.05, .1], [1.14, .06]]) b.add(torus(r, .016), C.cream, { p: [0, y, 0], r: [1.571, 0, 0], ao: 0 }); b.add(lump(.9, .15, 2, 4), C.straw, { p: [0, 1.27, 0], s: .065, ao: 0 }); }],
  kranz: ['kopf', 'Blumenkranz', b => { b.add(torus(.24, .03), C.moss, { p: [0, .86, 0], r: [1.45, 0, 0], ao: 0 }); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, x = Math.sin(a) * .25, z = Math.cos(a) * .25; for (let k = 0; k < 5; k++) b.add(sph(1), [0xf4a08a, 0xfff4e2, 0xf3c04c][i % 3], { p: [x + Math.cos(k * 1.257) * .035, .88 + Math.sin(k * 1.257) * .035 - z * .1, z + .02], s: [.03, .03, .018], ao: 0 }); b.add(sph(1), 0xe8a53a, { p: [x, .88 - z * .1, z + .035], s: .02, ao: 0 }); } }],
  brille: ['augen', 'Brille', b => { for (const q of [-1, 1]) b.add(torus(.082, .016), 0x7d4a2c, { p: [q * .1, .7, .29], ao: 0 }); b.add(tube([[-.02, .71, .3], [0, .72, .31], [.02, .71, .3]], .013, 6), 0x7d4a2c, { ao: 0 }); }],
  sonnenbrille: ['augen', 'Sonnenbrille', b => { for (const q of [-1, 1]) { b.add(sph(4), 0x4b4550, { p: [q * .105, .7, .285], s: [.1, .085, .025], ao: 0 }); b.add(sph(1), 0xb9b4c4, { p: [q * .105 - .03, .73, .308], s: [.02, .015, .006], ao: 0 }); b.add(torus(.09, .016), COLORS.gelb, { p: [q * .105, .7, .29], s: [1.1, .95, 1], ao: 0 }); } b.add(box(.05, .025, .03, .01), COLORS.gelb, { p: [0, .72, .305], ao: 0 }); }],
  schal: ['hals', 'Schal', b => { b.add(torus(.19, .065), 0xd07a52, { p: [0, .48, .01], r: [1.571, 0, 0], ao: 0 }); b.add(box(.12, .28, .06, .03), 0xd07a52, { p: [.1, .33, .22], r: [-.15, 0, .15], ao: .1 }); b.add(box(.125, .05, .065, .02), C.cream, { p: [.12, .24, .232], r: [-.15, 0, .15], ao: 0 }); }],
  fliege: ['hals', 'Fliege', b => { for (const q of [-1, 1]) b.add(cone(.085, .15, 12), 0x5f8fae, { p: [q * .075, .42, .23], r: [0, 0, q * 1.571], s: [1, 1, .6], ao: 0 }); b.add(sph(2), C.straw, { p: [0, .42, .24], s: .035, ao: 0 }); }],
  kette: ['hals', 'Perlenkette', b => { for (let i = 0; i < 15; i++) { const a = (i / 14 - .5) * 3.4; b.add(sph(2), [COLORS.rot, COLORS.gelb, COLORS.blau, C.cream][i % 4], { p: [Math.sin(a) * .21, .45 - Math.cos(a) * .07, Math.cos(a) * .22], s: .038, ao: 0 }); } }]
};
export const INSTR = {
  glocke(b) { b.add(lathe([[0, .72], [.12, .7], [.22, .56], [.27, .26], [.38, .06], [.4, 0], [.34, .02], [.2, .3], [0, .5]], 30), 0xe8b243, { ao: .15 }); b.add(torus(.375, .035), 0xf4cf74, { p: [0, .05, 0], r: [1.571, 0, 0], ao: 0 }); b.add(torus(.09, .032), C.wood2, { p: [0, .79, 0], ao: 0 }); b.add(sph(3), C.wood2, { p: [0, -.02, 0], s: .1, ao: 0 }); },
  xylophon(b) { [0xc24a3a, 0xe08a4a, 0xecb92f, 0x86ae4e, 0x6fa8a8, 0x5f86b8].forEach((c, i) => b.add(box(.15, .08, .85 - i * .09, .035), c, { p: [-.45 + i * .18, .16, 0], ao: .1 })); for (const z of [-.2, .2]) b.add(box(1.15, .1, .08, .03), C.wood, { p: [0, .06, z] }); b.add(cyl(.02, .02, .7, 8), C.wood2, { p: [.1, .34, .2], r: [.9, 0, .8] }); b.add(sph(3), C.terra, { p: [-.15, .52, -.02], s: .08, ao: 0 }); },
  klavier(b) { b.add(box(1.1, .5, .5, .08, 2), 0x9a5f3c, { p: [0, .5, -.12] }); b.add(box(1.1, .12, .75, .05), 0x9a5f3c, { p: [0, .3, .05] }); for (let i = 0; i < 7; i++) b.add(box(.13, .05, .3, .015), C.cream, { p: [-.42 + i * .14, .38, .25], ao: 0 }); for (const i of [0, 1, 3, 4, 5]) b.add(box(.07, .06, .17, .015), 0x4a3a36, { p: [-.35 + i * .14, .42, .19], ao: 0 }); for (const x of [-.45, .45]) b.add(box(.1, .28, .1, .03), C.wood2, { p: [x, .13, .3] }); },
  glocken(b) { b.add(box(1.1, .08, .1, .03), C.wood, { p: [0, .98, 0] }); [0xecb92f, 0xe0a24a, 0xd9b85c].forEach((c, i) => { b.add(lathe([[0, .34], [.08, .33], [.13, .22], [.15, .08], [.21, 0], [.17, .02], [0, .2]], 22), c, { p: [-.36 + i * .36, .52 - i * .05, 0], s: 1.1 - i * .12, ao: .1 }); b.add(sph(2), C.wood2, { p: [-.36 + i * .36, .5 - i * .05, 0], s: .05, ao: 0 }); }); for (const x of [-.5, .5]) b.add(box(.08, 1, .1, .03), C.wood, { p: [x, .5, 0] }); },
  floete(b) { b.add(cyl(.09, .08, 1.15, 18), 0xd9a765, { p: [0, .5, 0], r: [0, 0, .75], ao: .1 }); b.add(cyl(.095, .1, .16, 18), C.wood2, { p: [-.4, .927, 0], r: [0, 0, .75], ao: 0 }); for (let i = 0; i < 5; i++) b.add(sph(2), 0x5a3826, { p: [-.1 + i * .1, .607 - i * .107, .085], s: [.028, .028, .015], ao: 0 }); },
  trommel(b, c = 0xc65a43) { b.add(cyl(.45, .42, .5, 28), c, { p: [0, .28, 0] }); b.add(cyl(.44, .44, .04, 28), C.cream, { p: [0, .55, 0], ao: 0 }); for (const y of [.06, .53]) b.add(torus(.45, .045), C.straw, { p: [0, y, 0], r: [1.571, 0, 0], ao: 0 }); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, v = (a, y) => [Math.sin(a) * .47, y, Math.cos(a) * .47]; b.add(tube([v(a, .1), v(a + .31, .48), v(a + .628, .1)], .014, 8), C.cream, { ao: 0 }); } }
};
export function easel(b) { for (const q of [-1, 1]) b.add(box(.07, 1.35, .07, .025), C.wood, { p: [q * .3, .64, 0], r: [-.12, 0, -q * .14] }); b.add(box(.07, 1.2, .07, .025), C.wood2, { p: [0, .58, -.3], r: [.28, 0, 0] }); b.add(box(.95, .76, .06, .03), C.cream, { p: [0, .8, .02], r: [-.12, 0, 0], ao: 0 }); b.add(box(.95, .06, .14, .025), C.wood, { p: [0, .4, .1], ao: 0 }); for (const [y, r, c] of [[.92, .19, 0xe08a4a], [.72, .15, 0xecb92f]]) b.add(sph(4), c, { p: [-.17, y, .07], s: [r, r * .85, .025], r: [-.12, 0, .3], ao: 0 }); b.add(box(.045, .46, .03, .015), C.wood2, { p: [0, .82, .07], r: [-.12, 0, 0], ao: 0 }); b.add(new T.TorusGeometry(.17, .012, 6, 24), 0xb9a48c, { p: [.18, .92, .04], r: [-.12, 0, 0], ao: 0 }); b.add(new T.TorusGeometry(.13, .012, 6, 24), 0xb9a48c, { p: [.15, .71, .065], r: [-.12, 0, 0], ao: 0 }); }
