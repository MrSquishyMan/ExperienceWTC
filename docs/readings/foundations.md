# Foundations — readings (v2.1)

Sources read at the start of v2.1 (2026-12-11). Scans kept outside git, in the user's Dropbox (`2 - Drawings`) and the
session's uploads. Values marked "?" could not be read on the scan and are waiting on the user.

## Sheets

| Sheet | What it is | Date / rev | Used for |
|---|---|---|---|
| SA-1 rev 5 | Tower A Foundation Plan (SHCR) | 9-12-66, revs to 8-29-68 | footing plan sizes, tops of concrete, which columns sit on grillages, typical details |
| S-A-1 (Revit, `TowerA_Structural_Modernized.pdf` p.3) | the user's redraft of SA-1 | 12/18/24 | vector positions; already in `data/tower_a/b6b5_rvt.json` (155 footings) |
| SA-L1 rev 2 | Tower A Foundation Loading Plan | 4-24-67 / 3-21-68 | loads only (DL, LL, WL, UL uplift); no geometry |
| SA-151 rev 7 | Grillage details I + anchor bolt schedule | 9-12-66 … | grillages 501/508/1001/1008, 502/1003/1006/1007, 503/505/506/507/1002/1004/1005; anchor bolts |
| SA-152 rev 4 | Grillage details II + base plate schedules | 9-2-66 … 11-15-67 | grillages 601/608/701/708/801/807/901/908, 504, 702/707/802/806; base plates ext / core / intermediate |
| SCA-1 rev 2 | Concrete plan Sub-Level 5 El 242 | 5-1-68 / 8-29-68 | slab on grade, pads, pits, grade beam band, encasement outlines |
| R-72 rev 6 | PA Foundation Tower A – excavation plan, rock trenches & pits | 5-23-68 / 6-11-69 | footing outlines as built in concrete, **bottoms**, excavation grades, trenches, pits, buttresses |
| R-73 rev 2 | PA Foundations Tower A – column uplift anchorage (NW / NE corners) | 5-23-68 | continuous corner footing, rock anchors |
| R-74 rev 1 | PA Foundation Tower B – excavation plan | 10-17-68 / 11-26-68 | Tower B footing outlines + bottoms, PATH south tube, caissons |
| R-60 … R-71 | PA foundations & trenching plans, zones J-1 … K-6 (outside the towers) | 1968 | the bathtub outside the towers (not read in detail yet: scope question) |
| WTCI-1064-L (= Book 8 pp. 316–394) | SHCR Book 8, 8-AB4 (Sub-Level 5) | 5-1-68 … 1-2-70 | encasements 8-AB4-2.1 … 2.7, condensate pits 3.x, elevator pits 4.x, caissons 5, PATH 6.x, pads 7 |
| Book 8 (985 pp.) | SHCR concrete book | | 8-JK5-9 (p.525) encasement of column base plates (subgrade contract); index pages |
| A-A-8 rev 6, A-B-8 rev 6, A-AB-238 rev 9, A-A-11 (screenshots) | architectural Sub-Level 5 | | pads, pits, trenches, FE 50 pit (El 227) |
| `Foundations.xlsx` (user) | transcription of the SA-152 exterior base plate schedule (types A10 – A44) | | checked against SA-152 below |

## SA-1 (Tower A foundation plan)

- Notes: 1. foundation pressure DL+LL 40 tons/sf, DL+LL+wind 53 tons/sf. 2. grillage details SA-151 / 152. 3. base plates SA-152.
  4. anchor bolts SA-151. 5. elevations on plan are **top of foundation concrete**. 6. top of base plate on plan or in the typical details.
- **Typical base plate detail:** top of base plate El 240.67 (exterior wall columns), El 241.00 (core and interior) unless noted;
  grout between plate and footing; footing top "given on plan"; **1'-0" min. concrete** under; foundation pressure from the plan dimension.
  The footing's top edge is chamfered (drawn).
- **Typical grillage detail:** base plate top as above; grillage beams in two tiers, **6" typ** to the footing edge; grout; 1'-0" min concrete.
- **Typical base plate at pipe post (PP):** 7" + 7" plate, top El 242.00, grout.
- Footing tops (plan): perimeter El 239.67 (walls 100 / 300) and El 239.83 (walls 200 / 400) — as in the Revit; corners 239.83.
  Interior 1100-, 1200- rows El 240.58 (3'-6" × 3'-6"/3'-4", 1109 / 1209 3'-4"). Core: 225.42 (703, 704, 803 pit), 233.58, 235.75,
  236.33, 236.67, 236.75, 236.83, 240.00, 240.08, 240.33 (per footing, as the Revit).
- Revision clouds: pipe post at 96'-0" / 106'-11" **removed (19-A-908)**; pipe post at 120'-1" / 63'-2½" added (20-A-2).
- 703 / 803: "Top of PL El 227.00" (in the pit).

## SA-151 / SA-152 (grillages, base plates, anchor bolts)

General notes (SA-151): grillage beams Fy 50; base plates, cover plates, stiffeners Fy 36; pipe spacers API 5L grade B; base plate
thickness after finishing; cover plate thickness before finishing; E60 welds; concreting of grillages by others; shim to bear,
18 ga min, all spaces 1/16" and over shimmed.

### Grillages (28, all core)

| Columns | Lower tier (E) | Upper tier (B) | Base PL | H nom. | Notes |
|---|---|---|---|---|---|
| 501, 508, 1001, 1008 | 9-36WF182, eq. spaced in 11'-2", 15'-3" long | 8-36WF194 in 8'-6", 10'-10" long | 66" × 11" × 8'-10" | 7'-1" | 9 pairs of ½" stiffeners on the upper tier (detail B); bolts 1" A307 10'-4½" (lower, 8 pipe spacers 1¼" × 1'-2½") / 8'-6½" (upper, 7 spacers 1¼" × 1'-1¾"); upper beams' bolts at 2'-6½", 3'-9¾", 2'-6½"; rows 6¼", 1'-0", 1'-0" |
| 502, 1003, 1006, 1007 | 11-24I105.9 (502, 1006, 1007) / 12-24I120 (1003) in L1 | 10-24I120 in 7'-6", 3 equal spaces, L2 long | 66 × 10½ × 7'-9" | 4'-10½" | schedule below |
| 503, 505, 506, 507, 1002, 1004, 1005 | 10-Beam E in L1 | 9-Beam B in L4, L2 long | 'A' | H | schedule below |
| 504 | 9-20I85 in 7'-4", 9'-8" long | 9-20I75 in 6'-1" | 48 × 7 × 6'-4" | 3'-11¼" | bolts 6'-3½" (upper), 7'-0" (lower) |
| 601, 608, 701, 708, 801, 807, 901, 908 | 9-Beam E in L1 | 7-20I95 in L4, L2 long | 'A' | H | schedule below |
| 702, 707, 802, 806 | 9-20I85 in 7'-3", 8'-6" long | **6-20I95** in 3'-11" (section, circled revision; the plan still says 6-24I) | 48 × 6¾ × 4'-2" | 3'-10½" | bolts 4'-1½" (upper), 6'-10½" (lower) |

SA-151 schedule (502 group): L1 / L2 / L3 / L4 / L5 / L6
- 1003: 9'-11", 13'-1", 9'-7", 9'-5½", 0'-9 5/16", 9'-6½"
- 1006: 9'-11", 12'-5", 9'-7", 9'-5½", 0'-10½", 9'-6½"
- 1007: 9'-10", 12'-4", 9'-6", 9'-4½", 0'-10⅜", 9'-5½"
- 502: 9'-10", 12'-4", 9'-6", 9'-4½", 0'-10⅜", 9'-5½"

SA-151 schedule (503 group): L1 … L12, H, Base PL 'A', Beam B (upper), Beam E (lower)
- 505: 7'-8", 10'-7", 7'-5", 6'-3", 6'-6", 4'-1", 0'-8", 0'-8", 6'-5½", 0'-8½", 7'-2½", 0'-8¾", 3'-11¾", 49 × 7¾ × 6'-6", 20I85, 20I85
- 503: 9'-6", 11'-11", 9'-2", 7'-0", 7'-3", 5'-2", 1'-0", 1'-0", 7'-2½", 0'-9 9/16", 9'-0½", 0'-10 9/16", 4'-9⅞", 62 × 9½ × 7'-3", 24I120, 24I120
- 506: 9'-7", 12'-2", 9'-3", 7'-0", 7'-3", 5'-2", 1'-0", 1'-0", 7'-2½", 0'-9 9/16", 9'-1½", 0'-11 1/16", 4'-10", 62 × 10 × 7'-3", 24I120, 24I120
- 507, 1002: as 506
- 1004, 1005: as 505 (H 3'-11¾")

SA-152 schedule (601 group): L1 … L10, H, Base PL 'A', Beam E (lower; upper 7-20I95)
- 601: 6'-9", 9'-4", 6'-6", 4'-8", 4'-11", 3'-1", 4'-10½", 0'-8½", 6'-4½", 0'-8 9/16", 3'-10¾", 37 × 6¾ × 4'-11", 20I85
- 608: 7'-0", 8'-8", 6'-9", 4'-8", 4'-11", 3'-1", 4'-10½", 0'-8½", 6'-8", 0'-9 1/16", 3'-10½", 37 × 6½ × 4'-11", 20I75
- 701: 7'-3", 9'-0", 7'-0", 4'-9", 5'-0", 3'-6", 4'-11½", 0'-8 11/16", 6'-10½", 0'-9 5/16", 3'-11¼", 42 × 7¼ × 5'-0", 20I85
- 708: 7'-2", 9'-4", 6'-11", 4'-8", 4'-11", 3'-6", 4'-10½", 0'-8½", 6'-9½", 0'-9 3/16", 3'-11½", 42 × 7½ × 4'-11", 20I85
- 801: 7'-2", 9'-5", 6'-11", 4'-9", 5'-0", 3'-7", 4'-11½", 0'-8 11/16", 6'-9½", 0'-9 3/16", 3'-11¾", 43 × 7¾ × 5'-0", 24I90
- 807: 7'-3", 9'-2", 7'-0", 4'-9", 5'-0", 3'-7", 4'-11½", 0'-8 11/16", 6'-10½", 0'-9 5/16", 3'-11½", 43 × 7? × 5'-0", 20I85 (thickness unreadable)
- 901: 7'-0", 8'-2", 6'-9", 4'-8", 4'-11", 3'-0", 4'-10½", 0'-8½", 6'-8", 0'-9 3/16", 3'-10¼", 36 × 6¼ × 4'-11", 20I65.4
- 908: 7'-0", 7'-0", 6'-9", 4'-8", 4'-11", 2'-8", 4'-10½", 0'-8½", 6'-8", 0'-9 3/16", 3'-?", 32 × 5 × 4'-11", 20I65.4 (H unreadable)

### Base plates (SA-152)

Exterior (T × A × B, inches; A across the wall, B along it — walls 100 / 300 have "across" = z; anchor holes 4" from the edges; column 1'-1½" each side of the plate centre):
101, 401: 5¾ × 63 × 55 · 103: 7¾ × 79 × 84 · 106, 115, 145: 8½ × 86 × 91 · 109, 154, 321, 336, 339: 8¾ × 88 × 93 ·
112, 148, 315: 9¼ × 91 × 96 · 118: 8½ × 85 × 90 · 121, 124, 136, 142, 357: 8½ × 84 × 89 · 127, 130, 133, 157: 8¼ × 81 × 87 ·
139, 327, 330, 333: 8¼ × 83 × 88 · 151: 9 × 89 × 94 · 159, 259: 6 × 65 × 53 · 201: 5¼ × 59 × 51 · 203, 454: 5¾ × 62 × 68 ·
206, 451: 5½ × 62 × 67 · 209: 5¼ × 61 × 66 · 212, 215, 227, 230, 233, 254: 6½ × 63 × 74 · 218, 224, 421, 424: 6¾ × 71 × 76 ·
221, 257, 412, 442: 6½ × 70 × 75 · 236, 239, 248: 7 × 73 × 79 · 242: 7¼ × 75 × 80 · 245, 418: 7 × 72 × 73 ·
251, 403, 427, 430, 433, 445: 6¼ × 66 × 72 · 301: 6½ × 69 × 61 · 303: 8¾ × 87 × 92 · 306: 9½ × 93 × 98 · 309, 348: 9¾ × 95 × 100 ·
312: 10 × 97 × 102 · 318, 345: 9¼ × 89 × 95 · 324, 342: 9 × 88 × 94 · 351: 9½ × 92 × 97 · 354: 9¼ × 90 × 95 · 359: 6 × 66 × 58 ·
406: 6 × 65 × 70 · 409, 457: 5¾ × 64 × 69 · 415, 436, 439: 6½ × 69 × 74 · 448: 6¼ × 67 × 72 · 459: 5¼ × 60 × 52

**Against `Foundations.xlsx`:** 103 B is 84 on SA-152 (xlsx 54); "309, 343" is 309, **348** (343 is not a column); "313, 345" is **318**, 345;
121 group B read 89 (scan faint, agrees with xlsx). The rest agree.

Core (T × A × B; plate X t × X × Y on 703, 704, 803): 602 8¾ × 76 × 92 · 603 8½ × 72 × 92 · 604 7¼ × 63 × 82 · 605 8 × 66 × 89 ·
606 8½ × 74 × 94 · 607 8¾ × 76 × 93 · 703 7½ × 66 × 82 (X 8 × 18 × 36) · 704 4¾ × 44 × 46 (X 8 × 19 × 22) · 705 4½ × 45 × 55 ·
706 8¼ × 73 × 86 · 803 8 × 67 × 87 (X 8 × 17 × 36) · 804 6¼ × 57 × 69 · 805 7½ × 63 × 85 · 902 8½ × 75 × 94 · 903 8½ × 74 × 94 ·
904 6¾ × 58 × 80 · 905 8½ × 72 × 80 · 906 8¼ × 73 × 92 · 907 9 × 78 × 98. Plate X: a block under the column on top of the base plate
(703 / 704 / 803 only, section A-A). 704's column turned (rolled 14WF) on its plate.

Intermediate (T, A, B, t): 500, 509, 1000, 1009: ?, 23?, 26, ⅜ · 1100, 1109, 1200, 1209: 2⅜, 28?, 32?, ½ · 1101, 1108, 1201, 1208: 2⅝, 30, 32, ½ ·
1102 … 1107, 1202 … 1207: 2⅝, 30, 32, ½ (faint). Two L8 × 4 × ⅝ × 0'-7" clip angles at the web, back to back = web + ½", shims; 1" anchor bolts 4" from the plate edges.

### Anchor bolts (SA-151)

- Exterior and core (detail X): 1" A307, hex head, 5" thread, nut and 5 × ½ × 0'-5" washer; schedule A, B (in), D 1", T projection, U 1'-8" (704: 1'-6"), L 2'-7" … 3'-0"; plan location #1 or #2 (four bolts).
- **Corners 101, 103, 106, 109, 157, 159, 201, 203, 206, 448, 451, 454, 457, 459: "See SA-151.2"** — not among the sheets.
- Intermediate (detail Y): 1" A307, 2'-4" long, 5" thread, A 7½" / 10" / 11", plan location #3; 10" from base plate to bottom ... 1'-6" overall.
- Pipe posts: ⅝" A307, 4" thread, plate 7" × 7" at El 242, 2" grout.

## SCA-1 (concrete plan, Sub-Level 5)

- Notes: slab 6" stone concrete on prepared filter stone, top El 242'-0", #3 @ 12" each way 1" clear of the top, unless noted;
  dimensions to concrete faces (not waterproofing); sections not marked: 8-AB4-2; pads schematic (mechanical shop drawings).
- Perimeter grade beam band **4'-3" + 4'-3"** about the column reference line (8-AB4-2.3 D-D says 4'-0" min each side), #11 cont.
- 12" slab at the NW (6-#11, 2 layers); condensate pits N and S (detail 8-AB4-3A); elevator pit 703 / 704 / 803 (8-AB4-4A);
  base plate encasement outlines dashed round every core footing; "typ. for base PL without grillage" (A) and "typ. for grillages" (B),
  "typ. at corner cols of core" (C); 550A posts (6-AB2-197) at the core's east and west.

## WTCI-1064-L / Book 8, 8-AB4 (Sub-Level 5)

- **2.1 A-A, base plate encasement:** rock cut round the footing; footing concrete to its top; grout; the base plate set in a pocket
  filled with concrete to the slab (El 242'-0" u.n.); 3" min concrete beyond the plate edges; the 6" slab sits on a 1½" seat on the
  encasement, 2'-0" typ.; filter stone outside; #4 × 4'-0" dowels @ 12. Remove all forms.
- **2.1 B-B, grillage encasement:** concrete all round the grillage beams, 6" beyond them each side, to the slab; grout under the lower tier.
- **2.2, cols 501, 508, 1001, 1008 (Tower A):** concrete casing from the top of the base plate, 1'-0" to El 242, then 3'-2" above
  (to El 245'-2"), haunched (dashed), 1½" clear round the column plates, 1'-2" to the faces; W.W.F. 6 × 6 – 6/6; 1" seat.
  (Tower B 1001 / 1008 to El 246 / 245, beside grade.)
- **2.3 D-D, grade beam at the foot of the exterior columns:** 4'-0" min each side of the column centre, bottom El 240'-8" u.n.,
  top El 242 (slab), #11 cont. lapped 6'-4", 1½" clear; strut H inside, filled solid; grout; foundation below (PA drawings).
  **E-E, pipe post:** 2" grout, 6" slab, 14 × 14 pier by others, top El 242'-0" or 245'-0".
- **2.4 F-F / G-G / H-H (Tower B):** grade beam at El 243'-6", 4'-0" min each side; slab El 245'-0", 6" slab and curb.
- **2.5 J-J / L-L / N-N / P-P:** concrete walls at Tower B cols 312, 321; typical fireproofed column (3" round the steel, W.W.F.);
  2'-0" × 2'-0" pier at El 242 to sound bearing; P-P a 10" wall on the grade beam.
- **2.6 K1 … K5 (Tower B):** grade beam transition 243'-6" → 242'-0", 4'-3" + 4'-3", sloping 1:6.
- **2.7 Q-Q / R-R (Tower B, line 900):** base plate and grillage encasement up to El 245'-0" / 245'-3", seat 1½", 3" min.
- **3.1 / 3.2 condensate pit and trenches:** pit 12'-9" × 8'-10" inside, sump 2'-2" × 1'-0", 1'-2" deep; walls on footings;
  trench 2'-2" wide; 1" waterproofing.
- **4.1 elevator pit Tower A (703 / 704 / 803):** pit floor El 227'-0", 5'-6" + 109'-9" …, walls 8", sump 1'-6" dia. to El 225'-10",
  bottom of slab El 225'-5½"; walls and waterproofing by the PA. 4.2 Tower B pit at El 242 with a 1'-0" slab. 4.3 pit sections.
- **5, caissons (Tower B):** 3'-6" + 3'-6" pads cast after the temporary caisson is removed.
- **7, pads on grade:** on the 6" slab, El 242, or set into it (detail C).

## R-72 (PA, Tower A excavation)

- Notes: 1a footing elevations are top of concrete; **1b elevations in ( ) are the highest elevation for the bottom of the footing**;
  1c revised in the field to sound rock; 3. footings on sound rock as approved.
- **General excavation grade El 239'-0" inside the tower**, El 241'-0" outside (El 243'-4" to the east).
- **Perimeter:** a continuous concrete band under every wall (hatched), bottoms by stretch (5'-0" steps): wall 100 (north) from the
  NW: 236'-8", 235'-4", 234'-0", 235'-3", 236'-6", 237'-8", 236'-8"; wall 200 (east) 236'-8" then 237'-10"; wall 300 (south) 237'-7";
  wall 400 (west) 236'-8" then 237'-10", 236'-9".
- Core bottoms (highest): 501, 508, 1001, 1008, 601, 608, 901, 908: 232'-7" (908 / 1008: 232'-9"); 502, 503, 506, 507, 1002, 1003,
  1006, 1007: 234'-9"; 504 / 505: 235'-9"; 1004 / 1005: 235'-8"; 602, 604, 606, 607, 902, 903, 906, 907: 237'-9"; 605 / 604 239'-0";
  904 / 905 238'-0"; 701 / 801 235'-4"; 702 / 802 235'-9"; 707 / 806 235'-9"; 708 / 807 235'-8"; **703 / 704 / 803 pit 224'-5"**;
  705 / 804, 706 / 805 227'-0"; interior 1100 … 1109, 1200 … 1209, 500, 509, 1000, 1009: 239'-0" (1000 238'-6"); pipe posts 239'-0".
- R-72 draws several core footings **combined** (701/801, 702/802, 705/804, 706/805, 707/806, 708/807, 504/505, 604/605, 904/905,
  1004/1005, 703/704/803) where SA-1 draws them apart.
- Rock trenches: sub-grade drainage (porous pipe) 2'-6" wide, bottom El 239'-0"; plumbing 1'-10" wide, sloped between the elevations given;
  condensate pits El 236'-4"; elevator pit J-1..3 (outside, north) El 234'-0"; ejector pits; buttresses; rock anchor holes for the
  erection cranes (by others).

## R-73 (PA, Tower A uplift anchorage)

- NW and NE corners: "edge of footing for exterior columns", a continuous footing 9'-8" wide, **depth 3'-0" min**, top El 239'-10"
  (240'-6" at the NE corner block); #10 bars top and bottom, #7 ties; two battered **rock anchors** per column (A, B), #11 / #14S / #18S
  bars in 6" / 8" holes, 20' – 51' long, angles 0 / 12 / 18 / 30°, with 6 × 6 × 1¼ cap plates (Cadweld); per-column schedule (101, 103,
  106, 109, 459, 457, 454, 451, 448, 159, 157, 201, 203).

## R-74 (PA, Tower B excavation)

- General excavation grade El 239'-0" (west half), 241'-0", 242'-8" and 243'-0" (east, over the PATH tube); footing outlines and
  bottoms for every Tower B column (core footings paired: 508/608, 708/807, 908/1008 …), the core trusses' posts N/S 707 … 1007;
  existing PATH south tube (Tunnel F) and its support caissons; "work with F-L-29 & R-75".

## Not among the sheets (asked for or missing from the index)

SA-151.2 (corner anchor bolts) · SB-1, SB-L1, SB-151 … 154 (Tower B foundation plan and grillages) · SCB-1 · F-K-28 / F-L-29 (PA plans of
concrete piers for columns) · F-X-30 … 32 (typical sections, elevator pits) · R-75. The drawing index lists F-K-28 … F-X-32, SB-1,
SB-L1, SCB-1, SCB-2 as missing public records.

## As built (v2.1.1, tools/plans/foundations.py → data/tower_a/foundations.json)

- **Registration of R-72:** R-72 has no grid ticks we could match automatically; the column squares were read by hand on tiles and an
  affine fitted from the model (x, z) to the scan's pixels (25.14 px/ft; residuals 0.03 – 0.69 ft). Stretch boundaries of the strip
  were read by eye on the registered crops, rounded to the 5'-0" / 10'-0" column spacing.
- **Strip stretches as built** (x or z in ft from the tower centre; O / I = the strip's outer / inner edge, 103.7 ± 4'-10"):
  north (from the west) −O..−45 236'-8", −45..−5 235'-4", −5..35 234'-0", 35..45 235'-3", 45..55 236'-6", 55..75 237'-8", 75..O 236'-8";
  east −I..−65 236'-8", −65..I 237'-10"; south −O..−94 237'-10", −94..94 237'-7", 94..O 237'-10";
  west −I..−45 236'-8", −45..45 237'-10", 45..55 236'-9", 55..85 235'-0", 85..92.67 236'-9", 92.67..I 237'-10".
  Tops: 239'-8" under walls 100 / 300, 239'-10" under 200 / 400 and the corners (R-73's top). NW, SW, SE outer corners chamfered at 45°
  (legs to the side wall's reference line, ASSUMED from the scale); NE square.
- **Pits:** R-72's outlines match SA-1's footing sizes within about 0.4 ft, so the footings take SA-1's sizes and R-72 gives the joins
  and the bottoms. Tops snapped to whole inches.
- **1008:** R-72's bottom El 232'-9" leaves 10" under SA-1's top El 233'-7": deepened to SA-1's 1'-0" minimum (El 232'-7").
- **Grillage 801 conflict:** SA-152 gives H 3'-11¾", but Beam E (24I90) + Beam F + the plate add to 4'-3¾"; built from the beams
  (the grout under it is then 4" thinner). To ask the user.
- **504:** the upper tier's length 7'-4" ASSUMED (faint).
- **Corner anchor bolts** (SA-151.2 missing): ASSUMED 4" in from the plate edges, T 1'-0", L 2'-8". Intermediate plates' faint values ASSUMED
  as listed above; their bolts' top 1" above the nut (ASSUMED).
- **Rock:** top ASSUMED El 243'-0" (the user: about El 241 – 245); cut to El 239'-0" inside the strip's outer edge.
- **Filter stone:** El 239'-0" to the slab's underside El 241'-6", inside the strip's inner edge, round the pits (SCA-1 note 1).

## v2.1.2 corrections and additions

- **Grillage spacing (the user: some parts' spacing off).** The sections dimension the **lower** tier out to out (to the flange tips:
  SA-151 A-A 11'-2", the 502 / 503 / 601 groups' L1, 504's 7'-4", 702's 7'-3") and the **upper** tier **centre to centre of its outer
  beams** (SA-151 B-B 8'-6", the 502 group's 7'-6" (B-B), the 503 / 601 groups' L4, 504's 6'-1", 702's 3'-11"). The pipe spacers confirm
  it: 501 lower 8 × (1'-2½" + ¾") = 10'-2" = 11'-2" − bf; upper 7 × (1'-1¾" + 13/16") = 8'-6". v2.1.1 took the upper dimension as out
  to out, and for the 502 group used L4 (the lower bolts' length, 9'-5½") as the upper tier's spread.
- **The 502 group's schedule:** L1 lower out to out, L2 lower length, L3 upper length, **L4 / L5 the lower bolts' length and spacer
  length** (B-B note), L6 not identified on the sections. Upper: 10-24I120 at 7'-6" c/c, bolts 7'-8½", spacers 0'-9 3/16".
- **The 503 group's schedule:** L7 / L8 the second bolt row (6" + L7 / L8 from the top), L9 / L10 the upper bolts / spacers, L11 / L12
  the lower. **The 601 group's:** L7 / L8 the upper bolts / spacers, L9 / L10 the lower.
- **Bolts** (all groups): 1" A307 through every web of a tier, hex head and nut, two washers, 1¼" standard pipe spacers between the webs.
  Rows 6" from the top and bottom (24" and 20" beams); 6¼", 1'-0", 1'-0" (36"). Along the beams: 501 group lower 6" from the ends and
  3 spaces @ 4'-9", upper at 2'-6½", 3'-9¾", 2'-6½" (between the stiffeners); 502 / 503 groups lower 6" from the ends and 3 equal
  spaces, upper at the centre and 6" from the ends; 504, 601, 702 groups three per row (6" from the ends and the centre).
- **Re-read:** 501's upper bolts **8'-8½"** (v2.1.1: 8'-6½", shorter than its grip); 702's upper spacers **0'-8 9/16"** (the note's
  "3 9/16"). Built from the geometry, the spacers differ from the listed lengths by under ¼" except 503's lower (built 10.97", listed
  10 9/16": probably 10 15/16"). 505 / 1004 / 1005 lower bolts (7'-2½") are ½" short of grip + nut: built flush with the nut.
- **Filter stone (the user: feet of stone seems excessive):** no sheet dimensions it. 8-AB4-2.1 draws it filling from the slab to the
  rock; 8-JK5-9 (Book 8, another contract) draws it a layer about the slab's thickness over fill. Built: 6" of stone (ASSUMED) over
  compacted backfill to the rock (El 239) or the concrete.
- **Encasements (architectural):** 8-AB4-2.1 A-A base plate encasement 3" beyond the plate to El 242'-0", the slab on a 1½" seat;
  B-B grillage encasement 6" beyond the beams all round. 8-AB4-2.2: casing round columns 501 / 508 / 1001 / 1008 El 242'-0" to 245'-2",
  plan 2'-4" across (1'-2" each side of the centre) by the column + 1'-2" each end (scaled: about 6'-8"). 8-AB4-2.3 D-D: the grade beam
  4'-0" min. each side of the column line (SCA-1: 4'-3"), top El 242'-0", drawn down to the foundation round the plates and grout.

## v2.1.2: pits, trenches, posts, rock anchors (read for "wrap up Tower A")

- **Plan frame of Book 8 and SCA-1:** dimensions are measured west from the east column line (H) and north from the south one (V):
  x = 103'-7" − H, z = 103'-7" − V, as the columns, the trenches and the walls.  **v2.15.18:** until then F.E. 50's pit was laid out from 103.7, 1.4" south-east; proof of the line:
  703's casing 110'-2" … 106'-10" (8-AB4-4.1) is centred on the column (N 108'-6", z −4.917); 803's north face 99'-8½" is its middle 98'-0½" + 1'-8", as 703's; A-A-11's plan below
  242'-0" has 703 at 117'-6½" on one string with the pit's wall, 116'-9".  Its walls, the slab's edge and the shaft's block now stand on one line (E 116'-9" / 107'-3", N 107'-0" / 97'-1").
  **Tower B's pit** (8-AB4-4.2, `foundations_b.py`), **v2.15.21:** moved the same 1.4" (the user: "confirm it and move it if the plans agree").  They agree: the sheet's strings are Tower A's (118'-5 1/2", 116'-8 1/2", 110'-2", 106'-10", 116'-9", 107'-3", 107'-0", 97'-1"), and from 103'-7" 703's casing (20" half its length) is centred on Tower B's own column 703 to 0.0001 ft north-south and 1/2" east-west, and 803's north edge stands 20" from its column's middle; from 103.7 both were 1.4" off.
- v2.7.12: the B6 slab runs over this pit's walls and 703's / 803's casings to the inside faces (as v2.6.9 meant it: the data named no kind for Tower A's
  pit and the slab took Tower B's rule, stopping at the outer faces: 6" ledges, 703 in a hole, the 4" x 4" corner's two pieces standing alone, seen by the user).
- **8-AB4-4.1 elevator pit (703 / 704 / 803):** inside faces 116'-9" W, 107'-3" E, 106'-4" N, 97'-1" S; 8" walls; floor top El 227'-0",
  bottom El 225'-5½" (on the footing, 225'-5"); walls to the slab; sump 1'-6" dia. to El 225'-10" (not built: a hole in the floor);
  the outside foundation walls and waterproofing "by others" (the R-72 pit's edge). Built: the floor cast round the three base plates,
  the walls round the columns where the plan draws them engaged; the rest of the R-72 pit backfilled under the stone (ASSUMED).
  **Its access opening in the west wall: 3'-0" wide, 4'-0" high, centred on the N/S dimension 103'-0" (the user, v2.8.7)**; to then 2'-0" wide (ASSUMED), centred between 703's and 803's casings (103'-3 1/4").
- **8-AB4-3.1 / 3.2 condensate pits:** inside 12'-9" × 8'-10", walls and floor 1'-0" min., floor 5'-7" below the slab (El 236'-5");
  the trench enters through a 2'-2" opening 3'-11" from the west face. Trenches (C-C): 2'-2" inside, 2'-1" deep, 6" walls and floor
  on the filter stone. Positions scaled from SCA-1 (registered on the corner columns, 12.45 px/ft on the 6082 px scan; agrees with
  its 124'-7", 79'-7", 113'-4", 167'-7", 83'-3"): ±0.3 ft. The trenches' ends at the core and their slope not read (level, ASSUMED).
  **v2.15.1: placed from SCA-1's strings, read at full size:** runs N 181'-2" and N 27'-0"; pits 5'-1" and 3'-4" beyond them, their branches 2'-8" wide at E 91'-4" and E 113'-4"; legs E 124'-7" (ends 1'-0" past its arm: N 165'-4", 3'-0"),
  E 79'-7" (arm N 168'-0", 1'-7"), E 167'-7" (arms N 48'-0", 2'-0" and 2'-4"), E 83'-3" (arms N 48'-0", 5'-6" and 6'-0").  The scaled ones stood up to 2 1/2 ft off and lacked two arms.  A-A-8 draws the same T ends but the two long runs about 1 ft nearer the core;
  its figures there cannot be read; SCA-1's scale agrees with its strings: SCA-1.
- **8-AB4-2.3 E-E pipe posts:** 14 × 14 pier by others on the rock (R-72 239'-0"), 2" grout, plate "7" + 7"" (1'-2" square) with its
  top at the slab's, 4 – ⅝" A307 bolts (SA-151). Plate 1" thick and bolts 4½" off the centre ASSUMED. 12 posts (the Revit).
  **Now (v2.2, v2.10.8):** 550A (6-AB2-197, Book 6's page 767), 20-A-2 Det. A and 20-A-73 agree with E-E: the pier's top at El 241'-10", 2" of grout as wide as the pier up to the
  floor's level, El 242'-0", the slab against it all round; only the plate (1", 3/4", 1/2") stands on the floor.  The bolts end 7" over the pier (5" on 20-A-73) and go 8" into it.  From v2.2 to v2.10.7 the
  grout stood on the floor (the user's picture).
- **R-73 rock anchors:** per column A (outside) and B (inside) battered across the wall by β (0°, 12°, 18°, 30°), α 0°; cap El 238'-6";
  holes 6" / 8" grouted round 3 bars; lengths 20' – 51'. Offsets A / B from the column line read on the low-resolution plan (±1").
  Built hidden (in the rock).
- **Not built:** the mechanical pads on the slab (SCA-1 note 6: schematic, from the mechanical shop drawings); the curbs at Tower B's pits
  (Tower A's built in v2.6.8, A-A-8); the elevator pit's sump; the porous-pipe drainage trenches in the rock (R-72; bottom El 239'-0", the grade).

## v2.1.3: Tower B, part 1 (tools/plans/foundations_b.py → data/tower_b/foundations.json)

- **Frame:** built in Tower A's frame; world = (CX + zA, y, CZ − xA), CX, CZ = 217.0037, 337.0067 (`src/world/frame.ts`). Columns map
  back with xA = CZ − z, zA = x − CX.
- **R-74 registered** on 7 columns (matrix world → tif px, about 25.14 px / ft). Read from it: every pit outline (inked rectangles)
  and bottom (the figures beside them), the posts' pits for 507 / 707 / 806 / 1007 (N and S), the strip's bottoms by stretch.
- **Pits joined** as R-74 draws them: 504/505, 604/605, 904/905, 1004/1005; 701/801, 702/802, 703/803, 705/804, 706/805, 708/807;
  508 with N507, 506 with S507, S707 with S806, 1006 with S1007.
- **Footings:** Tower A's by column id (the user: assume Tower A), re-centred on Tower B's columns; tops from the plates (as Tower A).
  703 / 704 / 803: top El 241 less the plate and 3¼" grout (the FE50 pit floor is El 242, 8-AB4-4.2). East interior columns (bases
  El 243): +2 ft. 13xx / 14xx: 4'-0" square. Pits deepened to the footing's top less 1'-0" where R-74 gives less (about 1" at several
  core pits, 6 – 9" at the east interior ones).
- **Post plates** (ASSUMED, no sheet): the post's outline + 8" all round, 6" thick, top El 241, 3" grout. **Web thicknesses** from
  Tower B's own shapes.
- **Strip bottoms** (R-74): 100 wall 236'-7" / 237'-8" / 232'-5" / 232'-3" / 236'-5"; 200 wall 236'-5" / 237'-10" / 234'-0" /
  237'-7"; 300 wall 237'-7" / 233'-5" / 233'-6" / 237'-8" / 236'-8"; 400 wall 236'-8" / 236'-9" / 234'-0" / 237'-9" / 236'-7";
  stretches split half way between columns, gaps at the truss-carried columns (142, 145, 230, 233, 245, 251, 315, 318, 409, 427, 430).
- **8-AB4-6.1 section A-A (the pilaster / mini retaining wall):** 8" concrete to El 246'-6", 3'-0" x 8" footing (top 241'-6"); R-74
  puts its east face 3'-3" east of the 800 row; A-B-8 (Sub-level 5) runs it 6'-0" past 807 and angles it to the perimeter (scaled).
- **East half:** R-74's grades there are 241'-0", 242'-8" and 243'-0"; the user: the floor was ballast and the plans are not always
  right. Rock kept at El 243 east of the wall; no backfill, filter stone or slab there.
- **Read for v2.1.4:** 8-AB4-4.2 / 4.3 (FE50 pit: floor slab 1'-0" at El 242; walls to El 253, W / E 8", N 1'-2" with a 7½" pocket and
  the notch round 704, S 1'-0"; plan dimensions as Tower A's; rail support inserts; no sump); R-74's condensate pit (NW, 14'-9" x
  10'-10" outside, bottom El 235'-5", 7'-2" east of 1108) and the stippled trenches (bottoms El 239 / 238'-2" / 237'-0" / 237'-7" /
  236'-9"); 8-AB4-2.4 F-F (grade beam 4'-0" each side, top 243'-6", upstand 1'-7" each side of the steel to 246'-0" on the east), 2.6 K
  (the step 243'-6" → 242), 2.7 Q-Q / R-R (east encasements to El 245).
- **Not built:** R-74's "Future Sump Pit"; the PATH tube's temporary support caissons; Tower B's rock anchors (R-75 not in hand).
  1308's footing is drawn turned 18°30' (built square).

## v2.1.4: Tower B, part 2

- **8-AB4-4.2 detail B (Elevator Pit - Tower B):** "Pit El 242'-0"", "1'-0" thick slab @ El 242'-0""; inside faces 116'-9" (W), 107'-3"
  (E), 107'-0" stepped to 106'-4" from 109'-3" round 704 (N), 97'-1" (S); walls N 1'-2" (108'-2"), S 1'-0" (96'-1"), W / E 8"; 703 /
  803 casings 118'-5 1/2" .. 116'-8 1/2", 110'-2" .. 106'-10" and 99'-8 1/2" .. 96'-1"; beam pockets 5'-6" to 109'-9" (7 1/2" deep
  from the N face's dimension). **4.3:** D-D / E-E / F-F walls on the slab over filter stone ("provide key"), to El 253'-0"; G-G the
  slab SCB-2 at El 253 (wall's thickened top to 249'-9"); H-H the PATH track support slab against the S wall; block wall above.
- **R-74, condensate pit:** 14'-9" x 10'-10" (outside), bottom El 235'-5", 7'-2" east of 1108's line, 6'-6" north of it. **A-B-8:**
  "Cond. Pump Pit 12'-? x 8'-?" (Tower A's 12'-9" x 8'-10" taken), "Condensate Pipe Trench 2'-0" x 2'-0" deep with checkered plate
  over, bott. El (+240'-0")", out of the south face, east to 508's corner (A-B-8 registered on 1105 .. 1108, 506, 508: 11.65 px / ft,
  residuals 0.25 ft).
- **R-74 P.P.:** 19 pipe posts (template matched): world (x, z) in `tools/plans/foundations_b.py` (PPW); bottoms El 239'-0" but the
  PATH side's (257.9, 322.5) at El 240'-11".
- **R-74 hatched bands (PATH side):** centres measured (edges 2.4 – 2.5 ft apart): along world x at z 246.92, 261.75, 293.09, 319.77,
  322.34, 351.04, 352.09, 371.68, 382.23, 422.16; along z at x 269.62. Bottoms 241'-0" / 240'-8" (one stretch 241'-8"). Read as the
  footings of 8-AB4-6.2 D-D's 8" walls (top El 242'-0", 8" min.).
- **8-AB4-2.4 F-F** (the PATH side's grade beam): 4'-0" min. each side, top El 243'-6", against rock, an upstand 1'-7" each side of the
  steel to El 246'-0" (weep holes 4" @ 5'-0"); G-G the slab El 245'-0" (1" key); H-H the slab's edge El 245, 8" x 2'-0". **2.5** J-J a
  wall between 312 and 321 to the slab SCB-2 El 250 (not built); N-N a 2'-0" pier to El 242 (not used: Tower A's E-E taken for the
  pipe posts). **2.6** K1 (4'-3", top 243'-6", bottom 240'-6") / K2 (slope 243'-6" -> 242) / K3, K5 (the slab thickened 1:6).
  **2.7** Q-Q, q-q, R-R (line 900, the PATH side): encasements to El 245'-0", the slab on a 1 1/2" seat, the track support slab at
  245'-3" on its stone blanket.
- **8-AB4-6.2 D-D:** 8" wall, footing 1'-2" x 8" min. (top El 242'-0"), to the slab SCB-2 at El 250; 6.3 pilaster caps (El 260'-5");
  6.4 G-G a stair from El 246'-6" to the slab at El 250.

## v2.1.5: A-B-8 re-read for the pilaster wall and the PATH side's corners

- **The wall's position:** A-B-8 draws the band against the 800 row's column boxes (its west edge on their east edges at 803 and 807,
  within a pixel). The model's 801 .. 807 flanges end at world x 223.958: the wall's west face 223.97.
- **Its knees:** vertical (constant-N) vertex lines labelled with PA northings: N 4398.7 at 801's south face, N 4379.2 south of it,
  N 4537.5 at the north knee (the "6'-0"" from 807's centreline). PA to world: x = 217.0037 + (9848.50 - W), z = 337.0067 + (4465.50 - N)
  (R-74's N4465.50 W9848.50 at Tower B's centre, found at world (216.97, 337.29) on the registered sheet).
- **Its runs** (fitted to 465 sections of the drawn band, A-B-8 registered on 1105 .. 1108, 506, 508): south of 801 0.1909 then
  0.3773 ft of x per ft of z, north of the knee 0.2689; both reach the perimeter near 430 / 230 (the PATH trusses' columns).
- **Corners:** the upstand's bands (F-F) stop at 259 and 301 at the NE corner (open, a diagonal reference line across it), and run
  round the SE corner (the vestibule, "VEST El 245.0").
- **Grillage 801 (SA-152 schedule):** E = 24I90 against H 3'-11 3/4" with T 7 3/4" (H - T = 3'-4" = 20 + 20) and the lower bolts /
  spacers 6'-9 1/2" / 0'-9 3/16" (708's, 20I85): read as 20I85.

## v2.4.5: the footings against SA-1's strings
SA-1 registered on 66 columns (register_auto.py, fit [12.4468, 2211.62, 12.4538, 1620.49], rms 1.4 px = 1.4"); each footing read at 3x
with the built (Revit) outline drawn over it.  **Core (39):** sizes as their strings — 501 / 508 / 1001 / 1008 12'-2" x 16'-3", 502
10'-10" x 13'-4", 503 10'-6" x 12'-11", 504 8'-4" x 10'-8", 505 8'-8" x 11'-7", 506 / 507 10'-7" x 13'-2", 601 7'-9" x 10'-4", 602
7'-4" x 8'-8", 603 7'-0" x 8'-8", 604 6'-8" x 7'-10", 605 6'-6" x 8'-5", 606 7'-2" x 8'-10", **607 7'-4" x 8'-9" (the Revit 7'-2":
corrected)**, 608 8'-0" x 9'-8", 701 8'-3" x 10'-0", 702 / 707 / 802 / 806 8'-3" x 9'-6", 703 6'-6" x 7'-10", 704 4'-10" x 4'-8", 705
x 5'-7", 706 7'-1" x 8'-2", 708 8'-2" x 10'-4", 801 8'-2" x 10'-5", 803 6'-9" x 8'-3", 804 5'-9" x 6'-9", 805 6'-8" x 8'-1", 807 8'-3" x
10'-2", 901 8'-0", 902 7'-3" x 8'-10", 903 7'-2", 904 5'-10" x 7'-8", 905 7'-0" x 7'-8", 906 7'-1" x 8'-8", 907 7'-6" x 9'-2", 908
8'-0" x 8'-0", 1002 10'-7" x 13'-2", 1003 10'-11" x 14'-1".  Each centred on its column (no offset strings); the column strings to
the inch: 501 169'-4", 502 149'-3", 503 128'-3", 504 108'-2", 505 99'-2", 506 78'-10", 507 57'-11", 508 37'-10", 601 / 901 169'-8",
602 / 902 149'-9", 603 128'-9", 604 / 904 107'-10", 605 / 905 99'-4", 606 78'-5", 607 57'-5", 608 / 908 37'-6", 701 169'-7 1/2", 702
143'-11", 703 117'-6 1/2", 705 99'-2", 707 63'-3", 708 37'-6 1/2", 803 117'-7", 906 79'-5", 907 58'-5", 1002 149'-3", 1003 128'-4";
rows 144'-1 1/2" / 63'-0 1/2" (grillage centre lines), 129'-5 1/2", 108'-4", 108'-6", 108'-8", 107'-3", 98'-0 1/2", 77'-8 1/2".
**706 and 805: "89'-0 1/2"" (x 14.542), the built columns on 89'-2" (x 14.416)** — also on SA-3 / SA-4 (b5_strings_log): asked.
The drawn outlines are not to scale (608 drawn about 10'-4" deep for its "9'-8""; 908 drawn 10' for its "8'-0""): strings only.
**Interior:** 500 / 509 / 1000 / 1009 2'-11" x 3'-2", 1100 / 1109 / 1200 / 1209 3'-4" x 3'-6", 1101 - 1108 / 1201 - 1208 3'-6" wide
(their other dimension unreadable at the scan's resolution: the Revit's 3'-8" kept).

## v2.4.6: 706 / 805 moved; the grillage encasements filled
- 706 / 805's centre line "89'-0 1/2"" (x 14.5416) on SA-1, SA-3, SA-4 and SCA-1 (four SHCR sheets); the Revit's "89'-2"" the outlier:
  moved (b6b5_rvt.json 'corrections').  Footings, base plates, anchors and encasements follow the column.
- 8-AB4-2.1 B-B "concrete all round the grillage beams": the encasement fills between the beams of each tier (flanges at full width
  over their thickness and fillets, webs between), the grout filling the lower tier's outline under it.
- SCA-1 registered (fit [12.3902, 3005.01, 12.4504, 1623.67], 49 columns, rms 1.7 px): the slab, the dashed encasement outlines, the
  elevator pit (8-AB4-4A), the condensate pits and trenches agree with the build; the "PAD" by 707 / 806 waits for the architecture.

## v2.4.8: checked again
- Every core and interior footing drawn over SA-1 (registered as v2.4.5): each on its drawn outline with the scan's local drift, sized
  to its strings.  Every pit part, base plate, grillage and anchor group centred on its column to 0.1", but 807's footing: 1" south
  (z 5.624, the column 5.542), where the Revit tracing put it so that it meets 708's on SA-1's one shared line (708 "10'-4"" and 807
  "10'-2"" centred on their columns would leave 1/2" between them).  Kept: the shared line drawn.
- 706 / 805 at x 14.5416 in every file: columns.json, b6b5_rvt.json (x_revit kept), their pit, base plates and anchors (centred).
- B6 bare steel (Tower A): 0.53 M samples, all in the flange zones: the fillets' and the stiffeners' edges by the I-beams' sloped
  flanges, enclosed in the encasement.

## The finish floor over it all (v2.6.9, the user)
8-AB4-2.1 seats the 6" slab round each encasement's top; built so until v2.6.8.  The user: "the finish floor should be consistent everywhere.  the tops of the foundation encasements should stop under the traditional floor slab".  Now the encasements, the
condensate pits' and trenches' walls, the elevator pit's walls and casings, the pipe posts' 14 x 14 piers and the grade beam (Tower A's all round, Tower B's west of the pilaster wall) end at El 241'-6", and the slab, El 242'-0", runs over them to the real openings.
Tower B's PATH side (El 245) and its FE 50 pit's own slab are unchanged.

