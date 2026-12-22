# Tower A columns below Floor 1: readings (v2.0.15)

Sources the user sent in v2.0.15:
- `TowerA_B6framing.pdf`, the user's Revit B6 plan (vector).
- The transcriptions `Drawing_Book_1.xlsx`, `Drawing_Book_3.xlsx`, `Drawing_Book_6.xlsx` and `Foundations.xlsx`.
- `AISC_Steel_Shape_Database_-_6th_Edition_Revision_3.xlsx` and the AISC Manual, 6th edition (1966).

They are filed in `refs/v215/`, outside the repo. The data is built by `tools/plans/b6_columns.py`, which writes `data/tower_a/columns.json`, and the columns themselves by `src/building/tower_a_columns.ts`.

## The B6 plan (TowerA_B6framing.pdf)
- **Plates:** every plate is a white-filled rectangle (519 of them) or a white-filled path (WF outlines, and a few plates drawn as 6-point paths). The tool groups the touching ones into 172 members.
- **Scale and position:**
  - Scale: 4.9566 pt per inch, read off the 2'-8" face plates.
  - Tower centre: the mean of the 84 perimeter columns. This lands every column on the earlier Revit positions (`b6b5_rvt.json`) to within 0.001 ft.
- **What it shows:** the El 241 – 277 pieces: the perimeter columns' lower piece, the core columns' "274 242" row and the interior columns' lower piece.
- **Checks:**
  - Perimeter: every plate of all 84 columns matches its type in the wall schedules to 1/64".
  - Core: every plate of all 47 columns matches its 3-A1 "274 242" row to 1/64".
  - Interior: 3 of the 24 differ from Drawing Book 6, which is taken:
    - 509: the plan draws 14⅝" × 14¼"; Book 6 gives 14WF95.
    - 1009: the plan draws 14⅝" × 14½"; Book 6 gives 14WF103.
    - 1201: the plan draws 14⅝" × 14½"; Book 6 gives 14WF142.

## Perimeter (Drawing Book 1)
- **1-A2-2 .. 5** (walls 100, 200, 300 and 400): every column comes in two pieces, El 240.67 – 287 and 287 – 318. Each piece has a type and a Fy. Walls 200 – 400 have their own types; up to v2.0.14 the model used wall 100's for all four walls.
  - **Wall 200:** 201 / 259 are 1001 below and 8023 above. The rest from 203: 2004, 2005, 2005, 2006, 2007, 2011, 2010, 2008 (224 – 236), 2010, 2011, 2007, 2006, 2005, 2005, 2004.
  - **Wall 300:** like wall 100. 301 / 359 are 1002 / 8003; 303 2009, 306 2013, 309 2016, 312 – 324 2017, 327 2018, 330 – 339 2019, 342 2018, 345 / 348 2017, 351 2016, 354 2013, 357 2009.
  - **Wall 400:** like wall 200. 401 / 459 are 1001 / 8023; 403 2004, 406 / 409 2005, 412 2006, 415 2007, 418 2011, 421 2010, 424 – 436 2008, 439 2010, 442 2011, 445 2007, 448 2006, 451 / 454 2005, 457 2004.
- **1-A2-18, plate thicknesses T1 / T2:**
  - 1001: 1⅛ / ¾
  - 1002: 1⅜ / ¾
  - 8003: 1⅜ / ¾; T1A 1¾, T2A ⅝
  - 8023: 1⅛ / ¾; T1A 1 7/16, T2A ⅝
  - 2004: 2¼ / 1
  - 2005: 2⅜ / 1
  - 2006: 2⅝ / 1⅛
  - 2007: 3¼ / 1⅜
  - 2008: 3⅜ / 1⅜
  - 2009: 3⅜ / 1½
  - 2010: 3½ / 1½
  - 2011: 3⅝ / 1½
  - 2013: 4¼ / 1⅞
  - 2016: 4¾ / 2¼
  - 2017: 5 / 2¾
  - 2018: 5 / 2⅞
  - 2019: 5 / 3
- **1-A2-19 (1000) and 1-A2-22 (2000), sections b-b and a-a:**
  - The face plates PL2 (t2) run the full width on both faces. The side plates PL1 (t1) sit between them.
  - Width along the wall: 1'-6¾" (1000) or 2'-8" (2000). Depth 2'-3", 1'-1½" each side of the exterior column reference line.
  - The weld zones (2000: weld 1 / weld 2, 8'-3" and 6'-0" under El 318) are not modelled.
- **1-A2-20 (8000), sections c-c, d-d, e-e, and 1-A2-21 (splice):**
  - **Below the splice:** the box as 1000, up to the splice 6" under El 310 (El 309.5).
  - **Above the splice:** the column is 1'-8½" deep: 1'-1½" inside the reference line (as below) but only 7" outside it. Plates PL1A (t1A, sides) and PL2A (t2A, faces).
  - **Which side is outside:** Floor 1 section B-B (1-A2-42) draws the corner columns at this size, with the 7" towards the outside of the building.
  - **PL2A below the splice:** PL2A, the upper outside face, runs 2'-0" below the splice inside the lower box (1-A2-21 section b-b, the middle plate).
  - **Butt plate:** a 5/8" butt plate at the splice (section a-a) spans between the lower side plates, from the inside face plate to PL2A.
  - **Open strip:** the lower box's 6½" outside strip is not closed at its top on the sheet. It is built open, so that column's lower box is not sealed.
  - **Not modelled:** the backing bars.
- **Base:** top of base plate El 240.67 (SA-125, 1-A2-22). The base plates are in `Foundations.xlsx` (types A10 – A44, T × A × B by column) but are not built yet.

## Core (Drawing Book 3)
- **3-A1-2 .. 48:** one sheet per column (501A – 1008A), in pieces from the top down. Below Floor 1 there are two rows: "1 274" (the piece from El 277 to 313) and "274 242" (El 241 – 277). 703, 704 and 803 have a third row, "242 227" (El 227 – 245).
  - **Columns:** type, B, D, T1 / W1 (PL1), T2 / W2 (PL2, W2 = D), T3 / W3 (PL3), Fy and lower splice detail.
  - **Transcription:** the full table is in `tools/plans/b6_columns.py`, read by eye from the scans (`refs/v215/a1q*.png`, `c_a1x-052.png`). Every "274 242" row checks against the B6 plan.
  - **Fy:** 36 for all of these pieces.
- **3-AB2-22 (typical splice location):** 3'-0" above the reference floor, so El 277 above floor 274 and El 313 above Floor 1. Exception: 4" for columns 701, 708, 801 and 807 at floor 77.
- **Core splice details** (Drawing Book 3, the user's scans, v2.2.4): every core splice at El 277 is a welded butt splice, finished to
  bear: the upper piece's plates bevelled and groove-welded all round outside (weld #1), no splice plates or bolts on the sheets.
  - 3-AB2-10, detail 301: weld #1 301A full penetration, B 5/8, C 11/16, D 3/4, E 13/16, F 7/8, G 15/16, H 1, J 1 1/16, K 1 1/8,
    L 1 3/16, M 1 3/8; section K-K: D < 28" all four outer plates prepared, D >= 28" the PL2s (the long faces) only.
  - 3-AB2-15, details 401 (A 1 1/16, B 1 3/16; type 400 on 400) and 402 (A 1 1/16, B 1 3/16, C / D 1 3/8; type 300 on 400, with a
    1 1/2" plate 4'-0" inside, 3" and 6'-0" for 402D).  3-AB2-19: 501A / 502A, 1 3/16.  3-AB2-11 .. 14 (302 - 304), 2 .. 9 (100 / 200
    types and 101 - 104, 202, 213 - 216A), 16 - 17 (403 - 405) are the other families (not used at El 277 in Tower A).
  - Built: the weld's face, its size high from the splice line, 1/16" proud, on the faces the section prepares (36 columns at El 277).
    Above Floor 1 the details are on the same sheets, a line per row: read in v2.10.2a (below).
- **3-A2-23 (reference floors):** floor 242 is El 242.00, 274 is El 274.00, and floor 1 is El 310.00.
- **3-AB2-18 (type 567, used for 501, 508, 1001 and 1008):**
  - PL2 (t2) on both long sides, the full depth D.
  - PL1 (t1) between them, 1½" in from each end.
  - PL3: two plates (t3 | t3) back to back on the centre line, between the PL1s (W3 = D − 2 × (1½ + t1) = 39).
  - Welds: ⅝ and ¾.
- **Type 463 (1003, 1006):** a single PL3 (15/16) on the centre line, as the B6 plan draws it. Type sheet 3-AB2-14 (types 459 – 464 and 483 – 488) not read in detail.
- **Orientation:** in every core box, B runs across x and D along z (the B6 plan).
- **3-AB2-20, base detail 601A (501, 508, 1001, 1008):**
  - Top of base plate El 241.00.
  - 3" wing plates (Fy 36), in line with the PL2s: in plan their outer faces are 1" in from PL2's.
  - They run 1'-0" past each end of the column: 3'-0" high, then a 1'-0" taper to the column's end at 4'-0".
- **3-AB2-21:**
  - 602A: top of base plate El 241.00, used by the other core columns (602B at El 243.50 is Tower B).
  - 603A: top of base plate El 227.00, used by 703, 704 and 803 in their pits.
- **704 (rolled):** 14WF550 (El 227 – 245, detail 603A), 14WF500 (245 – 277), 14WF455 (277 – 313). On the B6 plan its depth runs along x.
  - The 1966 Manual does not list these heavy sizes; Bethlehem rolled them "by negotiation".
  - 14WF500 is taken off the B6 plan (19⅝" × 17"). 14WF455 and 550, and the thicknesses, are Bethlehem's published sizes, marked ASSUMED.
- **The El 277 – 313 pieces (the "1 274" rows):** the plates are mostly a little thinner than below, e.g. 502: T1 4⅝, W1 13, T2 4½ above against 4¾, 12½, 4¾ below.

## Interior columns to Floor 1 (Drawing Book 6, 6-A6-2 .. 4)
- **Columns:** 500A, 509A, 1000A, 1009A, 1100A – 1109A and 1200A – 1209A, all 14WF in two pieces: El 241 – 277 (lower splice 602A, so El 241.00) and 277 – Floor 1.
- **Sizes (lower / upper):**
  - 500: 87 / 43
  - 509: 95 / 43
  - 1000: 95 / 43
  - 1009: 103 / 48
  - 1100: 103 / 48
  - 1101: 136 / 68
  - 1102 – 1107: 142 / 68
  - 1108: 150 / 78
  - 1109: 119 / 61
  - 1200: 119 / 61
  - 1201 – 1207: 142 / 68
  - 1208: 119 / 61
  - 1209: 136 / 61
- **Top:** set at the Floor 1 reference line, El 310 (ASSUMED: the Floor 1 framing is not built).
- **Orientation:** flanges along x, so the depth runs along z (the B6 plan).

## AISC Manual, 6th ed. (1966), 14WF
- **Pages:** 1-12 / 1-14 (dimensions for detailing) and 1-13 / 1-15 (decimal properties).
- **Values used (d, bf, tf, tw in inches; k from the detailing table):**
  - 167: 15.12, 15.600, 1.248, .780; k 1⅞
  - 158: 15.00, 15.550, 1.188, .730; k 1 13/16
  - 150: 14.88, 15.515, 1.128, .695; k 1¾
  - 142: 14.75, 15.500, 1.063, .680; k 1 11/16
  - 136: 14.75, 14.740, 1.063, .660; k 1 11/16
  - 127: 14.62, 14.690, .998, .610; k 1⅝
  - 119: 14.50, 14.650, .938, .570; k 1 9/16
  - 111: 14.37, 14.620, .873, .540; k 1½
  - 103: 14.25, 14.575, .813, .495; k 1 7/16
  - 95: 14.12, 14.545, .748, .465; k 1⅜
  - 87: 14.00, 14.500, .688, .420; k 1 5/16
  - 84: 14.18, 12.023, .778, .451; k 1⅜
  - 78: 14.06, 12.000, .718, .428; k 1 5/16
  - 74: 14.19, 10.072, .783, .450; k 1⅜
  - 68: 14.06, 10.040, .718, .418; k 1 5/16
  - 61: 13.91, 10.000, .643, .378; k 1¼
  - 53: 13.94, 8.062, .658, .370; k 1¼
  - 48: 13.81, 8.031, .593, .339; k 1 3/16
  - 43: 13.68, 8.000, .528, .308; k 1⅛
- **Fillets:** radius k − tf, each built as 8 strips of equal width.
- **The database xlsx:** filled for 24WF – 36WF and 14WF730 only, so the Manual itself is the source.

## The splices, column by column (v2.10.2a)
The user: every splice from B6 to the Floor 9 spandrel with its own welds, plates and bolts.  `tools/plans/splice_check.ts` counts what stands at each of them.
- **Perimeter:** El 287 and 318 as built before (each type's detail checked against 1-A2-2 .. 5 again).  New: the corner columns' shop splice at El 309.5
  (1-A2-21: full penetration on the sides PL1A, 5/8" bevel on the faces PL2A; a shop splice, so no erection lugs) and El 363 (in `upper_to_floor9.md`).
- **Core boxes (3-A1-2 .. 48, 3-AB2-10 .. 19):** the detail of every row at El 313, 347, 370 and 393 (`CORE_DET_A` in `tools/plans/upper.py`), welded as at El 277.
  New sizes: 403B, 1 3/16" bevel on all four faces (3-AB2-16).
- **704 (rolled) is bolted, not welded (3-AB2-3, detail 101):** a plate on the outside of each flange, the ends finished to bear; rows 2", 5", 8" (11") each side of the
  line, 2" to the plate's ends.  101K at El 245, 277, 313, 347, 370: PL 16 x 7/8, 20 bolts a flange (1" where the two pieces are equally deep, 1 1/4" and fill plates where not);
  101E at El 393: PL 16 x 5/8, 16 bolts at an 11 1/2" gauge.  ASSUMED: which four of 101K's 24 places stay empty (the inner two of the end rows); the inner bolts
  moved out 1/16" - 1/8" where the web's fillet is in the nut's way (14WF500, 550).
- **The rolled columns that start on a box at El 393 (3-AB2-13):** 304Q (702, 707, 802, 806), 304R (705), 304T (805): a butt plate 5", 4", 6" thick, the box's outline, its top the
  splice line; it replaces the 1" plate ASSUMED before.  Bevel welds on the box's long faces, fillets on its ends, 1/2" fillets round the rolled piece's flanges, two
  L 8 x 6 x 5/8 on the web.  ASSUMED: the angles' four bolts 3/4", their heights.
- **Interior columns (6-A6-2 .. 4):** El 277, detail 101J (500, 509, 1000, 1009, 1100) or 101H (the rest): PL 9 x 3/8 each flange, 8 bolts, 3/4", or 7/8" with fill plates.
- Not modelled: the lifting holes (2 1/16", 2 5/16") and the backing bars inside the closed boxes.
- **Tower B:** its own schedules were not read for this; its core splices above Floor 1 and its interior columns' have no plates or bolts yet.

## What held the columns until they were welded (v2.10.8, the user's pictures)

None of it is on the drawings in hand (the steel's shop drawings are not in the folder); `src/building/erection.ts` builds it from photographs, the sizes ASSUMED.

- **At the splices** (core, perimeter, El 363): two L-shaped lugs on each PL2 face of each piece, burnt off after the weld, their stubs left.  The user's friend's model gives the arrangement: a stem up or down the
  column near the middle, a leg beside the joint running outward, about 0.28 of the face long and ending about 0.13 of it from the edge.  NIST NCSTAR 1-3C Fig. 4-2 (recovered 801B, 15" x 16", its splice at Floor 80): two lines of
  stubs across the weld at about 0.29 and 0.81 of the face, so about 8" apart, each 7" to 8" long; the user's photograph of a recovered column end shows the same two.  Built: 3/4" thick, 1" proud, stems 8" long and 8" apart, legs
  0.37 of the face from its middle and 12" at most, 1/2" clear of the weld.  The rolled columns' erection angles are drawn (3-AB2-13) and stay.
- **At the core columns' feet:** the photograph of a grillage being set (Dreier Steel: nine beams below, 5'-6" x 8'-10" of plate above, the 501 group's) shows four plates standing on the base plate, one square to the middle of each
  face of the column: by the base plate's 66" about 12" long, 8" to 9" high, 1" thick, some 1 1/2" clear of the face, four slotted holes each.  The user's drawing of a core column's base has each bolted to a ply on the column.
  **They too were cut off once the column was welded (the user).**  Built: their stubs, 1" left standing: on the column an upright strip 3/4" x 8 1/2" at the middle of each face, on the base plate one 1" x 12" square to it (shorter where the
  plate ends sooner, as at 601, 702 and 908).  They lie under the B6 floor, so they show only with the architectural layer off.  703, 704 and 803, on plate X in the pit and cast in up to it, have the column's stubs only (704, rolled, on its
  flanges).  Tower B the same where its base plates are built; not in its pit, which is not built.
  **How far this is shown for each column:**
  - 501, 508, 1001, 1008: the Dreier photograph (their size of grillage), and the user.
  - 503, 506, 507, 701, 708, 1002: the core column base in the memorial museum (two photographs).  Measured on its plate, the column's outline is 0.61 of the length and 0.39 of the width, which fits 701 (0.62, 0.36), 708 and the 503 group (0.60, 0.36)
    and not 501 (0.49, 0.33); which of them it is, is not known.  Its plate has one cut mark at the middle of each of the four faces (0.48 to 0.53), out to the plate's edge: the same detail on a column that is not at a corner.
  - All the others, on grillages and on plates straight on the footing, 704 and Tower B included: no photograph found, ASSUMED the same.  Base details 602A and 603A (3-AB2-21) draw the column on its plate and nothing else.
- **The exterior and the interior columns** keep what is drawn: anchor bolts, and SA-152's clip angles at the web.
