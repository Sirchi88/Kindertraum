import { useEffect, useState } from 'react';
import { img, type GameProps } from '../../engine/registry';
import { noise, NUM, say, sfx } from '../../engine/audio';
import { Icon, shuffle, useTimers } from '../../components/ui';
import { SYLLABLES } from './letters';
const LEN = [[1, 2], [1, 2, 3], [2, 3], [2, 3, 4], [3, 4, 2]], ROUNDS = 5;
/** Silben klatschen: für jede Silbe einmal in die Hände. */
export default function Syllables({ level, onDone, progress }: GameProps) {
  const [list] = useState(() => { const out: typeof SYLLABLES = []; for (let i = 0; i < ROUNDS; i++) { const n = LEN[level - 1][i % LEN[level - 1].length], c = shuffle(SYLLABLES.filter(s => s[1].length === n && !out.includes(s)))[0] ?? shuffle(SYLLABLES.filter(s => !out.includes(s)))[0]; out.push(c); } return shuffle(out); }), [r, setR] = useState(0), [n, setN] = useState(0), [show, setShow] = useState(-1), [ok, setOk] = useState(false), [miss, setMiss] = useState(0), [tries, setTries] = useState(0), [hit, setHit] = useState(0), later = useTimers(), [pic, parts] = list[r], word = parts.reduce((a, p) => a + p.toLowerCase(), '').replace(/^./, c => c.toUpperCase());
  useEffect(() => { later(() => say(`${word}. Klatsch das Wort!`, true), 1600); }, []); // eslint-disable-line
  const slow = (after: () => void) => { parts.forEach((p, i) => later(() => { setShow(i); say(p); noise('klatsch', .5); }, 300 + i * 850)); later(after, 700 + parts.length * 850); };
  const clap = () => { if (ok || show >= 0 || n >= 6) return; setHit(h => h + 1); noise('klatsch', .9); setN(n + 1); };
  const check = () => { if (n === parts.length) { setOk(true); sfx.drop(); slow(() => { sfx.win(); say(`${word}. ${NUM[n][0].toUpperCase() + NUM[n].slice(1)} Mal geklatscht, richtig!`); progress(r + 1, ROUNDS); later(() => { if (r + 1 === ROUNDS) return onDone({ mistakes: miss }); const nx = list[r + 1]; setR(r + 1); setN(0); setShow(-1); setOk(false); setTries(0); say(`${nx[1].reduce((a, p) => a + p.toLowerCase(), '').replace(/^./, c => c.toUpperCase())}. Klatsch das Wort!`); }, 2500); }); return; } setMiss(m => m + 1); setTries(tries + 1); sfx.soft(); say('Hör noch einmal gut zu.'); later(() => slow(() => { setShow(-1); setN(0); say('Jetzt du!'); }), 1100); };
  return <div className="silben fill" data-want={parts.length} data-round={r} data-busy={ok || show >= 0 ? 1 : 0}><button type="button" className="slabpic" aria-label={word + ' anhören'} onClick={() => { if (show < 0) say(word); }}><img src={img(pic)} alt="" /></button>
    <div className="hops">{[...Array(Math.max(n, show >= 0 || tries > 1 ? parts.length : 0, 1))].map((_, i) => <span key={i} className={`${i < n || ok ? 'on' : ''} ${show === i ? 'now' : ''}`}>{show >= i ? parts[i] : ''}</span>)}</div>
    <div className="row"><button type="button" className="clap" key={hit} aria-label="Klatschen" onClick={clap}><img src={img('n-haende')} alt="" /></button><button type="button" className="big green" disabled={!n || ok || show >= 0} onClick={check}><Icon n="check" />Fertig</button></div></div>;
}
