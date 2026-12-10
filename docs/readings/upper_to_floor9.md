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
- B (2-AB2-4, 5): the Floor 9 spandrel PL B4 1 3/8" — on the INSIDE (corrected v2.0.23, below). Hand holes, backing bars,
  welds, bolts: not modelled.
- Corner panels (2-AB2-17 .. 22): columns 1 / 3 (x01 / previous wall's x59) carried up at 1'-6 3/4" × 1'-8 1/2" with D1 / D2,
  C1 / C2, B1 .. B3 of 2-AB2-22; column 2 on the chamfer 1'-10" × 6" (PL1 2 1/2", PL2 / PL3 3/4"), down to Level D in panels
  100 / 300, Level B only in 200 / 400 (2-AB2-17); chamfer spandrels TE4 3/4" (6'-0", 1'-0" over El 363), TD4 1 1/2", TB4 1 3/8"
  with 4" stiffeners 2" in. The corner columns' exact shape per level (c-c .. n-n) is simplified (ASSUMED).

## v2.0.23 corrections (the user: tridents flipped, spandrels on the interior face; upper bow ties per their own sheets;
## x01 – x03 a plain spandrel; corner column 2 too wide)

Which side is outside, Book 2. The corner sections (2-AB2-18 c-c .. f-f, 2-AB2-20 j-j, k-k) draw the two walls' reference lines
meeting at the TOP of the sheet: that apex is the building's corner, so the chamfer below it and everything on the far side of the
lines is inside. The tree stub's 6 1/2" side (2-AB2-4 d-d), where B4 lies, is that far side: **the Floor 9 spandrel B4 is on the
inside face.** v2.0.21 had it outside. Now: B4 1 3/8" from 6 1/2" to 7 7/8" inside; the stub 7" outside / 6 1/2" inside with B2
the outside face and B3 the inside one (on B4's line); in the band the outside face B2 slopes from the Level C face (7 7/8") to
7" (2-AB2-4 a-a: bend lines at both ends) — modelled, no longer ASSUMED vertical. D (2-AB2-9) is symmetric (D4 on the reference
line, D7 / D8 6 3/4" each side) and C tapers symmetrically, so neither changes.

El 350'-3" spandrel, sheet by sheet (Book 1):
- 1-A2-25 (5000, x01 / x59): no bow tie. 2'-8" to the splice, a plain box 3'-2" high (1'-7" each side of El 350'-3"); inner PL5
  straight 1'-1 1/2" inside the reference line, outer PL5 bent at the column edge (1-A2-58 "detail at columns 101, 159, 201 …")
  from the column's 7" face out to 9 5/8" at the splice.
- 1-A2-28 (6000, x03 / x57): the corner side (4'-0") is the same plain box, its outer face from 1'-1 1/2" to 9 5/8" at the splice
  — the two make one straight slope from column to column. The other side (5'-0") is a bow tie.
- 1-A2-31 (7016, 7217, 7318, 7419) and 1-A2-32 (7005 .. 7013): bow ties both sides, 5'-0" to each splice. Plan: from 2'-3" at
  the column (bent at its edges, R = 5 t5, 1-A2-58) to 1'-0" (6" each side) 8 1/2" short of the splice, then straight.
- 1-A2-59 (PL5 developed): 1'-8" each side at the column's edge (1'-4" from its centre) to 1'-1" at the splice on an 11'-9 3/4"
  radius whose centre is over the splice line (the edge is level at the splice, kinked at the column). v2.0.21 had the arc the
  other way round (level at the column).
- Sections c-c: PL6 (T6) top and bottom set between the PL5s (½" fillet welds "typ. top & bot."; set ½" under their edges:
  ASSUMED). A 1" stiffener PL (Fy 36) 8 1/2" from each splice (where 1-A2-58 bends the plate at the splice end).
- Splices: 1-A2-38 (A11 – A13, the bow ties): 2 PL 1'-2 1/2" × 1" × 2'-2", 32 A490 bolts; 1-A2-39 (A14, the plain spandrels):
  PL 1'-2 1/2" × 1" × 3'-2" on the sloping outer face and 1'-2 1/2" × 3/4" × 3'-2" (Fy 50) inside, 48 bolts; 1-A2-40 (B11 – B13,
  the Floor 2 spandrel): 2 PL 1'-4" × 1" × 3'-8", 44 bolts (placed centred in the 4'-6" depth: ASSUMED). Bolts not modelled.
- The Floor 2 spandrel (1-A2-26 5000, 1-A2-29 6000, 1-A2-33 7000): PL8 2" on the reference line, 4'-6" deep, 6" under El 332,
  PL9 1'-0" flanges — as built in v2.0.21, the same on every type; only the splice plates are new.

Corners:
- Book 1 1-A2-41 section A-A: the chamfer plate meets the 5000 columns' faces 4 3/4" inside the reference lines (not at their
  inner corners); sections a-a: Floor 2 a 1" plate 4'-8" deep, El 350 a 1 1/2" plate 3'-2" deep (v2.0.21 read 1/2"), each with
  3/4" plates. (Sections B-B, C-C of 1-A2-42, 43 refer to elevations SA-125 .. 128 for the plates between the spandrels: not in
  the books we have.)
- Book 2: TD4 meets the columns' faces 5" inside the reference lines (2-AB2-20 j-j, k-k); TE4 taken the same (ASSUMED); TB4 on
  the walls' B4 line, continuing them round the corner (2-AB2-18 e-e). All mitred to the column faces now.
- Corner columns 1 / 3: Level D 1'-6 3/4" × (7" + 1'-1 1/2"); Level C the inside face tapering to 7 3/8" (2-AB2-19 g-g); Level B
  the outside face kept at 7" (p-p), the sides narrowing to 1'-2" as the tree columns (ASSUMED), B6 3/4" (Fy 60) diaphragm (18
  section 2-2); the stub 1'-2" × 1'-1 1/2" with PL B5 3/8" at its top (19 p-p).
- Column 2 (2-AB2-19 h-h, b-b, q-q, r-r): 6" deep overall, on the chamfer's inside; PL1 2 1/2" sides 1'-10" over (h-h) up to
  the top of Floor 9's spandrel and 1'-4" (b-b) above it; PL2 / PL3 3/4" running 1 1/2" past the sides; in the B band B4 takes
  PL3's place (r-r); 3/4" diaphragms at the band's top and bottom, 3/8" at the top. v2.0.21 had it 7 1/2" deep at 1'-10" all the
  way. Panels 100 / 300: its foot 1'-8" over Level D's bottom (measured off 2-AB2-17: ASSUMED), closed with a 3/4" plate
  (ASSUMED); 200 / 400: the B band and stub only (1'-4" in the band: ASSUMED from the elevation).
