# Tower B — perimeter columns below Floor 1 and the PATH trusses (Drawing Book 1, section 1-B2), read v2.0.16

Everything here is transcribed in `tools/plans/towerb_columns.py`, which writes `data/tower_b/columns.json` and checks itself.

## Orientation
Tower B's frame is Tower A's turned a quarter: wall 100 faces **west** (101 at its south end), 200 **north** (201 west end),
300 **east** (301 north end), 400 **south** (401 east end). Evidence: the 11 columns the schedules give no lower piece
(142, 145, 230, 233, 245, 251, 315, 318, 409, 427, 430) are exactly the 11 positions the site plan 242.dxf leaves out; the other
73 land on DXF columns to 0.05 ft. The trusses then sit where two tunnels cross the tower: an east–west one through the north
half (walls 100 / 300, columns at s 30–60), a north–south one near the middle (walls 200 / 400, s −20 … 20), plus the wall-200 /
wall-400 trusses further along (s 40–80 / −80 … −60).

## Column schedules (1-B2-2 .. 5): lower piece El 240.67 – 287, upper 287 – 318 unless noted
| wall 100 | wall 200 | wall 300 | wall 400 |
|---|---|---|---|
| 101 1025 / 8003 | 201 1024 / 8023 | 301 1002 / 8003 | 401 1001 / 8023 |
| 103 2009, 106 2013, 109 2016 | 203 2004, 206 / 209 2005, 212 2006 | 303 2009, 306 2013, 309 2016 | 403 2004 |
| 112 – 124 2017, 127 2018 | 215 2007, 218 2011, 221 2010, 224 2008 | 312 4017 / 4017 (det 83) | 406 3005 (det 95) / 2005 |
| 130 – 136 2019 | 227 3208 (85) / 2008 | 315, 318 — / 2021 from 309.17 (181, 182) | 409 — / 2011 from 283.17 (98) |
| 139 4119 to **290** (78) / 2019 | 230, 233 — / 2015 from 283.25 (89, 90) | 321 4017 / 4017 (84) | 412 3006 (97) / 2006 |
| 142, 145 — / 2020 from 299.54 (81, 82) | 236 3208 (87) / 2008, 239 2010 | 324 2017, 327 2018 | 415 2007, 418 2011, 421 2010 |
| 148 4017 to **290** (79) / 2017 | 242 2022 / 3311 (91) | 330 – 339 2019, 342 2018 | 424 3208 (85) / 2008 |
| 151 2016, 154 2013, 157 2009 | 245 — / 2014 from 309.25 (93) | 345, 348 2017, 351 2016 | 427, 430 — / 2015 from 283.25 (89, 90) |
| 159 1002 / 8003 | 248 3012 (94) / 3106 (92) | 354 2013, 357 2009 | 433 3208 (86) / 2008, 436 2008, 439 2010 |
| | 251 — / 2011 from 283.17 (98) | 359 1002 / 8003 | 442 2011, 445 2007, 448 2006, 451 / 454 2005 |
| | 254 3005 (96) / 2005, 257 2004, 259 1001 / 8023 | | 457 2004, 459 1001 / 8023 |
(Same type both pieces unless two are given; the bracket is the detail that ends PL3 / PL4 or carries the column.)

## Types
- 1-B2-19 (T1 sides / T2 faces, in): 1001 1⅛ / ¾, 1002 1⅜ / ¾, 1024 1³⁄₁₆ / ¹³⁄₁₆, 1025 1½ / ¹³⁄₁₆; 8003 1⅜ / ¾ (T1A 1¾, T2A ⅝),
  8023 1⅛ / ¾ (T1A 1⁷⁄₁₆, T2A ⅝); 2004 2¼ / 1, 2005 2⅜ / 1, 2006 2⅝ / 1⅛, 2007 3¼ / 1⅜, 2008 3⅜ / 1⅜, 2009 3⅜ / 1½, 2010 3½ / 1½,
  2011 3⅝ / 1½, 2013 4¼ / 1⅞, 2014 4¼ / 2½, 2015 4½ / 2½, 2016 4¾ / 2¼, 2017 5 / 2¾, 2018 5 / 2⅞, 2019 5 / 3, 2020 6 / 5,
  2021 6 / 5⅜, 2022 4 / 3¾.
- 1-B2-24 (T1, T2, PL3 T3 × W3, PL4 T4 × W4): 3005 2⅜, 1, 1¾ × 28; 3006 2⅝, 1⅛, 1¾ × 28; 3106 2⅝, 1⅛, 2 × 28; 3208 3⅜, 1⅜, 4½ × 28;
  3311 3⅝, 1½, 2¼ × 28; 3012 4, 2⅜, 1¾ × 28; 4017 5, 2¾, 5 × 29, 2¼ × 18; 4119 5, 3, 5 × 29, 2½ × 18.
- 1-B2-25 / 26: the 2'-8" × 2'-3" box with PL3 on the outside of each face plate (centred) and, type 4000, PL4 on the outside of each
  side plate (centred). PL3 / PL4 run from the piece's bottom to the "detail top of PL3 or 4". **ASSUMED:** to the top of the bottom
  chord at that node (the details show the node, not a dimension).

## Bearing plates under the carried columns (1-B2-93, 96, 97, 99)
81 / 82 PL 42 × 10 × 3'-1" Fy 36 (142, 145) · 181 PL 42 × 8 × 3'-1" Fy 55 (315) · 182 the same Fy 42 (318) · 89 / 90 PL 36 × 7 × 2'-11"
Fy 42 (230, 233, 427, 430) · 93 PL 38 × 7 × 2'-11" (245) · 98 PL 40 × 6 × 2'-7" (251, 409). Along the wall × thickness × across;
the column's bottom (schedule) is the plate's top. Details 81 / 181 also show a plate "same thickness and yield stress as the truss
diagonal" between the diagonal and the bearing plate: not built yet.

## Truss schedule (1-B2-18): length workpoint to workpoint, type, PL1 width × thickness (Fy), PL2 16 × t, details left / right
| member | length | type | PL1 | PL2 | dets |
|---|---|---|---|---|---|
| T101B | 10'-0" | T71 | 24 × 4 (42) | 1½ | 81 82 |
| T102B / T105B | 18'-9 9⁄16" | T30 | 42 × 5 (42 / 50) | 2 | 78 81 / 82 79 |
| T103B / T104B | 16'-8 3⁄16" | T80 | 15 × ¾ | ¾ | 81 80 / 80 82 |
| T106B | 30'-0" | T20 | 28 × 5 | 1½ | 78 79 |
| T201B | 10'-0" | T70 | 16 × 3½ (50) | ¾ | 89 90 |
| T202B / T205B | 22'-9 11⁄16" | T40 | 36 × 4 | ¾ | 85 89 / 90 87 |
| T203B / T204B | 21'-1 3⁄16" | T90 | 15 × ¾ | ¾ | 89 88 / 88 90 |
| T206B | 30'-0" | T20 | 21 × 4 | 1¼ | 85 87 |
| T211B / T212B | 13'-3 7⁄16" | T50 | 42 × 4 | 2 | 91 93 / 93 92 |
| T213B | 20'-0" | T11 | 30 × 4 | 2 | 91 92 |
| T221B / T222B | 22'-10 5⁄8" | T60 | 32 × 2 (50) | ¾ | 94 98 / 98 96 |
| T223B | 20'-0" | T10 | 13 × 2 | ¾ | 94 96 |
| T301B | 10'-0" | T71 | 24 × 4¾ (45) | 1½ | 181 182 |
| T302B / T305B | 18'-9 9⁄16" | T30 | 40 × 5 | 2 | 83 181 / 182 84 |
| T303B / T304B | 16'-8 3⁄16" | T80 | 15 × ¾ | ¾ | 181 80 / 80 182 |
| T306B | 30'-0" | T20 | 28 × 5 | 1⅝ | 83 84 |
| T401B / T402B, T403B | as T221B .. T223B | | | | 95 98 / 98 97, 95 97 |
| T411B .. T416B | as T201B .. T206B (T411B PL1 16 × 4, T412B / T415B Fy 45) | | | | 89 90, 85 89, 89 88, 88 90, 90 86, 85 86 |

## Truss type T (1-B2-68)
Section: 2'-3" overall (the columns' depth), PL1 the two face plates (width = the member's depth in the wall's plane), PL2 the web in
two halves, each from one face plate past the centre, lapped 2½" (slotted holes, friction bolts A325: T10 16-¾", T11 13-¾", T20 26-⅞",
T30 16-1", T40 18-¾", T50 12-¾", T60 20-¾", T70 6-¾", T71 6-⅞", T80 13-¾", T90 16-¾"). Elevations: web taper 3" / 9¼" / 3" at the bolt
group ends; T70 / 71 / 80 / 90 have their workpoints on the face plates. **Built:** PL1 and the two web halves; the taper and bolts not yet.

## Geometry (worked out, ASSUMED where noted)
Columns 10'-0" apart, V apexes midway. Upper workpoint line = the bearing plates' underside (detail 93: the diagonals' centre lines
meet there). Rise from the schedule's lengths; every diagonal of a truss agrees to under 1/8".
| truss | carries | plates' underside | rise | lower line | Tower A's strut level near it |
|---|---|---|---|---|---|
| wall 100 T101–106 | 142, 145 | 298.708 | 15.916 | 282.792 | E 282.667 (+1½") |
| wall 300 T301–306 | 315, 318 | 308.500 | 15.916 | 292.584 | D 292.958 (−4½") |
| wall 200 T201–206, wall 400 T411–416 | 230 / 233, 427 / 430 | 282.667 | 20.498 | 262.169 | X 262.083 (+1") |
| wall 200 T211–213 | 245 | 308.667 | 8.748 | 299.919 | detail 91 "El 300" |
| wall 200 T221–223, wall 400 T401–403 | 251, 409 | 282.667 | 20.585 | 262.082 | X 262.083 |
Ends: chords at the column faces (weld 1; at the 4000 columns the plates within PL4's 18" stop at PL4's face); diagonals at the column
face and on the bottom chord's top (details 78, 83, 85, 87, 91, 94 .. 97), under the bearing plate and against each other / the top
chord at the column centre line (81, 89, 93, 98, 181), the V on the chord (80, 88); the top chords' tops under the plates.

## Not read / not built yet
1-B2-9 .. 17 (spandrels, struts, bracing schedules) and 1-B2-58 .. 67 (strut types D / E / F / H, bracing G): Tower B's exterior-wall
struts and bracing (SB-125 .. 128 draw G braces all round and struts at each level, some framing into the truss nodes, e.g. detail 95 / 96
"bracing"); 1-B2-6 .. 8 (columns above). The core (3-B1, 3-B3) next round.
