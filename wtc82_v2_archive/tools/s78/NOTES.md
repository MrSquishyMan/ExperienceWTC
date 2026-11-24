# 77-80 round working notes (survive compaction)

## Sheets (attachments dir /mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/)
- 77: A-A-128 (1/8 plan), A-A-129 (core), A-B-134 (plan), A-B-135 (core 1/4, hi-res 4a586b8b)
- 78: A-A-130, A-A-131 (core), A-B-136 (plan), A-B-137 (core 1/4, hi-res 7443695c, REGISTERED: reg.py 'b137' S=76.52 px/ft, X0=7205, Z0=5278, north up = Tower A -z)
      A-AB-227 skylobby plan (bank labels there are Tower B's -- ignore labels), 229 elevations, 231 RCP, 232 corridor ceiling details,
      233 main corridor details, 234 cross corridor/vestibule/lobby details, 235 escalator details
- 79: A-A-132, A-A-133 (core), A-B-138, A-B-139 (core)
- 80: A-A-134, A-A-135 (core), A-B-140, A-B-141 (core)
- 81: A-B-142, A-B-143 (core)
- 75/76: A-A-121..124, A-B-127..130 (MER); 74: A-A-117/118, A-B-123/124
- E-077-1..4 (77 fire alarm 1999), E-47 (77 2000 -> wins), F-1-78-1..4 (78 fire alarm 1998, tenant ring), SP-1-44 (44 sprinklers: copy core)
- Manual No. 20 pdf (elevators): starter's panel p.2-10..2-18; Fig 1.1 p.109

## Facts
- heights: FY = El - 302 (01_core.js EL_A).  77 12', 78 14', 79 12'; 74-76 14'.
- banks at 78 (Tower A numbering on A-B-137 = same hoistways as 82): B lobby x -59.5..-48.8 (81-83 W side, 84-86 E side),
  C lobby x -32.8..-22 (87-89 W, 90-92 E), D lobby x 21.4..32.6 (93-95 W, 96-98 E), A lobby x 48.2..58.8 (78-80 W, 75-77 E).
  FE 50 x -14.2..-4.03 z -3.6..7; CE 6 + PE 7 (observation) south x -35.6..-4 z 23.8..38.
- shuttles PE 12-17 (west of cross corridor north), CE 17 among them, PE 18-23 east; north band hoistways, open south onto main corridor.
- CE 17: B1, 1, 44-74, 78.  Shuttles PE 12-23: 1 + 78.  No shuttle stops at 79.  Bank D 101-107 (93-98).
- Bank A PE 78 / 79 also stop at 77 and 79 (xlsx); PE 75-77, 80: 78, 80+.
- stairs: 78 sheet stair #2 (west) inner x -80.45..-72.43, z -45..-27.5 (14' storey -> longer); 82 data stair C x -81.43..-73.79 (1 ft off: 82's
  registration). Decision: keep 82's boxes for continuity unless rebuilding.
- escalators: west pair E-7/E-8 down 78->77 (well x ~-79..-67, top at z ~0, running south); east pair E-9/E-10 up 78->79.
- Starter's panel (manual 2-10): position of each car, waiting-passenger indicator (up/down floors lit), nonstop X (express), right white dot
  steady = inspection/IND or max load, left white dot blinks = trouble, PA, fireline, emergency power controls; START-STOP GENERATOR keyswitch
  per bank car behind the panel doors; delayed-car audible alarm.
- finishes: main corridor plaster vault (ribs between bays), 6 chandeliers on centreline, green marble walls, stainless + glass doors at
  cross corridors; vestibules / stair corridors / cross corridors: susp. AC tile + hardwood strip, gyp bd walls, hardwood base; local lobbies:
  plaster ceiling 9'-0" w/ plastic light diffuser + wall-washer at the end; carpet.

## 78 measured (b137 registered: S 76.52, X0 7220, Z0 5278, rot .0058; probe.py / reg.py here)
- north band: N wall z -45.0; shaft row to z -40.5; hoistways -40.5..-24.37; front wall z -24.37..-24.07 (cl -24.22, t .3)
- shuttle V walls x: -67.15 | -56.35 | -46.0 | -35.4 | -25.0 | -14.4 | -3.7 (CE17 E) || cross corr N -3.7..3.6 || 3.6 | 14.25 | 25.0 | 35.4 | 46.0 | 56.7 | 67.15
  cars W->E: PE12 PE13 PE14 PE15 PE16 CE17 | PE18 PE19 PE20 PE21 PE22 PE23 ; entrances 5'-2" centred in each bay
- main corridor z -24.2..-6.96, x -67.4..67.4 (134'-10"); vault ceiling min 11'-5"
- local lobbies (open N to corridor): B x -59.52..-48.76 (W 83,82,81 N->S; E 84,85,86), C -32.83..-22.07 (W 87,88,89; E 90,91,92),
  D 21.38..32.63 (W 95,94,93; E 96,97,98), A 48.2..58.8 (W 78,79,80; E 77,76,75); entrance z per 82: N -3.83..0.55, M 6.7..10.62, S 16.73..20.7
- west: vestibule x ~-89.8..-67.4 z -24..-16; escalator hall x -85.4..-67.4 z -16..+22; E-7/E-8 well x ~-82..-72, top comb z ~ -1, down to 77 southward
- east: mirror; E-9/E-10 well x ~72..82 (up to 79) ; "2'-6"x2'-6" access doors to machine space" at z ~-8
- stair #3 = stair B box; FE 50, CE 6 as 82; bldg directory recess x 7..12 on corridor S wall

## User feedback 13:22 (Minecraft refs + A-AB-232 section + photos)
- local lobbies on 78: TYPICAL lobby finish (as 82 localLobby) except back wall = dotted (bead-studded) mirror stainless
- main corridor vault (A-AB-232 sec): marble walls to 9'-7 3/4"; a lit box (diffuser, same as local lobbies' lenses) on the wall top
  under the drop; plaster curve R=1'-9" from the box up to a FLAT crown (11'-5"); ribs = thin seams only; chandelier pocket round 2'-7 1/4" dia
- chandeliers: flush round canopy in the pocket, 3 tiers of vertical glass rods ("sickles"), ~2'-6" dia, ~1'-8" drop
- corridor floor: dark speckled carpet, GREEN marble border (verde) at the walls, stainless strips across; lobbies keep typical floor
- remove structural members/decking inside escalator wells, stairwells, open shafts
- escalators: handrail 3'-2 9/16" over nose / landing; newel loop well beyond the working point (fix proportions vs A-AB-235)
- ends (Minecraft): end halls run out to the perimeter windows w/ planters + bench; bluish gray walls, 2x4 troffer ceiling, checker carpet inlays
- photo 2001: black flag signs "87-93", "94-100" at the lobby openings; stainless bins; reception desk in corridor (light wood) mid-way

## User 13:27: MER louver band shell (A-AB-315/316 details, plan at 41st & 75th)
- columns WIDEN in the MER band (covers 1'-0 1/4" + 1'-0 1/4" = 2'-0 1/2" wide vs 1'-6 3/4" typical, "1'-3 1/2" open (typ)" between)
- washer track "winglets": aluminum projections each side of the track, 7" out past the cover face, polished SS faces (5" between)
- louver wall set back 4'-0" from the backside of the perimeter columns, on a 1'-9" concrete curb (conc sill); between columns
  and louvers: open balcony -- concrete parapet 3'-6" at the column line w/ al. coping + 3/4x3/4 al railing, B.U. roofing & gravel
  floor, insulated al soffit panel over (between cols, 7"+1'-0"), 17'-0" band; 8'-10"/5'-4" spandrel below, 8'-9"/7'-6" above

## 78 PUNCH LIST pt.1 (user 16:42, 2026-11-10) -- refs: attachments 7e27908e..1c24fd1d (16 imgs) + fae16548..6d53dcfc
1. bldg directory: flush panel set INTO the marble (keep 3-D joints), not a mounted frame; centred on its wall panel (A-AB-229: 6'-4" tall, 1'-8" up, 1'-7 1/2" from top);
   glossy black face, yellow text
2. local lobbies: the corridor-side wall winglets cut off -> walls run to the diffuser edge both sides/ends as plan (all floors' detail);
   same at both ends of main corridor (winglet from wall to diffuser edge)
3. dotted mirror back wall: 3 full-height panels, SS trim between/around, properly scaled dot texture (not tiled squares)
4. sky lobby carpet: diamonds (inlays) missing in local lobbies on 78? ("on the skylobby floor the diamonds ... not present") + carpet colour = darker gray of rest of sky lobby
5. bank floor signs: triangular, side-mounted to wall (photo), on the wall spanning two shafts wide, for both pairs of local lobbies
6. carpet seams across the corridor = green marble strips (like the border), not stainless
7. vault ends: flat plaster end wall across the vault opening at each corridor end (hide structure)
8. express (shuttle) banks E and W: missing hall call buttons + firemen key panels; bottom-of-run = up only, top = down only (78 = top for shuttles -> DOWN only)
9. hoistway doors not pushed back into the jamb
10. ALL elevators in lobby areas set back in the travertine/marble (real photos: recessed jamb, marble returns)
11. express cabs: missing front car doors and chamfered corners (all express except FE 48)
12. cross corridor (N): SS + glass doors (pair) missing, with the marble walls + little alcove (A-AB-227: 6'-6" wide x 8'-5 1/2" deep, sec F/233: 8'-2 1/4" door opening,
    glass, marble saddle, SS frame, AC tile + 3/8x1 1/4 hardwood trim); exit sign over door -> to stair B
13. stair A & C exit signs: side-mounted on the wall at the crosshair (back wall of the stair enclosure facing the vestibule corridor), not floating
14. corridor ends: main-corridor end walls painted light green; perimeter-column interior walls green marble for corridor width at both ends (Minecraft ref)
15. escalators: (1) each pair: one up, one down; W pair = 78<->77, E pair = 78<->79 (my first reading); (2) remove ceilings over wells; wall the opening with
    plaster walls (end the ceiling grid); (3) the hall/wall layout must follow the updated sky lobby FA/sprinkler plans (F-1-78, 1998), not the original A-AB-227
HOLD for pt.2

## 78 PUNCH LIST pt.2 (16:51) -- refs 0869a7df (F-1-78 updated layout crop), a37230b5/5a850e5c/3b960f64 (escalator refs), e48b1c52/a4d5fa25 (dark service lobby), dd0a7bd8 (well from below), e59850db (77 bank A lobby), c83ec44b (PE 78 COP blank)
15. escalators: walls per updated layout (F-1-78 crop); geometry much better (truss, glass balustrade w/ SS deck, handrail loops, combs, yellow step edges, drive ends); well length per drawings (A-AB-235)
16. 78 service lobby (FE 50 / CE 6): no interior (ceiling/lights/finishes) + no hall stations / firemen keys
17. 77 / 79: only PE 78 / 79 answer; those two cars' COP: 77 button in the blank slot; 77 bank A lobby has no access from the tenant floor -> open it
18. fix all stairs (14' storeys: landings) using the elevations
+ shared fixes from my list; screenshots as I go
NOTE: SS + glass doors (item 12) are on the SOUTH wall (A-AB-229: lobby | directory | doors | control panels | lobby) -> south cross corridor to stair B; A-AB-227 is drawn Tower B / rotated

## Answers 17:27
1. bank signs: one per lobby (4), on the pier wall between the two lobbies of each pair; black w/ white numbers (photos same object)
2. express hall stations: where user drew them (wall stations between bays, as currently placed); firemen key: one per side (W, E) over the call
   station closest to the centre of the main corridor; DOWN only at 78
3. directory: try real 2001 tenants of 79-107, else keep
4. stairs: flights didn't meet the landings around the 14' floors (landing depths not adjusted correctly)
5. setback: detail J/233 (00d1fdc1): door opening 5'-2"; from marble face to door line 11 3/4" (J; 1'-1 1/4" at J1 = FE 50); jamb return
   2 1/2" + 5 3/4" (7 1/4" @ J1); SS-clad door frame 5 3/4" (4 1/4" @J1) reinforced to carry marble; metal saddle; marble wall build-up
   4" + 2" + 1" + 2" + 2" + 5 1/2" + 1" from corridor face to hoistway (~1'-5 1/2")
6. service lobby = 82's (ceiling, lights, finishes, hall stations) + firemen key at 78 for FE 50 / CE 6
