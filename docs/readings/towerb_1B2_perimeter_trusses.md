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

---

# v2.0.17 — the rest of Tower B's exterior wall: struts, spandrels, bracing; the trusses as members of it

All in `tools/plans/towerb_extwall_data.py` (schedules transcribed) and `tools/plans/towerb_extwall.py` (geometry, joints, checks).

## The user's corrections (v2.0.16 review)
- The truss face plates sit on the **outside of the columns** like Tower A's struts and braces (one unit across the columns),
  webs only between the column faces. Done for every member of the wall.
- Tower B's other perimeter bracing (struts, braces, spandrels) was missing. Now built from 1-B2-9 .. 17.

## Schedules (1-B2-9 notes; 10 / 12 / 14 / 16 spandrels and struts; 11 / 13 / 15 / 17 bracing)
Length = centre line to centre line of column, or workpoint to workpoint; members shown from inside the tower looking out (left =
lower column number); connection details left / right; weld 1 columns. Placement read from SB-125 .. 128 and the detail numbers;
**every one of the 241 struts and braces' set-out lengths agrees with its scheduled length to under 1/4"** (the tool checks it).
- Levels (Tower A's workpoints): H 241.333, X 262.083, E 282.667, D 292.958; L1 = 251.708, L2 = 272.375 (the El 253 / 274 nodes of the
  corner zigzags and the crossings under the trusses, details 52 .. 57).
- Per wall: C (Floor 1 spandrel, 5 pieces), D, E, F (at X), H struts in pieces between the columns the schedule names; around the
  trusses the struts stop at the truss nodes, E struts run into the upper nodes (E204B, E205B, E207B, E208B, E402B, E403B, E405B,
  E406B), E-type struts span the X level under the trusses (E106B, E211B, E212B, E310B, E410B, E411B; E13 / E22 / E33 types), D21 /
  D11 struts slope up / down to the truss nodes (D105B, D106B, D302B, D303B), and E209B / E210B / E308B / E309B run under the
  bearing plates at Floor 1.
- Bracing: the X / long-arm pattern as Tower A's, G11 V's between E and D, corner zigzags between the corner column and its neighbour
  (G#51B .. G#55B, nodes at D / L2 / L1 on the corner column, E / X / H on the next: 101-103, 201-203, 357-359, 401-403, 457-459;
  257-259 short), crossings under the trusses (G121B / G122B / G123B, G317B / G318B / G319B, G221B .. G223B), V's round 239 / 257.
- The bracing fixes the trusses' lower workpoints: E 282.667 (wall 100), X 262.083 (walls 200 / 400), El 300.0 under 245 (G212B, G224B:
  12'-2 3/4" from D), El 292.248 on wall 300 (G310B, G311B 13'-10 3/16" from E; D302B / D303B 10'-0 5/16" from D). The upper
  workpoints then follow from the diagonals' lengths, within 4" of the bearing plates' underside (the diagonals are cut there).

## Types
D 1'-6" deep, PL1 1 1/2", PL2 3/4" (1-B2-58 / 59); E 1'-0" (E12 1'-4"), PL1 1 1/2" (E13 / E22 / E33 1 1/4"), PL2 3/4" (60 / 61);
F two tees 1'-0" x 1 1/4" with 4" x 3/4" stems (62 / 63); H 1'-0", PL1 1 1/2", PL2 3/4" (64 / 65); G 1'-6", PL1 by type (G11 / G21
1 1/4, G13 / G23 / G33 1 1/2, G14 / G24 / G34 1 5/8, G22 / G32 1 3/8, G25 1 3/4, G27 2, G28 2 1/8), PL2 3/4" (66 / 67); webs in two
halves lapped 2 1/2" past the centre, 3" short of the column, 9 1/4" taper (all typical plans).
Spandrel C (55 .. 57): 5'-0", PL1 1" (C46 1 1/4"), flanges 5" x 1 3/8" (C11 / C21 / C41 / C411 / C413) or 6" x 1 1/4" (C45 .. C459;
C46 6" x 1 1/2") 3" in from the edges; pipe sleeves (100 .. 102): C455 at 124 + 5', C456 at 212 / 436 + 5', C459 233 + 3'-4" / 6'-8",
C411 301 + 3'-4" (20"), 303 + 3'-4" (20"), + 6'-8" (24"), 306 + 5' (24"), C457 330 / 333 + 3'-4" / 6'-8", C458 351 + 3'-4" / 6'-8",
C413 412 .. 418 + 3'-4" / 6'-8" and 421 + 5', C452 427 + 3'-4" / 6'-8" and 433 + 5'; 18" O.D. unless noted; centres 2'-6" or 2'-10"
below the top as drawn. Not built: C46's insert plates at 142 / 145 (section d-d), the spandrel splice plates B11 .. B16 (1-B2-50).
Corners (51 .. 53): as Tower A's (sizes "see elev.", illegible on the scans: Tower A's channels and 5'-0" Floor 1 plate ASSUMED).

## Joints (1-B2-69 .. 99): the rules the tool applies — see its header for the detail numbers behind each.
Cover-plate columns (PL3 / PL4): the struts and braces stop at the column's side (weld 3 interrupted, 60, 61, 69 .. 74, 99, 100);
PL3 runs to the underside of the truss chord at the node, where the truss's face plates take over the column's face.
X crossings: the through diagonal per detail (17 / 20 / 52 / 57 / 59 rising, 18 / 19 / 56 / 58 falling; read off the details' drawn
edges at low resolution, ASSUMED where faint).
