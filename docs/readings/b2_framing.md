# B2 framing (Sub-Level 1, El 284) — readings (v2.6.3)

Generator `tools/plans/b2_framing.py` → `data/tower_a/b2_framing.json` (built by `src/building/framing.ts`, `buildFraming(w, 'B2')`).
Book 5 rows read on the page images: `tools/plans/b2_book5.py` (the 2600s carried from `b3_book5.py`).  Page map: `docs/readings/b2_sources.md`.

## Sources and conventions

- **SA-6 rev 5** (scan, 199 dpi), "Framing Plan Sub-Level 1 (Elev. 284)": numbers, sizes, offsets, strings; typical top of steel 4" below
  the reference line → **El 283'-8"**.  "(-2'-8)" = El 281'-4" (the nine pits' 30WF108s); "(-3'-4)" = El 280'-8" (the 12WF27s across their
  outer ends, 2602); "(-6)" 110; "(-7)" 3120.  No "(+4)" on this sheet.
- Strings: x = 103.583 − E-string, z = 103.583 − S-string.  The scan was registered on 118 columns (quadratic, rms 0.26 ft), only to tie
  strings to lines.  Every member was then measured against its drawn line: after the sheet's own steady offset (0.22 / 0.34 ft) all lie
  within 0.6 ft except those listed under "Drawn off their own strings".
- Ends: column face, girder web (with copes), beside a column, as B3; new: **325A** (the pit beams run 10" past the column's corner, the
  flanges on the column's side cut to 1/4" off it over 10 1/4"); **312A** (hung under the 16WF45, to its far flange edge); **265A** (1/2" off
  the box beam's side, ASSUMED gap); **350C** (two beams butt on the column's centre line, 1/4" each side, ASSUMED); splices (445A, 401B,
  435A) as a common end at the string.

## Members (322; 158 numbers)

- **Floor:** north band wall → "176'-2"" on the wall columns' lines (5658 / 5659 / 5660 / 5934 / 5935; 5714, 5388, 5713 on "24'-3"", 5388 on
  "13'-5""); the 1100 row 5669 / 5668 / 5375; north middle 5661 – 5665, 5936, 5937, 5948; 5666 / 5667 (12WF120) and 5655 / 5344 on the 500 and 1000
  rows; west 5938 / 5939, east 5671 / 5670 (12WF79); south middle 5648 – 5652, 5946; the 1200 row "31'-0"" 5654 / 5947; south band 5645 – 5647, 5945;
  corner members 5635 – 5644, 5653, 5640, 5940 – 5944; headers 5332.
- **Core:** the west / east lines "170'-9 1/2"" / "36'-4 1/2"" (2604 – 2608, 2635, 2637, 2638) and the outer lines "146'-10"" / "60'-4"" (2675 – 2680, 4909)
  beside the columns, spliced on the 3'-0" / 3'-9 1/2" strings; the 600 line "127'-2"" 4887 – 4892, the 900 line "80'-0"" 2669 – 2674, 4907; the 700 row;
  the 800 line "95'-11 1/2""; their north-south beams.
- **The nine elevator pits** (five north, four south): 30WF108 3928, 3930, 3932, 3940 (type 469) / 3917, 3918, 3919 at (-2'-8"); 3916 ×5 on "134'-5 1/2""
  and 597 ×4 on "72'-8 1/2"" between them; 12WF27 4877 – 4881 on "141'-7 3/4"", 4882, 4883, 4885, 4886 on "65'-6 1/4"" at (-3'-4").
- **Pipe shafts** (the user, v2.6.0): 20-A-1's three 8[8.5 at 503, 20-A-2's two 10WF21 at 1003 into 110 (-6"); no post.

## Readings settled against Book 5

"2547" is **2647** (12WF27), "2582" is **2552** (8B13): Book 5's shapes are the ones SA-6 draws.  SA-6 writes "5645" on 327's line, but that
member lands on column 1205 and 5645's north end is a beam-to-beam connection: built as **5647**, the same 12WF58.

## Drawn off their own strings (built on the strings, RULES 111)

| Member | String | The sheet draws it |
|---|---|---|
| 597 ×4 | "72'-8 1/2"" | about 1'-0" further south |
| 110 | "120'-1"" | about 1'-9" further west (SCA-7's 8" strip is centred on the string) |
| 8B15 between 5658 and 5714 | "199'-2"" | about 1'-3" further north |
| 5332 between 5939 and 5938 | "203'-7"" | about 1'-1" further east |

## Assumed

- 2629 north of 2643 has no string: on the 4897 in line with it, "81'-8"".  1811 on 904's centre line (no string), as drawn.
- 2602's west flange edge on the shaft's edge "164'-8"" (SCA-8; SA-6 does not draw it).
- 435A's splices 8" past the north-south lines, as 436A on B3.
- The dashed "178'-9"" between 1107 and 5714: no member found for it; not built.

## Not touching anything yet (v2.6.4 gives them their seats and hangers)

3919 ×4 with their cross beams, 2628 / 3986.  `steel_check.ts` with RX ':b2:': overlaps 0.
