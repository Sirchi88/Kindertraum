import { css } from '../../components/ui';
import { sfx } from '../../engine/audio';
import { COL } from './motifs';
const NAMES: Record<string, string> = { rot: 'Rot', orange: 'Orange', gelb: 'Gelb', gruen: 'Grün', dunkelgruen: 'Dunkelgrün', blau: 'Blau', lila: 'Lila', rosa: 'Rosa', braun: 'Braun', beige: 'Beige', dunkel: 'Dunkelbraun', weiss: 'Weiß' };
export const Palette = ({ color, pick }: { color: string; pick: (c: string) => void }) => <div className="colors">{Object.entries(COL).map(([k, c]) => <button type="button" key={k} data-col={k} aria-label={NAMES[k]} aria-pressed={color === c} style={css({ '--c': c })} onClick={() => { sfx.pick(); pick(c); }} />)}</div>;
