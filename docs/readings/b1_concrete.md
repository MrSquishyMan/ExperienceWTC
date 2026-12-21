# B1 (service level, El 294'-0") — the concrete (v2.8.3)

Generator: `tools/plans/b1_concrete.py` (-> `data/tower_a/b1_concrete.json`, built by `src/building/concrete.ts` 'B1'), B2's method (`docs/readings/b2_concrete.md`).
Drawn over the scans with `--check DIR` (`chk_core.png`, `chk_floor.png`): every opening, thickness step and curb on its line.

## Sheets read

- **SCA-9 rev 3** (the core, 1/4"; affine fit on 24 columns, rms 4 px = 1.9"), **SCA-10 rev 3** (the floor, 1/8"; 111 columns, rms 1.5 px = 1.4").  Note: 4 1/2" unless shown; beams encased (8-AB1-5).
- **Book 8:** 8-AB4-13.1 - 13.8 (the sections at El 294), 8-AB3-2 / 3-3 / 3-4 (the core's edges, the box beams' strips, the depressions), 8-AB1-6 (the 3" and 18" pieces by the shafts).
- **A-A-16 rev 24** (the floor plan; 85 columns, rms 2.8 px) for the curbs and the pump room; **6-AB2-30 / 31** (the user's two sheets) for the pump platform's opening.

## What is built

- **The slab**, top El 294'-0": 4 1/2"; 6" along the corridor through the core, in the bays between 3141 and 3122 and between 3121 and 3125, and south of "152'-2"" to the core.
- **The conduit banks**, 14 1/2" (13.3 F-F, G-G; 13.4 H-H, J-J, K-K), their south or north edges on SCA-10's strings, bay by bay; two diagonals turn the north bank through 5782 and 5786.  At the
  east wall (13.7 R-R) the underside falls 1'-1 1/2" over 2'-8" and runs level, 2'-4" under the floor, below the struts to the wall.
- **The "(-2)" areas** (8-AB3-4: the slab whole 2" down, the high side as deep for 1'-6"): the pump room, and the core's two toilet rooms "81'-6"" - "71'-3"", "55'-3"" - "45'-0"" to "111'-11"".
- **The 8" sill strips**, 2" down, along FE 50's two hoistways, 3151, 3149 and 3150.
- **The openings**, each edge on its string (the JSON's `openings`); beside a core column 3" off its face.
- **Casings** as B2 (RULES 127, 139); along the shafts their faces stand on the same strings as on B2 (RULES 128).
- **The band over the wall** (13.1, 13.2): 11" on the plaza side to 1'-9" outside the exterior column line, 4 1/2" on the tower side to 1'-7" inside it, solid between the struts' face plates down to their
  webs; it stops on the corner columns at all four corners.
- **The curbs** (A-A-16, SCA-10): 8" high: the NW and SW A.C. shafts, along the wall (5 1/2", the lip to the columns' faces) and on their east side (8" wide, "174'-2"" to
  "173'-6"", as B2's), the SE shaft's west and south sides (6" wide), and the pump room's door by 215 (8" wide, up to El (+8")); 4" in the electric sub-station's west doorway.  The rails over them: v2.8.4.

## Every casing checked one by one (v2.8.5)

Each casing looked at from below and from above on sheets coloured by elevation (every step over 3/16" drawn as a line).  Put right, by RULES 127 ("beam casings run whole"):

- a run of beams spliced end to end takes one pair of faces and one soffit, the wider's and the deeper's (up to 2" apart): the core's four long lines had 1" side steps at 3126, 3160, 3163 and 3166, 2" at 3112
  and 3157, soffit steps of 1.3" at 3136 / 3122, 3164 / 2986 / 3165 and 3141 / 3110;
- where a deep casing meets a shallower one at a column (5828 / 5218 at 1008), the deep one runs past the column to the shallow casings' far face, not to its middle;
- (v2.8.6) the same at the core's four corners, where 3139, 2560 (24I79.9), 3147 and 2541 (16WF45) end beside 601, 608, 901 and 908 under the line that passes the column: their casing ran only to the
  steel's own end, which lay open in its end face; it runs on to that line's far face;
- 4864's soffit across the corridor whole; the slab closed over the pipe shaft beam's end at the north-east corner column; the pump room's sunk edge on 5716's casing face (a 2" lip of 1 1/2" stood beside it).

Right as they stand: the lines at x -10 (12WF53 both, a class 1.3" shallower than their neighbours); the narrow slots beside 601 and 608 (detail 359A's 3/8" plates stand through the slab and fill them).

## Not built, on purpose

- **The iron stair by 1109**, from B1 down to B2's pump room (A-A-14, A-A-16), its well "183'-2"" to "176'-2"" and the two curbs round it: the stair was removed (the user, v2.8.2: "ignore that
  opening").  The pump room's slab runs through.
- **Casings on** the box beams and the small beams across the open elevator shafts (RULES 132), 20-AB-3's pipe supports, and the 16 (+4) beams 2561 - 2575 and 2546: SCA-9 draws no casing lines along
  them; section V-V (SA-6) is the one of B2's pits, the 4 1/2" slab on its angles.
- Fireproofing on the columns, block walls (RULES 122); the machines' pads (SCA-9 note 7).

## Read or assumed (B1 reviewed by the user, good, 2026-12-21)

1. The (+4) beams bare under a 4 1/2" slab (above).  8-AB4-13.8's T-T / U-U, an 8" slab round them, is cut on neither of Tower A's sheets.
2. The curb round the SE shaft (between 254 and 257): the figure before "HIGH CONC. CURB" is smudged; 8" as the others.
3. The strips on the NW, SW and NE corners' chamfers: 6" wide, scaled, as B2's.
4. The 4" curb in the sub-station's doorway by 1103: its place scaled.
5. The small opening south of 5597 (1'-4" x 2'-0"): 6'-4" in from the wall's line, 8" off the beam.
