# B4 (Sub-level 3, El 264): mechanical, plumbing, electrical, sprinklers (v2.20.8, v2.20.9)
Sheets: M-A-9 rev 7 (7-31-73), M-A-141 rev 12, P-A-5 rev 5, P-A-3 rev 6, E-A-1 (the marks), E-A-4 rev 1 (12-18-67), E-A-86 rev 1, E-A-115 rev 1.  Tools: `tools/plans/b4_ducts.py`, `b4_pipes.py`, `b4_elec_place.ts`; code: `src/building/b4_ducts.ts`, `b4_elec.ts`, `b4_fan.ts`, `b4_faucet.ts`.

## Heights
None of the plans gives one but WTC-546's 4" lines and the storage lights (7'-6" and 7'-0" A.F.F.).  B3's encased steel ends at El 272'-7": ducts run with their tops at 272'-1" (ASSUMED; at v2.20.8 272'-2 1/2"; SP-1 writes "T.O.D. El. 272'-4"" for one, and duct undersides at 7'-6" and 7'-7").  They hang on strut from B3's steel and slab since v2.20.9 (at v2.20.8 nothing on B4 had found a hanger: the search ended at B4's own floor).

## Ducts (M-A-9)
- 96 ducts, 107 registers; every riser of B6 and B5 that stopped at El 265.2 goes on up or out as the sheet has it.
- **Shaft S7-13:** A-A-10 rev 14 dimensions its end at N 39'-6"; M-A-9 rev 7 draws it some 4' further south, by column 409.  The user, 2026-12-29: the mechanical sheet: so built (v2.20.13).
- **PATH's exhaust, 35 x 12, with a 2" LPS beside it, at about (99.7, 31.6):** no sheet at hand says where it comes from: not built.  (Asked of the user.)
- **T-S3-1**, the A.C. fan room by Stair J-4: transfer fan to the northeast garage, El 264: 24,470 cfm at 1 1/4", 570 rpm, top horizontal, clockwise, 40" wheel, two inlets (8040), 10 hp, motor Y, isolators 3/8".  M-A-9 has it turned 45 degrees at (95.7, -89.9), its 40 x 58 duct through the corner's wall; built 3" east (its base clear of the wall).  No pad on any sheet.  Fed from MCC-MN-S5 6C.

## Pipes
- **The 12" condensate main (v2.20.9):** M-A-9 rev 7 runs it by the plenums' wall (x -49).  The sprinklers' contractor had to go over it and found it elsewhere: SP-2 rev 4 and 5 (March to June 1971, "3" main revised to clear 12" HVAC piping", "revised to suit as installed"): "12" H.V.A.C. main, EL. 7'-10"", straight south, through the south wall at 130'-6" east.  Built as installed: down the steam shaft, north under beam 2741, west past column 503, south at x -26.92, 1.5" covered, pitch 1/8" in 10 ft (ASSUMED).  Four ducts drop under it; the concrete round nine beams is hollowed 2" over it (both ASSUMED: no sheet has the two together).
- **Column 903's 3" riser is a waste line** (P-A-3 rev 6: "3" W. up & dn.; 3" V. up, conn. to 3" W. in vertical"): v2.17's "vent" is corrected; the vent comes down from above and joins it under B4's slab.
- Janitor's closet (P-A-5): 1" C.W. and 1" H.W. "up & drop to fixture", 3" W. and 3" V. "up & dn."; "for details see dwg. P-A-17": not at hand; faucet, trap and heights ASSUMED.
- WTC-546's 4" ACWS-3 / ACWR-3 by column 315 are on M-A-3 rev 7 and M-A-9 rev 7 with strings; they had been missed at B5.

## Electrical (E-A-4)
- **What shows:** E-A-1: solid line "conduit run concealed in ceiling or wall", long dashes "concealed in floor", short dashes "exposed".  E-A-4 draws the lights' and receptacles' conduits solid: unlike B6 (E-A-2 note 5: exposed).  **But** B4's storage is bare in the project (the user, 2026-12-29: "lights n such are missing conduits again"): its lights' conduits run exposed under the beams from v2.20.14 on; the sheet itself draws exposed: the pits' (short dashes) and the five of the old alarm.
- **Those five, taken out again in v2.20.13** (the alarm of 1967, torn out after 1993) (3"; 120 #16, three of 120 pairs, 48 pairs: fire communication and alarm): out of closet C's shaft, east, south "at bottom level of steel", from N 73'-7" to N 53'-7" "through sleeves in beams, 10" below ref. fl. 274', 1'-0" O.C.", to the pull box in the southeast corner "for future extension to control center rm."  The beams 5705, 5335, 5339 had their holes already (5-AB2-38, "a revision after fabrication"): two sheets of two offices meet to the inch.
- Storage: 244 two-lamp fixtures F1 in pairs end to end, 125 stands; 21 stand aside and 7 hang lower because of ducts.  Every sixth or so on ERPCSL2A.  Circuits and switches (v2.20.13, by the letters on the sheet): 8 northwest "b"; 10 northeast, two switches "d" (z -48 to -16) and "e" (z -91 to -64), and the fan room's two; 12 and 14 west "a", one switch; 2 east "b"; 6 southeast "a"; 4 southwest, with the light at (-43, 32).  Corridor: 1 "a", 3 "b", by the two key switches "S k S k"; four "FC1-E" on ERPCSL2A-7 and -9.
- The fan room: two FD "at bottom of beams".  Plenums: 18 vaportight B1, switched with pilot lights outside their doors: RPC-7 north, RPC-5 south; the north one's east row (a bar in the circle) on RPC-9, unswitched here: the same line goes on to the plenum outside the tower.  Pits: lampholders on ERPCSL2A.
- 28 duplex receptacles, 5 single 20 A ones with a hinged flap for cleaning, the key switches of the corridor by F.E. 50.
- Closet C: LPCSL3A (480/277 V, 100 A), RPCSL3A (120/208 V, 100 A), the communication pull box, a 4" conduit (4-500 MCM) on up; built 5" east of its place, column 804's block stands there.
- Fire: a public fire alarm communication station in the corridor's east wall, the fire line's telephone in Stairway B, a terminal strip cabinet in the southeast corner (note 7): all of 1967, not built since v2.20.13 but for the telephone (B6's kind).  **No sheet of the system made after 1993 shows B4** (looked for in WTC-861.082, -857.092, -861.089, -499.18): a manual station at each stair's entrance (NIST NCSTAR 1-4C).

## The return round Stair J-4's vestibule (v2.20.15)
M-A-9 rev 7 (1973) draws the vestibule's south wall at about N 201' (scaled) as far as about E 28' and then some 3'-6" further south; the architect's plan that is built has it on N 197'-8" from E 42'.  RA S7-2 (25 x 13) is drawn along the south side of that wall and round the stair's corner.  Built: along the south side of the wall that stands (the user: "this duct should go around the stair vest not through it"), on the line of its last leg to the shaft by 148.

## Seen on the way
SP-A-1 to SP-A-5 ("Tower Sprinklers", 1972) are floors 106 - 110, 74, 78 and the mail conveyor (54 - 76): nothing for B4.

## Sprinklers (v2.20.9)
Sheets: **SP-1 rev 6 (PA437720, the north half) and SP-2 rev 7 (PA437721, the south half)**, Courter-Sand-Margolin's shop drawings, contract WTC-510.00, "as installed" 2-7-75.  Tool `tools/plans/b4_sprink.ts` -> `data/tower_a/b4_sprink.json`; code `src/building/b4_sprink.ts`.
- **Heads:** the sheets' own tabulation: SP-1 78 upright brass, 55 pendent brass, 10 flush chrome, 4 sidewall (147); SP-2 138, 66, 13, 7 (224).  Built: 216 upright, 121 pendent, 23 flush, 10 sidewall = 370 of 371: **left out: the one sidewall head in F.E. 50's shaft** (off line 27, through a 2 x 8 sleeve): it would stand in the car's way as that is built.
- **Places** from the sheets' strings (lines 10', 9' and 11' apart, tied to N 90'-11 1/2", 93'-7", 176'-2" and to columns), not from where they are drawn: SP-2's drawing shrinks toward the east by up to 1.4 ft.
- **Heights:** lines "+8'-4 1/2" / 8'-5 1/2"", mains 7'-10" to 7'-11", off rods of 13" to 21" from inserts in the slab.  Built: lines at El 272.24 (8'-3"), mains 271.75 and 271.68, F and G in the lobby 272.27: a little lower, for here the steel by the shafts is cased to 272.34.
- **Mains step over ducts and the 12" main** with 45 degree elbows, as section X-X of SP-1 does over a 16 x 10 duct.
- **Riser A** (5", by column 504): 4" OS&Y gate, flow detector, 4" to mains A and E, 2" to the pit of elevators 16 and 17, 2" drain down the shaft.  **Riser B** (5", by column 1005): 5" OS&Y gate, flow detector, 5" to J and K, 2" drain.  Five working valves (B4-SP-A, -B, their drains, the pit's).
- **Moved off their strings:** line 13 3 1/2" west, x 52.88 2 1/2" west, main A 2 1/2" west (beside ducts); the second line of 21 6" north (columns 606, 607 stand in it); line 27's branch 3 1/2" north (out of a wall); the corridor's line 1'-1" east (between its lights and the ceiling's channels).  Three pendent heads under ducts hang to just under them, the ducts being lower here.
- **Not built:** the 4" feed of the Kinney garage off riser B ("field run", to El 242), the drains below B4's slab (they end there until B5 has its sprinklers), Victaulic couplings, flushing connections, the hose-end drains at the mains' west ends.
- **ASSUMED:** the heads' and fittings' make and shape, the pipe unpainted black, the detectors' make.
- **For the next levels:** SP-J-1, -3 (B6 and B5, zone J), SP-J-10 (B3), SP-J-14, SP-J-18; PA437723 / 24 (B2), 437725 / 26 (B1), 437727 (the pump room).
