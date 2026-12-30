import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '../engine/audio';
import { css } from './ui';
/** Knopf für Erwachsene: wirkt erst, wenn man ihn eine Weile gedrückt hält. Ein kurzer Tipp zeigt nur, wie es geht. */
export function Hold({ label, onDone, ms = 2000, className = '', children }: { label: string; onDone: () => void; ms?: number; className?: string; children: ReactNode }) {
  const [on, setOn] = useState(false), [tip, setTip] = useState(false), t = useRef(0), u = useRef(0), stop = () => { clearTimeout(t.current); setOn(false); };
  useEffect(() => () => { clearTimeout(t.current); clearTimeout(u.current); }, []);
  const go = () => { if (on) return; setOn(true); setTip(false); clearTimeout(t.current); t.current = window.setTimeout(() => { setOn(false); sfx.drop(); onDone(); }, ms); }, end = () => { if (!on) return; stop(); setTip(true); clearTimeout(u.current); u.current = window.setTimeout(() => setTip(false), 2600); };
  return <button type="button" className={`hold ${on ? 'on' : ''} ${className}`} style={css({ '--ms': ms + 'ms' })} aria-label={`${label}. Gedrückt halten.`} onPointerDown={e => { try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* schon losgelassen */ } go(); }} onPointerUp={end} onPointerCancel={stop} onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) go(); }} onKeyUp={end} onContextMenu={e => e.preventDefault()}>{children}{tip && <em>Gedrückt halten</em>}</button>;
}
