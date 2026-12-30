import { useEffect, useRef, useState } from 'react';
import type { Home, Room } from '../world3d/home';
import { CLOTH } from '../world3d/look';
import { available, giftName, roomOf } from '../engine/rewards';
import { say, sfx } from '../engine/audio';
import { setProfile, type Profile, type Style } from '../storage/state';
import { css, Icon, Round } from '../components/ui';
import { Decorate } from '../components/Decorate';
const WALLS = ['#fff0d6', '#fbe6b8', '#f6d3cf', '#cfe3d2', '#cfe0ea', '#dcd3ea', '#f2c9a0', '#fffaf0'], FLOORS = ['#dcae78', '#b07a48', '#8f5d3d', '#e8c9a0', '#c9b8a8', '#a9c0a0'];
const PAINT: Record<Room, [keyof Style, string, string[]][]> = { zimmer: [['paper', 'Wände', WALLS], ['floor', 'Boden', FLOORS], ['curtain', 'Vorhänge', CLOTH]], garten: [['wall', 'Hauswand', WALLS], ['roof', 'Dach', CLOTH], ['door', 'Haustür', CLOTH]] };
/** Das eigene Haus: Zimmer und Garten nach Lust und Laune einrichten. Alles wird sofort gespeichert. */
export default function HomeView({ profile, night, gift, onBack }: { profile: Profile; night: boolean; gift?: string; onBack: () => void }) {
  const h = useRef<Home>(null), [room, setRoom] = useState<Room>(gift ? roomOf(gift) : 'zimmer'), [paint, setPaint] = useState(false);
  useEffect(() => { say(gift ? `Schau, ${giftName(gift)}! Schieb es dahin, wo du magst.` : 'Willkommen zu Hause! Tippe unten auf eine Sache, dann kannst du sie verschieben.'); }, []); // eslint-disable-line
  const move = (r: Room) => { if (r === room) return; sfx.tap(); setPaint(false); setRoom(r); say(r === 'zimmer' ? 'Das ist dein Zimmer.' : 'Das ist dein Garten.'); };
  return <main className="own"><Decorate ref={h} room={room} night={night} style={profile.home.style} profile={profile} list={profile.home[room]} save={f => setProfile(profile.id, p => ({ home: { ...p.home, [room]: f(p.home[room]) } }))} pieces={available(room, profile.gifts)} gift={gift} onSelect={() => setPaint(false)}
    panel={paint && <div className="paints">{PAINT[room].map(([k, n, cs]) => <div key={k}><b>{n}</b><div className="swatch">{cs.map((c, i) => <button type="button" key={c} aria-label={`${n}, Farbe ${i + 1}`} aria-pressed={profile.home.style[k] === c} style={css({ '--c': c })} onClick={() => { sfx.tap(); setProfile(profile.id, p => ({ home: { ...p.home, style: { ...p.home.style, [k]: c } } })); }} />)}</div></div>)}</div> || undefined}>
    <nav className="hud"><Round icon="close" label="Zurück ins Dorf" onClick={onBack} /><span className="grow" /><div className="swap"><button type="button" aria-pressed={room === 'zimmer'} aria-label="Mein Zimmer" onClick={() => move('zimmer')}><Icon n="bed" /></button><button type="button" aria-pressed={room === 'garten'} aria-label="Mein Garten" onClick={() => move('garten')}><Icon n="tree" /></button></div><Round icon="roller" label="Haus anmalen" tone="quiet" on={paint} onClick={() => { h.current?.select(undefined); setPaint(p => !p); }} /></nav></Decorate></main>;
}
