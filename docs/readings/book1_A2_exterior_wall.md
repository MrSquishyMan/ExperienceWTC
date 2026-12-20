# Drawing Book 1, section A2: "Exterior wall to El. 363"; and SA-125 .. SA-128

Readings taken off the originals for Tower A's exterior wall below the trees. Each item cites its sheet. Every value here is modelled in `src/building/tower_a_ext_wall.ts` unless it is marked *not modelled*. Page numbers: Book 1 PDF page = sheet number + 2 (1-A2-11 is page 13).

## Elevations SA-125 (wall 100, N), SA-126 (200, E), SA-127 (300, S), SA-128 (400, W)
- **Viewpoint and layout:** each wall is seen from inside the tower, with column x01 at the left. The four sheets are drawn alike.
- **Column spacing:** columns x03 .. x57 are 18 @ 10'-0" = 180'-0" apart. x01 and x59 sit 6'-8" beyond them, and the corner is a further 6'-11" (to the next wall's column line).
- **Levels:**

  | Level | Elevation |
  |---|---|
  | Top of base plate | 1'-4" under El 242 (= 240.67) |
  | Floors and levels | El 242, 253, 264, 274, 284, 294 |
  | Floor 1 | 310 |
  | Floor 2 | 332 |
  | Spandrel | El 350'-3" |
  | Floor 7 | 390 |
  | Floor 9 | — |

  Field splices are at El 287, 318 and 363. The portion above about El 363 is covered by Drawing Book 2 (the trees).
- **Strut levels and their dimension under the El line (the workpoint):**

  | Level | Members | Dimension under the El line | Workpoint |
  |---|---|---|---|
  | H | struts H at El 242 | 8" | 241.333 |
  | F | struts F at El 264 | 1'-11" | 262.083 |
  | E | struts E at El 284 | 1'-4" | 282.667 |
  | D | struts D at El 294 | 1'-0½" | 292.958 |
  | C | spandrel at Floor 1 | 9" (5'-0" deep) | top 309.25 |

  - The F workpoint is where the X's cross.
  - Check: every brace length in 1-A2-11 reproduces from these workpoints to under ½".
- **Corner bay labels (at the corners):** 12C20.7 at H; 18C42.7 at F, E and D; a 1'-0" deep member at Floor 1, top flush with the spandrel's.
- **Sections marked:** A-A at Floor 2 and El 350 (1-A2-41), B-B at Floor 1 (1-A2-42), C-C at El ~264 – 274 (1-A2-43).

## Column schedule 1-A2-2 .. 5; column types 1-A2-18 .. 22
- Each column comes in two pieces, El 240.67 – 287.00 and 287.00 – 318.00. Wall 100's types by position:
  - 101: 1002, then 8003 above El 287
  - 103: 2009
  - 106: 2013
  - 109: 2016
  - 112 – 124: 2017
  - 127: 2018
  - 130 – 139: 2019
  - 142: 2018
  - 145 / 148: 2017
  - 151: 2016
  - 154: 2013
  - 157: 2009
  - 159: 1002, then 8003 above El 287
  - Walls 200 – 400 differ, e.g. wall 200 runs 1001/8023, 2004, 2005, 2006, 2007, 2011, 2010, 2008 … (*not transcribed; the plates do not show*).
- **Section sizes:**
  - Type 1000 / 8000: 1'-6¾" (9⅜" + 9⅜") × 2'-3" (1'-1½" + 1'-1½").
  - Type 2000: 2'-8" (1'-4" + 1'-4") × 2'-3".
  - The face plates (PL2, t2) run the full width; the side plates (PL1, t1) sit between them.
- **Plate thicknesses T1 / T2, 1-A2-18 (inches):**

  | Type | T1 | T2 |
  |---|---|---|
  | 1001 | 1⅛ | ¾ |
  | 1002 | 1⅜ | ¾ |
  | 8003 | 1⅜ | ¾ (1A 1¾, 2A ⅝) |
  | 8023 | 1⅛ | ¾ (1A 1 7/16, 2A ⅝) |
  | 2004 | 2¼ | 1 |
  | 2005 | 2⅜ | 1 |
  | 2006 | 2⅝ | 1⅛ |
  | 2007 | 3¼ | 1⅜ |
  | 2008 | 3⅜ | 1⅜ |
  | 2009 | 3⅜ | 1½ |
  | 2010 | 3½ | 1½ |
  | 2011 | 3⅝ | 1½ |
  | 2013 | 4¼ | 1⅞ |
  | 2016 | 4¾ | 2¼ |
  | 2017 | 5 | 2¾ |
  | 2018 | 5 | 2⅞ |
  | 2019 | 5 | 3 |

- 1-A2-6 .. 8: the pieces from El 318 to 363, with the El 332 and El 350 spandrels (types 5000 – 7000, 1-A2-23 .. 33). *Not modelled yet: these come with the trees.*

## Strut and spandrel schedule 1-A2-10 (wall 100; 12, 14, 16 for the other walls)
- **Length:** measured column ℄ to column ℄ (or workpoint to workpoint).
- **Pieces:**
  - C, D, E and H: x01 → x12 (36'-8"), x12 → x24, x24 → x36, x36 → x48 (40'-0" each), and x48 → x59 (36'-8").
  - F: x01 → x06 (16'-8", F21), four pieces of 40'-0" (x06 → x18 → x30 → x42 → x54, F41), and x54 → x59 (16'-8", F22).
- **Types:** C41, D41 (Fy 42/36), E41 (end pieces) / E42, F21 / F41 / F22, H41.
- **Spandrel types by wall:**
  - Wall 100: all C41.
  - Wall 200: C201A is C411; the others are C41.
  - Wall 300: all C41.
  - Wall 400: C402A / C403A / C404A are C412 / C413 / C414.

## Bracing schedule 1-A2-11 (wall 100)
Lengths are workpoint to workpoint; s is measured from column 103 = 0, with 101 = −6.67 and 159 = 186.67.

| Members | Length | Type | Runs |
|---|---|---|---|
| G101A | 26'-5 13/16" | G21 | 101@E → X@106 |
| G102A, G104A | 43'-0 9/16" | G31 (Fy 50 / 45) | X → through the E crossing → D (e.g. X@106 → 112@E → 115@D) |
| G103A, G105A | 28'-8⅜" | G21 | E → X |
| G106A, G108A | 28'-8⅜" | G21 | X → E |
| G107A | 43'-0 9/16" | G32 | 133@D → X@142 |
| G109A | 43'-0 9/16" | G33 | 145@D → X@154 |
| G110A | 26'-5 13/16" | G21 | X@154 → 159@E |
| G111A, G116A | 12'-3⅛" | G11 | 101@E → 103@D (and mirror) |
| G112A – G115A | 14'-4 3/16" | G11 | 109@D → 112@E, 121 → 124, 136 → 139, 148 → 151 |
| G117A, G126A | 26'-7⅜" | G21, G23 | 101@H → X@106 (and mirror) |
| G118A – G125A | 28'-9 13/16" | G21 (G124A G22) | X ↔ H on columns 112 / 124 / 136 / 148 |

- **Weld 1 column lists** (which columns each brace is welded to): G102A 106 / 109 / 112 / 115, etc. (they confirm the routes).

## Member sections

| Sheet | Member | Section |
|---|---|---|
| 1-A2-45 .. 48 | D41 | flanges 1'-6" × 1½", web ¾" |
| 1-A2-49 / 50 | E41 / E42 | 1'-0" × 1½", web ¾" |
| 1-A2-51 .. 53 | F21 / F22 / F41 | PL1 1'-0" × 1¼", PL2 ¾" |
| 1-A2-54 / 55 | H41 | 1'-0" × 1½", web ¾" (1-B2-65 for Tower B: H11 – H41 the same) |
| 1-A2-56 / 57 | bracing type G | PL1 1'-6" × (G11 / G21 / G31 1¼", G22 / G32 1⅜", G23 / G33 1½"), PL2 ¾", 2'-3" |

- **D / E / H webs:** the web is two halves of ¾" PL2, each welded to one face plate. Each half runs 2½" past the centre, and the halves lap there, one on the other. They are bolted with ¾" A325 bolts in 1" × 1¾" slots (friction): 5 equal spaces for a 10'-0" bay, 3 for a 6'-8" bay.
- **Web ends** (typical plans): each half stops 3" short of the column, tapers over 9¼", then carries 3" to the first bolt. Welds ⅝ 24 at the ends, 5/16 typical.
- **F strut** (section b-b, 1-A2-53): two tees only, with no web between them. The 4" × ¾" stems sit at mid-height, 2'-3" overall. The stems stop 3" short of the column with a 4" taper; welds ⅝ 12 at the ends, 5/16 typical.
- **Bracing type G:** the web is two halves lapped 2½" (section a-a); the ends are 3" / 9¼" / 3" (typical plan). Bolts: 8 equal spaces for a 10'-0" bay, 6 for 6'-8".
- **Flange position:** the PL1 flanges of the struts, spandrel and bracing lie on the outside of the columns and run across them as one unit (the typical plans; the user, v2.0.11). The web is only in the gaps.

## Spandrel type C (Floor 1): 1-A2-45, 46, 67
- **1-A2-45 elevation:** one piece spans 4 bays, ℄ to ℄ of the end columns. The PL2 flanges (dashed) are interrupted at every column. Weld 1 per the schedules; a ¹⁵⁄₁₆" weld is used where weld 1 > ¹⁵⁄₁₆". "Interrupt weld at corners". The top is set below the floor line (9", SA-125).
- **1-A2-46 section b-b:** two PL1 1" plates, 5'-0" deep, 2'-3"± apart. Each carries PL2 5" × 1⅜" plates, set 3" down from its top edge and 3" up from its bottom edge, turned inward. There is no web.
- **1-A2-46 typical plan:** PL1 runs continuous past the columns. PL2 stops 3" short of each column and tapers over 5" (welds ⅜ 12 at the ends, 5/16 typical).
- **1-A2-46 section c-c** (types C411 – C414): 18" O.D. standard pipe (Fy 42 ksi) through each face plate, projecting 3" either side.
  - The wall thickness is handwritten as "t = 1⁵⁄₃₂"? (unclear); ⅜" standard weight is modelled.
  - The 5'-0" depth is marked "varies, see 1-A2-67".
- **1-A2-67 pipe positions** (all through the 5'-0" plate):
  - C411 (201 → 212): one per bay at mid-bay in bays 203-206, 206-209 and 209-212, at mid-depth (2'-6" / 2'-6").
  - C412 (412 → 424): none in 412-415 or 415-418; two at the bay thirds (3'-4" spacing) in 418-421 and 421-424.
  - C413 (424 → 436): two at the thirds in every bay.
  - C414 (436 → 448): two at the thirds in 436-439 and 439-442; one at mid-bay in 442-445; none in 445-448.
  - Hole centres for C412 – C414: 2'-10" under the top, 2'-2" over the bottom (revised 1-10-68).
- **Splices:**
  - 1-A2-60 detail 3: two pieces butt at a column ℄ (full penetration weld when weld 1 > ¹⁵⁄₁₆").
  - Details 1 and 2: at the corner columns x01 / x59 the spandrel ends at the column ℄.

## Joint details 1-A2-60 .. 66 (details 1 – 23), as built from v2.0.13
- **1 – 3 (1-A2-60):** spandrel pieces butt on a column ℄; at x01 / x59 the spandrel ends on the column ℄.
- **4 – 6:** strut pieces butt on a column ℄; at the corner columns the struts start on the ℄.
- **7 – 10 (D tops, 1-A2-61):** the arms reaching D (G111A @−90, G112A @−70, G102A @−50, G113A @−30, G104A @−10, G107A @10, G114A @30, G109A @50, G115A @70, G116A @90) are cut horizontally on the D strut's underside (El D − 9", the strut 1'-6" deep).
- **11 / 12 (corner columns at E):** G111A / G101A at 101 (G116A / G110A at 159) are cut on the E strut's top and bottom edges (E ± 6") and vertically 7" in from the column's corner-side face. The E strut starts on the ℄.
- **13 / 14 (E crossings at 112, 124, 136, 148):** G102A, G104A (rising) and G107A, G109A (falling) run through; the arms G112A / G103A, G113A / G105A, G106A / G114A, G108A / G115A are cut on their edge; the E struts each side end between the arms' edges (two cut planes, a V tip).
- **15 / 16:** the F strut starts on the corner column's ℄.
- **17 – 20 (the X's at F):** −80 (detail 17) falling G101A + G118A run through; −40 (19) rising G119A + G104A; 0 (20) falling G105A + G122A; +40 (19) rising G123A + G108A; +80 (18) rising G125A + G110A. The continuous diagonal's two arms are mitred at the workpoint; the other arms are cut by its edges; the F struts end between the arm edges.
- **21 / 22 (corner H):** G117A / G126A cut horizontally at the finish line El 240'-8" and vertically 7" in from the corner-side face; the H strut ends at the arm's lower edge.
- **23 (H V's at 112, 124, 136, 148; pairs G118/G119, G120/G121, G122/G123, G124/G125):** the arms butt on the column ℄ and are cut at El 240'-8"; the H struts end at the arms' outer edges.
- (v2.6.9: there are no gussets or splice plates on these sheets; see "The joints' welds".)

## Corners
- **Section C-C (1-A2-43, El ~264 – 274):** a member runs across the chamfer from the inner corner of one corner column to the inner corner of the other: x01 and the previous wall's x59, 6'-11" each way from the column reference lines. 3/8" welds. Sizes per the elevations: 12C20.7 at H; 18C42.7 at F / E / D. The web's back is on that line, the flanges turned **out** to the corner (read again v2.6.9; built turned in until then), and the channel returns 2'-3" along each column's side, mitred and butt-welded; 3/8" fillets.
- **Section B-B (1-A2-42, Floor 1):** a 1" plate with ¾" plates 1" in from its top and bottom edges, turned out to the corner (v2.6.9), 4" over plate and band. 5/16 welds, full penetration at the columns. Depth "see elev. SA-125, 126, 127 & 128" (re-read v2.0.14, each sheet's ends at Floor 1, the top 9" under the floor like the spandrel):
  - NW (SA-125 left, SA-128 right): the full 5'-0".
  - NE (SA-125 right, SA-126 left, in a revision cloud on 126, dimensioned 1'-0"): 1'-0".
  - SE (SA-126 right, SA-127 left): the full 5'-0".
  - SW (SA-127 right, SA-128 left): the full 5'-0".

## Not modelled yet
- Fireproofing.  The plaza-face seats (P01 - P42, 1-AB3-50 .. 66): they carry the sub-grade floors outside the tower.
- The El 318 – 363 column pieces, and the spandrels at Floor 2 and El 350 (A-A, 1-A2-41, 58, 59).

## The joints' welds (v2.6.9; 1-A2-2 .. 5, 10 .. 17, 34 .. 37, 42 .. 57, 60 .. 67)
- **Nothing at the joints is bolted** but the web laps of struts and braces (3/4" A325, built since v2.1).  Details 1 - 23: the face plates (PL1) fillet-welded to the columns, "Weld No. 1", interrupted at corners; plates butted to
  each other with full-penetration double-bevel welds; braces' arms to the plates' edges the same.
- **Weld No. 1** per member and column: transcribed in `tower_a_ext_wall.ts` (`WELD1`, `WELD_G`, `WELD_LOW`), 1-A2-10 / 11 (wall 100), 12 / 13 (200), 14 / 15 (300), 16 / 17 (400).  1-A2-67 note 1: the spandrel's bottom weld at most 15/16".
- **PL2 to PL1** (typical plans): 5/16" both sides, 5/8" at the ends: 24" long on D41 and G, 12" on C41 and F; E and H not read, taken as D's (ASSUMED).
- **Column splices:** finished to bear, groove-welded.  El 287 (1-A2-34, 35), PL1 / PL2: 101 1" / 7/16"; 201 1 1/8 / 3/4; 202 1 1/4 / 3/4; 203 1 3/8 / 3/4; 204 1 3/8 / 1; 205 1 1/2 / 1; 206 1 5/8 / 1 1/8; 208 1 3/4 / 1 1/4.  El 318 (36, 37): PL1 full
  penetration, PL2: 501 7/16; 701 3/4; 702 1; 703 1 1/8; 704 1 1/4.  By column type: 1001 / 1002 101, 2004 / 2005 201, 2006 202, 2007 / 2008 203, 2009 204, 2010 / 2011 205, 2013 206, 2016 - 2019 208.
- **Wall 200** (1-A2-13, SA-126): G204A 218 (F) - 224 (E), G205A 221 (D) - 224 - 230 (F), G213A 224 (E) - 227 (D); the rest as wall 100.  Continuous diagonal at the X's, details at 06, 18, 30, 42, 54: wall 100 17 19 20 19 18; 200 17 19 19 19 18;
  300 and 400 17 20 20 20 18.
