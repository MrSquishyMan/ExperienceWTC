// TOWER A, B3 and B4 (v2.22.11): the raised floor of the elevator lobbies' doorways, out to the outer wall's face, on to the lobbies of elevators J-1 to J-3 north of the tower (not built yet).
//   The user, 2027-01-01, on the doors' outer side: "the raised slab doesn't continue out the door".  B2's band stands 6" up there already (SCA-8 "(+6")", b2_concrete.json).  On B3 and B4 the lobbies' 6" (A-A-12 rev 17, A-A-10 rev 14: El 274'-6", 264'-6") went to the
//   door's wall only: the same 6" of concrete on between the doorway's sides.  The floor tile, the hung ceiling and its board at the outer face: tools/plans/b2_ceiling.py, b3_ceiling.py, b4_ceiling.py.
import type { World } from '../world/world';
import { yOf } from '../core/units';
/** level, its floor's El, the doorway's parts x0, z0, x1, z1 (b3_walls.json, b4_walls.json: between the columns' block; the outer wall's own opening) */
const AT: [string, number, [number, number, number, number][], string][] = [
  ['b3', 274, [[1.75, -105.3333, 8.25, -102.8337]], 'A-A-12 rev 17'], ['b4', 264, [[11.5833, -104.8333, 18.4167, -102.0837], [12, -105.3333, 18, -104.8333]], 'A-A-10 rev 14']];
export function buildLobbyReveals(w: World): void {
  for (const [lv, fl, R, sheet] of AT) for (const [x0, z0, x1, z1] of R)
    w.solid({ c: [(x0 + x1) / 2, yOf(fl + 0.25), (z0 + z1) / 2], h: [(x1 - x0) / 2, 0.25, (z1 - z0) / 2], mat: 'slab', tag: `arch:${lv}:pad`, collide: true, src: `${sheet}: the elevator lobby's raised floor, El ${fl}'-6", on through its doorway to the outer wall's face (the user, 2027-01-01)` });
}
