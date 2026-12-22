# Floor 1 and the intermediate level looked over, joint by joint and casing by casing (v2.9.5)

The user: "Comprehensive check of ALL steel joints (check individually) and then concrete encasements (each individually for smoothness/alignment of edges where applicable)", and "do a double take / extensive review not only of the
encasements but also the curbs and slabs."

| What | How | Result |
|---|---|---|
| Steel joints | all 567 drawn from above and below, sorted by their Book 6 details, looked at one by one; the bolts of each detail compared from end to end | one kind of fault: 283I's top clips, below |
| Bolts | `bolt_check.ts` (6,243) | every head and nut on steel, every bolt through two plies or more |
| Beam ends | `end_check.py f1 / f1i` (556 on Floor 1) | all on their supports |
| Casings | every place where one ends, meets another or passes a column (355), each from two sides | below |
| Slots, nibs and ledges | `sliver_check.py` (new): every level cut at each height, for air under 4" between concrete, concrete under 3" between air, steps under 3" | Floor 1 201 -> 97, the intermediate level 112 -> only 1/8" and 1/4" ones and three of 1 1/2" - 3" beside 705, below |
| Slabs, curbs, openings | the floor's levels drawn in plan with every edge, the corners, curbs and wall columns from above | below |
| Overlaps, floating pieces, faces in one plane | `steel_check`, `zfight_scan` (what can be seen) | 0, 0, five pairs of 5 sq in or less |

## Found and put right

1. **283I and 260C's top clips** were cut at the edge of the beam's face with one bolt: whole and centred over their seats, both bolts (`connections.py`); the same ends on B1 (3141a, 3123a, 3125a) and B3 (2694 and 2698, both ends, 2645a).  B5's (26 ends): v2.9.6, with `b5_joints.py`.
2. **Four bolt rows too near an edge** (660, 717, 851, 1830) moved to a proper distance.
3. **Slab strips that floated** 3 1/2" to 5 1/2" over 720, 630, 848 and 849, their studs in the air: cast down on the beams.
4. **Slots of 1/2" to 3" round the columns** between the steel and the slab, the curbs and the casings, on both levels: cast against the steel.
5. **Curbs 1/2" past 501 and 508:** flush.  **1" cracks** at the corner columns, **2 1/2" under the marble backings** and their two tops 2" apart: closed, one top.
6. **2" open under the pipe anchor's cut channel ends** at 504 / 505; **1" slits** where the (±0) floor's edge stands beside the (-6") one; **10" triangular holes** in the slab beside 101, 459, 359 and 401: closed.
7. **4" casing stubs on 660 and 717** at 701 / 708: gone.  **4945's last foot** beside 705 bare: cased.  Beam ends that lay in a casing's face (625 / 672's angles, 4949, 4945): 1/4" to 1/2" inside.

## Left on purpose

The pipe anchor's channels show in the (-2") floor; the slab beside them is cut round their flanges.  646's casing stands 2 1/2" past 703 / 803's face, as its shaft's edge does on B1 (RULES 128).  5933's casing is 2" off 1840's and 5951's 4" off the corner column, under the slab, on their own lines.
  The (±0) floor and the curb on the 900 line are 1 1/2" apart by their strings.  Small ends of 7" to 11" beside the hangers at x ±90 are the girders' own.
**The finished basement levels have the column slots of 4. too** (up to 86 at B1's core columns): not changed in this round.
