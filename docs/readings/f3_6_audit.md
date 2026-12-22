# Floors 3, 4, 5 and 6 looked over joint by joint and casing by casing (v2.11.5)

The user: "Comprehensive check of ALL steel joints (check individually) and then concrete encasements + joints (each individually for smoothness/alignment of edges where applicable)".  The method is Floors 1's and 2's (`f1_audit.md`, `f2_audit.md`).  The four floors are looked at side by side: a joint or a tile of the same geometry on more than one floor is one picture, naming its floors; whatever differs has its own.

| What | How | Result |
|---|---|---|
| Steel joints | the 1,570 joints at 424 places: 873 pictures, every one looked at (`joint_tiles.py`) | four kinds of fault, 1 - 4 below |
| Bolts | `bolt_check.ts` with `ONLY=F2,F3` (5,075 / 6,467 / 5,084 / 6,571 bolts on Floors 3 / 4 / 5 / 6) | every head and nut on steel, every bolt through two plies or more; near an edge only where the detail draws it so |
| Beam ends | `end_check.py f3 f4 f5 f6` (321 / 325 / 307 / 327) | 0 to look at (four a floor before: 3 and 4 below) |
| Column splices | `splice_check` | 0 to look at |
| Overlaps, floating parts, steel in one plane with steel | `steel_check`, `zfight_scan.ts` | 0 / 0 / 0 |
| Casings, their joints from below | `joint_check.py` on fresh rasters | one gap, 5 below; what it still lists are the holes the piers and conduit casings stand in |
| Slots, nibs and ledges | `sliver_check.py` | see "Left on purpose" |
| The openings' outlines | `outline_check.py` | no notch or step over 1" but at the columns standing in an edge |
| Slabs, casings, curbs | `concrete_tiles.py`: 141 tiles of 14' x 14'-8", each from above and below, every one looked at; the listed places again close to | edges straight, casings in line through the columns, the four floors alike where SCA-16 has them alike |

## Found and put right

1. **Square ends framing to a girder with a heavier web on its other side** (1941 and 1980, 800A; 1958 and 1960, 802A; on Floor 2 1893, 287H): their angles were cut short and stood off the beam's web.  They lie against it now.
2. **806A, 806B:** the filler under 1730's bottom flange at 605 was missing; 806B's plate has the skew edge 6-AB1-312.1 draws, its bolt had stood 0.66" from the edge.
3. **Tubes 67 and 68** ended 1" short of the edge box: a box's face is its web, 1" inside the flanges' edges.
4. **803B's end plate** (tube 66) was missing on all four floors, and its web bolts are 3" apart as 6-AB1-309 draws them, the upper two shared with the tube's plate.
5. **The middle bay's casing at 504 and 505** (2913 / 2948) stopped at the webs of the beams beside the opening and left a corner 4" x 3 1/2" open next to each column, on all four floors: it runs to the columns now.  On the south, at 1004 and 1005, the casings are flush and there was no gap.

The joints that look unusual were read again and are as drawn: 451's welded tube ends at the closed box, 382A without bolts, 20-AB-16's Det. B and C, 795 under its beam on Floor 5, 813C's cut bracket on Floor 4.

## Left on purpose

- **1978's end** at x 40.33, z 23.5 on Floors 3, 4 and 6: one angle's outstanding leg is cut short by 2934's splice plate and has no bolts through the girder; the other angle has its three.
- **Slots 5/16" wide and 6" long in the slab** at 705, 706, 804 and 805, and at 504 / 505 on Floors 4 and 6: the upright leg of the beam's top clip, its edge level with the slab; the slab is cast round it (RULES 125).
- **Ledges of the slab at a bare beam's top flange** in an opening's edge: RULES 144.
- The backing walls stand 1 1/2" off the wide faces of the 500 and 1000 columns, the casings of the 600 and 900 lines 1/2" to 2" off the plates, as on Floor 2.
- One strip of 0.8 sq in a floor, the seat angle of 1729 and its casing's end, in one plane: inside the 0.1" joint at column 803, not to be seen.
- Bolts of 206A, 247F and 372A through hollow boxes, with the gap inside the box: as drawn.
