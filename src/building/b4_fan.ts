// TOWER A: B4's transfer fan T-S3-1 in the A.C. fan room by Stair J-4 (v2.20.8).  M-A-9 rev 7 (its place, turned 45 degrees, the 40 x 58 duct to the garage), M-A-141 rev 12 (24,470 cfm at 1 1/4", 570 rpm, top horizontal,
//   40" wheel, two inlets, 10 hp, motor Y, isolators 3/8"), E-A-4 rev 1 (its junction box and key-operated stop); fed from MCC-MN-S5 6C (M-A-150 rev 3).  Straight on the floor: no sheet has a pad for it.
import type { World } from '../world/world';
import type { V3 } from '../core/math';
import { yOf } from '../core/units';
import { buildFan, lowest, type FanOut } from '../gen/fan';
import { stand } from './b6_elec';

const i = (v: number) => v / 12, R = Math.SQRT1_2, D = 40 / 12, FLOOR = yOf(264), BASE = FLOOR + i(5.5), Y = BASE + (lowest(90) + 0.03) * D, AT: V3 = [96.0, Y, -89.9];
export function buildB4Fan(w: World): FanOut {
  const f = buildFan(w, { tag: 'mech:fan:T-S3-1', src: 'T-S3-1, M-A-9 rev 7, M-A-141 rev 12', label: 'T-S3-1', at: AT, shaft: [R, R], out: [-R, R], D, dw: true, turn: 90, rpm: 570, hp: 10, motorRpm: 1750, motor: 3.3, step: 2.95, base: BASE, pad: FLOOR, stencil: ['T-S3-1', 'TRANSFER FAN', 'TO N.E. GARAGE', 'EL 264'] });
  stand(w, { unit: 'T-S3-1', src: 'E-A-4 rev 1', at: [93.9, 264, -83.9], face: [0, 0, 1], jbox: 265.5, side: [1, 0, 0], flex: FLEX, into: [-R, 0, R], size: '0.75', feeder: 'F-MNS5-6C' });
  return f;
}
/** from the junction box in a slack bow to the motor's conduit box, which looks southwest */
const FLEX: number[][] = Array.from({ length: 11 }, (_, k) => { const t = k / 10, u = 1 - t, P = [[94.06, 265.5, -83.9], [94.85, 265.5, -83.9], [94.95, 264.95, -84.33], [95.395, 265.045, -84.775]]; return [0, 1, 2].map(j => u ** 3 * P[0][j] + 3 * u * u * t * P[1][j] + 3 * u * t * t * P[2][j] + t ** 3 * P[3][j]); });
