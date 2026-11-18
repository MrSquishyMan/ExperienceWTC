// Floor table, Tower A (1 WTC): top-of-slab elevation of each level, in feet.
// SOURCE: ported from legacy/src/01_core.js EL_A (built there from the user's wtc_floors.xlsx and the A-sheets).
// B levels are negative numbers (B1 = -1 ... B6 = -6); 111 = the roof.  Never assume a 12'-0" module.
export const FLOOR_SOURCE = 'legacy/src/01_core.js EL_A (wtc_floors.xlsx)';

const el: Record<number, number> = {
  [-6]: 242, [-5]: 253, [-4]: 264, [-3]: 274, [-2]: 284, [-1]: 294,
  1: 310, 2: 332, 3: 344, 4: 355.5, 5: 367, 6: 378.5, 7: 390, 8: 404,
  40: 786, 41: 800, 42: 814, 43: 828, 44: 842, 45: 856, 67: 1120, 74: 1208, 75: 1222, 76: 1236, 77: 1250, 78: 1262, 79: 1276,
  106: 1600, 107: 1614 + 4 / 12, 108: 1631 + 10 / 12, 109: 1645 + 10 / 12, 110: 1657.5, 111: 1678 + 2 / 12,
};
for (let f = 9; f <= 39; f++) el[f] = 414 + 12 * (f - 9);
for (let f = 46; f <= 66; f++) el[f] = 868 + 12 * (f - 46);
for (let f = 68; f <= 73; f++) el[f] = 1136 + 12 * (f - 68);
for (let f = 80; f <= 105; f++) el[f] = 1288 + 12 * (f - 80);

export const FLOOR_EL: Readonly<Record<number, number>> = el;
export const FLOORS: readonly number[] = Object.keys(el).map(Number).sort((a, b) => a - b);

/** Display names. B2..B6 are Sub-Levels 1..5 (the user, v2.0.1: "B6 / Sub-Level No.5 / El. 242'-0""); B1 is the service level. */
export function floorName(f: number): string {
  if (f < 0) return f === -1 ? 'B1 (Service Level)' : `B${-f} (Sub-Level ${-f - 1})`;
  if (f === 1) return '1 (Concourse)';
  if (f === 111) return 'Roof';
  return String(f);
}

/** Zones (the user, v2.0.1). */
export const ZONES = [
  { name: 'Sub-thru-7', from: -6, to: 7 },
  { name: 'Zone I', from: 7, to: 40 },
  { name: 'Zone II', from: 41, to: 74 },
  { name: 'Zone III', from: 75, to: 110 },
] as const;
