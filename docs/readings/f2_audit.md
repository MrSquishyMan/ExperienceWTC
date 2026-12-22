# Floor 2, the Plaza Level, looked over joint by joint and casing by casing (v2.10.5)

The user: "Comprehensive check of ALL steel joints (check individually) and then concrete encasements + joints (each individually for smoothness/alignment of edges where applicable)".  The method is Floor 1's (`f1_audit.md`).

| What | How | Result |
|---|---|---|
| Steel joints | all 714 drawn from above and below and looked at one by one: the 351 beam ends of Book 5's schedule, the 363 joints of Book 6 (the wall, the diagonals, the core's trusses and welded girders) | two faults, 1 and 2 below |
| Bolts | `bolt_check.ts` (16,133 on this floor) | every head and nut on steel, every bolt through two plies or more; two rows too near an edge, 3 below |
| Beam ends | `end_check.py f2` (275), `leg_check.py f2` | all on their supports; what the leg check lists is welded, as drawn |
| Casings, their joints from below | `joint_check.py f2` | one gap, 4 below; the two "nibs" are the ends of the slanting casings at the doors |
| Slots, nibs and ledges | `sliver_check.py`, El 329 - 332.4, over the core and over the whole floor | one groove, 5 below; the rest under "Left on purpose" |
| The openings' outlines | `outline_check.py f2` | no notch or step over 1" but at the columns standing in an edge; the north and south halves alike |
| Slabs, casings, curbs | the core's concrete drawn in 20 tiles from above and 20 from below, the corners and the doors by themselves | edges straight, casings in line through the columns |
| Column splices | v2.10.2a, every one | unchanged |

The two readers of the top view (`outline_check.py`, `top_map.ts`) know Floor 2 now.

## Found and put right

1. **847A's web plate** (6-AB5-45, section a-a) stood on the wrong beam at the two western joints: it is on the outer one, on the side of the light third beam (7006, 7049), as at the eastern pair (7110, 7181).
2. **842A / 842B's slotted bolts** were 1/2" from the flange where it is cut beside the girder's: the row is set off from the cut edge.
3. **869A's last bolts** on 7148 stood too near the plate's edge: the plate 5/8" longer there (ASSUMED: the detail gives no length).
4. **1906's casing** ended 2 1/2" short of column 703 with the slab above it: cast to the column's face.
5. **A groove 3" wide and 2" deep** under the doors' floor between its thicker part and the casing of 7149: closed (ASSUMED).

## Left on purpose

- The shafts' backing walls stand 1 1/2" off the wide faces of the 500 and 1000 columns, and the casings of the 600 and 900 lines 1/2" to 2" off the columns' plates: their own lines on SCA-14; the columns' fireproofing goes there.
- The outer slab ends 0.1" short of the wall columns' inner faces, so the two never lie in one plane.
- Bolts nearer an edge than one and a quarter diameters, each where its detail draws it: 235B, 111K, 282D, 886A, 813B, 833A, 885A (none nearer than about one diameter).
- The studs of the balcony's edge beams: `f2_concrete.md`.
- Floor 1's curved door openings were measured again on SCA-12: 3'-6 1/2" is the inner radius there, as built (on SCA-15 it is the outer one of Floor 2's).
- The older levels' near-coplanar faces, each a few square inches at a casing's end: Floor 1 13, B2 44, B3 4, B4 44, B5 70.  Not changed in this round.
