import { useEffect, useRef, useState } from 'react';
import { Parlor, type Couple, type Touch } from '../world3d/parlor';
import { hz, noise, note, say, sfx, thump } from '../engine/audio';
import { img, sceneUrl } from '../engine/registry';
import type { Profile } from '../storage/state';
import { Round } from '../components/ui';
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const LINES: Partial<Record<Touch, string[]>> = {
  'tv-an': ['Oh, es läuft Zeichentrick! Aber nur ganz kurz.', 'Der Fuchs und der Ball! Kurz gucken wir mit.'], 'tv-aus': ['Klick, Fernseher aus. Komm, wir toben!'], sofa: ['Hüpf, hüpf, hüpf! Bei Oma und Opa Pommes darf man auf dem Sofa springen!'], kissen: ['Kissenschlacht!', 'Achtung, fliegende Kissen!'], staffelei: ['Platsch! Noch ein Klecks.', 'Wie schön bunt!'], pommes: ['Mmmh, Pommes!', 'Knusper, knusper!'], ball: ['Schuss!', 'Tor!'],
  wiege: ['Pssst, das Baby schläft.'], buch: ['Soll Oma dir etwas vorlesen? Das Buch findest du bei den Spielen.', 'So viele Bücher!'], spiegel: ['Ein bisschen Lippenstift, und schon ist Oma schick.'], steine: ['Rums! Opa baut die Mauer gleich wieder auf.'], bagger: ['Brumm, brumm! Der Bagger springt an.'], puppenhaus: ['Im Puppenhaus wohnt eine kleine Familie.'], lampe: ['Klick!']
};
const FOLK: Record<Couple, { opa: string[]; oma: string[] }> = { pommes: { opa: ['Na, wer will toben?', 'Heute gibt es Pommes mit Ketchup!', 'Fang mich doch!'], oma: ['Komm, wir malen etwas Wildes!', 'Hast du mein Maus-Shirt gesehen? Das ist mein liebstes.', 'Hihi, meine Flipflops machen flip und flop.'] }, lippenstift: { opa: ['Helm auf, dann geht es auf die Baustelle!', 'Heute mauern wir eine schöne Mauer.', 'Kitzelt mein Bart?'], oma: ['Komm her, du bekommst einen dicken Kuss!', 'Wollen wir ein Buch lesen?', 'Mein Lippenstift ist heute extra rot.'] } };
/** Drinnen bei den Großeltern: ein Zimmer zum Entdecken, ganz ohne Aufgabe. */
export default function ParlorView({ profile, who, night, onBack }: { profile: Profile; who: Couple; night: boolean; onBack: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), [flat, setFlat] = useState(false);
  useEffect(() => { let p: Parlor | undefined; try { p = new Parlor(cv.current!, night, who, profile.look, [profile.buddy]); } catch { setFlat(true); return; } (window as unknown as { stube?: Parlor }).stube = p;
    p.onTouch = k => { if (k === 'opa' || k === 'oma') { sfx.pick(); say(pick(FOLK[who][k])); return; } if (k === 'freund') return sfx.pick(); if (k === 'kissen' || k === 'ball') { thump(110, .6); noise('klatsch', .4); } else if (k === 'steine') [0, .1, .22].forEach((t, i) => thump(140 - i * 20, .7, t)); else if (k === 'bagger') for (let i = 0; i < 8; i++) thump(70 + (i % 2) * 12, .4, i * .13); else if (k === 'wiege') [7, 4, 7, 4, 2, 0].forEach((n, i) => note(hz(n), 'glocken', .22, i * .42)); else if (k === 'sofa') [0, .35, .7, 1.05].forEach(t => { thump(120, .5, .7 + t); note(hz(7 + t * 8), 'xylophon', .25, .7 + t); }); else if (k === 'staffelei') noise('klatsch', .8); else if (k === 'pommes') [0, .16, .32].forEach(t => thump(420, .3, t)); else sfx.drop(); const l = LINES[k]; if (l) say(pick(l)); };
    say(who === 'pommes' ? 'Komm rein! Hier darfst du alles antippen und toben.' : 'Komm rein, mein Schatz! Schau dich in Ruhe um und tippe alles an.'); return () => p?.dispose(); }, [night, who]); // eslint-disable-line
  return <main className="own parlor" style={flat ? { background: `url(${sceneUrl('bg-' + who)}) center/cover` } : undefined}>{flat ? <div className="flatfolk"><img src={img(`e-opa-${who}`)} alt="" /><img src={img(`e-oma-${who}`)} alt="" /></div> : <canvas ref={cv} aria-label="Wohnzimmer. Tippe auf die Sachen." />}<nav className="hud"><Round icon="close" label="Zurück" onClick={onBack} /><span className="chip name">Oma &amp; Opa {who === 'pommes' ? 'Pommes' : 'Lippenstift'}</span></nav></main>;
}
