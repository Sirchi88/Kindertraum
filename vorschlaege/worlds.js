// Die sechs Vorschläge. Jede Welt hat eine eigene Anordnung, eigenes Licht und eigenen Weg.
import * as T from 'three';
import * as K from './kit.js';
const { C, oval, Land } = K;
const DAY = { sun: 0xffe0b0, si: 2.7, dir: [-3, 13, 11], sky: 0xfff2e0, gnd: 0xb8a2b4, hi: 2.1, exp: .98, glow: 0xffe3a6 };

function garden(b, L, cx, cz, r) { // Beet mit Setzlingen
  L.patch(oval(cx, cz, r, r * .8, 5, .07), 0xe3b45e, .06); const y = L.y(cx, cz);
  for (let i = 0; i < 9; i++) { const x = cx + (i % 3 - 1) * r * .5, z = cz + ((i / 3 | 0) - 1) * r * .42; b.add(K.lump(.7, .05, 2, 3), C.wood, { p: [x, y + .07, z], s: [.17, .07, .12], ao: 0 }); K.tuft(b, x, y + .1, z, L.R, C.leaf2, 1.1); if (i % 2) b.add(K.sph(2), [C.terra, C.straw][i % 4 >> 1], { p: [x + .1, y + .17, z + .08], s: .07 }); }
  L.keep(cx, cz, r * 1.1);
}
function field(b, L, cx, cz, w, d) { const y = L.y(cx, cz); L.patch(oval(cx, cz, w, d, 3, .04, 14, .6), 0xd3a23f, .03); for (let x = -w; x < w; x += .2) for (let z = -d; z < d; z += .2) { if (Math.abs(x / w) ** 3 + Math.abs(z / d) ** 3 > .85) continue; K.wheat(b, cx + x + L.R() * .1, y, cz + z + L.R() * .1, L.R); } L.keep(cx, cz, Math.max(w, d)); }
function dress(b, L, a, n = {}) { // Bäume zuerst, dann immer Kleineres
  L.scatter(n.tree ?? 46, .5, a, (x, y, z, R) => L.hides(x, z, .55) || K.tree(b, x, y, z, R, .85 + R() * .45, R() < .035 ? C.blue : undefined));
  L.scatter(n.bush ?? 40, .34, a, (x, y, z, R) => K.bush(b, x, y, z, R, .8 + R() * .5));
  L.scatter(n.rock ?? 14, .28, a, (x, y, z, R) => K.rock(b, x, y, z, R, .6 + R() * .7));
  L.scatter(n.flower ?? 130, .1, a, (x, y, z, R) => K.flower(b, x, y, z, R, .7 + R() * .4), false);
  L.scatter(n.tuft ?? 150, .1, a, (x, y, z, R) => K.tuft(b, x, y, z, R, undefined, .7 + R() * .5), false);
}
const pads = (b, list, y) => list.forEach(([x, z], i) => { b.add(K.cyl(.26, .24, .04, 14), i % 2 ? C.leaf2 : C.moss, { p: [x, y + .03, z], ao: 0 }); if (i % 3 === 0) K.flower(b, x, y - .18, z, () => .1, 1); });

export const WORLDS = [
  { id: 'dorf', name: 'Dorfplatz', line: 'Sechs Häuser rund um einen Garten, eingebettet in Hügel und Felsen.', play: 'Alles liegt um die Mitte. Kein Ort ist weiter als ein Tipp entfernt.', near: 'Am nächsten an deinem Bild',
    bg: 0xcaa884, light: { ...DAY }, view: { t: [0, .4, .2], r: 7.3, h: .8 },
    make(b, L) {
      L.s.push({ out: K.smooth(oval(0, 0, 19, 19, 1, 0)), y: 0 }); K.slab(b, L.s[0].out, -.6, 0, C.sand, .1, { ao: 0 });
      L.hill(oval(0, .5, 2.9, 2.5, 4, .07, 12, .85), -.1, .26);
      [[-4.6, -1.3, 2.4, 2.3], [-1.9, -5.2, 2.7, 1.9], [3.8, -4.4, 2.6, 2.1], [5.5, .9, 2.2, 2.4], [1.4, 5.6, 2.8, 1.8], [-4.3, 4.2, 2.3, 2.1]].forEach(([x, z, a, c], i) => L.hill(oval(x, z, a, c, 11 + i, .06, 12, .72), -.1, .32));
      // Hügelkranz
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + .1, r = 9.6 + (i % 3) * 1.2, x = Math.cos(a) * r, z = Math.sin(a) * r, back = -(x + z) / 13; L.hill(oval(x, z, 1.7 + (i % 2) * .5, 1.6 + (i % 3) * .3, 30 + i, .06, 11, .62), -.2, Math.max(.4, 1 + back * 1.3 + (i % 3) * .45), { boulders: 3, grass: i % 3 ? C.grass : C.grass2 }); }
      for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = 13.8 + (i % 2) * 1.6, x = Math.cos(a) * r, z = Math.sin(a) * r; L.hill(oval(x, z, 2.2, 2.2, 60 + i, .07, 11, .6), -.2, Math.max(.6, 1.5 - (x + z) / 9 + (i % 3) * .5), { boulders: 2, grass: i % 2 ? C.grass2 : C.grass }); }
      K.slab(b, K.smooth(oval(-7.6, 1.6, 1.0, 2.3, 3, .1)), -.05, .035, 0x5b8aa6, .03, { ao: 0 }); pads(b, [[-7.4, 1], [-7.9, 2.2], [-7.3, 2.8]], .03); L.keep(-7.6, 1.6, 1.8);
      garden(b, L, 0, .6, 1.35);
      L.path([[-3.6, 1.4], [-2.6, 2.9], [-.2, 3.45], [2.4, 2.9], [3.3, 1]], .6, { bed: false }); L.path([[3.3, 1], [3, -1.4], [.8, -2.6], [-1.8, -2.3], [-3.4, -.2], [-3.6, 1.4]], .6, { bed: false });
      return { houses: [['kuschel', 4.9, 1.5, .5], ['atelier', -4.6, -1.3, 1.0], ['wald', -1.8, -4.9, .7], ['zahlen', 3.3, -4.3, .75], ['hof', -4.2, 4.0, .9], ['klang', .7, 5.9, .6]], pals: [[-1.0, 1.95], [-.1, 2.35], [.9, 2.25], [1.75, 1.75]], animals: [['sheep', 2.2, -.9, 1], ['hen', -2.1, -.4, .7], ['pig', -2.35, 4.9, .6]], fields: [[-6, 5.9, .9, .8]], area: [0, 0, 13] };
    } },
  { id: 'fluss', name: 'Flussinsel', line: 'Eine Insel im blauen Wasser. Ein Bach teilt sie, Brücken verbinden alles.', play: 'Die Kinder überqueren Brücken und entdecken Boot, Seerosen und Strand.', near: 'Am frischesten und hellsten',
    bg: 0x79b9c6, sea: 0x5aa9bd, light: { ...DAY, sun: 0xfff0d0, si: 2.75, sky: 0xeef6fa, gnd: 0xa3adb8, hi: 2.1 }, view: { t: [.4, .3, .5], r: 8.2, h: .88 },
    make(b, L) {
      const beach = (p, h = .2) => { const o = K.smooth(p); K.slab(b, o, -.5, h, 0xf0d6a4, .12, { ao: .1 }); };
      beach(oval(-3.9, -1.2, 3.9, 5.1, 3, .05)); beach(oval(4.1, -2.9, 3.6, 3.5, 5, .05)); beach(oval(3.1, 4.4, 4.0, 2.9, 7, .05));
      L.hill(oval(-4.1, -1.3, 3.35, 4.5, 3, .05, 14, .85), .05, .7, { boulders: 9 }); L.hill(oval(4.2, -3.1, 3.05, 2.95, 5, .05, 14, .85), .05, .7, { boulders: 7 }); L.hill(oval(3.0, 4.3, 3.4, 2.35, 7, .05, 14, .85), .05, .7, { boulders: 7 });
      L.hill(oval(-4.6, -4.1, 2.0, 1.6, 21, .05, 12, .75), .4, 1.6, { boulders: 5, grass: C.grass2 }); L.hill(oval(4.9, -4.5, 1.9, 1.5, 22, .05, 12, .75), .4, 1.3, { boulders: 4, grass: C.grass2 });
      K.bridge(b, .1, .62, -2.0, 0, 2.6); K.bridge(b, -.6, .62, 3.0, -.45, 2.7); K.bridge(b, 4.4, .62, .9, Math.PI / 2, 2.9);
      L.path([[-3.4, -2.3], [-2.3, -1.9], [-1.4, -2]], .55); L.path([[-2.4, -1.9], [-2.4, .6], [-1.9, 2.3]], .55); L.path([[1.5, -2.0], [2.7, -1.6], [4.3, -1.0]], .55); L.path([[.7, 3.6], [2.6, 3.6], [4.3, 2.5]], .55);
      pads(b, [[.1, .3], [.6, 1.2], [-.1, .9], [1.2, .4], [.4, -4.3], [8, 1.2], [-7.8, 5]], -.18);
      b.at(-4.4, -.2, 6.1, .5, 1.1, b => { b.add(K.lump(.8, 0, 1, 5), C.wood, { p: [0, .12, 0], s: [.95, .3, .42] }); b.add(K.lump(.8, 0, 1, 5), 0xd9a46a, { p: [0, .29, 0], s: [.8, .16, .32], ao: 0 }); b.add(K.cyl(.04, .05, 1.7, 8), C.wood2, { p: [0, 1.1, 0] }); const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.9, .3, 0, 1.4); s.closePath(); b.add(new T.ExtrudeGeometry(s, { depth: .04, bevelThickness: .02, bevelSize: .02 }), C.cream, { p: [.06, .5, 0], ao: 0 }); });
      for (const [x, z] of [[7.6, 3.4], [-1, 6.6], [.2, -6], [-8.2, -3], [7.9, -.6]]) { b.add(K.lump(.62, .05, 3), C.rock, { p: [x, -.1, z], s: [.5, .42, .42], ao: .5 }); }
      return { houses: [['kuschel', -4.5, .3, .8], ['atelier', 1.4, 4.75, .7, .85], ['wald', -4.5, -4.0, .7], ['zahlen', 4.9, -4.3, .7], ['hof', 4.6, -1.9, .7, .72], ['klang', 4.9, 4.4, .7, .85]], pals: [[-2.0, -.5], [-1.7, .6], [-2.2, 1.7], [-1.5, -1.3]], animals: [['sheep', 2.4, -3.2, .8], ['hen', 2.3, -2.4, .4], ['pig', 6.3, -.9, .5]], fields: [], area: [0, 0, 8], n: { tree: 26, bush: 26, flower: 70 } };
    } },
  { id: 'berg', name: 'Terrassenberg', line: 'Ein kleiner Berg mit vier Stufen, einem Wasserfall und einem Weg bis nach oben.', play: 'Von ganz unten bis zum Musikhaus auf dem Gipfel. Oben wartet immer etwas.', near: 'Am meisten Höhe und Tiefe',
    bg: 0xd9c2a4, sea: 0x7fb4c0, light: { ...DAY, sun: 0xffd9a8, dir: [-2, 13, 12] }, view: { t: [0, 2.0, .2], r: 8.3, h: .7 },
    make(b, L) {
      K.slab(b, K.smooth(oval(0, 0, 8, 8, 2, .04)), -.5, .12, 0xead0a0, .12, { ao: .1 });
      L.hill(oval(0, 0, 7.4, 7.4, 2, .04, 16, .9), 0, .55, { boulders: 14 });
      L.hill(oval(-1.5, -1.5, 5.3, 5.3, 8, .05, 14, .86), .4, 1.75, { boulders: 20 }); L.hill(oval(-2.7, -2.7, 3.7, 3.7, 9, .05, 13, .84), 1.6, 3.0, { boulders: 15, grass: C.grass2 }); L.hill(oval(-3.7, -3.7, 2.05, 2.05, 10, .05, 12, .8), 2.8, 4.2, { boulders: 9 });
      // Wasserfall
      const w = 0x7fc0d2; const drop = (x, z, y0, y1) => { b.add(K.box(.85, y1 - y0, .3, .12, 2), w, { p: [x, (y0 + y1) / 2, z], r: [0, Math.PI / 4, 0], ao: 0 }); for (let i = 0; i < 6; i++) b.add(K.sph(2), 0xf4fbfb, { p: [x + .12 + (i - 2.5) * .13, y0 + .06, z + .12 - (i - 2.5) * .13], s: .13, ao: 0 }); };
      drop(-.05, -.05, 1.75, 3.08); drop(2.25, 2.25, .5, 1.83); const flow = (p, wd) => { const M = K.smooth(p, 20, false), l = [], r = []; M.forEach((q, i) => { const a = M[Math.max(0, i - 1)], c = M[Math.min(20, i + 1)], n = Math.hypot(c[0] - a[0], c[1] - a[1]), x = -(c[1] - a[1]) / n * wd, z = (c[0] - a[0]) / n * wd; l.push([q[0] + x, q[1] + z]); r.unshift([q[0] - x, q[1] - z]); L.keep(q[0], q[1], wd + .15); }); const y = L.y(...M[10]); K.slab(b, [...r.reverse(), ...l.reverse(), r[0]], y - .05, y + .05, w, .03, { ao: 0 }); };
      flow([[-1.4, -1.4], [-.35, -.35]], .42); flow([[.35, .35], [1.2, .9], [2.0, 2.0]], .45); flow([[2.7, 2.7], [3.3, 3.7], [3.9, 4.3], [5, 5]], .5);
      const steps = (x, z, y0, y1, a) => { const n = 5; for (let i = 0; i < n; i++) b.add(K.box(.95, (y1 - y0) * (1 - i / n) + .05, .3, .06), C.slab, { p: [x + Math.sin(a) * i * .27, y0 + (y1 - y0) * (1 - i / n) / 2, z + Math.cos(a) * i * .27], r: [0, a, 0] }); L.keep(x + Math.sin(a) * .6, z + Math.cos(a) * .6, .9); };
      steps(3.6, -1.2, .55, 1.75, Math.PI / 2); steps(-3.1, .85, 1.75, 3, 0); steps(-1.75, -4.0, 3.0, 4.2, Math.PI / 2);
      L.path([[5.4, -1.2], [5.7, .6], [5.1, 2.4], [2.6, 5.5], [-.5, 5.6], [-3.4, 5.4]], .55); L.path([[3.1, -1.2], [2.4, -.4]], .5); L.path([[-3.1, 2.9], [-1.6, 2.7]], .5);
      return { houses: [['kuschel', 1.0, 5.2, .55, .92], ['hof', 5.2, -3.4, .8, .85], ['atelier', -.6, 2.0, .6, .82], ['zahlen', 1.6, -4.1, .9, .85], ['wald', -4.4, -.75, .6, .72], ['klang', -3.9, -3.8, .75, .88]], pals: [[3.4, 5.2], [4.4, 3.3], [4.9, 1.6], [2.55, 6.0]], animals: [['sheep', 6.4, -1.6, 1], ['hen', 6.2, 0, .8], ['pig', -2.6, 6.1, .7]], fields: [], area: [0, 0, 7.6], n: { tree: 20, bush: 24 } };
    } },
  { id: 'inseln', name: 'Inselkette', line: 'Sechs kleine Inseln, jede mit eigenem Haus und eigenem Charakter.', play: 'Ein Tipp fliegt zur Insel. Für Nele am leichtesten, weil jede Insel nur ein Thema hat.', near: 'Am einfachsten für kleine Hände',
    bg: 0x9fc9cc, sea: 0x74b8bf, light: { ...DAY, sun: 0xffe8c4, si: 2.7, sky: 0xf0f7f4, gnd: 0xa3adb8 }, view: { t: [0, .2, 0], r: 8.1, h: .88 },
    make(b, L) {
      const P = [[-4.9, .9], [-2.9, -4.3], [2.6, -4.9], [5.2, -.4], [2.7, 4.5], [-2.6, 5.1]], hs = ['atelier', 'wald', 'zahlen', 'klang', 'kuschel', 'hof'], G = [C.grass, 0x6f9440, 0x9fb04a, 0x86a860, C.grass, 0xa5ab3f];
      P.forEach(([x, z], i) => { K.slab(b, K.smooth(oval(x, z, 2.55, 2.5, 40 + i, .06)), -.5, .13, 0xf2d9a8, .1, { ao: .1 }); L.hill(oval(x, z, 2.15, 2.1, 40 + i, .06, 13, .88), 0, .6 + (i % 3) * .25, { boulders: 7, grass: G[i] }); });
      K.slab(b, K.smooth(oval(0, 0, 1.75, 1.75, 50, .06)), -.5, .13, 0xf2d9a8, .1, { ao: .1 }); L.hill(oval(0, 0, 1.4, 1.4, 50, .05, 12, .9), 0, .5, { boulders: 4 });
      P.forEach(([x, z], i) => { const a = Math.atan2(z, x), d = Math.hypot(x, z); for (let k = 0; k < 3; k++) { const r = 1.75 + (k + .5) * (d - 4.0) / 3 + .12; b.add(K.lump(.6, .03, 1 + k, 4), k % 2 ? C.slab : 0xd6bba0, { p: [Math.cos(a) * r, .0, Math.sin(a) * r], s: [.3, .2, .3], r: [0, k, 0], ao: .4 }); } });
      b.add(K.cyl(.09, .11, 1.5, 8), C.wood2, { p: [0, 1.2, -.3] }); [[.35, 1.75, .5, C.terra2], [-.3, 1.45, -.3, C.straw], [.32, 1.15, .1, 0x7fa28a]].forEach(([x, y, r, c]) => b.add(K.box(.85, .24, .1, .05), c, { p: [x, y, -.18], r: [0, r * .3 + .5, 0], ao: 0 })); L.keep(0, 0, 1.1);
      pads(b, [[7.6, 3.2], [-6.9, -2.3], [.6, 7.4], [-.4, -7]], -.18);
      return { houses: hs.map((h, i) => [h, P[i][0] - .15, P[i][1] - .15, .55 + (i % 3) * .12, .92]), pals: [[.6, .75], [-.15, .95], [.95, .1], [-.85, .5]], animals: [['pig', -1.2, 6.2, .5], ['sheep', -4.1, 5.7, .6]], fields: [], area: [0, 0, 8], n: { tree: 20, bush: 16, flower: 60, tuft: 70 } };
    } },
  { id: 'abend', name: 'Laternenabend', line: 'Das Dorf kurz vor dem Schlafengehen, mit leuchtenden Fenstern und Glühwürmchen.', play: 'Ruhig und gemütlich. Passt zum Vorlesen und Runterkommen am Abend.', near: 'Am gemütlichsten',
    bg: 0x4a4a72, night: true, light: { sun: 0xa9b2ff, si: 1.45, dir: [-8, 12, 5], sky: 0x8d8fd0, gnd: 0x5a4262, hi: 1.35, exp: 1.12, glow: 0xffc766 }, view: { t: [0, .5, .1], r: 7.4, h: .78 },
    make(b, L) {
      L.s.push({ out: K.smooth(oval(0, 0, 19, 19, 1, 0)), y: 0 }); K.slab(b, L.s[0].out, -.6, 0, C.grass2, .1, { ao: 0 });
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 9.8 + (i % 2) * 2.8, x = Math.cos(a) * r, z = Math.sin(a) * r; L.hill(oval(x, z, 2.1, 2.1, 80 + i, .06, 12, .75), -.2, Math.max(.35, 1.3 - (x + z) / 8), { boulders: 2, grass: i % 2 ? C.grass : C.grass2 }); }
      L.hill(oval(-4.6, -4.4, 2.6, 2.4, 3, .05, 13, .85), -.1, .9, { boulders: 8 }); L.hill(oval(2.6, -5.4, 2.5, 1.9, 4, .05, 13, .85), -.1, .6, { boulders: 6 });
      K.slab(b, K.smooth(oval(.3, .1, 2.1, 1.7, 6, .09)), -.05, .04, 0x56739f, .03, { ao: 0 }); pads(b, [[-.4, -.3], [1.0, .5], [.2, .9], [1.3, -.4]], .03); L.keep(.3, .1, 2.2);
      for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; K.rock(b, .3 + Math.cos(a) * 2.2, 0, .1 + Math.sin(a) * 1.8, L.R, .75); }
      L.path([[-7.5, 3.8], [-4.6, 2.6], [-2.8, .9], [-2.4, -1.4], [-.6, -2.8], [1.9, -2.9], [3.3, -1.4], [3.5, .8], [2.4, 2.8], [2.2, 5], [3.6, 7.8]], .6);
      const lamps = [[-3.6, .5], [-3.2, -2.0], [.8, -3.6], [4.2, -.5], [1.7, 2.6], [3.2, 4.0], [-5.6, 3.9]]; lamps.forEach(([x, z]) => { K.lantern(b, x, L.y(x, z), z); L.keep(x, z, .3); });
      return { houses: [['kuschel', -1.4, 4.5, .55], ['wald', -4.6, -4.3, .75], ['zahlen', 2.4, -5.3, .55], ['atelier', -5.7, .6, 1.0], ['klang', 5.4, -1.9, .4], ['hof', 5.9, 2.7, .7]], pals: [[-1.5, 1.9], [-.6, 2.35], [.35, 2.4], [-2.3, 1.25]], animals: [['sheep', 3.4, 5.8, .8], ['sheep', -3.4, 2.9, .6]], lamps, fields: [], area: [0, 0, 11], n: { tree: 24, shroom: 1 } };
    } },
  { id: 'spiel', name: 'Spielbrett', line: 'Das Dorf als Holzspielzeug auf einem runden Brett, mit einem bunten Rundweg.', play: 'Die Kuscheltiere hüpfen von Stein zu Stein zum nächsten Haus, wie bei einem Brettspiel.', near: 'Am verspieltesten',
    bg: 0xd98e6a, light: { ...DAY, sun: 0xffe6c0, si: 2.7, gnd: 0xc09a98 }, view: { t: [0, .1, .1], r: 7.9, h: .9 },
    make(b, L) {
      b.add(K.cyl(8.25, 8.0, .75, 72), C.wood, { p: [0, -.45, 0], ao: .35 }); b.add(new T.TorusGeometry(8.05, .26, 12, 90), 0xc98a52, { p: [0, -.02, 0], r: [Math.PI / 2, 0, 0], ao: 0 });
      L.hill(oval(0, 0, 7.75, 7.75, 1, 0, 24), -.3, .12); L.hill(oval(0, 0, 2.5, 2.4, 6, .05, 13, .9), 0, .75, { boulders: 8, grass: C.grass2 }); L.hill(oval(-.3, -.3, 1.3, 1.25, 7, .05, 12, .85), .6, 1.55, { boulders: 5 });
      const ring = [...Array(18)].map((_, i) => { const a = i / 18 * 6.283, r = 3.75 + Math.sin(a * 3) * .28; return [Math.cos(a) * r, Math.sin(a) * r]; }); ring.push(ring[0]);
      const R2 = K.smooth(ring, 240, false); 
      const cols = [C.terra2, C.straw, 0x8fb06a, 0x7fb0bb, C.cream, C.rose]; for (const p of R2) b.add(K.cyl(.62, .64, .05, 14), 0xe9cf9d, { p: [p[0], .13, p[1]], ao: 0 }); for (let i = 0; i < 26; i++) { const p = R2[Math.round(i / 26 * 239)], q = R2[(Math.round(i / 26 * 239) + 2) % 240]; b.add(K.box(.74, .16, .7, .13, 2), cols[i % 6], { p: [p[0], .21, p[1]], r: [0, -Math.atan2(q[1] - p[1], q[0] - p[0]), 0], ao: .15 }); L.keep(p[0], p[1], .62); }
      K.tree(b, -.3, 1.55, -.3, L.R, 1.55, 0x6fa53c); L.keep(-.3, -.3, 1);
      const P = [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * 6.283 + .28; return [Math.cos(a) * 5.95, Math.sin(a) * 5.95]; });
      return { houses: ['kuschel', 'klang', 'hof', 'atelier', 'wald', 'zahlen'].map((h, i) => [h, ...P[i], .75, .9]), pals: [3, 5, 7, 10].map(i => R2[Math.round(i / 26 * 239)]), palY: .29, animals: [['sheep', 1.6, 1.2, .8], ['hen', 1.9, -.6, .7]], fields: [], ring: R2, area: [0, 0, 7.4], n: { tree: 15, bush: 18, rock: 8 } };
    } }
];
WORLDS.dress = dress; WORLDS.field = field;
