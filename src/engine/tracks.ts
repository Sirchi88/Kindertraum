// Eigene Lieder der Eltern (MP3 und Ähnliches). Sie liegen nur auf diesem Gerät und laufen weich ein und aus.
import { dbDelete, dbGet, dbPutFile } from '../storage/db';
import { getSave, setSettings, type Track } from '../storage/state';
import type { Place } from './audio';
type Use = 'menu' | 'dorf' | 'pause';
let ctx: AudioContext | undefined, gain: GainNode | undefined, el: HTMLAudioElement | undefined, url = '', playing = '', use: Use | undefined, place: Place = 'still', calm = false, turn = 0;
const list = (u: Use) => getSave().settings.tracks.filter(t => t[u]);
/** Läuft hier Musik der Eltern? Dann schweigt die eingebaute Spieluhr. */
export const ownMusic = () => getSave().settings.tracks.some(t => t.menu || t.dorf || t.pause);
export function plug(c: AudioContext, out: AudioNode) { ctx = c; gain = c.createGain(); gain.gain.value = 0; gain.connect(out); el = new Audio(); el.preload = 'auto'; el.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA'; void el.play().catch(() => {}); // Einmal beim Antippen starten, dann darf das Gerät später selbst weiterspielen
  c.createMediaElementSource(el).connect(gain); el.onended = () => void next(); document.addEventListener('visibilitychange', () => { if (document.hidden) el?.pause(); else if (playing && use) void el?.play().catch(() => {}); }); }
async function next() { if (!el || !use) return; const l = list(use); if (!l.length) return stop(); const my = ++turn, now = l.findIndex(t => t.id === playing), t = l[(now + 1) % l.length], f = await dbGet<Blob>('lied:' + t.id); if (my !== turn || !el) return; if (!(f instanceof Blob)) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); playing = t.id; el.src = url; el.loop = l.length === 1; await el.play().catch(() => {}); }
function stop() { turn++; playing = ''; use = undefined; if (gain && ctx) gain.gain.setTargetAtTime(0, ctx.currentTime, .4); const my = turn; setTimeout(() => { if (my === turn) el?.pause(); }, 1600); }
/** Wählt die passende Musik für den Ort. In Spielen läuft das Dorflied sehr leise weiter. */
export function tune(p: Place, night: boolean) {
  place = p; calm = night; if (!ctx || !gain) return; const s = getSave().settings, want: Use | undefined = p === 'menu' ? 'menu' : p === 'pause' ? (s.moveMusic ? 'pause' : undefined) : p === 'dorf' || p === 'spiel' ? 'dorf' : undefined;
  if (!want || !s.music || !list(want).length) return stop(); gain.gain.setTargetAtTime(s.music * (p === 'spiel' ? .22 : calm ? .65 : .85), ctx.currentTime, .5);
  if (use !== want || !list(want).some(t => t.id === playing)) { use = want; playing = ''; void next(); } else if (el?.paused) void el.play().catch(() => {});
}
/** Nimmt Dateien auf. Gibt zurück, was nicht geklappt hat. */
export async function addTracks(files: File[]): Promise<string[]> { const bad: string[] = []; for (const f of files) { if (!f.type.startsWith('audio/') && !/\.(mp3|m4a|aac|wav|ogg)$/i.test(f.name)) { bad.push(f.name); continue; } const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); if (!await dbPutFile('lied:' + id, new Blob([await f.arrayBuffer()], { type: f.type || 'audio/mpeg' }))) { bad.push(f.name); continue; } setSettings({ tracks: [...getSave().settings.tracks, { id, name: f.name.replace(/\.[^.]+$/, ''), menu: true, dorf: true, pause: true }] }); } tune(place, calm); return bad; }
export async function removeTrack(t: Track) { setSettings({ tracks: getSave().settings.tracks.filter(x => x.id !== t.id) }); await dbDelete('lied:' + t.id); tune(place, calm); }
export const setTrack = (id: string, o: Partial<Track>) => { setSettings({ tracks: getSave().settings.tracks.map(t => t.id === id ? { ...t, ...o } : t) }); tune(place, calm); };
