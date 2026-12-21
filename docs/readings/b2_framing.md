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

# B2's connections (v2.6.4)

Every scheduled end has its Book 6 detail: `tools/plans/connections.py` (the details B5 - B3 already use, plus 283L, 756B, 757A / B, 758, 235E, 370D / F) and
**`tools/plans/conn_b2.py`** (the details new on B2, read view by view; its docstring lists them, pages in `b2_sources.md`).  About 2,900 plates and angle legs, 4,867 bolts.

## How the new ones were read

- **The beams passing a column:** 205C / D / E at 502 / 503 / 506 / 507's kind (PL Q the column's width under the beam, a PL P under each side plate, bolts about the column's
  centre line; the splice 401B / 445A stands 3'-0" on); 220E / F / H the same at a beam's end with one P, under the side plate at that end; 307E at 905; **310D at 904 / 906
  from its alternate sheet** ("Use alt. for beam no. 857 col. 906 elev. 284' & beam no. 1811 col. 904"); 317A and 370D / F along the columns' sides; 350C two beams butting.
- **The pits:** 325A (seat beside the column's corner, top angle up its side, a stiffener in the web), 326A (the pit beam on the column's end plate; the 12WF27 beside it on its own
  small seat), 323A, 283P (8 - 1" in one line), 312A (the pit beam hung under the 16WF45 on a 3/8" plate and angles, held to the column by a piece of 27WF84), 44.2K (5 rows of 3/4")
  with 19-AB-912's two angles under it on every 3916 / 597.
- **The box beams:** 206A, 247E / F, 265A (one seat under the box and the 16B31 beside it), 372A.
- **287F / 208E:** the plates drawn across the girder and the two beams are built with their outline (scaled) and every scheduled bolt.
- **SA-6 V-V / 19-A-903:** L 3 x 2 x 5/16 both sides of every pit beam, 8" under its top, held clear of the connections; **Y-Y** by 508 ("41'-2"", "40'-0""); **type 469**: 3940's two
  stiffeners with their tabs.

## Assumed

- **514** (2602's hanger) is not in Book 6: its index goes 513, 515.  Built as 510C, the nearest (a piece of 8B13 hung under the girder, one angle).
- 220E's bolts (8 drawn, none scheduled): 3/4".  Outlines / lengths not dimensioned: scaled from the sheets and said so in each part's note.
- 372A's PL Q stands where the plan brings 3120 to 703: 3120 ends on Q's face, 1 1/4" off the column.
- 111E's seat is scheduled 0'-4" wide under a 12WF72: its 4 bolts at a 2 1/4" gage.
- Y-Y: the angles' backs on the strings, one clip angle at each place (the sheet's "2 L").
- Not built: the alternate 310's 5/16" web plates (no size given), V-V's 3/4" bar holes.

## Put right on the finished levels

- **283I's seat angle is 7/8"** (L7 x 4 x 7/8, read again at 400 dpi), built 3/8" before: B5 (5852, 5864), B3.
- **370A / C's seat stands at the end of the column the beam comes from** (6-AB1-177's elevation), with a top angle (2 bolts) at both ends; it had been built at the beam's own end: B3.
- **Top clips without bolts:** a 5 1/2" clip on a 10" or 12" flange had none (the beam's own gage is wider than the clip): 2 bolts each now (B3: 296 more bolts; B5: 9).
- 16B26 is 15.65" deep (the 1966 Manual), not 15.69": B5, B4.
- **The small shaft by 805** (the user's clip): "92'-2"", "90'-0"", "101'-3 1/2"", "96'-11 1/2"" = 2'-2" x 4'-4" on B5 (it was 6'-7" long); B4's, which its sheet only draws, on the same lines;
  B3's south edge had been misread 97'-1 1/2" (v2.6.1): SCA-5 reads 96'-11 1/2" too.  The same four edges on all three levels (RULES 128).

## The girder an end stands on (v2.8.7)

Two girders of one number stand on one line (5669, 5375, 5654): `connections.py` took the first, so the bolts of the ends on the second were judged "past the girder's end" and left out (found on B1, v2.8.5).
The end's own girder now, on every level.  **26 ends of 54.1K** (5934, 5659, 5713, 5664, 5662, 5651, 5645, 5646) got their 7/8" bolts: 84 at 13 places, most of them through the legs of two ends back to back.
Nothing else of B2 moved.  Every set drawn and looked at from both sides; `bolt_check.ts` has nothing to say of the 84.

## B1's finer rules on this level (v2.8.8)

- The 1966 Manual's least edge distances: 372 bolts moved, none lost; `bolt_check.ts` tells 2 near an edge (332 before), the top clip 217A.  39 fills; 445A as drawn (`b1_framing.md`).
- **Steel and concrete in one face (58 pairs in the open, now none), `tools/plans/casing_ends.py`:** 4887, 4892, 2669 and 2674 at the core's corners run on under the line that passes, as B1's four; the ends of the box beams 2627 and 2682, of 4889, 2672 and 2634
  and the pit's casing 4879 2" over the steel; the two casings of the box beams 1/4" wider past their plates; two slivers 1/100" wide in the pits' floor at 505 / 605 taken out.
