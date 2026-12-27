import * as T from 'three';
import * as K from './kit.js';
import { WORLDS } from './worlds.js';
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const AREAS = {
  kuschel: ['Kuschelhaus', 'Anziehen, Guten Morgen, Tischlein deck dich, Kuscheltierarzt'], atelier: ['Kreativatelier', 'Halbe Bilder, Ausmalbilder, Punkte verbinden, Stickerwelt'],
  wald: ['Zauberwald', 'Tier-Memory, Schattenjäger, Tier-Puzzle, Versteckte Tiere'], zahlen: ['Zahlenland', 'Zähle die Tiere, Würfel-Abenteuer, Zahlen schreiben, Kleine Rechenwelt'],
  hof: ['Abenteuerhof', 'Farben sortieren, Formenwelt, Tierfütterung, Erntezeit'], klang: ['Klangwelt', 'Tierstimmen, Rhythmusklatschen, Klangmemory, Meine Band']
};
const cv = $('#c'), stage = $('#stage'); let gl;
try { gl = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch { stage.classList.add('no3d'); }
let cur = 0, scene, cam, W, live, need = true;
const fail = () => stage.classList.add('no3d');

function show(i) {
  cur = (i + WORLDS.length) % WORLDS.length; const w = W = WORLDS[cur];
  $('#name').textContent = `${cur + 1}. ${w.name}`; $('#line').textContent = w.line; $('#play').textContent = w.play; $('#near').textContent = w.near;
  document.body.classList.toggle('night', !!w.night); document.body.style.setProperty('--sky', '#' + new T.Color(w.bg).getHexString());
  document.querySelectorAll('#pick button').forEach((b, k) => b.setAttribute('aria-pressed', k === cur)); $('#tag').hidden = true;
  if (!gl) return;
  $('#wait').hidden = false; requestAnimationFrame(() => setTimeout(() => { build(w); $('#wait').hidden = true; }, 20));
}
function build(w) {
  if (scene) scene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); } });
  scene = new T.Scene(); scene.background = new T.Color(w.bg); const l = w.light, r = w.view.r;
  scene.fog = new T.Fog(w.bg, 44, 66); gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = l.exp; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
  scene.add(new T.HemisphereLight(l.sky, l.gnd, l.hi)); const sun = new T.DirectionalLight(l.sun, l.si); sun.position.set(...l.dir).multiplyScalar(1.6); sun.castShadow = true;
  const q = 12.5; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 60 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 5; scene.add(sun);
  const mat = K.paint(), glow = new T.MeshBasicMaterial({ color: l.glow }); if (!w.night) glow.color.set(0xd9b98a);
  const b = new K.Bin(), L = new K.Land(b, 77 + cur), d = w.make(b, L);
  live = { houses: [], pals: [], flies: null, t0: performance.now() };
  for (const [k, x, z, ry, s = 1] of d.houses) {
    const y = L.y(x, z), hb = new K.Bin(); K.HOUSES[k](hb, K.rng(k.length * 7 + cur)); const g = hb.build(mat, glow); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); g.userData = { k, s, hop: 0 }; scene.add(g); live.houses.push(g); L.see(x, z, 1.1 * s, 3.4); L.keep(x, z, 1.55 * s);
    for (const o of [1.4, 1.9]) { L.keep(x + Math.sin(ry) * o * s, z + Math.cos(ry) * o * s, .6); L.keep(x + Math.sin(ry + .85) * o * s, z + Math.cos(ry + .85) * o * s, .5); } // Eingang frei halten
    for (const o of [1.4, 2]) L.keep(x + o * .72 * s, z + o * .72 * s, .55); // Blick von vorn frei halten
  }
  d.pals.forEach(([x, z]) => { L.keep(x, z, .5); L.see(x, z, .25, 2.6); }); d.animals.forEach(([k, x, z, ry]) => { K.ANIMALS[k](b, x, L.y(x, z), z, ry); L.keep(x, z, .55); });
  d.fields.forEach(f => WORLDS.field(b, L, ...f)); WORLDS.dress(b, L, d.area, d.n);
  if (w.night) L.scatter(16, .2, d.area, (x, y, z, R) => K.shroom(b, x, y, z, .7 + R() * .5, 0xffb27a, 1));
  scene.add(b.build(mat, glow));
  if (w.sea) { const s = new T.Mesh(new T.CircleGeometry(60, 48), new T.MeshStandardMaterial({ color: w.sea, roughness: .35 })); s.material.onBeforeCompile = m => { m.uniforms.t = live.time = { value: 0 }; m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=position.xy;'); m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS;uniform float t;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat a=sin(vS.x*1.7+t*.5+sin(vS.y*1.3+t*.3)*1.4)*sin(vS.y*2.1-t*.4+sin(vS.x*.9)*1.6);diffuseColor.rgb+=smoothstep(.72,.8,a)*.14;diffuseColor.rgb*=.94+.08*a;'); }; s.rotation.x = -Math.PI / 2; s.position.y = -.18; s.receiveShadow = true; scene.add(s); }
  if (w.id === 'spiel') { const s = new T.Mesh(new T.CircleGeometry(60, 40), new T.MeshStandardMaterial({ color: 0xd08562, roughness: .9 })); s.rotation.x = -Math.PI / 2; s.position.y = -.84; s.receiveShadow = true; scene.add(s); }
  if (w.night) {
    d.lamps.forEach(([x, z]) => { const p = new T.PointLight(0xffa84e, 9, 5.5, 1.7); p.position.set(x, L.y(x, z) + 1.3, z); scene.add(p); });
    live.houses.forEach(h => { const p = new T.PointLight(0xffa04a, 5, 4, 1.8); p.position.set(h.position.x + Math.sin(h.rotation.y) * 1.8, h.position.y + .9, h.position.z + Math.cos(h.rotation.y) * 1.8); scene.add(p); });
    const n = 46, R = K.rng(5), a = new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? .7 + R() * 2.6 : (R() - .5) * 15), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 16); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.3, '#ffd873aa'); gr.addColorStop(1, '#ffd87300'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    live.flies = new T.Points(g, new T.PointsMaterial({ size: .32, map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); scene.add(live.flies);
  }
  ['welpe', 'lumo', 'tuki', 'kiko'].forEach((k, i) => { const p = K.buddy(k, mat), [x, z] = d.pals[i]; p.position.set(x, d.palY ?? L.y(x, z) + .05, z); p.scale.setScalar(1.12); p.rotation.y = .78 + (i - 1.5) * .12; Object.assign(p.userData, { i, ring: d.ring }); live.pals.push(p); scene.add(p); });
  cam = new T.PerspectiveCamera(24, 1, 1, 120); live.yaw = live.toYaw = 0; live.zoom = 1; live.toZoom = 1; live.focus = new T.Vector3(...w.view.t); live.toFocus = live.focus.clone(); gl.shadowMap.needsUpdate = true; size(); need = true;
}
function size() { if (!gl || !cam) return; const w = stage.clientWidth, h = stage.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); need = true; }
function place() {
  const v = W.view, a = cam.aspect, f = Math.tan(cam.fov * Math.PI / 360), D = Math.max(v.r * (a < 1 ? 1.1 : .98) / (f * a), v.r * .9 / f) / live.zoom, y = Math.PI / 4 + live.yaw, up = v.h, n = Math.hypot(1, up);
  cam.position.set(live.focus.x + Math.sin(y) * D / n, live.focus.y + up * D / n, live.focus.z + Math.cos(y) * D / n); cam.lookAt(live.focus); scene.fog.near = D + 10; scene.fog.far = D + 30;
}
let last = 0, vis = true;
function tick(t) {
  requestAnimationFrame(tick); if (!cam || !vis || document.hidden || (still && !need)) return; if (t - last < 15) return; const dt = Math.min(.05, (t - last) / 1000); last = t; const s = t / 1000, e = still ? 1 : 1 - Math.exp(-dt * 5);
  live.yaw += (live.toYaw - live.yaw) * e; live.zoom += (live.toZoom - live.zoom) * e; live.focus.lerp(live.toFocus, e); if (live.time) live.time.value = still ? 0 : s;
  for (const h of live.houses) { const u = h.userData; if (u.hop > 0) { u.hop = Math.max(0, u.hop - dt * 1.3); const k = Math.sin(u.hop * 12) * u.hop * .13; h.scale.set(u.s * (1 - k * .6), u.s * (1 + k), u.s * (1 - k * .6)); gl.shadowMap.needsUpdate = true; } }
  if (!still) for (const p of live.pals) {
    const u = p.userData, q = s + u.i * 1.7, blink = q % 3.4 < .12 ? .1 : 1; u.eyes.scale.y = blink; u.eyes.position.y = blink < 1 ? .18 : 0; u.H.rotation.y = Math.sin(q * .8) * .28; u.H.rotation.z = Math.sin(q * 1.1) * .07;
    const wave = Math.max(0, Math.sin(q * .55)); u.A.rotation.z = .35 + wave * 2.1 + (wave > .3 ? Math.sin(q * 11) * .25 : 0);
    let j = Math.max(0, Math.sin(q * 5)) * (q % 6 < 1.26 ? .26 : 0);
    if (u.ring) { const f = q * .55, k = Math.floor(f), m = Math.min(1, (f - k) * 2.2), st = [3, 5, 7, 9][u.i] + k, at = n => u.ring[Math.round((((-n) % 26 + 26) % 26) / 26 * 239)], A = at(st), B = at(st + 1), z = m * m * (3 - 2 * m); p.position.x = A[0] + (B[0] - A[0]) * z; p.position.z = A[1] + (B[1] - A[1]) * z; j = Math.sin(m * Math.PI) * .45; }
    u.G.position.y = j; const sq = 1 + Math.sin(q * 2.6) * .02 + j * .15; u.G.scale.set(2 - sq, sq, 2 - sq); u.sh.scale.setScalar(1 - j * .8);
  }
  if (live.flies) { const a = live.flies.geometry.attributes.position; if (!still) for (let i = 0; i < a.count; i++) { a.setY(i, a.getY(i) + Math.sin(s * 1.3 + i) * .003); a.setX(i, a.getX(i) + Math.cos(s * .7 + i * 2) * .004); } a.needsUpdate = true; live.flies.material.opacity = .85 + Math.sin(s * 2) * .15; }
  place(); gl.render(scene, cam); need = false; tag();
}
let sel = null; const v3 = new T.Vector3();
function tag() { const el = $('#tag'); if (!sel || !live.houses.includes(sel)) { el.hidden = true; return; } v3.copy(sel.position); v3.y += 3.7 * sel.userData.s; v3.project(cam); el.hidden = false; const w = stage.clientWidth, half = el.offsetWidth / 2 + 10; el.style.transform = `translate(-50%,-100%) translate(${Math.max(half, Math.min(w - half, (v3.x + 1) / 2 * w))}px,${Math.max(el.offsetHeight + 10, (1 - v3.y) / 2 * stage.clientHeight)}px)`; }
function pick(h) { sel = h; need = true; if (!h) { live.toZoom = 1; live.toFocus.set(...W.view.t); return; } h.userData.hop = 1; live.toZoom = 1.75; live.toFocus.copy(h.position); live.toFocus.y += 1.1; const [n, g] = AREAS[h.userData.k]; $('#tag b').textContent = n; $('#tag span').textContent = '8 Spiele, zum Beispiel ' + g; }
let down = null; const ray = new T.Raycaster();
cv.addEventListener('pointerdown', e => down = { x: e.clientX, y: e.clientY, yaw: live?.toYaw ?? 0 });
addEventListener('pointermove', e => { if (down && live && Math.abs(e.clientX - down.x) > 8) { live.toYaw = Math.max(-.5, Math.min(.5, down.yaw - (e.clientX - down.x) * .003)); need = true; } });
addEventListener('pointercancel', () => down = null);
addEventListener('pointerup', e => { if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10; down = null; if (moved || !cam || e.target !== cv) return; const r = cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const hit = ray.intersectObjects(live.houses, true)[0]; let h = hit?.object; while (h && !h.userData.k) h = h.parent; pick(h && h !== sel ? h : null); });
$('#pick').innerHTML = WORLDS.map((w, i) => `<button type="button" id="w${i + 1}" aria-pressed="false"><img src="thumbs/${w.id}.jpg" alt="" width="240" height="180"><span>${i + 1}. ${w.name}</span></button>`).join('');
$('#pick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sel = null; show([...$('#pick').children].indexOf(b)); } });
const go = d => { sel = null; show(cur + d); $('#pick').children[cur].scrollIntoView({ block: 'nearest', inline: 'center', behavior: still ? 'auto' : 'smooth' }); };
$('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); if (e.key === 'Escape' && live) pick(null); });
const ro = new ResizeObserver(size); ro.observe(stage); const io = new IntersectionObserver(e => vis = e[0].isIntersecting); io.observe(stage);
self.dbg = { show, pick: k => pick(live.houses.find(h => h.userData.k === k)), info: () => gl.info.render };
show(0); requestAnimationFrame(tick);
