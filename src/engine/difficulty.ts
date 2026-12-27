// Schwierigkeit 1 bis 5. Steigt nach zwei leichten Runden, sinkt sanft nach zwei schweren.
export type Tempo = 'leicht' | 'mittel' | 'knifflig';
export interface Skill { level: number; easy: number; hard: number; played: number }
const RANGE: Record<Tempo, [start: number, min: number, max: number]> = { leicht: [1, 1, 3], mittel: [3, 2, 5], knifflig: [4, 3, 5] };
export const freshSkill = (t: Tempo): Skill => ({ level: RANGE[t][0], easy: 0, hard: 0, played: 0 });
export const clampLevel = (level: number, t: Tempo) => Math.min(RANGE[t][2], Math.max(RANGE[t][1], level));
export function adapt(s: Skill, mistakes: number, t: Tempo): Skill {
  let { level, easy, hard } = s; const played = s.played + 1;
  if (mistakes <= 1) { easy++; hard = 0; } else if (mistakes >= 4) { hard++; easy = 0; } else { easy = 0; hard = 0; }
  if (easy >= 2) { level++; easy = 0; } if (hard >= 2) { level--; hard = 0; }
  return { level: clampLevel(level, t), easy, hard, played };
}
