# B1 -- the SERVICE LEVEL, El 294'-0" (model y = -8; storey 16'-0" to the concourse, El 310).  Round 073 working notes (2026-11-17).
The user (05:24): "go ahead and do B1 ... the walls of b1 are white tiles with black rails along the walls at waist height and black floor trim. that's in the main
areas / corridors. rest is CMU i think. i sent two updated cad plans to help with layout. FE-5 is the newer vertical door freight elevator for b1-b3."
(05:27): "that does mean elevators and stairs too. j1 thru j3 have photos in the elevator manual. you'll also need to change the button in the concourse level sub
elev lobby to down only instead of up only.  be very very careful ... make this round 73 and hammer it all out."  (05:36) + E-A-6, 89, 94, 100, 126-128 (prelim).

## Sources (scratch: /tmp/claude-0/b1; tools: reg.py (homographies), ov.py (overlay), grid.py, pxgrid.py)
- A-A-16 "SERVICE LEVEL EL 294 FLOOR PLAN" (Tower_A___Architectural.pdf p.16, 4872 x 3617; A16.png): model x = (px-2171.75)/11.713, z = (py-1642.5)/11.713
- A-A-17 (p.17: enlarged plans?), A-A-18 (p.18), A-A-19 (1st floor); user's photos aa17/aa18/aa19.png, lj2.png (L-J-2: the J elevators)
- E-A-7 "LIGHTING AND POWER SERVICE LEVEL ELEV 294" (ea7.png 7559 x 5396): px = 18.736*[x + .004 z] + 3375.5, py = 18.736*[z - .004 x] + 2396.2  (rot .23 deg)
  -> perimeter column centre line at +-103.7 (N -103.7, S +103.7, W -103.7, E +103.7); checked on all four sides within 0.3'
- E-A-72 (ea72.png: substation SS-PA plan + LCAL schedule), E-A-8..11 (ea8..ea11.png: floors 1.. core lighting), E-B-7 (eb7.png), closet C plans (misc1)
- E-A-6 (ea6.png, sub-level 1 El 284), E-A-89 (ea89.png light + power riser SL5-24), E-A-94 (ea94.png emergency ltg riser SL5-24), E-A-100 (elev dist panels),
  E-A-126/127/128 (primary feeder pull + splice chambers, risers)
- 2001 CAD plans (photos): cad3.png (1320 x 1616, clean lines, ~5.5 px/ft; homography in reg.py H_c3, residuals < 0.6'), cad2.png (same plan, other photo),
  cad1.png (1512 x 2016, ~4.45 px/ft, WITH ROOM LABELS: W wall x 395, N wall y 925, S wall y 1848)
- O&M Manual 20 (attachments 288a36c6-...binder.pdf; OCR in /tmp/claude-0/b1/manh): p.166 fig 2.41 below-grade elevator location diagram; p.171-173
  figs 2.46 / 2.47 (J-2's car operating panels, right and left) / 2.48 (hall call pushbuttons, below grade elevators, concourse: ONE button, a DOWN arrow, in a
  dark recessed plate; a "Public Parking" sign over it; a DR OPEN / RESET recall keyswitch over that); text p.2-25: Group I J-1, J-2, J-3 passenger, "in the
  northern edge of Tower A"; light traffic: one car parked at the Concourse, one at B2 or B3, one at B4; EMERG STOP; B5 / B6 keyswitches in the car.
  p.2-6: J-1, J-3 fed from Substation 294A switchgear section A, J-2, J-4, K-1 section B; EMR "6 inches below Plaza".  J-4 = freight near Natures Pantry (concourse, B1 only).

## Room labels on cad1 (2001)
NW: "PLENUM" outside N wall; NW corner shafts "OPEN TO BELOW"; "METAL PLENUM" / "FAN ROOM" (x -95..-70, z -88..-73); "N/A HIGH VOLTAGE" (the substation, x -52..+11,
z -103..-72); "World Trade Field Offices 3165 SQ FT UNDER ABATEMENT" (1967 UNASSIGNED SPACE #2: x -96..+11, z -72..-41); "PA POLICE 606 / 341 / 195 / 50 SQ FT" (west
side, z -41..+13); "UNOCCUPIED 168 / 138 SQ FT" + "CELLAR STAIR NO.3" in the core's middle band.
NE: "ELEV. LOBBY 1" (the J cars, outside the N wall); "SECURITY SYSTEM UPS ROOM"; "AMERICAN BUILDING MAINTENANCE 1986 SQ FT NO RECORD IN SSMS"; "VENDOR UNDER P.A.
CONTRACT ... SEE MGR. OF REAL ESTATE"; "UNOCCUPIED 253 SQ FT"; "STAIR NO. J-4"; "FIRE PUMP ROOM 1508 SQ FT"; "TEL. CLOS."; "U.S. POSTAL SERVICE ... 568 SQ FT EXP 12-31-09";
SW: "UNOCCUPIED 629 SQ FT NOW OCCUPIED BY WTC CONSTRUCTION"; "SUGGEST DEMOLITION P.A. STORAGE 500 SQ FT" (x2); "STAIR NO. K-1"; "PLENUM OPEN TO BELOW"; "HIGH VOLTAGE N/A";
"P.A. GENERAL SERVICES STOCK ROOM 3191 SQ FT" (S of the core, W half).
SE: "WINDOWS ON THE WORLD STOCKROOM WT 3002 1161 SQ FT"; "COFFEE STATION STOCKROOM WT 3073"; "WINDOWS ON THE WORLD STOCKROOM WT 3002 2507 SQ FT"; "FIRE ALARM";
"VEST." x2, "LOBBY" (x 77..103, z +25..+72: the 1967 AIR LOCKS / LOADING DOCK VEST.); the freight elevator (FE-5, X box) x 93..103, z 79..91 at the east wall.

## Decisions made while building (round 073; src/29_yservice.js)
Model: Y = -8 (El 294), top of walls 7.67 (underside of the concourse slab).  Perimeter column line +-103.7, wall inner face 103.2; box columns at k*10', k -9..9.
Registration check E-A-7 <-> CAD: residual < 0.6'.  cad2.png (IMG_2308) = the LABELLED 2001 plan, 5.5 px/ft, centre (624, 777): x = (px-624)/5.5, z = (py-777)/5.5.
Core (E-A-7 at 24 px/ft): N-S service corridor x -3..2.8 through the core; E-W main service corridor z 7.25..23.25 (the entrances' wall lines as upstairs: FE 50 on
z 7.0, CE 6 on 23.5); alcove x -13.75..-3, z -24.07..-13.6 (CE 17 opens SOUTH into it at z -24.22, FE 49 opens NORTH into it at z -13.45), open to the corridor on its
east; CELLAR STAIR #3 x 3.3..12.6 (lobby stair's well), z -23.9..-4.5, door on the corridor at z -7.5; ELEC. CL. 'C' x 4.6..10.4, z -2.6..6.5 (LP-C / RPC on its north
wall; ELEC SHAFT east of it); PE 7's place at this level = PRIMARY PULL CHAMBER (south, col 1004), the strip north of PE 18 = the north pull chamber (col 505) -- 2001
"TEL. CLOS."; FE 48 (x 4.3..13.6) and CE 5 (x 14..23.2) open north on z 23.5; under the local banks' lobbies: two rooms (C, D -- "UNOCCUPIED 168 / 138 SQ FT") and
MEN (B) / WOMEN (A), each behind a stub of corridor off the main one.
2001 rooms (cad2 labels; areas check): UNOCCUPIED 253 SQ FT = x -6..11.7, z -72.5..-54.5 (pair of doors south); American Building Maintenance 1986 SQ FT = the block
x 18.3..62, z -98.8..-52.4 (UPS room in its NW corner, three vendors' rooms along the south); FIRE PUMP ROOM 1508 SQ FT = x 62..97; WTC construction 629 SQ FT =
x -97..-67.5, z 22.3..41.5; P.A. GENERAL SERVICES STOCK ROOM 3191 SQ FT = x -62..-3, z 44.5..103; Windows on the World stockroom 1161 = x 2.8..43, z 44.5..73; Coffee
Station stockroom 791 = x 43..72.5.  A north corridor z -103.2..-98.8 runs from the J lobby's door (x 15) east to stair J-4 (E-A-7's lights 'b' along z -101.5).
FE-5: cad2's "ELEV." X box east of the core: x 75.6..89.3, z -19.5..-10.4 (13.7' x 9.1'); built opening SOUTH (ASSUMED).  The SE X box (x 92..103, z 79..92) is an
old A.C. shaft (E-A-7: V.T. lights), not an elevator.
E-A-72: cols 115..133 = x -50..+10 along the north wall, 1102..1105 = x -50,-30,-10,+10 at z -73.  Transformers T-PA4 / T-PA3 x -46.5..-42.6 / -39.5..-35.3,
T-PA2 / T-PA1 x -12.1..-7.9 / -5.1..-0.9, all z -91.6..-82, 2500A network protectors north of each; switchboards SPAR (north) / SPAL (south) x -27.2..-18.8;
LCAL on the south wall x -18..-10.3; EPC-SLA + 150 kVA transformer NW; pull boxes.  SPAL: L-3 MCC, L-4 F-SPAL-4 1600A -> LCAL, L-6 water supply pumps, L-BT fire pump;
SPAR: R-BT1 -> EPC-SLA (auto xfer), R-1 MCC, R-4 water supply pumps, R-8 sprinkler + jockey pumps.  LCAL: L-3 F-LCAL-3 (balcony ltg, 400A sw), L-5 F-LCAL-5 -> LPC panels
SL-A .. 6A, L-6 -> LPC SL5A .. SL1A, L-8 EL 294 power (60A sw), L-15 -> RPC panels, L-16 F-LCAL-16 (balcony ltg, 600A sw = the lobby's feed).
E-A-94: emergency panels in Cl. 'C': ERPC-SL5A, ERPC-S2A, ERPC-1A, ERPC-4A, ERPC-7A.  Stair #3: 2nd floor up on ERPC4A-2,4,6; 1st floor and below on ERPCSL5A-1,3,5;
stairs #1 / #2 at the base on ERPC4A-1,3,5 / 3,5,7; stair K-1 on ERPCSL3A-18,20,22.  E-A-7's tags at this level: ERPC1A-5 (loading dock vest), -7,9,11 (main corridor),
-8,10,12 (service corridor), -13,15, -14,16, -1,3; LPC-1,3,5 / 2,4,6 (mail room) / 7 (pump room) / 8 (elev lobby) / 28.
Cellar stair: four flights of 7 risers (16'-0"), under stair B's flights; the lobby slab open over the whole well north of the south landing.
J cars: LIFTS.J1 x 4.62 (w 4.5), J2 16.4, J3 26.1 (w 4), wall line z = zN - .25 = -113.73; lobby x -0.5..30.8, z -113.48..-103.78; group 'J' in 31_elev.js; cab = the
local cab with its own panel (31_cab.js copSub).

## The overlay check (round 073, second pass): the model drawn over the registered sheets, every area re-read -- what changed
Tools (scratch): mo.py (the model's walls / doors from W.PH + DOORS drawn on cad3 rectified, six tiles), mo2.py (twelve tiles at 15 px/ft), clean crops at 18 - 36 px/ft;
cad1 (the black-and-white labelled photograph) is NOT registered better than ~2.5' at its edges -- used for labels and topology only; positions from cad3 (H_c3) and E-A-7.
The first pass had the partitions wrong in many places (it was laid out from the sheets at too low a zoom).  What the sheets show, and what is built now:
- THE CORE at this level: its north face is the closets' wall at z -43.3 (E-A-7: CLOSET, CLOSET, PRIMARY PULL CHAMBER -- the pull chamber stands out to z -49.5,
  x 2.7 .. 12: "TEL. CLOS." on the 2001 plan, its door on its east side); its south face is the pits' wall at z 37.75 (E-A-7: ELEV. PIT P.E. #8 .. 11, #1 .. 4,
  PRIMARY PULL CHAMBER at P.E. #7's place, C.E. #6, F.E. #48, C.E. #5), with shafts and columns on it to z 43.5 .. 45.3.  The rooms south of the core run up to z 37.75.
- Doors on the main corridor's south wall (2001 plan) at x -64.4, -49.5, -37.8, 27.1, 43.5, 51.5 open on the elevator pits; on the core's north face at x 20.25, 31.6
  (CLOSET, E-A-7), a pair at 52.5, and one at -10.6 on the field offices' side.  Built as doors kept locked.
- The JUNCTION: the service corridor (x -3 .. 2.8) ends in a recess x -5 .. 11.5, z -55.45 .. -49.5; a pair of doors north into the UNOCCUPIED 253 SQ FT room
  (x -6 .. 11.7, z -72.5 .. -55.8), which is open on its west to the field offices (cad1: a gap in a thin partition).  The 2001 plans (both) draw a partition on x 11.7
  between the recess and the north corridors -- no door in it (E-A-7, 1967, has none): the service corridor does not reach the J cars' lobby directly.  Built as drawn; ASKED.
- NORTH-WEST: the shafts (OPEN TO BELOW) x -103 .. -69.5, z .. -90.5; the A.C. TRANSFER PLENUM (E-A-7) x -69.5 .. -51.5 north of z -90.5 (a door in its south wall at
  x -55.5; a 2001 partition on x -60); the FAN ROOM x -103 .. -69.5, z -90.5 .. -72.5 (METAL PLENUM against its east wall, the fan west; door in its SOUTH wall at
  x -79.5); the bay x -69.5 .. -51.5 open south to the field offices; the substation's doors: west at z -77.5 (from the bay, swings in), east a pair at z -87.2 (swings
  out to the corridor) and a single at z -79.2 (swings in); an X box (pull box) x 5 .. 9.8, z -75.3 .. -73.4.
- Columns inside: a row on z -73 at 20' (E-A-72's 1101 .. 1105 and on east), a row on z +72.8, two at (+-90, -40).
- AMERICAN BUILDING MAINTENANCE's block x 18.3 .. 59.4, z -97.4 .. -53.4: SECURITY SYSTEM UPS ROOM (x .. 31.1, z .. -84.8; doors west from the corridor and east), a room
  south of it (door at its south-east corner), the main room (x 31.1 .. 59.4, z .. -77.8; a pair at its east end), a hall, two VENDOR rooms at the south-west (doors each
  side of their partition), an alcove (door from the corridor at x 46.1), a pair from the corridor at x 55.9.
- The PUMP ROOM x 59.4 .. 97, z -97.4 .. -53.4, its door at the south-east (x 95); STAIR J-4 is INSIDE the wall, in the pump room's north side (x 71.3 .. 90,
  z -103.2 .. -94.3; E-A-7 "STAIR J4", "DN"; an exit light at its west door on the north corridor) -- the first pass had it outside the wall.  A door in the
  perimeter at x 76.75 leads north from its landing (what is there is not built: kept locked).
- STAIR K-1 (E-A-7): x -114.2 .. -105.3, z 68.5 .. 82, flights north - south, OUTSIDE the west wall; its VEST. z 61.5 .. 67.5 runs through the wall between the columns
  at z 60 and 70 into the west corridor (x -103.2 .. -98 along the wall from the west vestibule).  The 2001 plan also has pairs of doors in the west wall at z 12.6 ..
  18 and z 52 .. 57.5 (kept locked: what is outside is not built).  The first pass had the stair at z 62 .. 74 with a door at z 65.
- WEST: walls on z -43 (PA POLICE 606 SQ FT north of z -21.7: a pair at x -86.3 opening north), z -21.7, z -1.3 (a door at x -91.8 and a pair at -85.6 opening south),
  a partition on x -89.5, z 12 (a pair at x -83.6 opening south into the corridor); the corridor z 12.3 .. 18.5 with a pair across it at x -77.4 and the pair at the
  core's face (x -67.2).
- SOUTH-WEST: WTC construction's room (629 sq ft) x -97.65 .. -67.5, z 18.8 .. 51.7 with diagonal walls at its south-east (drawn square here), a toilet x -73.3 .. -67.5,
  z 33.3 .. 40.5 (2 fixtures), a corridor z 52 .. 57.2 from the west corridor, a hall east of it, P.A. STORAGE 500 SQ FT twice (west: x -103 .. -78, z 57.4 .. 78.8;
  east: x -67.5 .. -42.25, z 37.75 .. 58.2), a diamond-shaped room between (drawn square), PLENUM OPEN TO BELOW / HIGH VOLTAGE shafts south of z 79.
- SOUTH: the service corridor ends at a door on z 50.5 (opens north) into the P.A. GENERAL SERVICES STOCK ROOM; a small room west of it (x -11.5 .. -3.7); the stock
  room's east wall on x ~3.4 with double doors at z 47.4 (from the corridor into a room x 4 .. 16, z 44.3 .. 57) and z 61.75 (into the Windows on the World stock room);
  the two Windows on the World stock rooms are one space (thin lines in it = cages or shelving, NOT built); the COFFEE STATION's x 46.4 .. 71.3, z .. 73.1.
- EAST: the corridor x 71.6 .. 79 from z 43.9 south (the FIRE ALARM room x 72.2 .. 79, z 23.9 .. 43.2 at its head, entered by a pair on z 43.55; a door across it at
  z 72.8; pairs on both sides at z 60; a pair at z 77.5 and an opening at z 90 .. 93.6 on its east; an opening z 85 .. 91.5 on its west); the lobby block: two vestibules
  x 79.6 .. 91.2 and 92.4 .. 103 (z 27.6 .. 47.4; a pair in the north wall at x 85.65, a pair in the south wall at x 97.35, an opening at x 85.35), the LOBBY to z 78.3 /
  81, the south vestibule x 79.6 .. 90.4; an X shaft x 91 .. 103, z 78.3 .. 92.5.
- The EAST HALL: a thin partition on the core's east face line across the main corridor's end with a 3.9' opening (z 13.8 .. 17.7); the room north of FE-5
  (x 75.3 .. 85.2, z -31.5 .. -19.8; cad1's leader: U.S. POSTAL SERVICE ... 568 SQ FT); a thin line from the core to its north-west corner; FE-5's "ELEV." X box opens
  SOUTH (wall stubs each end of its south side) -- the first pass's assumption holds.
- Under the local banks' lobbies: a wall across each stub at z -7.25 (C, D: a pair of doors) / z -8.25 (B, A: the toilet's door at one end -- drawn with arcs both
  sides, double-acting -- and a small closet's at the other).
- The round 072c pit walls of the lobby's shuttles stood inside this level's solids: the shuttles' pits are openings in the solids now (29_ybase.js lays their floors).

## Round 073b (2026-11-17): the user's answers -- what was rebuilt and from what
Scratch: /tmp/claude-0/k1m (crops), /tmp/claude-0/s73f (overlays ov/*.png: the model's colliders and doors drawn on the rectified 2001 colour plan, contrast stretched -- ov.py; dump2.js).

**Line weights on the 2001 colour plan (cad3), seen once the contrast is stretched:** heavy double lines = masonry; thin single lines = light partitions (in the stock rooms: the
cages, the user "yes"); heavy black dashes in groups of two or three = labels blacked out (not building). The black-and-white plan (cad1 / cad2, leases to 12-31-99) is OLDER and differs
at the south-west corner (a double-acting pair on the hatched shaft's line; a full diamond; a heavy dashed line across the stock room at z 62.8): the 2001 plan is followed.

**South-west (x -80 .. -58, z 40 .. 104), points read at 26 / 55 px/ft:**
- the construction room's south wall z 51.7 to x -78.6, then bending 28 degrees north of east to the shaft (C -73.35, 48.85)
- the hatched shaft with the thin partition wrapped round its west side: one solid 6.3 x 4.4 at 45 degrees, corners W -77.70, 44.60 / N -74.59, 41.49 / E -70.13, 45.94 / S -73.25, 49.05; a short diagonal from the toilet's corner (-73.3, 40.5) on the shaft's north-west face
- P.A. storage (north-east of the hall): a diagonal wall from C to Q (-65.6, 58.2), 50 degrees south of east, a PAIR 6'-0" centred 3.76' from C opening into the hall (the two leaf strokes on the plan stand open at 90 degrees: the model's leaves land on them); its south wall z 58.2, east wall x -42.25; the toilet opens into this room (no wall is drawn between the shaft's corner and the pair)
- the hall's south wall z 57.4 to A (-73.7, 57.4), then the long diagonal A -> D (-59.0, 75.1) parallel to the pair's wall, 5.7' from it; the south store's door 3'-0" centred 11.43' from A (hinged north-west, swinging in); the wall runs 1.9' past D (the plan's cap)
- D -> the alcove's wall (-70.6, 83.6): a door 3'-0" at its south-west end (the plan's leaf stands open into the store: the model's lands on it)
- the corner: shafts west of x -80.4 and south of z 89.6; between them an alcove (x -80.4 .. -71.1, z 79.8 .. 89.6) open at its north-east to the store -- its north wall from x -80.4 to -75 with a stub 2.6' north, its east wall x -70.5 from z 83; three bars drawn on its west wall (not built: unknown)
- the heavy diagonal (1'-0") from the alcove's east wall (z 84) to the south wall at x -60.4
- the hall opens east into the General Services stock room between Q and the long diagonal: no door is drawn; the hung ceiling ends there under a wall over it
- NOT BUILT, asked: a wedge and a dot beside the pair and a thin line bowing east of it (x -67.3, z 50 .. 55); the toilet is drawn as two compartments with their own doors and no room door (built in 073 as one room with a door: unchanged)

**Cages (thin lines; x, z):** Windows on the World / Coffee Station: (16.7,56.8)-(19.4,56.8)-(19.4,60.7); (23,56.7)-(27.6,56.7)-(27.6,65.2)-(24.4,65.2); (3.56,65.8)-(11.5,65.8);
(15.2,65.8)-(22.6,65.8)-(22.6,77.2)-(26,77.2); (27.4,68.7)-(27.4,75.1); (22.4,80.7)-(22.4,87); (27.4,79)-(27.4,85.1)-(37.3,85.1); (41.5,85.1)-(51.2,85.1)-(51.2,88.5);
(44,85.1)-(44,73.55)-(46.3,73.55); (54.5,85.1)-(61,85.1); (65,85.1)-(70.87,85.1); (32.3,88.5)-(32.3,91.6)-(22.4,91.6)-(22.4,96.6); (36,91.6)-(45.5,91.6); (49.5,91.6)-(57.8,91.6);
(61.5,91.6)-(70.87,91.6).  General Services: (-56.5,67.1)-(-50.5,71.55)-(-43.75,71.55); (-39.85..-32), (-28..-20), (-15.9..-7.75), (-3.75..2.7) at z 71.55 (just north of the
columns' faces).  Round 073's block walls at z 85 (x 65 .. 71.3) and z 91.5 (x 62 .. 71.3) were these thin lines.  The thin lines that carry the south-east corridor's walls on
south of z 73 / z 82 stay walls (the corridor is tiled).  A door is drawn on the room north of the two shafts at the south wall (x 18 .. 21.4, z 96.7): not built, asked.
ASSUMED: chain link 8'-0" high on 2" posts at 8' or less, a top rail; openings where the lines stop (no gates drawn).

**K-1 (the user's marked-up screenshot + E-A-7 + the 2001 plan):** corridor x -121.3 .. -104.2, z 61.7 .. 68.07 (E-A-7's VEST.) through the wall's opening; vestibule x -121.3 .. -114.33,
z 68.73 .. 74.87, a door in its north and its south wall beside the stair's west wall; the hall south of it (ceiling 7'-6" under the stair's enclosure); the stair r [-113.67, 68.73,
-105.3, 82] entered at its south end, up in the east lane; guards along x -113.6 and z 78.5 round the space under the return flight; the corridor on south along the west wall to z 103.2.

**Pump room (the plumbing sheet's PART PLAN PUMP ROOM, no scale; placed on columns 1108 = (70, -73), 1109 = (90, -73), checked on the 2001 plan's outlines and E-A-7's pads):** FIRE
PUMP (76.6, -66.9), SPKLR PUMP (83.45, -66.45), SPKLR JOCKEY PUMP (90.1, -67.2), their starters on the south wall; the 8" main at z -74.4; house pumps No. 4 .. 1 at x 65.6,
z -91.3 / -86.1 / -81.1 / -76.0, suction main x 61.2, discharge main x 68.9; the meter and backflow preventer along x 94.6; three H.W. HEATER NO. 1 at x 62.75; two H.W.C. pumps
at (66.6 / 69.3, -55.3); the recording thermometer on the shaft's face.  The little stair to B2: left out (the user: removed).

**Ceilings (the user):** main corridor 9'-0"; the other corridors and the east lobby 9'-6"; the east hall and the rooms open to the structure.
**Entrances:** matte black doors / jambs / head; white stickers on the jamb: B1 and the car (17, 6, 50, 48, 49, 5, J1 - J3; FE-5).
**Partitions' corners:** B1's partitions are noted first and built together (29_yservice.js flush): two that end at one point each run on to where their outer faces meet.
