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
- Where a rolled piece stands on a box (702, 705, 707, 802, 805, 806 at El 393): the details 304 since v2.10.2a (`columns_below_floor1.md`), Tower B a 1" plate (ASSUMED); a 1" cap at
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
- El 350'-3" spandrel (1-A2-25, 28, 31, 32, 58, 59): PL5 3'-4" high across the column, bent at its edges (bend radius 5 × t5; a sharp mitre till v2.12.7,
  arcs in five chords since v2.12.8, the user), tapering in plan to 1'-0" deep 8 1/2" short of the splice and in elevation (radius 11'-9 3/4") to
  2'-2" at the splice; splices 5'-0" from a 7000, 4'-0" from a 6000 on its corner side, 2'-8" from a 5000. PL6 top and bottom
  (laid over PL5's edges: ASSUMED; section c-c sets them between). Inside the column T7 diaphragms 1'-4 1/2" from the centre;
  PL1 notched to PL5 (detail 1). The 1" stiffeners 8 1/2" from the splice are inside the closed box: not built.
- Corners (1-A2-41 section A-A): Floor 2 a 1" chamfer plate 4'-8" deep (its top 5" under El 332 ASSUMED) with 3/4" plates;
  El 350 a 1/2" plate 3'-2" with 3/4" plates 2 1/2" in; from inner corner to inner corner as at Floor 1.
  (v2.10.3: the 3/4" plates are 4" wide on the OUTSIDE, cut 6" inside the column lines, with a 3/4" stiffener inside at each end: section a-a, and 8-AB3-47.8 S-S; they had been built 3" wide inside.)

## The trees, Drawing Book 2 (2-A1-2 .. 13, 2-B1-2 .. 13 schedules; 2-AB2-2 .. 22)
Levels (2-AB2-2, Section A-A): F 363 – 372'-4" (9'-4"), E – 383'-8" (11'-4"), D – 391'-2" (7'-6"; Floor 7 1'-2" under its top),
C – 408'-7 1/2" (17'-5 1/2"), B – 415'-1 1/2" (6'-6"; Floor 9 1'-1 1/2" under its top) + the 3'-10" stubs to the splice at
418'-11 1/2". Totals check: the corner panel elevation (2-AB2-17) adds to 55'-11 1/2".
- Panels x03 .. x57 (19 per wall), three columns at 3'-4". Each column's B and C types have the same number (B06 / C06 …); the D
  type is the panel's; E and F share the number except Tower B 142 / 145 (F20), 230 / 233 / 427 / 430 (F15), 245 (F14),
  251 / 409 (F11), 315 / 318 (F21). Walls 300 = 100, 400 = 200 (same types; Fy differ).
- F (2-AB2-16): box 2'-8" × 2'-3", F1 sides, F2 faces.
- E (2-AB2-12 .. 15; read again v2.12.7): E2 faces a trapezoid 2'-8" → 8'-2 3/4"; each fork's outer edge is one 14'-2" radius, from the
  top (the prong's inner corner) to a 3" round centred 4'-9" down and 3" off the middle prong, so the slot is 5'-0" deep; the radius'
  centre is 8'-2 13/16" beyond the far column line and 1'-2" over the top (checked: it is tangent to the round within 1/32").  The 1'-0"
  at the top is a weld's length (2-AB2-13 note 1), not a straight stretch.  **Dim A goes to the top of the lower sides E1**, where E5
  and E6 begin; the diaphragm **E4's top is dim B under it** (detail 20); E7 begins 1" over E4; the web E3 stands on E4 (weld #8).
  Check: with A 6'-8 1/2", B 5 1/2" E4's top is 6'-3", 1" under the slot's bottom (6'-4").  E8 bottom.  Plates and dims A / B 2-AB2-14.
  (v2.0.21 - v2.12.6a had the 1'-0" straight, the slot 4'-9" deep, E4 at A and the prongs from A + B: up to 11" too high.)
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
  the Floor 2 spandrel): 2 PL 1'-4" × 1" × 3'-8", 44 bolts (centred in the 4'-6" depth: confirmed, v2.10.2a). Bolts: v2.10.2a, below.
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

## v2.0.29: the corner band, the corner posts, Book 2 gone through again

- **The corner B band (2-AB2-18 e-e):** the walls' B4 runs past the corner columns to the work point 10 1/2" from each column's
  centre on B4's inside face line (6 1/2" + 1 3/8" in), where the chamfer's TB4 takes it on: a mitre on the bisector of the wall
  and the chamfer, not a butt on the column's face. The chamfer plate's outer face therefore sits 0.27" in from the 5" line (it was
  on the columns' faces, 1 1/8" short of the work point each end — the "not far enough past the column" the user saw from outside).
  The Level B stiffeners on the chamfer end on B4's inside face (7 7/8" in).
- **Column 2 (the corner post, 2-AB2-17, SA-140 .. 143):** panels 100 / 300 have it from Level D to the top of the B band and no
  stub (2-AB2-22: no upper splice for column 2); panels 200 / 400 have it in the B band with the stub to the splice (upper splice
  detail 41). The SA elevations (left corner strips of each wall) show the posts alternating above Floor 9: on any floor the
  diagonal pair 100 / 300 or 200 / 400 has them, the other pair not; floor 10 is 200 / 400's. (For the rounds above Floor 9.)
- **Spandrel splices (2-AB2-23, 24):** B: 9" × 1/2" × 6'-4" PL each side of B4, 1" in from its top and bottom (first bolt 3" down),
  25 bolts at 3" (B11 – B13 differ only in bolt size); D: 16" × t × 7'-4" PL each side of D4, 1" in, 44 bolts at 4", t 1/2" (D11,
  D12), 5/8" (D13), 3/4" (D14). Splices 1'-8" off the outer columns of each panel (mid-way between panels). Corner panels' types
  from 2-AB2-22 (SCL / SCR; which end each is: corrected in v2.10.2a); the typical panels' from the 2-A1 / 2-B1 schedules: Tower A's read in v2.10.2a,
  Tower B's still D13 (5/8") ASSUMED. Bolts: v2.10.2a, below.
- **Column splices at the stubs' tops (2-AB2-25 .. 30):** 102 / 103 (the corner columns 1 / 3, 2-AB2-22 "upper splice"): butt PL
  1 3/8" (Fy 50) inside the box flush with the splice, bolted to the column above's through 4 holes; hand holes 6" wide, 3" radius
  ends 2" apart, 5" – 13" under the splice, "leave open" (on the inside face: ASSUMED). 41 (corner column 2, 200 / 400): butt PL
  3/4" (Fy 60) 1'-5 1/4" × 9" on the column (5/8" past its sides and outside face; the 3/8" plate of q-q put under it: ASSUMED).
  700 series (2-AB2-29, the series the typical schedules 2-A1 / 2-B1-2 .. 13 name): butt PL 5/8" inside the box, flush, the column
  above welded on back-up bars — used for the typical trees (the schedules' per-column choice not read: ASSUMED). v2.0.21 had a
  1" plate on top of the stubs (ASSUMED), now replaced. PL B5 of the corner stubs (2-AB2-19 p-p) is 4" under the top, not at it.
  501 (2-AB2-30, lower splices at El 363): butt PL 5/8" inside the closed boxes, not visible: not built.
- **Not built, for the floor rounds:** the floor truss seats on the tree columns (2-AB2-31 .. 36, details 70 – 99: seat plates,
  angles and stiffeners at each floor level; which detail goes on which column is in the 2-A1 / 2-B1 schedules and 2-AB2-22 for the
  corners' Levels B and D). They go in with the floor trusses they carry.
- Everything else in Book 2 (2-AB2-2 .. 22 and the SA / SB elevations) checked again against the model: as built in v2.0.21 – v2.0.23.

## v2.0.30: every plate's place in the sections (which plate runs past which)

The user (with 2-AB2-5 section b-b): the stubs were wrong. Every section of Book 2 read again at 400 dpi for which plates run the
full width or depth and which sit between them; Book 1's column types spot-checked the same way.
- **Level B stub (2-AB2-5 b-b, 2-AB2-4 a-a, c-c, d-d; corner 2-AB2-18 1-1):** the sides B1 run the full depth, 6 1/2" in to 7" out;
  the outside face B2 sits BETWEEN them with its inner face 4 1/2" out, so the sides stand 2 1/2" - B2 proud of it (a channel
  outside, not a closed face); the inside face B3 is on B4's line (6 1/2" in, its thickness outward) and 7/8" wider than the sides
  each way (1'-3 3/4"). v2.0.21 - 29 had a closed box with B2 on the 7" line, B3 inside the 6 1/2" line, the sides between.
- **Level B band (2-AB2-4 a-a, c-c, d-d; corner 2-AB2-18 2-2, 19 p-p):** the same arrangement: B1 from B4 to the outside edge (7 7/8"
  sloping to 7"; corner columns 7" throughout), B2 between them from flush with the edge at the band's bottom (it is C2 bent) to 4 1/2"
  + B2 at the top. B6 diaphragms at both ends, 1" in (the elevation's two "1"" dimensions; details 10, 11): v2.0.21 had one, flush.
- **Splices at the stubs' tops (2-AB2-4 a-a: "butt PL Fy 50 ksi" and the hand hole on the typical tree's elevation):** the typical trees
  use the 102 / 103 splice too (2-AB2-25: butt PL 1 3/8" Fy 50, hand holes 6" wide 5" - 13" under the splice), not the 700 series
  assumed in v2.0.29. The hand hole is drawn on the face that shows B3's 7/8" overhang: the inside.
- **Level C (2-AB2-7 plan):** the sides C1 run the full depth, the faces C2 between them (v2.0.21 had it the other way). The corner
  columns' Level C (2-AB2-19 g-g) is the other way round: the faces C2 the full width, C1 between — as built.
- **Level D (2-AB2-8 a-a):** the faces D2 the full width, D1 between (as built). Diaphragms D5 / D6 1" in from the top and bottom
  (2-AB2-10 details 7 - 9, 2-AB2-11 13 - 16; v2.0.21 had them flush). The spandrel flanges D7 / D8 only between the boxes (2-AB2-9
  b-b, c-c), 1" in from the top and bottom (details 11, 19); v2.0.21 also ran them from the outer columns to the splices.
- **Level E (2-AB2-12, 13):** the faces E2 the full width, the sides between (as built); E3 also runs inside the outer prongs, E5 to
  E6 (b-b, weld #5); E8 1" over the F / E joint (details 23, 24; was flush).
- **Level F (2-AB2-16 a-a):** F2 the full width, F1 between (as built).
- **Book 1 types 1000, 2000, 5000, 6000, 8000 (1-A2-19, 20, 22, 24, 27):** PL2 the full width, PL1 between (as built).

## v2.1.18: the Floor 9 band, two corrections (the user's friend, with 2-AB2-4 and 2-AB2-6 details weld #10 / #11)
- The outside face B2 does not slope back over the band: it stands at the stub's line (inner face 4 1/2" out) from the band's bottom,
  so the sides B1 stand proud of it at once (v2.0.23 - 2.1.17 had it bent from the Level C face over the 6'-6": a fading wedge).
  Typical and corner tree columns alike.
- Detail weld #10: B4 (1 3/8") is thicker than the stub's B3; under each stub B4's inside face is bevelled 1 : 3 up to B3's, flush on
  the box side, full-penetration weld. Built (3 x the thickness difference tall, the stub's 1'-3 3/4" wide). Detail weld #11 (B4 on
  C2, the bevel on the box side) is inside the column box: not built. The corner panels' B4 (mitred to the chamfer) not bevelled yet.
  The user will confirm whether the bevel repeats above Floor 9.

## v2.1.19: the band corrected again (the user, with the photo of detail weld #10)
- v2.1.18 read "the side plates extend past the front plate" backwards. The sides B1 stand proud of B2 from the band's bottom by the
  stub's 2 1/2" - B2 (so past the Level C face below, not flush with it), to 7" at the top; B2 slopes from the Level C face to the
  stub's line as v2.0.23 - 2.1.17 had it. Corner tree columns likewise (7" at the bottom).
- The bevel is 3" rise to 1" run: B3 is 3/8" (1" thinner than B4's 1 3/8"); v2.0.30 - 2.1.18 had B3 as B2, which made the bevel shallow.
- B4 is one plate from Level C up to the bevel's foot (3" under Level B), then a 3" strip: square between the stubs, bevelled under them.

## v2.10.2a: the exterior wall's splices, one by one, with their bolts (Tower A)
- **The corner panels' columns 1 and 3 (2-AB2-22) were exchanged.** Column 1 is the previous wall's x59, column 3 this wall's x01, left to right as the panels run.  Two things
  show it: the plates below (D1 1 3/4" stands on 5003's 1 3/4", 1 7/16" on 5022's 1 1/2"), and SCL / SCR, which now name the same splice as the panel beside.  Fixed in both towers.
- **El 363, the wall's columns to the trees (1-A2-7, 8 "UCS"; 2-AB2-29, 30):** 501 under the 5000s, 701 / 702 / 703 / 704 under the rest by type: full penetration on the sides,
  weld #4 7/16", 3/4", 1", 1 1/8", 1 1/4" on the faces.  The erection lugs' stubs as at the other column splices (two L's a side since v2.10.8; ASSUMED).
- **Every spandrel stops 1/4" each side of its splice line:** the plates cross a 1/2" gap (1-A2-38 .. 40, 2-AB2-23, 24).  Both towers.
- **El 350'-3":** the splice plates are "2 req" on each face, outside and inside of each PL5: the inner ones were missing.  Bow ties 1-A2-38: 32 bolts a face, 8 rows at 3 1/4", at
  2" and 5 1/2" each side; A11 1 1/4", A12 1 1/8", A13 1".  Plain ones 1-A2-39 (A14): 48 - 1 1/8" a face, 12 rows at 3".  Fill plates where the two PL5s differ (ASSUMED).
  The outside plates of the plain ones lie 1/32" off the sloping faces, whose slopes differ by 0.3 degrees.
- **PL6 of the El 350'-3" boxes (1-A2-25, 28, 31 enlarged):** it runs straight from 1'-4 1/2" (its outer face, at the column) to 11 1/2" at the 1" stiffener and stops there: past
  it the pocket round the splice is open above and below, so the bolts' nuts can be seen from above and below.  The stiffener is as high as PL5's edges.  Both towers.
- **Floor 2 spandrel (1-A2-40):** 44 bolts, 11 rows at 4", at 2 1/2" and 6" each side, the first 7" under the top; B11 1 1/4", B12 1 1/8", B13 1".
- **The trees:** Floor 9 (2-AB2-23): 25 bolts EACH side of the line at 3"; B11 7/8", B12 1", B13 1 1/8".  Floor 7 (2-AB2-24): 44 EACH side, 22 rows at 4"; D11 1", D12 and D13 1 1/8",
  D14 1 1/4".  Heads outside (note 1 there; ASSUMED for Book 1's).  Each panel's types and D7 / D8's thicknesses now from 2-A1-2 .. 13.
- **The stubs' tops (El 418.96):** the four bolts through each butt plate belong to the columns above: they come with them.
- **Tower B:** the shared corrections apply (the gaps, PL6, the stiffeners, the corner columns); its splice schedules (1-B2-7, 8, 2-B1) were not read: no bolts there yet.
