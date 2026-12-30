// Macht aus einer Kinderfigur Bilder für Knöpfe, Spiele und Auswahlkarten. Eine unsichtbare Zeichenfläche für alle.
import * as T from 'three';
import { paint } from './kit.js';
import { kid, pose } from './kid.js';
import { lookKey, type Look } from './look';
import { wipe } from './stage';
export type Pose = 'normal' | 'schlaf' | 'jubel' | 'winken'; export type Crop = 'ganz' | 'kopf' | 'hut' | 'rumpf' | 'beine' | 'fuss';
const FRAME: Record<Crop, [cy: number, r: number]> = { ganz: [.65, .8008], kopf: [.95, .5], hut: [1.1, .62], rumpf: [.47, .37], beine: [.27, .32], fuss: [.13, .21] };
let gl: T.WebGLRenderer | undefined, mat: T.Material; const cache = new Map<string, string>();
export function portrait(l: Look, p: Pose = 'normal', crop: Crop = 'ganz', size = 360): string {
  const key = lookKey(l) + p + crop + size, had = cache.get(key); if (had) return had; if (!gl) { gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = .98; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; mat = paint(); }
  const s = new T.Scene(), k = pose(kid(l, mat), p), d = new T.DirectionalLight(0xffe0b0, 2.7), tall = crop === 'ganz' && ['zauberhut', 'krone', 'party', 'einhorn'].includes(l.extra) || crop === 'ganz' && l.hair === 'stacheln', [cy, r] = tall ? [.76, .911] : FRAME[crop], c = new T.OrthographicCamera(-r, r, r, -r, .1, 50); k.rotation.y = .18; d.position.set(-4, 18, 15); d.castShadow = true; Object.assign(d.shadow.camera, { left: -1, right: 1, top: 1.2, bottom: -1.2, near: 1, far: 60 }); d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0006; d.shadow.normalBias = .012; s.add(new T.HemisphereLight(0xfff2e0, 0xb8a2b4, 2.1), d, k);
  const at = new T.Vector3(0, cy, 0); c.position.copy(at).add(new T.Vector3(0, .2, 1).normalize().multiplyScalar(12)); c.lookAt(at); gl.setSize(size, size, false); gl.render(s, c); const url = gl.domElement.toDataURL('image/webp', .9); wipe(k); if (cache.size > 160) cache.clear(); cache.set(key, url); return url;
}
