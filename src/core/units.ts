// Model coordinates (carried from legacy, HANDOFF §5): feet; +x east, +y up, +z south (plan directions); yaw 0 looks north (-z).
// y = elevation - 302 (El 294 -> -8 at B1, El 310 -> 8 at the concourse).  Tower centre (0, 0).
import { FLOOR_EL } from '../../data/floors';

export const Y_DATUM = 302;
export const yOf = (elevation: number): number => elevation - Y_DATUM;
export const elOf = (y: number): number => y + Y_DATUM;
export const floorY = (floor: number): number => yOf(FLOOR_EL[floor]);
export const IN = 1 / 12;
export const ftin = (ft: number, inch = 0): number => ft + inch / 12;

/** Format feet as 12'-3 1/2" (nearest 1/8"). */
export function fmtFt(v: number): string {
  const s = v < 0 ? '-' : ''; v = Math.abs(v);
  let ft = Math.floor(v), inch = (v - ft) * 12, e = Math.round(inch * 8);
  if (e >= 96) { ft++; e = 0; }
  const wi = Math.floor(e / 8), fr = e % 8;
  const frs = fr ? ' ' + ({ 1: '1/8', 2: '1/4', 3: '3/8', 4: '1/2', 5: '5/8', 6: '3/4', 7: '7/8' } as Record<number, string>)[fr] : '';
  return `${s}${ft}'-${wi}${frs}"`;
}
