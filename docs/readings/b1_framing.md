# B1 framing (Service Level, El 294) — readings (v2.8.1)

Generator `tools/plans/b1_framing.py` → `data/tower_a/b1_framing.json` (built by `src/building/framing.ts`, `buildFraming(w, 'B1')`).  Book 5 rows: `tools/plans/b1_book5.py`.
The engine that turns a line and its two ends into a placed member is now its own file, **`tools/plans/place.py`** (it was copied from level to level): the levels above use it.
Sources, page maps and the open readings: `docs/readings/b1_sources.md`.

## Conventions

- **SA-7 rev 5**: numbers, sizes, strings; x = 103.583 − E-string, z = 103.583 − S-string.  Typical top of steel **El 293'-8"**; "(+4)" El 294'-4"; "(-5)", "(-6)", "(-7)".
- Shapes from Book 5 (RULES 110).  Book 5's left end is the west one, or the south one.  Every end was compared with its row: a "K" connection lands on a beam, 101 / 102 / 759 - 761 on a
  column, a splice on a splice: no mismatch in 321 members.
- Ends new on B1: **254B / C** (the two beams beside a column stop 9" each side of its centre line, the box beam between them); **359A** (2561, 2575: cut to stand on the 24I79.9's top
  flange); **294A / 331A** (the 700 line stops beside the box beams); the flanges **cut back 1/4" clear** of 702, 703, 706 and 707 where the 700 line runs past them (6-AB1-27.3: "cut top &
  bottom flange where required to clear column"); 472G / L (the (+4) beams coped under their girder's top flange).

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
- 5634's south end is scheduled 54.1K, more than an 8B13's web takes: its hardware is settled with the connections (v2.8.2).
- **3136 ×2** and the 4862 between them touch nothing but their connections: their four (370D at 504 / 505, 350C at 604 / 605) are built with the steel.
