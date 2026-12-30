// Alle Klänge entstehen im Gerät (Web Audio). Gesprochen wird mit der deutschen Gerätestimme.
import { getSave } from '../storage/state';
import { ownMusic, plug, tune } from './tracks';
let ctx: AudioContext | undefined, music: GainNode, fx: GainNode, soft: AudioNode, box: AudioNode, timer = 0, calm = false;
/** Wo wir gerade sind. Danach richtet sich, welche Musik läuft. */
export type Place = 'still' | 'menu' | 'dorf' | 'spiel' | 'pause';
let place: Place = 'still';
export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext; if (!AC) return;
    ctx = new AC(); const lim = ctx.createDynamicsCompressor(); lim.connect(ctx.destination);
    music = ctx.createGain(); fx = ctx.createGain(); music.connect(lim); fx.connect(lim);
    // Töne laufen durch einen sanften Filter, damit nichts klirrt
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = .3; lp.connect(fx); soft = lp;
    const mp = ctx.createBiquadFilter(), echo = ctx.createDelay(1), back = ctx.createGain(); mp.type = 'lowpass'; mp.frequency.value = 2100; echo.delayTime.value = .33; back.gain.value = .28; mp.connect(music); mp.connect(echo).connect(back).connect(echo); back.connect(music); box = mp;
    applyVolume(); play(); plug(ctx, lim); tune(place, calm);
  }
  if (ctx.state !== 'running') void ctx.resume();
}
export function applyVolume() { if (!ctx) return; const s = getSave().settings; music.gain.setTargetAtTime(s.music * .55, ctx.currentTime, .3); fx.gain.setTargetAtTime(s.sfx * .72, ctx.currentTime, .05); tune(place, calm); }
export const setPlace = (p: Place) => { place = p; tune(p, calm); };
export const setCalm = (c: boolean) => { calm = c; };
export type Timbre = 'xylophon' | 'klavier' | 'glocken' | 'floete' | 'weich' | 'spieluhr';
const PART: Record<Timbre, [type: OscillatorType, parts: [number, number][], attack: number, decay: number]> = {
  xylophon: ['sine', [[1, 1], [2, .14], [3.93, .07]], .012, .7], klavier: ['triangle', [[1, .9], [2, .18], [3, .05]], .012, 1.2],
  glocken: ['sine', [[1, .85], [2.01, .22], [2.76, .08], [5.4, .02]], .014, 2], floete: ['sine', [[1, 1], [2, .16], [3, .05]], .07, .75], weich: ['sine', [[1, 1], [2, .08]], .04, 1.6], spieluhr: ['sine', [[1, 1], [2, .1], [4.02, .05]], .01, 2.1]
};
export function note(freq: number, t: Timbre = 'xylophon', vol = .5, at = 0, out?: AudioNode) {
  if (!ctx) return; const c = ctx, [type, parts, att, dec] = PART[t], t0 = c.currentTime + at, g = c.createGain(); g.connect(out ?? soft);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol * .5, t0 + att); g.gain.exponentialRampToValueAtTime(.0006, t0 + att + dec);
  for (const [m, a] of parts) { const o = c.createOscillator(), p = c.createGain(); o.type = type; o.frequency.value = freq * m; p.gain.value = a; o.connect(p).connect(g); o.start(t0); o.stop(t0 + att + dec + .05); }
}
export function thump(freq = 110, vol = .8, at = 0) { if (!ctx) return; const t0 = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(freq * 1.9, t0); o.frequency.exponentialRampToValueAtTime(freq, t0 + .09); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol * .75, t0 + .012); g.gain.exponentialRampToValueAtTime(.001, t0 + .38); o.connect(g).connect(soft); o.start(t0); o.stop(t0 + .4); }
export const hz = (semi: number) => 261.63 * 2 ** (semi / 12);
export const SCALE = [0, 2, 4, 5, 7, 9, 11, 12];
export const sfx = {
  tap: () => note(hz(12), 'xylophon', .28), pick: () => note(hz(7), 'xylophon', .3), drop: () => { note(hz(12), 'xylophon', .4); note(hz(16), 'xylophon', .35, .07); },
  soft: () => { note(hz(4), 'weich', .3); note(hz(2), 'weich', .25, .12); }, flip: () => note(hz(9), 'floete', .14), hop: (i = 0) => note(hz(SCALE[i % 8]), 'xylophon', .42),
  win: () => [0, 4, 7, 12, 16].forEach((s, i) => note(hz(s), 'glocken', .3, i * .11)), dice: () => { for (let i = 0; i < 7; i++) thump(170 + (i % 3) * 40, .22, i * .13); }
};
// Tierstimmen: Sägezahn durch zwei Klangfilter, die Tonhöhe folgt den angegebenen Punkten. Rauschen für Grunzen und Fauchen.
type Cry = { d: number; f: number[]; v: [number, number]; t?: OscillatorType; trem?: number; noise?: number; at?: number; vol?: number };
export const CRIES: Record<string, Cry[]> = {
  schaf: [{ d: 1, f: [330, 370, 350, 320], v: [800, 1500], trem: 9 }], kuh: [{ d: 1.5, f: [120, 165, 170, 130, 105], v: [330, 850] }], huhn: [0, .2, .4, .62].map((at, i) => ({ d: i === 3 ? .42 : .11, f: i === 3 ? [620, 980, 720] : [560, 480], v: [1100, 2300] as [number, number], at })),
  ente: [0, .28, .56].map(at => ({ d: .2, f: [300, 270, 235], v: [1150, 2100] as [number, number], at, noise: .12 })), schwein: [0, .3, .6].map(at => ({ d: .22, f: [95, 135, 85], v: [500, 1250] as [number, number], noise: .8, at, trem: 26 })), katze: [{ d: .95, f: [480, 760, 720, 520, 400], v: [950, 2300] }],
  frosch: [0, .42].map(at => ({ d: .3, f: [150, 175, 215], v: [650, 1500] as [number, number], trem: 32, at })), eule: [{ d: .28, f: [390, 400], v: [400, 800], t: 'sine', vol: 2 }, { d: .8, f: [400, 410, 340], v: [400, 800], t: 'sine', at: .48, vol: 2 }], baer: [{ d: 1.3, f: [85, 110, 95, 62], v: [320, 700], noise: .45, trem: 18 }],
  delfin: [0, .16, .34, .46, .58].map((at, i) => ({ d: i > 1 ? .07 : .15, f: i > 1 ? [1500, 1900] : [1300, 2300, 1700], v: [1700, 2500] as [number, number], t: 'sine', at, vol: .9 })), wal: [{ d: 1.7, f: [95, 150, 120, 210, 130], v: [220, 480], t: 'sine', vol: 2.6 }, { d: .9, f: [240, 180], v: [300, 600], t: 'sine', at: 1.5, vol: 1.6 }],
  vogel: [0, .13, .3, .42].map((at, i) => ({ d: .1, f: i % 2 ? [2900, 3500, 2700] : [2500, 3300], v: [2600, 3400] as [number, number], t: 'sine', at, vol: 1.3 })), schmetterling: [0, .12].map((at, i) => ({ d: .3, f: [1050 + i * 260, 1060 + i * 260], v: [1000, 1400] as [number, number], t: 'sine', at, vol: .5 })),
  hase: [0, .15].map(at => ({ d: .09, f: [900, 1200], v: [1400, 2800] as [number, number], t: 'sine', at })), fuchs: [0, .32].map(at => ({ d: .2, f: [520, 820, 460], v: [1000, 1900] as [number, number], noise: .3, at })), igel: [0, .2, .38, .6].map(at => ({ d: .12, f: [220, 200], v: [1800, 3200] as [number, number], noise: 1.2, vol: .7, at }))
};
let hiss: AudioBuffer | undefined;
const rush = (c: AudioContext) => { if (!hiss) { hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1; } return hiss; };
export function cry(kind: string): number {
  const list = CRIES[kind] ?? []; if (!ctx) return 1; const c = ctx; let end = 0;
  for (const q of list) { const t0 = c.currentTime + (q.at ?? 0) + .02, out = c.createGain(), vol = (q.vol ?? 1) * .9; end = Math.max(end, (q.at ?? 0) + q.d); out.gain.setValueAtTime(0, t0); out.gain.linearRampToValueAtTime(vol, t0 + Math.min(.05, q.d / 4)); out.gain.setValueAtTime(vol, t0 + q.d * .7); out.gain.linearRampToValueAtTime(0, t0 + q.d);
    let tail: AudioNode = out; if (q.trem) { const g = c.createGain(), l = c.createOscillator(), a = c.createGain(); g.gain.value = .65; a.gain.value = .35; l.frequency.value = q.trem; l.connect(a).connect(g.gain); l.start(t0); l.stop(t0 + q.d); out.connect(g); tail = g; } tail.connect(fx);
    const o = c.createOscillator(); o.type = q.t ?? 'sawtooth'; o.frequency.setValueCurveAtTime(Float32Array.from(q.f), t0, q.d); o.start(t0); o.stop(t0 + q.d); const src: AudioNode[] = [o];
    if (q.noise) { const n = c.createBufferSource(), g = c.createGain(); n.buffer = rush(c); n.loop = true; g.gain.value = q.noise; n.connect(g); n.start(t0); n.stop(t0 + q.d); src.push(g); }
    q.v.forEach((f, i) => { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 3.5; g.gain.value = i ? .45 : .9; src.forEach(x => x.connect(b)); b.connect(g).connect(out); }); }
  return end;
}
/** Gefiltertes Rauschen für Regen, Wind und Dampf. pts = Tonhöhe des Filters im Verlauf. */
function gust(pts: number[], d: number, vol: number, at = 0, q = .8, out?: AudioNode) { if (!ctx) return; const c = ctx, t0 = c.currentTime + at + .01, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = rush(c); n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueCurveAtTime(Float32Array.from(pts), t0, d); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + Math.min(.2, d / 4)); g.gain.setValueAtTime(vol, t0 + d * .6); g.gain.linearRampToValueAtTime(0, t0 + d); n.connect(f).connect(g).connect(out ?? fx); n.start(t0); n.stop(t0 + d); }
/** Geräusche von Dingen. Gibt die Dauer in Sekunden zurück. vol macht sie leiser, wenn man weiter weg ist. */
export const NOISES: Record<string, (v: number) => number> = {
  wecker: v => { for (let i = 0; i < 10; i++) note(i % 2 ? 1760 : 1480, 'xylophon', .5 * v, i * .09); return 1; }, telefon: v => { for (const o of [0, .75]) for (let i = 0; i < 7; i++) note(i % 2 ? 1180 : 940, 'glocken', .3 * v, o + i * .06); return 1.4; },
  uhr: v => { for (let i = 0; i < 4; i++) { note(i % 2 ? 1300 : 1700, 'xylophon', .4 * v, i * .4); thump(i % 2 ? 420 : 520, .25 * v, i * .4); } return 1.6; }, hahn: v => { for (let i = 0; i < 4; i++) { note(900 + (i % 2) * 260, 'weich', .5 * v, i * .42); note(1500 + (i % 2) * 300, 'floete', .12 * v, i * .42 + .05); } return 1.7; },
  hammer: v => { for (const t of [0, .4, .8]) { thump(260, .9 * v, t); note(2100, 'xylophon', .22 * v, t); } return 1.2; }, tuer: v => { for (const t of [0, .22, .44]) thump(140, 1 * v, t); return .9; },
  auto: v => { for (const t of [0, .45]) { note(392, 'klavier', .7 * v, t); note(494, 'klavier', .7 * v, t); } return 1.1; }, lok: v => { for (let i = 0; i < 6; i++) gust([700, 1100, 500], .2, .7 * v, i * .26, .6); note(740, 'floete', .5 * v, 1.65); note(932, 'floete', .5 * v, 1.65); return 2.4; },
  regen: v => { gust([5200, 4600, 5400, 5000], 2, .55 * v, 0, .3); for (let i = 0; i < 9; i++) note(1300 + (i * 37 % 7) * 130, 'xylophon', .12 * v, .1 + i * .2); return 2; }, wind: v => { gust([260, 620, 380, 760, 300], 2.4, 1 * v, 0, 3.5); return 2.4; },
  glocke: v => { note(523, 'glocken', .8 * v); note(523, 'glocken', .6 * v, .6); return 1.5; }, trommel: v => { for (const t of [0, .25, .5, .62]) thump(110, 1 * v, t); return 1.1; }, klatsch: v => { gust([1700, 1200], .09, 1.6 * v, 0, .7); return .1; }, topf: v => { note(620, 'glocken', .4 * v); thump(300, .4 * v); return .4; }, rassel: v => { gust([6500, 7200], .12, .9 * v, 0, .8); return .12; },
  platsch: v => { gust([500, 1500, 700], .4, 1.1 * v, 0, .6); thump(180, .5 * v); return .4; }, kichern: v => { for (let i = 0; i < 6; i++) note(620 + (i % 2) * 130 + i * 18, 'floete', .5 * v, i * .11); return .8; }, boing: v => { if (ctx) { const c = ctx, t = c.currentTime + .01, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueCurveAtTime(Float32Array.from([120, 420, 260, 360, 290, 330]), t, .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5 * v, t + .03); g.gain.linearRampToValueAtTime(0, t + .5); o.connect(g).connect(soft); o.start(t); o.stop(t + .52); } return .5; }
};
export const noise = (k: string, v = 1): number => { if (!ctx) return 1; return NOISES[k]?.(v) ?? 1; };
// Ganz leise Spieluhr für Startmenü und Bewegungspause. Sobald eigene Lieder ausgewählt sind, schweigt sie.
const TUNE: (number | null)[] = [7, null, 4, 0, null, 4, 9, null, 7, 4, null, null, 5, null, 2, -1, null, 2, 7, null, 5, 4, null, null, 7, null, 12, 11, null, 9, 9, null, 7, 5, null, 4, 5, null, 9, 7, null, 4, 2, null, 4, 0, null, null], ROOT = [0, 5, 7, 0, 0, 5, 7, 0];
function play() { let i = 0; const loop = () => { const on = ctx?.state === 'running' && !document.hidden && getSave().settings.music > 0 && !ownMusic() && (place === 'menu' || (place === 'pause' && getSave().settings.moveMusic)); if (on) { const n = TUNE[i % TUNE.length], bar = Math.floor(i / 6) % 8; if (n !== null) note(hz(n + 12), 'spieluhr', .3, Math.random() * .012, box); if (i % 6 === 0) note(hz(ROOT[bar] - 12), 'weich', .28, 0, box); if (i % 6 === 3) note(hz(ROOT[bar] - 5), 'weich', .16, 0, box); i++; } else i = 0; timer = window.setTimeout(loop, on ? 330 : 500); }; clearTimeout(timer); loop(); }

let voice: SpeechSynthesisVoice | undefined;
const findVoice = () => { const v = window.speechSynthesis?.getVoices().filter(v => v.lang.replace('_', '-').startsWith('de')) ?? []; voice = v.find(x => /anna|petra|katja|premium|enhanced|natural/i.test(x.name)) ?? v.find(x => x.localService) ?? v[0]; };
if (typeof window !== 'undefined' && 'speechSynthesis' in window) { findVoice(); window.speechSynthesis.addEventListener?.('voiceschanged', findVoice); }
export function say(text: string, queue = false) {
  const vol = getSave().settings.voice; if (!vol || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const s = window.speechSynthesis; if (!queue) s.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.volume = vol; u.rate = .92; u.pitch = 1.08; if (voice) u.voice = voice; s.speak(u);
}
export const hush = () => window.speechSynthesis?.cancel();
const PRAISE = ['Super gemacht!', 'Das hast du toll geschafft!', 'Prima, alles fertig!', 'Wie schön!'];
export const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
export const NUM = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
export const gustOf = (v = 1) => { gust([900, 2200, 600], .5, .5 * v, .55, .7); };
