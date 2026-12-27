// Entscheidet, wann im Dorf die Laternen angehen. Arbeitet ohne Standort und ohne Internet.
export type LightMode = 'auto' | 'tag' | 'abend';
const MORNING = 6.5, LATEST = 19;
/** Ungefährer Sonnenuntergang in Deutschland (Ortszeit in Stunden), aus Datum und Zeitzonen-Versatz. */
export function sunset(d: Date): number {
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
  const lat = 51 * Math.PI / 180, dec = -23.44 * Math.PI / 180 * Math.cos(2 * Math.PI * (day + 10) / 365);
  const h = Math.acos((Math.sin(-.0145) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec))) * 12 / Math.PI;
  const b = 2 * Math.PI * (day - 81) / 364, eot = (9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b)) / 60;
  const winter = new Date(d.getFullYear(), 0, 1).getTimezoneOffset(), summer = d.getTimezoneOffset() < winter ? 1 : 0;
  return 12 + 20 / 60 - eot + h + summer; // 10° Ost liegt 20 Minuten hinter der Zonenmitte
}
/** Abend beginnt mit Sonnenuntergang, im Sommer spätestens um 19 Uhr, und endet um 6:30 Uhr. */
export const eveningStart = (d: Date) => Math.min(LATEST, sunset(d));
export function isEvening(d: Date, mode: LightMode = 'auto'): boolean {
  if (mode !== 'auto') return mode === 'abend';
  const h = d.getHours() + d.getMinutes() / 60; return h >= eveningStart(d) || h < MORNING;
}
