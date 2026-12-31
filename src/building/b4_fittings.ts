// TOWER A, B4 (v2.20.5): the louver between the storage and the A.C. fan room, the mop receptor of the janitor's closet.
//   The louver: A-A-10 rev 14: 9'-0" long, N 194'-8" to 185'-8", in the 6" wall E 14'-1" / 13'-7"; "top of louver frame to underside of beam above".  ASSUMED: its foot 8" over the floor, its make (galvanized steel, a
//   channel frame round it and in its middle, fixed blades 4" deep at 45 degrees, 3 1/2" apart).
//   The receptor: A-A-11 draws "M.R." (A-A-5: mop receptor) in the closet's northwest corner, 3'-0" x 2'-0".  The user, 2026-12-28, with pictures of the usual ones: "that tub in the jan closet is the same white fiberglass
//   as normal ones": a molded basin, 36" x 24" x 10" high, a rolled rim, an apron on four short feet, its sides leaning in, its floor falling to a strainer.  Its faucet and drain pipe come with the plumbing.
import type { World } from '../world/world';
import { louver, mopBasin } from './level_fittings';
import { broom, mopBucket } from './mop_bucket';

const i = (v: number) => v / 12, C = 103.583;
export function buildB4Fittings(w: World): { notes: string[] } {
  const n = louver(w, { x: C - 14 - i(1), z0: C - 194 - i(8), len: 9, foot: 264 + 8 / 12, head: 272.4167, src: 'A-A-10 rev 14: "louver", 9\'-0" long, "top of louver frame to underside of beam above"', tag: 'arch:b4c' });
  mopBasin(w, { x: C - 128 - i(8), z: C - 85 - i(6.5), el: 264, src: 'A-A-11: "M.R.", 3\'-0" x 2\'-0"; the user: "the same white fiberglass as normal ones"', tag: 'arch:b4c' });
  return { notes: [`B4: the fan room's louver, ${n} blades; the janitor's mop basin; ${mopBucket(w, [-20.6, 264, 22.55], 'b4', [C - 128 - i(8), C - 85 - i(6.5)])}, ${broom(w, [-18.3, 264, 22.93], [-18.3, 23.5417], 'b4')}`] };
}
