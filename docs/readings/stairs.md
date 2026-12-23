# Stair No. 3 and stair J-4, Floor 1 down to B6, and Floor 1's rail and ladder (v2.9.4)

Built from A-AB-204 rev 1, A-AB-205 rev 1 (typical stair details), A-AB-212 rev 2, the cellar plans A-A-8 / 9 / 11 / 13 / 15 / 17, the sections A-A-18, and A-A-20 rev 14 at Floor 1.
Generator `tools/plans/stairs.py` -> `data/tower_a/stairs.json` (every string closes, asserted); builder `src/building/pan_stair.ts`.

## The stairs
| stair | from - to | flights / risers | where |
|---|---|---|---|
| No. 3 | El 310 - 264 | 10 / 73 | the core, E 90'-0" - 99'-11"; slab edge S 116'-3 1/2" at 294 / 284 / 274 |
| No. 3, lower | El 264 - 242 | 3 / 35 | slab edge S 108'-1 1/2" |
| J-4 | El 294 - 242 | 10 / 82 | the north-east corner; slab edge E 23'-6 7/8" (294 - 274), 23'-7" (264), 24'-4 1/2" (253) |

- **Make (A-AB-204 / 205):** channel stringers bent along the platforms, 1 1/2" cement treads in steel pans, risers, angle brackets bolted 3/8", a rounded first tread, square newels, 1/2" balusters at most
  5" apart, a pipe handrail on the well side, platforms 2 1/2" cement on ribbed pan.
- **Landings:** the arriving nosing stands 1" before the departing one's; the up flight starts at the slab's edge, the down nosing is 1" past it.
- **ASSUMED / scaled:** stringers 10[8.4, brackets, pan ribs, clips and anchors, corner angles; steel in shop primer; 25 risers between 294 and 310 by geometry; the notch in the slab for the nosing piece is not cut.
- **Not built:** the wall handrails and the block partitions, with the architecture (they also carry the platforms, A-A-18: no hangers in the cellar); the top flight to El 310 has no rail on the well side (a partition stands
  there on A-A-20); Stair 3's flight up from Floor 1 and J-4's up from El 294 came with v2.10.4 (below).
- **B3 corrected:** its Stair 3 opening had been read E 90'-6"; SCA-5 has 90'-0" (and S 116'-3 1/2").  `b3_concrete.json` corrected by hand (the generator's inputs are not on this computer), the string corrected in `b3_concrete.py`.

## Floor 1's rail and ladder (A-A-20, the steam shaft between 504 / 604 and 505 / 605)
A-A-19, A-A-20 and A-A-20a searched for platforms, railings, ladders and gratings: these two are all they draw.  No grating, no platform.
- **"3'-0" high guard rail":** wall to wall south of the opening, S 138'-0 1/4" (drawn 3" from the opening's edge, scaled); 1 1/2" pipe, yellow (the user's rule).  End posts 3 3/4" in from the walls' faces (E 107'-1", 100'-1"),
  so that every plate and anchor is on concrete.
- **"Iron ladder":** on the west wall, 1'-3" wide (scaled), middle at S 136'-10 1/2", black.  Its foot is on the floor at El 309'-10".  **ASSUMED: its top,** level with the intermediate level's narrow slab, El 324'-6", held to that slab's
  edge: neither A-A-20a nor the second floor's A-A-22 draws it, and no note says what it serves.  Nothing is up there to step off on to, so the body stops at El 321 and climbs down again.  Its brackets to the wall wait for the wall.

## Up to the Plaza Level (v2.10.4)
- **Stair No. 3, El 310 - 332:** 35 risers of 7.54", 12 + 12 + 11 (A-A-20 rev 14, its "UP 3. R" half legible; A-A-20a rev 9 at the intermediate level, A-A-22 rev 18).  The first flight starts at Floor 1's edge, S 113'-1 1/2", and goes up north on the west
  side to a platform at El 317.54 (the north wall S 126'-8 1/2"); the second south on the east side to a platform at El 325.09, S 113'-2 1/2" - 108'-5 1/2"; the third north to Floor 2's edge, S 121'-2 1/2" (A-A-22: nosing 121'-1 1/2",
  ten treads 7'-11").  The count and its split follow from the height and the eleven, eleven and ten treads drawn; the platforms' elevations are not printed (ASSUMED from it).  The first flight has no rail on the well side, as below it.
  Floor 2's opening: its west edge E 99'-11", as Floor 1's and as the stair's wall (SCA-14 gives that edge no string; v2.10.3 had 99'-9").
- **J-4, El 294 up:** ten risers of 6 3/4", nine treads (7'-1 1/2"), E 23'-6" - 16'-4 1/2", to a passage at El 300'-9", 15'-0" long, to E 1'-4 1/2": A-A-18's plan at El 294 and section A-A.  The passage: a 4" concrete slab, its front
  channel, a stringer on each side, the "3'-0" high guard rail" on the stair's side up to the partition at E 13'-7" (its member sizes as the platforms': ASSUMED).
  **Not built: its last flight,** 16 risers from E 1'-4 1/2" out of the tower to E -10'-6", El 310: it lands on the concourse outside the tower, which is not in the model.  The passage ends in the air there.
- **Stairs No. 1 and 2** start at Floor 2 and go up: v2.11.4, below.
- **The ledges on the wall under the plaza's stairs** (Book 8, 8-AB3-47.2 - 47.4; `tools/plans/f2_ledge.py`): north wall 103 - 124, south wall 357 - 336 the other hand.  A 6" slab bent along the stair, 5" under the line of its stone stringer at the
  landings (315'-4 1/2", 320'-10 1/2", 326'-4 1/2") and 6" square under it on the flights (5 1/2 : 12, 12'-0" long, from 11 5/8" before the low column to 1'-0 3/8" past the high one); 2'-9 1/2" out, its foot cut off 3" x 3"; between the columns in to
  5 1/2" (F-F, with an upstand 11" x 1'-0"), 2 1/2" (E-E), the spandrel (D-D, a 5" upstand); its level end "(-6 1/2)" beside 124 / 336 (detail plan C).  It hangs on angles and channels on the columns, drawn dashed without sizes: L4 x 3 x 1/2 x 0'-6"
  with a stud, 4" channels (scaled).  The columns' casings end under it; on the outer face at the seat of the stair itself, scaled 2'-6" and 1'-4" under the landing's soffit (v2.9.3 had them all level, 11" under the landing).
  v2.10.11, for the user ("aren't quite going up against the underside of the stair concrete"): `tools/plans/ledge_gap.ts` measures plumb over the whole casing: the inner and side faces touch the ledge at all twelve columns, 0.00" open; only the outer face stops lower, as G-G
  writes it ("Top of seat & of encasement this face (typ.)"): the plaza's stair sat there and closed it.  So red steel shows between the two until that stair is built.
  **The stairs themselves are not built:** "for plans, dimensions and details see Plaza contract drawings" (A-A-21).
- **Not built yet:** the balcony's railing (A-AB-252: plan, section, post; more on A-AB-235), the escalators (A-AB-264) and the revolving doors (sheet not looked up yet; A-AB-270 likely): all in the folder.  A-A-21's note reads A-AB-250 - 270 (its digits are smeared; v2.10 misread them as 750 - 770, numbers that do not exist).  The doors and finishes wait for the architecture; the railing is the user's to decide (v2.10.7).
   A-A-22's core plan was searched for
  ladders, gratings and further guard rails: none at this floor.

## Floor 2 up to Floor 6: Stairs No. 1, 2 and 3 (v2.11.4)
Sheets: A-A-22 rev 18, A-A-24 rev 15, A-A-26 rev 14, A-A-28 rev 13, A-A-30 rev 17; the make as below, A-AB-204 / 205.  Generator: `up()` in `tools/plans/stairs.py`, one call a storey; every run is closed against the sheets' strings.
- **Risers:** Floor 2 - 3, 12'-0": 19 of 7.58"; Floors 3 - 4, 4 - 5, 5 - 6, 11'-6": 18 of 7.67", 9 + 9 (eight treads, 6'-4").  All treads 9 1/2".  The platforms' elevations follow from the count (not printed).
- **Wells of No. 1 and 2:** S 88'-4 1/2" - 84'-7" and 84'-3" - 80'-5 1/2", 4" between; up on the south side, back on the north side.  **No. 3:** the wells as below Floor 2; up on the east side going south, back on the west side.

| stair | storey | first flight | platform | second flight |
|---|---|---|---|---|
| 1 | 2 - 3 | 10 risers from E 43'-1" printed, its first tread rounded | E 50'-2 1/2" - 54'-1" | 9 to Floor 3's edge E 43'-9 1/2" |
| 1 | 3 - 6 | 9 from the edge E 43'-9 1/2" | the same | 9 |
| 2 | 2 - 3 | **7** risers from E 159'-4", no rounded tread drawn | E 154'-7" - 150'-8 1/2" | **12** to Floor 3's edge E 163'-4 1/2" |
| 2 | 3 - 6 | 9 from the edge E 163'-4 1/2" | E 156'-11 1/2" - 153'-1" | 9 |
| 3 | 2 - 3 | 10 from S 120'-4", before it the strip "stair constr." from Floor 2's edge S 121'-2 1/2" | S 113'-2 1/2" - 108'-5 1/2" | 9 to Floor 3's edge S 119'-7 1/2" |
| 3 | 3 - 6 | 9 from the edge S 119'-7 1/2" | the same | 9 |

- Stair 3's platforms: the sheets' line is S 108'-4"; column 705's plates stand to 108'-5", so they end at 108'-5 1/2", as the platform under Floor 2 does.
- The strip at Floor 2 is 9 1/2" long, a tread: the flight's stringers go up from the slab's edge itself, the strip's pan between them (ASSUMED; no detail of it).
- A nosing printed at a start stands 1" on in the model, the convention of all flights here (a platform's line is its leaving flight's first nosing, the arriving one 1" before it).
- **No ladder, no grating and no further guard rail** is drawn on Floors 3, 4, 5 and 6: the four core plans were gone through quarter by quarter.
- **With Floor 7, not now:** the flights Floor 6 - 7 (19 risers); the 20" iron stairs to the catwalk from Floor 6's two stair vestibules (A-A-30's notes): the catwalk hangs from Floor 7 (A-AB-271 / 272).  Until then the three stairs end at Floor 6 with the well open.

## Floor 6 up to under Floor 9, platforms, ladders, guard rails: readings for v2.12.4 (A-A-30 rev 17, 31 rev 13, 32 rev 19, 33 rev 8, 34 rev 16)
- **Levels:** the stairs' floor at Floor 7 is raised, finish (+0'-8") (slab (-2") under it); at Floor 8 the landings' slab (+12'-4") without a finish.  So: Floor 6 - 7 12'-2" = 19 x 7.684"; 7 - 8 11'-8" = 19 x 7.368"; 8 - 9 11'-8" = 19 x 7.368" (A-A-32 "UP 38 R. TO 9TH FL."): closes.
- **Stair 2** at Floor 7: vestibule 174'-3" - 170'-3" (partitions), floor 170'-3" - 164'-1" (6'-2"), down 9 treads 7'-1 1/2" to 156'-11 1/2", up from 162'-10 1/2" ten treads 7'-11"; platform 156'-11 1/2" - 153'-1" (3'-10 1/2").  At Floor 8 164'-1" - 157'-9" (6'-4", 8 treads) - 153'-1" (4'-8").  **Stair 1** the other hand: 43'-1", 49'-5", 54'-1".
- **Stair 3** at Floor 7: 7'-1 1/2" floor from the north wall, down 7'-1 1/2" and up 7'-11" to S 113'-..", platform 4'-10 1/2"; at Floor 8 6'-4" flights and a strip of stair construction (5'-..) to the wall at 108'-..: to be measured at full size.
- **Platforms (+0'-8")** outside the stair vestibules at Floor 7: Stair 2 175'-9" - 170'-.. x 84'-.. - 78'-..; Stair 1 the other hand, 5'-0" ladder clearance; one step up.
- **Iron ladders** at Floor 7: beside 901, beside 908 and in Stair 3 "up to riser control valve"; at the 804 / 805 closet "up to transformer space, set to clear beam above" (Floor 8, slab (+12'-4"), "3'-0" high guard rail" along its south edge, 4" curb round the shaft).
- **Guard rails 3'-0"** at Floor 7: on the curbs of the A.C. shafts by 902 and by 907.
- **60 deg. iron stairs** from Floor 6 to the catwalk: west by 801 - 901 at S 93'-2 1/2" - 96'-2 1/2", 1'-10" / 3'-0" (rev 17), east the same; catwalk El 381'-6", Floor 6 El 378'-6": **3'-0" up**.
