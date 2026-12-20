# B2 (sub-level 1, El 284'-0") — the concrete and the nine elevator pits (v2.6.5)

Generator: `tools/plans/b2_concrete.py` (-> `data/tower_a/b2_concrete.json`, built by `src/building/concrete.ts` 'B2'), B3's method
(docs/readings/b3_concrete.md).  Drawn over the scans with `--check` (work/b2c/chk_core.png, chk_floor.png): every opening, thickness step and pit wall on its line.

## Sheets read

- **SCA-7 rev 2** (the core, 1/4"; affine fit on 39 columns, rms 2.9 px = 1.4"), **SCA-8 rev 2** (the floor, 1/8"; 44 columns, rms 1.8 px).  Beams encased unless shown.
- **Book 8:** 8-AB4-12.1 - 12.7 (p358 - 364, the sections at El 284), 8-AB3-4.1 - 4.5 (p212 - 216, depressions), 8-AB1-5 (casings), 8-AB3-2.1 note 1 (3" soffits in the core),
  8-AB1-7 (the 3" x 4 1/2" strips by the pits' columns), 8-AB1-8 (curbs).  **A-A-14 rev 18** (the floor plan) for the pump room, the ramps and the NE corner.

## What is built

- **The slab**, top El 284'-0", 34,800 sq ft: 4 1/2" 14,750, 5" 15,110, 6" 2,320, 8" 600, 12" 170, 16" 190, 18" 700 (the corridor through the core, stepping 16 / 12 / 8 / 6"
  every 4'-0" outside it north and south: U-U), 6 1/2" / 7" 980 beside the "(-2)" area.
- **The "(-2)" area** (A-A-14's pump room), "43'-1"" to "6'-3"", "197'-2"" to "175'-9"", and north to the wall east of "13'-3"": the slab 2" down whole, the high side as deep for
  1'-6" (A-A, H-H, J-J).
- **58 openings**, each edge on its string (the JSON's `openings`).  A string within 3/4" of the casing it is drawn on is read to the casing's face, so the edge is one plane.
- **Casings** as B3 (RULES 127); along the pits their faces stand on the pits' strings ("146'-2"", "61'-0"", "127'-7 1/2"", "79'-6 1/2"", "170'-0"", "37'-2""), so the walls run
  straight down from them; round the box beams 4" either side (F-F).
- **The nine pits** (C-C, D-D, E-E, F-F, G-G, S-S): floor top 3'-0" down, 4 1/2"; 8" walls from the casings' undersides to the floor's underside; 8" dividers to El 284; 12WF27s
  cased under the floor, 30WF108s bare, 4" of them over it; shafts through the floors 3" off the columns, the floor kept round five beam ends as drawn; 508's chain of duct slots.
  Nine stairs: 4'-9" of landing, 3'-2" run, five 7.2" risers, 1" nosings, the sloped slab 4 1/2", the 6" cheek wall from 3'-5" off the column.
- **3120**, between FE 49 / FE 50's hoistways: cased as the rest, 8" wide, 2" over the steel (v2.6.6; v2.6.5 had T-T's 6" wall, 1'-4" over the floor).
- **The band over the wall** (12.4 / 12.5): 11" on the plaza side to 1'-9", 10" on the tower side to 1'-7", seated on the wall's struts' face plates (El 283'-2"), the trough between the
  plates filled down to their webs (H-H); it stops on the corner columns at the NW, SW and SE (the slab to the chamfer between them), square and 7" in the NE.
- **The ramps**: 6" over 18'-0" ("181'-6"" to "199'-6""), 6'-4" wide to "100'-5""; in the passage along the north wall from "83'-8"" to "95'-2"", 6'-4" wide to "199'-4"".  The "(+6")" floor
  between them and the band over the wall from 104's line to 107's (R-R, the "(+6")" / "(0)" step SCA-8 draws).

## Not built, on purpose

- Fireproofing on the columns (the dividers' 2" at the column faces, 8-AB1-6 / 1-7): RULES 122.
- The plaza's slab outside the band.

## Read or assumed, for the user's review

1. The small A.C. shaft south of the NE stair ("22'-11"", 3'-0" wide): its north - south strings are smudged; 1'-5" deep as its twin at "52'-5"", from the 8B15's casing.
2. The strip on the NW corner's chamfer: 6" wide, scaled.
3. SCA-7 draws 1003's 8" strip (8B13 110) 2'-0" west of its own strings ("120'-5"", "119'-9"", "120'-1""); built on the strings, as the steel.
4. The corridor ramp's west side: 6'-4" from "100'-5""; the sheet draws it 6'-0" wide.

## The user's review (v2.6.6)

1. **Bare beams in the open elevator shafts** ("similar to how you did not encase the beam in the elev. 6 & 7 shafts, you should do the same for the shafts at FE48 and CE5, CE17 and
   PE16"; "at FE48 only the portion of the beam that runs along the opening is exposed, the beams around the pipe shaft are still encased"): 91 (16 / 17), 93 (6 / 7) and 2651 north of
   2649's strip (48 / CE 5).  B3's 91 and 93, in the same two shafts, are bare as well.
2. **FE 50 / 49:** no concrete wall; "on the arch plan it's just a CMU wall, so I would assume the beam encasement was typical".
3. **The 16 / 17 shaft's grating, stair and supports** (A-A-13, A-A-11): `data/tower_a/shaft_16_17.json` lists what is read, scaled and assumed.  Top of grating El 274'-0", the stair 70 deg (the note; the user, v2.6.8).  Searched
   and not found: the support beams' size (SA-5, Books 5, 6, 19, 20; 8-AB3-33 "Supports for grating" is the machine rooms').  8WF17 from the drawn width.
4. **The small A.C. shaft by the NE stair** (the user: "southern edge is at 197'-8"?"): strings grow northward, the 8B15 is at "197'-4"" and the shaft south of it; the string reads
   "197'-0"", the beam's casing face: the shaft's NORTH edge.  Its south edge has no legible string: 1'-5" deep as its twin.
5. **Curbs:** A-A-14 "8" high conc. curb with 3'-0" high guard rail over", 8" wide: NW "184'-2"" - "183'-6"" beside the big shaft and along 5332 to the wall; SW along 5637 and 5636 round
   the corner floor.  B3 (A-A-13): the outer edges of the A/C plenum shafts west of the core, from "187'-8"" to 501 / 1001.  The rest of B3's from A-A-12 in v2.6.7, 6" wide, with the rails.
6. **1003's strip:** left on its strings.
7. **The NW corner's strip:** 8-AB3-6.1 - 6.4 (WTCI-1063-L p20 - 23) are the local elevator machine rooms (floors 18 and up); the bubble is more likely 8-AB1-6, "typical at corner".  The
   nearest drawn corner is 8-AB3-47.8's Detail Plan R (Floor 2).  Neither sizes this strip: 6" as scaled.


## v2.6.9: tops at the floor, joints closed (the user)
3120 between the two hoistways is cased up to El 284 (5" lower before).  FE 50's 8" sill strip stays at "(-2")" (SCA-7), as on B3 and B4.  Top clips as B3's.
The pieces are in `tools/plans/joints.py` with the reason for each; found with `joint_check.py` (looking up) and `outline_check.py` (looking down).
