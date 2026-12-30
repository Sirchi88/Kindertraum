/** Umrisse der Förmchen im Feld −50…50, passend zu den 3D-Förmchen. */
const star = (k = .5) => 'M' + [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * .6283, r = i % 2 ? 50 * k : 50; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L') + 'Z';
const flower = 'M' + [...Array(61)].map((_, i) => { const a = i / 60 * 6.283, r = 38 + 11 * Math.cos(a * 6); return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L') + 'Z';
const shell = () => { let d = 'M-14 44L14 44L12 29'; for (let i = 0; i < 5; i++) { const a = -.15 + (i + 1) * .688, m = a - .344; d += `Q${(Math.cos(m) * 60).toFixed(1)} ${(-Math.sin(m) * 60).toFixed(1)} ${(Math.cos(a) * 46).toFixed(1)} ${(2 - Math.sin(a) * 46).toFixed(1)}`; } return d + 'L-12 29Z'; };
export const FORMS: Record<string, { d: string; one: string; many: string }> = {
  stern: { d: star(), one: 'einen Stern', many: 'Sterne' }, herz: { d: 'M0 46C-72 0-51-53-24-47C-8-44 0-34 0-23C0-34 8-44 24-47C51-53 72 0 0 46Z', one: 'ein Herz', many: 'Herzen' }, fisch: { d: 'M-50-24Q-40 0-50 24Q-32 18-22 8C-5 36 34 34 50 0C34-34-5-36-22-8Q-32-18-50-24Z', one: 'einen Fisch', many: 'Fische' },
  mond: { d: 'M33-37A50 50 0 1 0 33 37A41 41 0 1 1 33-37Z', one: 'einen Mond', many: 'Monde' }, muschel: { d: shell(), one: 'eine Muschel', many: 'Muscheln' }, blume: { d: flower, one: 'eine Blume', many: 'Blumen' }
};
