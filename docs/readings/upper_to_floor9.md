# Both towers, Floor 1 to Floor 9: core rows "3 1" .. "9 7", the exterior wall El 318 – 363, the trees (v2.0.21)

Transcribed in `tools/plans/upper.py` → `data/upper.json`; built by `src/building/upper_wall.ts` (exterior) and the core builder
in `src/building/tower_a_columns.ts` (both towers).

## Core columns, Drawing Book 3 (3-A1-2 .. 48 = PDF pp. 5 .. 52; 3-B1-2 .. 48 = pp. 55 .. 101)
- Rows above Floor 1: "3 1" (El 313 – 347), "5 3" (347 – 370), "7 5" (370 – 393), "9 7" (393 – 417): splices 3'-0" over Floors 1,
  3, 5, 7 and 9 (310, 344, 367, 390, 414). On every one of the 94 sheets rows "7 5", "5 3" and "3 1" are the same; "9 7" is lighter.
- Every box row checked W1 + 2·T2 = B (asserted in the tool).
- Rolled / covered types: 702, 707, 802, 806 "9 7" type 215 = 14WF730 + PL T1 × 16" on each flange (T1 2-9/16, 2-1/4, 2-3/16,
  1-13/16); 805 "9 7" type 214 = 14WF426 + PL 1-7/8 × 15; 704 rows "3 1" .. "7 5" 14WF455, "9 7" 14WF287; 705 "9 7" 14WF287.
  The cover plates' place on the flanges is not drawn: centred (ASSUMED). 14WF730 / 426 / 287 dimensions: W14 equivalents
  (ASSUMED until read off the AISC 1966 pages).
- Type changes at the "9 7" row: 501 / 508 / 1001 / 1008 567 → 463 (one PL3); 1003 / 1006 463 → 354.
- 507B / 1007B: their "3 1" row starts on the truss (det A1): one piece El 310 – 347. 707B / 806B: "1 296" (A3) then "3 1".
- Where a rolled piece stands on a box (702, 705, 707, 802, 805, 806 at El 393) a 1" plate closes the box (ASSUMED); a 1" cap at
  El 417 (ASSUMED; the column carries on). The old 1-ft "1 inch" cap at El 313 was a bug (fixed).

## Exterior wall El 318 – 363, Drawing Book 1 (1-A2-7, 8 / 1-B2-7, 8; types 1-A2-23 / 1-B2-27)
One piece per column. Types by column x01, x03, x06 .. x57, x59:
- A wall 100 = 300: 5003 6009 7013 7016 7217×5 7318 7419×4 7318 7217×2 7016 7013 6009 5003.
- A wall 200: 5022 6004 7005 7005 7006 7006 7011 7010 7008×5 7010 7011 7028 7027 7026 7026 6025 5023.
- A wall 400: 5024 6025 7005 7005 7006 7007 7011 7010 7008×5 7010 7011 7007 7006 7005 7005 6004 5022.
- B wall 100: as A but 103 / 157 6024, 142 / 145 7020; wall 200: 215 7007, 230 / 233 7115, 245 7114, 248 7006, 251 7011, 254 7005,
  257 6004, 259 5022; wall 300: 315 / 318 7021, 359 5023; wall 400: 401 / 459 5001, 403 6004, 409 7011, 427 / 430 7115,
  442 7028, 445 7027, 448 7026, 451 / 454 7025.
- Plates T1 / T2 / T5 .. T10 per type in the tool (T8 = T9 = 2" throughout). Fabricator revisions (the ◆ rows) taken.
- Geometry: 6000 / 7000 2'-8" × 2'-3"; 5000 1'-6 3/4" × 1'-8 1/2" (7" outside the reference line), as the 8000 below.
- Floor 2 spandrel (1-A2-26, 29, 33): PL8 (2") on the reference line, top 6" under El 332, 4'-6" deep, PL9 1'-0" × 2" flanges;
  inside the column T10 diaphragms and a PL8 piece.
- El 350'-3" spandrel (1-A2-25, 28, 31, 32, 58, 59): PL5 3'-4" high across the column, bent at its edges (bend radius 5 × t5 not
  modelled: a sharp mitre), tapering in plan to 1'-0" deep 8 1/2" short of the splice and in elevation (radius 11'-9 3/4") to
  2'-2" at the splice; splices 5'-0" from a 7000, 4'-0" from a 6000 on its corner side, 2'-8" from a 5000. PL6 top and bottom
  (laid over PL5's edges: ASSUMED; section c-c sets them between). Inside the column T7 diaphragms 1'-4 1/2" from the centre;
  PL1 notched to PL5 (detail 1). The 1" stiffeners 8 1/2" from the splice are inside the closed box: not built.
- Corners (1-A2-41 section A-A): Floor 2 a 1" chamfer plate 4'-8" deep (its top 5" under El 332 ASSUMED) with 3/4" plates;
  El 350 a 1/2" plate 3'-2" with 3/4" plates 2 1/2" in; from inner corner to inner corner as at Floor 1.

## The trees, Drawing Book 2 (2-A1-2 .. 13, 2-B1-2 .. 13 schedules; 2-AB2-2 .. 22)
Levels (2-AB2-2, Section A-A): F 363 – 372'-4" (9'-4"), E – 383'-8" (11'-4"), D – 391'-2" (7'-6"; Floor 7 1'-2" under its top),
C – 408'-7 1/2" (17'-5 1/2"), B – 415'-1 1/2" (6'-6"; Floor 9 1'-1 1/2" under its top) + the 3'-10" stubs to the splice at
418'-11 1/2". Totals check: the corner panel elevation (2-AB2-17) adds to 55'-11 1/2".
- Panels x03 .. x57 (19 per wall), three columns at 3'-4". Each column's B and C types have the same number (B06 / C06 …); the D
  type is the panel's; E and F share the number except Tower B 142 / 145 (F20), 230 / 233 / 427 / 430 (F15), 245 (F14),
  251 / 409 (F11), 315 / 318 (F21). Walls 300 = 100, 400 = 200 (same types; Fy differ).
- F (2-AB2-16): box 2'-8" × 2'-3", F1 sides, F2 faces.
- E (2-AB2-12 .. 15): E2 faces a trapezoid 2'-8" → 8'-2 3/4"; the forks 4'-9" deep: 1'-0" straight down the outer prong's
  inner edge, then 14'-2" radius to a 3" round 3" off the middle prong; E1 (to E4) / E5 (above) along the slopes; E8 bottom,
  E4 at dim A; above E4 + dim B the prong sides E6 / E7 and the web E3 on the reference line. Plates and dims A / B 2-AB2-14.
- D (2-AB2-8, 9): boxes 1'-6 3/4" × 2'-3"; the Floor 7 spandrel PL D4 1 1/2" on the reference line, splice to splice, through the
  boxes; flanges D7 / D8 1'-1 1/2" wide (thickness ASSUMED 3/4" / 1": the schedules give TD7 1/2 .. 3/4, TD8 5/8 .. 1 per panel).
- C (2-AB2-7): boxes 1'-6 3/4" wide, depth 2'-3" tapering to 1'-3 3/4" (7 7/8" each side) at the top.
- B (2-AB2-4, 5): the Floor 9 spandrel PL B4 1 3/8" on the outside (6 1/2" to 7 7/8" outside the reference line); the columns
  narrowing behind it from 1'-6 3/4" to 1'-2"; B6 diaphragm over C; stubs 1'-2" × 1'-1 1/2" (7" in, 6 1/2" out). Hand holes,
  backing bars, welds, bolts: not modelled. Inside face kept vertical (the drawing slopes it 7/8": ASSUMED).
- Corner panels (2-AB2-17 .. 22): columns 1 / 3 (x01 / previous wall's x59) carried up at 1'-6 3/4" × 1'-8 1/2" with D1 / D2,
  C1 / C2, B1 .. B3 of 2-AB2-22; column 2 on the chamfer 1'-10" × 6" (PL1 2 1/2", PL2 / PL3 3/4"), down to Level D in panels
  100 / 300, Level B only in 200 / 400 (2-AB2-17); chamfer spandrels TE4 3/4" (6'-0", 1'-0" over El 363), TD4 1 1/2", TB4 1 3/8"
  with 4" stiffeners 2" in. The corner columns' exact shape per level (c-c .. n-n) is simplified (ASSUMED).
