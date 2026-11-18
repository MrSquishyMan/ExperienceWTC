# Floors 1-9 (the base) -- working notes read off the sheets (2026-11-14/15).  Phase order (the user): 1 exterior/cladding, 2 main lobby
# (1st + 2nd floor core, walls, windows, openings, doors -- all exterior + mall revolving doors 9'-0"), 3 the rest (3-9 core, E, M).
# Finishes (the user): walls Carrara white marble; floors Sardinian gray granite; vinyl asbestos tile in the service corridor.

## Sheets
A-A-19/20 1st fl (concourse, El 310) full / core; 20A 1st intermediate; 21/22 2nd (plaza, El 332 -- title block says 337, elevation says 332: 332 used);
23-30 3rd-6th; 31/32 7th (lower mech, 390); 33/34 8th (upper mech, 404); 37-39 9th-16th.  A-B-20..35 = tower B, legibility only.
A-AB-303 typical facade elev; 305 N+E base elevs; 306 W+S base elevs; 307 column cover contours at base (the tree); 308 facade elevs + sections at base;
309 facade details at base; 310 entrance details; 311 corner elevs + plans at base; 312 corner details typical; 313 elevs + sections at 7th mech; 314 louver details.
A-AB-240 elevator door frames; 251 lobby concourse core plan; 252 plaza floor plan + balcony railing; A-A-253, A-AB-255/256 lobby elevations A-H;
259 plaza ceiling; 261 elevator lobby elevs; 262 main corridor; 263 local elev lobby; 264 escalator; 265/266 core walls; 267 exterior corner; 268 signs + decorative panel;
269 elevator lobbies; 270 misc.  A-WP-1..6 paving/lighting/waterproofing master plan.  E-A-8..16, E-AB-1..4 electrical; M-A-13..26 mechanical; SA-8..20 + TowerA_Structural.pdf.
PDFs: Vista Hotel Liberty Room / 1WTC entrance 1994 (14 sh); WTC-861.089 fire command centers (20 sh); plaza granite pavers (7 sh).  JP Morgan lobby plan = layout master.

## Levels (El -> model y = El - 302)
1st 310 | 2nd/plaza 332 | 3rd 344 | 4th 355.5 | 5th 367 | 6th 378.5 | 7th 390 | 8th 404 | 9th 414 | 10th 426
Plaza glass (308 B): sill 332; lower lite to 349 (17'-0" max, at centre); curved spandrel 2'-6" min (349-351.5), its top / bottom edges arcs R 11'-11";
middle lite 13'-6" to the muntin at 365; top lite 18'-3" to the head 383'-3" (51'-3" in all).  Al soffit 5"; Al spandrel 6'-9" to fin 7th (390) + 1'-4" coping = 8'-1"
(383'-3" -> 391'-4").  MER band open 17'-0" (391'-4" -> 408'-4"); louvers 16'-7" on a 1'-9" sill, 3'-10" behind; soffit; 9th spandrel 6'-11" (408'-9" -> 415'-8", top of
stool 1'-8" over the 9th floor).  Washer-track projection ends 4'-4" over the 9th floor (313 J: tapers out over its last 1'-3").
West face (306, 308 C): concourse glass 310 -> 326'-9" (16'-9"), insulated Al spandrel panel 5'-3" to 332, then as the others.  N / S: plaza at 332, stairs down to 310 at their
west ends (insul. Al panels below the plaza line there).  E: plaza level.  Doors: 9'-0" (revolving 6'-6" dia in a stainless drum, swinging with balanced hardware).

## The tree (A-AB-307)
Three columns at 3'-4" -> one trunk; trees at 10'-0"; tree centres on columns i = 0, +-3, ... +-27 (corner column +-29 alone; 311: 6'-8" corner col -> first trunk).
Above (sect A): each cover 9 1/4" + 6" projection + 9 1/4" = 2'-0 1/2", 1'-3 1/2" between.  Trunk (sect H): 7" | 7 5/8" | 3/4" | 7 1/4" | 3/4" | 7 5/8" | 7" = 3'-2"; 6'-10" clear between.
Depths beyond the COL REFERENCE LINE: wing face 1'-7" (tapers to 10" going up through the MER band: sect I-L / 313 E); side projections +6" at the coping -> +9" at 383'-3" and below
(2'-4"); centre projection 2'-1" (6" proud) all the way; merged inner wings 1'-7" above El 375, tapering to 2'-0 1/2" at El 370 and below.  Spandrel between trees 4" beyond the
line; "line of Al spandrel panel at tree" (between the limbs) 9 1/2".  Glass 6" inside the line (sect L).  Projection faces polished stainless from above El 414 to grade (313).
Limb curves traced from the elevation (px table in src/29_ybase.js): limbs leave plumb ~2' above the head, the V between limb and middle column closes ~El 379.5, trunk straight
below ~El 371.  Model: REF (col reference line) = CLAD - 10" beyond WH (typical cover face = 10").

## Corners (311)
Corner panel on the diagonal 1'-11 1/8" + 3'-4" + 1'-11 1/8" (Al, A.C. duct behind, marble inside, 6" block) -- as the crown.  NW corner elevation shows glass lites beside
the corner column; 7th floor corner: a vestibule on the diagonal (C-311).  TODO phase 1b.

## Plans (A-A-19 / 21, JP Morgan)
1st: lobby all round the core at El 310; W entrance (2 revolving + swinging, vestibules) to the drop-off / carport; E a run of revolving doors to the concourse (mall, PATH);
N to Customs / 6 WTC / WFC, S to tenant space / 3 WTC (Marriott); escalators E of the core up to the plaza level; stairs to the plaza outside at NW and SW.
2nd: a balcony round the perimeter; the floor open round the core in a rounded rectangle (~135' x 176', "line of balcony above"); doors to the plaza E (4 sets), N, S.
3rd-6th: core only (storage) -- the lobby is open from 332 to the plaster ceiling under the 7th floor all round the core.

# PHASE 2 -- the main lobby (working notes, 2026-11-15).  Scratch crops: /tmp/claude-0/sp56 (ab251.npy = A-AB-251 as a bool array, 75 px / ft)
## Review of pass 055 (the user, 06:45): "a beautiful pass".  Notes to fold into the lobby pass:
1 marble on ALL the inside faces of the corners, the bowties (curved spandrels) and the tridents (trees)
2 "instead of a raised wall, technically its black railings" (the walls I stood round the plaza stairs)
3 7th floor column tops: "don't suddenly stop angling and go straight, they begin to angle sharper"
4 the 7th floor spandrel between the forked columns: darker, like the typical spandrels above
5 (06:47) "the lobby glass is more clear with that greenish hue"
## Orientation / scale
JP Morgan plan and A-AB-251 are north-up, west-left = the model (x east, z south; N row of the core = z < 0).  A-AB-251 is 75 px/ft: model x = (px-6213)/75, z = (py-5133)/75.
Core at the lobby (marble faces): x +-68.33 (136'-8" by the N dimension string), z +-43.4 (86'-9" measured).  E-W main corridor through the core z 7.9 -> 23.3 (15'-5").
N face (z=-43.4): 12 shuttle doors (78th sky lobby) 5'-2" wide, from the W end at: 4.458 13.875 25.458 34.875 46.458 55.875 | centre opening 6'-5 1/2" at 64.833 (between
2'-10" piers) | 74.792 84.208 95.792 105.208 116.792 126.208 (ft from the W corner; x = that - 68.33).  Between a pair: a 1'-1" minor column; between pairs: a 2'-8" major column.
S face: 44th sky lobby express (4 W + 4 E), the two Windows on the World cars W of centre (= the model's PE#7 / CE#6, x -35.6..-4, z 23.5..38), centre.
Middle band: four N-S local lobbies off the corridor's N side (W to E: 33-40, 25-32, 17-24, 9-16), 3 cars each side; freight + stairs in the centre.
## Sections (A-AB-265)
B (at the shuttle doors): door 7'-6" high, stainless transom panels flush with the doors above to 8'-4 1/2"+8'-4 1/2" = 16'-9" (ceiling El 326'-9"); alcove 4'-7 1/2" deep from the
"marble reveal (major col.)" to the doors; marble fascia over the alcove from 326'-9" to 332 (5'-3"); st. stl. lanterns both sides of all cols (5'-8" up?); above the plaza level the
shaft fronts are #8 finish stainless panels on fireproofing back-up between marble major / minor columns, in 8'-0" courses, top of marble El 380'-7 1/2".
C (midpoint, E/W walls): marble panels 8'-0" (16'-9" as 2 equal below the plaza; 18'-3" as 2 equal 332 -> 350'-3"; 34'-0" as 4 equal above), shelf angles at 332'-8", 341'-10", 356'-8", 364'-8".
## Ceiling (A-AB-259)
Curved plaster panels on metal lath: A 27'-6 1/4" x 14'-11 3/4" (panels B, C 28'-8 1/2", D 28'-11 1/2" long), 1" plaster ribs on the diagonals from the corners to a 4'-6" x 3'-6" open chandelier
pocket, 7 1/2" troughs with 1" air slots between panels; rib bottom El 379'-5 1/2", high point El 383'-3"; at the perimeter wall a 1'-10 3/4" cove R 8" (J).
Under the balcony: flat plaster ceiling El 326'-9" with downlights.
## Elevations (A-A-253, A-AB-255 / 256)
A (inside of a perimeter wall, plaza): doors in the middle bays; marble base; below (concourse): marble, revolving doors + illuminated signs type A.  E (core's E end): the escalator
rising along it, marble over, "open" (the corridor's mouth) below; G (W end): "st stl clad HM doors + frame" at the plaza level, open below.  F / H (long faces): marble-faced
columns, stainless panels #8 between, plaster ceiling dropped panels over the balcony ends; balcony: "pol. stainless stl + glass railing", carpeting, marble border, plaster fascia.
## Photos
Sky Gate (Nevelson, black painted wood relief, ~32' x 17') on the core's E end wall above the corridor mouth, facing the plaza doors; escalators in front of it.  2001: teal carpet on the
balcony inside a white marble border; ficus trees in polished stainless drum planters along the E glass; banners in the E bays; turnstiles + reception desks at the concourse level;
concourse floor light granite with grey carpet runners; elevator alcoves: stainless doors, marble piers, round brass lanterns.
## Built in round 056 (src/29_ylobby.js) -- numbers used
A-AB-252 is 12.0 px/ft, centre (2209.5, 1658).  The plaza level has TWO wells, north and south of the core (not one ring): half-width 67.5' at the core's face, 81.4' out from the
centre line at mid-span, traced points in WQ; the floor is whole east and west of the core.  Escalator opening x 73.0 .. 84.4, z -45.2 .. -8.5 (two units; lower newel z ~ +7, working
points z -1.9 / -40, rising north).  East plaza doors: revolving in the bays at z +-15, swinging pairs at +-5; north / south: a revolving door in the bay x +5.  West (concourse):
revolving +-15, swinging +-5, a vestibule 14' deep inside (JP Morgan plan).  East concourse wall (A-A-253 A): 15 revolving doors, one a bay, 65' north .. 75' south of centre, a swing
door one bay further north (not built).  Corridor north wall from the west: 11'-0" | 8'-1" (bank C) | 18'-2" | 8'-8" (D) | 11'-11" | 4'-6" | 4'-5" | 3'-9" | 4'-5" | 3'-9" | 13'-0" |
8'-1" (B) | 18'-2" | 8'-1" (A) | 11'-0"; south wall: 47'-0 1/2" | 5'-2" | 4'-3" | 5'-2" | 4'-3" | 3'-9" | ... | 5'-2" | 47'-0 1/2".  Corridor 15'-5 1/2" wide, 16'-9" high (262 H).
Ceiling (259): 13 columns at 15.605' (panel 14'-11 3/4" + 7 1/2" trough), 7 rows (27'-6 1/4" x 2 | 28'-8 1/2" x 3 beside the core | 27'-6 1/4" x 2); rib bottoms El 379'-5 1/2".
JP Morgan barrier line: ~10' north / south of the core's faces (z +-58.3), 4' west of its west end, at its east end; turnstile groups N x -48..-28 and 28..49, S -53..-32 and 32..54,
W / E at the corridor's mouths; fire safety / elevator starter station NW (long desk x -87.7..-70.3, z -95..-91.5; L desk x -93..-57, z -88..-86 with a leg north at x -60..-57).
A-AB-313 F: the "4'-4"" runs from the top of the stool (415'-8") DOWN to the bottom of the window washer track (411'-4"); "5'-8"" and 6'-11" likewise from the stool.
NOT READ YET: A-AB-261, 263, 264, 266-270 (elevator lobby / escalator / sign details), A-AB-310 (door details), WTC-861.089 (fire command), the 1994 entrance set beyond sheet 6.
## The user's answers (2026-11-15 07:59)
Sky Gate's wall and height: right.  Floors: all Sardinian grey granite except the marble borders that remained (no teal carpet on the balcony, no carpet in the corridor / local lobbies).
The concourse's large carpet: the width of the core, its depth reaching just under the balcony from the front edge seen from the plaza level.  Elevators: phase 3.
(08:02) "not all marble borders stayed, and as you saw most are different from the plans" -- A-AB-251 / 252's marble borders and divider strips are the 1967 design, NOT the 2001 floor.
Built: only the balcony's edge border (photo M4).  Waiting on the user for the rest (corridor, local lobbies, the concourse's divider strips, the east entrance).
(08:11) "local lobby floors match the 78 skylobby".  (08:16) "plaza level is the real carpet, i thought you only meant around the plaza doors seen in that one photo" -- so: the
balcony carpeted (teal, 2001 photos), granite round the east plaza doors / escalators, granite on the concourse + the large grey carpet, local lobbies as 78's.
## Round 058 readings
A-AB-257 (concourse reflected ceiling plan, 12.5 px/ft, centre (2150,1617)): dots = light fixtures in TWO rings -- outer z/x = 97.0 (3.2' inside the wall face), inner 3.0-3.1' outside the
well's edge and ~2.9' off the core's ends (x +-71.3); spacing 3.1-3.4'.  Lines = plaster ribs: S side crossings at z=94: x = +-7.8, +-23.2, +-37.3, +-55.2, +-76.4 (the last the corner
diagonal, slope 1; the others fan: dx/dz .05, .125, .24, .55); W side: z = -39.5, -22.4, -7.4, 8.4, 22.8, 39.8 level, +-58.2 sloped (.2); E: -38, -23.6, -9.1, 8.5, 23, 40.
Local lobby ceiling 12'-0" (261 C / F).  Corridor ceiling panels 27'-0 1/8" .. 27'-4 1/8" with ribs, loudspeaker panels, glass light diffusers (not built yet).
A-AB-266 C: shuttle door alcove plan -- 5'-2" door opening, "st. steel clad fixed panel -- same constr. as shaft elev. doors" both sides (widths vary), aluminium threshold, 1/4" black
metal filler recessed at joints, conduit for hall lantern in the major column's side and the minor column's; 265 B: doors #6 finish, column panels and transom panels #8.
JP Morgan plan (7.157 px/ft in the N crop): N wall -- solid behind the fire station to x ~ -50; open bays "to Six WTC & World Financial Center" x -49..0; "Elevators to Subgrade Levels" bay
x 0..29 with two revolving doors at the face and a turnstile enclosure in front; "Visitor Desk" x 32.6..94, ~7' off the wall.  S wall -- solid to x ~ -20, open "to Three WTC / Marriott
Hotel" x -18..8, a lighter (glazed?) line x 9..60, a revolving door at x ~ 85 (Citibank).  Barrier: z = 57.7 at centre, 54.5 at |x| 48, 50.3 at 71.5; concierge bay x -5.9..6.7.
NOT BUILT of these: the N / S wall openings, the subgrade elevators' enclosure.
## The core's centre (the user's crop of A-A-20, 08:53; ~19.5 px/ft across, x = (px-542)/19.5 - .27; z from P.E. #50 = the model's FE#50 z -3.57..7.0)
North row centre: STEAM SHAFT at the face (closed), JAN. CL. + pipe shaft south of it.  Middle: SERVICE ROOM (susp. ceil. 7'-0") x -14.2..2.8, z -27.4..-14.7; P.E. #49 (zone II) x -13.5..-4.5,
z -14.3..-5.1 and P.E. #50 (zone III) z -3.6..7.0, "6'-6" free ... slot for double swing gate" on their east side; the service hall 7'-0" wide (x -4.2..2.8) from the service room to the
corridor (door X-2, the 3'-9" opening at x -1.58..2.17); east of it the stair (x 3.2..14, z -27.4..-10.5), UNASSIGNED SPACE (x 7.3..14, z -5..0.7), ELEC. CL. 'C' (x 5..9.9, z 2.8..7.9),
tel shaft; bank D's east cars P.E. #45-47 at x -22..-14.2, bank B's west cars #33-35 at x 13.1..21.4.  South row: P.E. #7 "RESTAURANT" (x -22.9..-15.5), C.E. #6 "zone I service" (x -13.5..-5.2),
TEL. CLOSET 'C' (x -3.7..3.2, door X-2 on the corridor), AC + pipe shafts, P.E. #48 (zone I, x 5.3..13), C.E. #5 (x 15..23.2).  The corridor's south wall has 5'-2" openings at #7, #6 and #5.
## Round 059 readings
A-AB-266 C (plan of the shuttle doors at the concourse): door plane 4'-7 1/2" behind the major column's face; major column 2'-8" wide; minor column 1'-1" wide, 3'-5 1/2" deep from the door
plane; lantern conduits 1'-4" behind the major's face / 4" behind the minor's; 1/4" black metal filler recessed at the joints; aluminium threshold.  A-AB-266 A (above the plaza): the
stainless (#8, laminated to F.P. panel) face 1'-11 1/2" behind the major column's face, the minor column 11 1/2" proud of it.
WTC-861.089 sheet 4 (FCC, 1996; 25.7 px/ft; model x = -101.5 + (px-760)/25.7, z = -101.4 + (py-1018)/25.7 on the 2000 px crop): F.C. panels x -87.8..-61.4 on the north wall; console
x -88.8..-70.4, z -96.65..-93; partition's outer face z -87.1, x -94.3..-57.9, east leg to z -97.8; closet 2'-9" x 2'-6 1/2" at the west end; equipment legend items 1-24.
A-AB-264: rise 22'-0" at 30 deg; escalator width 4'-4"; well 11'-2" x 27'-11 1/8"; balustrades laminated glass, stainless trim (#4) and 3" base; soffit and sides plaster on metal
lath; railing posts round the well at 4'-2" (8 equal spaces); handrail 3'-0" over the nosing line.
## Round 060 readings (A-AB-257 dots re-detected, 4x4 opening; rib crossings on the outer ring z = 97: x = 8.05, 23.6, 38.0, 56.85, 79.4)
N row dots (|x|): 0, 3.2, 6.5 | 10.0, 13.1, 16.1, 19.1, 22.1 | 25.6, 28.4, 31.2, 34.0, 36.8 | 40.2, 43.3, 46.5, 49.6, 52.8, 55.9 | 59.4, 62.6, 65.9, 69.1, 72.5, 75.8, 78.8 | 82.3, 85.8, 89.4.
W col: ribs z = +-7.4 / 8.4, 22.4 / 22.8, 39.5 / 39.8, 58.8, 83.1; bays 5 | 5 | 5 | 6 | 7 | (86.9, 90.1).  E col: ribs -59.5, -38, -23.6, -9.1, 8.5, 23, 40, 59.5; centre bay 6.
Inner ring (3.05' outside the well's edge): N bays 5 | 4 | 4 | 4 (detected 5.9; 16.5; 23.6, 30.3, 33.5; 36.9, 40.3, 43.7, 47.1), then 50.4, 53.2, 56.1, 58.6 ... round the corner at ~3.3;
core's ends x = +-71.3: 5 | 4 | 4 | 4 | 5.  The S row and parts of the inner ring are under dimension text ("6 equal spaces" etc. -- not legible at this scan).
Express door plane: the user says 4'-7 1/2" (A-AB-266 C) is too deep; set to 1'-11 1/2" (ZD = 41.44) pending his number.
## The user's mark-up of A-AB-266 C (2026-11-15 11:18; 163.6 px/ft on his image, major column's face at y 1020)
Orange "typ. express elev doors": the leaves at the shaft opening, 4'-7 3/4" behind the major column's face.  Gray "stainless steel wall": the back wall beside the doors AND the
alcove's sides -- along the major column's side and the minor column's side from the back to the purple line.  Purple dashed "spandrel above": 1'-11 1/2" behind the major column's
face (= the plane of the stainless shaft fronts above the plaza).  Brown "marble": the columns in front of that line (major: its front 1'-11 1/2" and face; minor: its front end).
