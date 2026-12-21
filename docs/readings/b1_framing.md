# B1 framing (Service Level, El 294) — readings (v2.8.1, connections v2.8.2)

Generator `tools/plans/b1_framing.py` → `data/tower_a/b1_framing.json` (built by `src/building/framing.ts`, `buildFraming(w, 'B1')`).  Book 5 rows: `tools/plans/b1_book5.py`.
The engine that turns a line and its two ends into a placed member is now its own file, **`tools/plans/place.py`** (it was copied from level to level): the levels above use it.
Sources, page maps and the open readings: `docs/readings/b1_sources.md`.

## Conventions

- **SA-7 rev 5**: numbers, sizes, strings; x = 103.583 − E-string, z = 103.583 − S-string.  Typical top of steel **El 293'-8"**; "(+4)" El 294'-4"; "(-5)", "(-6)", "(-7)".
- Shapes from Book 5 (RULES 110).  Book 5's left end is the west one, or the south one.  Every end was compared with its row: a "K" connection lands on a beam, 101 / 102 / 759 - 761 on a
  column, a splice on a splice: no mismatch in 321 members.
- Ends new on B1: **254B / C** (the two beams beside a column: webs cut back 9" each side of its centre line, flanges run on to 6", the box beam between them); **359A** (2561, 2575: cut to stand on the 24I79.9's top
  flange); **294A / 331A** (the 700 line stops beside the box beams); the flanges **cut back 1/4" clear** of 702, 703, 706 and 707 where the 700 line runs past them (6-AB1-27.3: "cut top &
  bottom flange where required to clear column"); 472G / L (the (+4) beams coped under their girder's top flange; the L ends' upper part 9" off the girder's web line,
  a piece of 8WF31 in its place, 19-A-910); 2559's left end: its flanges cut to 3/4" off the web for 1'-6" (19-A-901).

## Members (321; 195 numbers)

- **North band** wall → "176'-2"": 5612, 5611, 5626, 5629, 5627, 5625, 5626, 5630, 5626, 5625, 5627, 5629, 5626, 5625, 5626, 5629, 5628, 5823 ("24'-3""), 5716 ("13'-5""); 5629 at 148 and 5628 at 151
  carry the pumps: PL 10 x 3/8 x 20'-0" under them (type 400).  The 1100 row 5621, 5824, 5820, 5622, 5822.
- **North middle** 5794, 5793, 5792, 5787 – 5790, 7267, 7268, 5782 – 5786; the 500 row 5600 / 5607 (12WF120).  **South middle** 5794, 5793, 5825 – 5831, 7269 – 7271; the 1000 row 5600 / 5712; the
  1200 row 5621, 5824, 5373.  **South band** 5605, 5606, 5609, 5613 – 5620.
- **West** 5594 – 5597, 5601 – 5604; **east** 5623, 5624, 5598, 5557 – 5559, 5608 (5557 at 215 skewed: its west end 4'-0" north of 215's line).
- **The sunken bay in the east** "(-5)": 5579, 5544 ×4, 5218, 5711, 5832, 5833; 5932 and 5374 have no level written: the typical -4".
- **Core:** the outer lines "146'-10"" / "60'-4"", the west / east lines "170'-9 1/2"" / "36'-4 1/2"", the inner lines "141'-8 1/4"" / "65'-5 3/4"" (16B31); the 600 line "127'-2"" in **24I79.9**; the 700 line
  "106'-11 1/4"" in 12WF120; the 800 line; the 900 line; their north-south beams; the box beams 90 – 93, 3105, 3110, 3135, 3138; the (+4) beams 2561 – 2575 (18WF64 / 70 / 85).
- **The pipe shaft between 503 and 504** (20-AB-3): two 18[42.7 (-6), their webs' backs on "145'-6"" and "142'-10"", flanges away from each other, into a beam at "110'-8""; three L 3 x 2 x 5/16 under them.
- **No posts** on this level.  The pump platform's three 8WF31 (-1'-6") come with the platform.

## Beam openings (6" through the webs, centred 6" under the top, for the floor's pipes)

| Type (5-AB2) | Beams | Holes |
|---|---|---|
| 415 | 5782 – 5786, 7268 | 10 @ 1'-0", the last at Dim. A from the north support |
| 416 | 5825 – 5828, 5833, 7269 – 7271 | 5 @ 1'-0", the first at Dim. A from the south support |
| 417 | 5820 | 5 @ 1'-0", the last 1'-0" from column 1105 |
| 470 | 7267 | 5 @ 10", then five slots 6" high, 1'-0" to 1'-6" long, 8 1/2" down; PL 10 x 3/8 on the top flange, L 6 x 4 x 3/8 each side of the web over the slots |

## Drawn off their own strings (built on the strings, RULES 111)

The sheet was registered on 120 columns (quadratic, rms 0.12 ft) and every member measured against the line it draws: all within 0.4 ft but these.

| Member | String | The sheet draws it |
|---|---|---|
| 5332 ×2 between 124 and 130 | "201'-1"" | 1'-3" further north |
| 5332 between 254 and 257 | "8'-7"" | 1'-4" further west |
| 5544 ×3 | "12'-4"" | 10" further west |
| 2969 | "124'-0"" | 1'-0" further south |
| 110 | "120'-1"" | 1'-4" further west (as on B2) |
| 5332 by 3154; 3119; the 5332s on "6'-3"" | "68'-5""; "116'-6 1/2"" | 5" – 7" |

5332 on "203'-9"" could not be measured.  20-AB-3's steel is a detail sheet's: SA-7 only sketches it.

## Assumed

- 4901 and 4904 on 904's and 906's centre lines (no string), as drawn.  3138 on "128'-3"", 903's line (1003's own is "128'-4"").
- Type 470's two angles: the 6" leg level on the slots' top edge.  20-AB-3's three bracing angles evenly spaced (the sheet: at most 5'-0", clear of the piping).

# B1's connections (v2.8.2)

Every one of the 642 ends has its Book 6 detail: `tools/plans/connections.py`, `conn_b2.py` and, for the ones new on B1, **`tools/plans/conn_b1.py`** (its docstring lists them with their
sheets; pages in `b1_sources.md`).  2,630 plates and angle legs, 4,706 bolts (after v2.8.5's check, below; the pump platform has 60 of its own).  The welds are named in each part's note (no weld bead is modelled inside the floors, as on B5 - B2).

## How the new ones were read

- **254B / C** (6-AB1-59 / 59.1): PL Q 1/2 across both 16B31s top and bottom, the box beam between them on the same plates, PL S in the column's recess, PL R beside the box, PL P under
  the column's side plates.  Section a-a: only the webs are cut back 9"; the flanges reach 6".
- **The 700 line at 702, 703, 706 and 707** (294A, 331A, 337A): one seat across the column's end under the box or the 12WF31 and the 12WF120 beside it, a fill under the shallower one,
  stiffeners under the column's side plates.  At 703 the column's face is 1 3/4" off 3102's line: its three bolts on that side stand beside the others (ASSUMED).
- **359A**: 3139 and 2560 on their seats at the column's side; 2561 / 2575 (18WF) cut to stand on their top flange.
- **205A / B, 220G, 307D, 310C**: B2's "beam passing the column" with their own sizes.  **370G**: 370F with a plate on top.
- **409A** (the 24I79.9's splices): 24 bolts, as 19-A-901 draws them.  **472G / L**: 2L 8 x 8 x 1/2, 1" bolts; L with a 1/2" plate on the cut's edge and the 8WF31 piece (19-A-910).
- **The wall's ends** 759, 760A / B, 761A / B, 771B: plates and angles welded to the column or the spandrel; 5557 skewed: its plate lies along its web.
- **20-AB-16 Det. A / B** (35K): the pipe shaft's three members; **20-AB-3 Det. C** "Reinforce support": L 6 x 4 x 3/8 x 1'-0" on 3131's web at 504's side.
- **SA-6 V-V** (SA-7 sends there): L 3 x 2 x 5/16 each side of the (+4) beams' webs, 8" under their top, held clear of the connections (32 lengths).

## Bolts shared by two connections

- Where a 472G and a 450 come to one 24I79.9's web from its two sides closer than their bolts' heads allow, the two bolts are one 1" bolt through both legs (RULES 114); the same for
  3141's 26.5K beside the box beam 91.  17 bolts slid 1/4" to 2" along their own plate, clear of what stands beside them; none left out.

## Assumed in the connections

- 220G's top angle 6" long; 370G's 5 1/2"; Det. A / B's angle sizes ("standard AISC connections"); the lengths not dimensioned are scaled and say so in the part's note.
- 5634's south end is scheduled 54.1K, more than an 8B13's web takes: built with two of its three rows of 7/8" (the angles 0'-5 1/2" long).
- 3120 at 703: its line runs 2" inside the column's corner: seat and top plate moved in along the face to stay on it.  464 (3135) as 450.  247F on 3105's 12" box: the plate from the seat to 1/8"
  under the floor.
- Not built: V-V's 3/4" holes for the slab's bars.

## Every joint checked one by one (v2.8.5)

All 642 ends looked at alone, from above and from below, and every bolt measured (`tools/plans/bolt_check.ts`: what its head and nut stand on, its plies, its edges; `tools/plans/leg_check.py`:
every leg without a bolt).  Found and put right:

- **23 framed ends had no bolts through the girder** (17.4K, 54.1K, 70.7K on 5621, 5824, 5794 ...): two girders of one number stand on one line and the generator measured the end against the first,
  "past the girder's end".  Each end now takes the girder it stands on.  B2 (26 ends), B3 (24) and B5 (17) had the same fault, cured in v2.8.7.
- 1" and 7/8" bolts at least 1" from an edge where the drawing leaves them the choice; a bolt shared by two ends' legs in the middle of their lap; 364B's second line 2 1/2" on.
- 5557's angles and plate bent along its skewed web, their bolts square to it (they stood across it).
- 337A: 3134's bolts 2 1/2" apart, clear of the 12WF120's web.
- **Fills (ASSUMED, twelve):** where a shallower beam shares a seat or a splice plate with a deeper one, the gap is closed by a fill as wide as its flange; Book 6 shows shims there without a size.
- Left, as the details give them: 1/16" a side at the 445A / 435A web plates; 208E .72", 26.5K at 3141 .72", 359A .78", 111N .81" to an edge; one 1" bolt of 2568's 472G .63" from the 450's leg.

# B1's pump platform (v2.8.4)

`src/building/pump_platform.ts`, from **6-AB2-30** (plan) and **6-AB2-31** (sections A-A, B-B), the user's two sheets, and **19-A-911** (Book 19, a revision after fabrication, 8-15-68).

- 7'-0" x 18'-0" in SCA-10's opening (1" clear all round), "41'-6"" - "34'-6"", "196'-8"" - "178'-8"".  Three 8WF31 on "196'-4"", "187'-8"", "179'-0""; 8[11.5 along both sides, and two 1'-0" each side of the
  pumps' line, 4'-0" from "41'-6"".  Ends: one L 3 1/2 x 3 x 5/16 with 2 - 7/8" bolts at the side channels, L 3 x 3 x 5/16 x 0'-6" both sides of the inner channels' webs, welded.
- It rests on isolators on three hung 8WF31, tops 1'-6" under El 294' (SA-7's "(-1'-6)"), each on 4 - 7/8" bolts under 5629's and 5628's bottom flanges; 3/8" stiffeners 8" in from the platform's edges.
- Pump seats L 6 x 4 x 3/8, four pumps from 1'-6" at 5'-0".  19-A-911, "revise both ends as shown": at the first and the last pump 6 1/2" + 6 1/2", the outer seat a 7/16" plate welded to the end 8WF31.
- Grating: "1 1/2" Grip Strut grating, 14 ga. galv.", its top El 294'-0".  The pump room's slab beside it is "(-2)", so it stands 2" over the bare slab (A-A-16: a membrane and filler bring the finish
  floor up to it; not built, as on B2).
- **ASSUMED:** the isolators' make ("see Plumbing Dwgs.": only their 1'-5" outline is drawn): two housed springs between two plates; the fills between the hung beams and the flanges (drawn dashed, no size);
  the grating's openings over the seats ("see approved pump shop dwgs.") and its planks' widths, about 9 1/2".  The pumps are not built.

# B1's railings (v2.8.4)

A-A-16's "3'-0" high guard rail over" the 8" curbs: the north-west and south-west A.C. shafts, along the wall and down their east side, on the curbs' middle; 1 1/2" pipe as on B2 - B6, unpainted in the plenums.
The SE shaft's curb has no rail on the sheet.  The third one, round the iron stair by 1109, went with the stair (the user, v2.8.2).

# Splice 445A and the shared fills (v2.8.8)

- **445A** (6-AB2-92 read again): PL 3 x 3/4 x 2'-2" "top & bottom" are drawn over the top flanges and **under** the bottom ones; the bottom ones had been laid inside (a guess from B3, whose splices were taken as standing on a seat).
  All 16 of B1's (and B2's 16, B3's 8) are as drawn now, the shallower beam filled to them.  On a 12WF50 the plates stand on the flange's own 5" gauge.
- The fills are one shared step (`connections.fills`): also between a plate and the lower of two top flanges.  63 on B1.  3142's 217A top clip has its two bolts (it had none).
- The one place where a casing ended on its steel's end (3134 at 805) is closed, 2" over it (`tools/plans/casing_ends.py`).
