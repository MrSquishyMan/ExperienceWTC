# Floor 2 (the Plaza Level, El 332): the concrete (v2.10.3)

Sheets: **SCA-14 rev 2** (the core), **SCA-15 rev 3** (the floor).  Book 8 (`Book8 FULL.pdf`): 8-AB3-2.1 – 2.4 p205 – 208 (casings), 3.1 – 3.3 p209 – 211, 17.1 – 17.3 p247 – 249 (the express shafts' channels and piers), 18 p250 (the conduit
casings), 47.1 – 47.10 p280 – 289 (Floor 2's own sections), 53 p295 (805), 54 (sleeves), 55.1 / 55.2 p296 / 297 (construction joints: no shape of their own).
Built by `tools/plans/f2_concrete.py` → `data/tower_a/f2_concrete.json` → `src/building/concrete.ts` (`buildConcrete(w, 'F2')`).  E and S strings below; x = 103.583 − E, z = S − 103.583 with the sheet's south positive.

## Levels

- **Core, (±0): El 332'-0", 7" thick**, its underside 331'-5", 1/2" under the typical steel's top (331'-5 1/2").
- **Floor, (−2 1/2): El 331'-9 1/2", 4 1/2" thick**, the same underside.  The finish (2 1/2") is architecture: not built.  Lightweight.
- **Inside the doors of the east wall** (224 – 227, 233 – 236; 47.7 N-N): (−4 1/2) from the wall to 8'-0" in, 7 1/2" thick to 3'-0", then 4 1/2"; the beams there cased to 9'-6" in.  Two curved door openings in each.  Between them (227 – 233; P-P): (−4 1/2) to 2'-6".
- **The studs of the balcony's edge beams stand out of the slab:** SA-10 has 7100 – 7106 and 7186 – 7219 at (−5), Book 5 gives them 3/4" x 3" studs, 47.10 W-W has 2 1/2" of concrete on their flange, so the heads stand 1/2" out of it, in the
  height of the finish (A-AB-252 section A draws it: 2 1/2" of fill and carpet over the slab, the flange 5" under El 332).  The same inside the doors, 1", where the slab goes down to (−4 1/2).  All three readings are plain, and they do not go together.
  **Shortened since v2.10.10 (the user):** where a head would stand out, the stud ends 1/2" under the slab's top: 2" long on the edge beams (220), 1.1" in the 1" recess along the edge (76), 1 1/2" inside the doors (29); ASSUMED (`stud_check.py`, `shorten`).

## The core's openings (E x S)

- Express shafts: "169'-11"" – "107'-5"" and "99'-9"" – "37'-3"", by "141'-3 1/2"" – "127'-7 1/2"" and "79'-6 1/2"" – "65'-10 1/2"".
- **Between the express shafts and the 500 / 1000 lines there is no slab** (17.1 – 17.3): only the 6 1/2" concrete behind the channels, El 328'-10" to 331'-7 1/2" (2" over the channel).
- Hoistways, "126'-8 1/2"" – "96'-7 1/2"": 169'-11" – 162'-8"; 151'-5" – 136'-5" (8" divider, its east edge 143'-7"); 124'-7" – 117'-5"; 89'-2" – 82'-0"; 70'-9" – 55'-9" (divider at 62'-11"); 44'-6" – 37'-3".
- FE 50: 116'-8" – 107'-5", "116'-2"" – "97'-1"".  705 / 706 (Stair 3): 99'-11" – 90'-0" (the west edge has no string here: as Floor 1's and the stair's wall; v2.10.3 had 99'-9"), "121'-2 1/2"" – "108'-2 1/2"".  805: 92'-2" – 90'-0", "101'-3 1/2"" – "96'-11 1/2"", curbs 4" x 4" on three sides (8-AB3-53).
- 504 / 505: 106'-6" – 100'-8", "141'-3 1/2"" – "138'-5 1/2""; by 605: 102'-1" – 100'-8", "129'-2"" – "127'-7 1/2""; 1004 / 1005: 106'-6" – 100'-8", "70'-8"" – "65'-10 1/2"".
- Air shafts 161'-7 1/2" – 153'-9 1/2" and 53'-4 1/2" – 45'-6 1/2", "118'-3"" – "115'-8""; the small ones by 607, 804, 902, 1863, 1931 as in the script.  Four sleeves east of 1890, 1'-9" long, 5 1/2" apart from "98'-6 1/2"".
- **The west and east end walls, L-L (47.5):** from the shaft out an 11" strip on the beam, a 1'-4" slot, 4 1/2" at (±0), 1'-3 1/2" at (−2 1/2), an 8" slot; the slots' lengths from the plan.
- **The ledges under the plaza's stairs** (47.2 - 47.4), their level ends beside 124 and 336 at (-6 1/2), 1'-6" deep: `f2_ledge.py`, read in `stairs.md` (v2.10.4).
- **Q-Q (47.7):** at 504 – 505 and 1004 – 1005 an upstand 10" wide, 11" over El 332, round the raised beam.

## Casings (3" under the steel in the core, 8-AB3-2.1 note 1)

- The 600 line (1921 – 1926) and the 900 line (1927 – 1932), 11" wide, their full length; 1866; the hoistways' dividers 1864 / 1871 / 1881 / 1882 / 1876 (D-D: 2" over the steel, no floor on them), 1869 (K-K); 1906 (as D-D: ASSUMED).  Sills at (−1 1/2) at 1889 and at
  1930 between 905 and 906.
- **Bare:** the middle bay's beams (the double lines at E ~107 and ~100'-9" are the slab's bars), the hoistways' 18WF45s, 1894, 1903, 1889, the diagonals, the end walls' beams.
- On the floor only the doors' beams: 7147, 7148, 7149, 7158, 7160, 7162, to 9'-6" in.

## The shafts' concrete up to Floor 3

- **Piers** (17.1 / 17.2): 8" x 1'-7", behind the outer channel, from El 328'-10" up; built to the joint at **343'-10"** (17.1).  Six on the north, six on the south.
- **Conduit casings** at 505 (east side) and 1004 (west side) (18): 10" wide past the column, to 331'-7 1/2" and on to 343'-10".

## The edge at the outer wall

- **East 201 – 259, north 124 – 159, south 336 – 301 (47.1 B-B):** the slots between the columns ("6'-4"" typical, 1'-10" off the column lines; every other bay's own figures from the plan are in the script), a lip over the spandrel (−4) stepping
  to (−4 3/4) 8" out and pitched to (−5 1/2) at its edge, 2'-9 1/2" (north, south) or 3'-3 1/2" (east) out; 4 1/2" of concrete down the web's outside to the bottom flange.  A hip where two lips meet at the NE and SE corners.
- **West wall, north 101 – 124, south 336 – 359 (47.5, Detail J):** the slab's own edge only, on to the columns; nothing outside (the stairs along the wall are there: v2.10.4).
- **Corners (47.8 R, S-S):** the slab's edge 1'-7 3/8" off the spandrel's web, a 6" curb on the corner spandrel to 6" over El 332.  47.9 U is the opposite hand.
- The concrete is cast against the columns' steel as on Floor 1 (ASSUMED: no joint filler is drawn).

## The balcony's edge (47.10 W-W)

- Face of concrete: arcs of R 352'-8 3/4" (north and south, crown "185'-10 1/4""), R 21'-0 1/2" at the corners and R 80'-2 1/2" to the core's corners.  From 1'-0" behind the edge beam out the underside is at (−9 1/2); the last 8" of the top at (−3 1/2), under the railing.
- The escalators' opening: its north edge is stepped at the escalators' centre line and 7126 passes under it askew, so a strip of its flange is bare there; no studs on it (v2.10.7).  8'-8" wide to the north, 11'-7" wide between 7139 and 7140.

## Put right with it

- **The corner spandrel's 3/4" plates (1-A2-41 A-A, 8-AB3-47.8 S-S):** 4" wide on the **outside** of the web, their ends cut 6" inside the column lines; inside, a 3/4" stiffener in the corner between the web and each column.  They were 3" wide on the inside (Floor 2 and El 350'-3").

## Not built

- The Teflon pad (47.8 T-T) and the wall V-V belong to the plaza contract's steel, which is not in the model.  The construction joints of 55.1 / 55.2.
