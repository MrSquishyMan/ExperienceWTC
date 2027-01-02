# B3 (Sub-level 2, El 274): mechanical (v2.21.3); plumbing and sprinklers (v2.21.4); electrical follows
Sheets: **M-A-10 rev 9** (the plan with its sections 1 and 2; WTC-546's set), M-A-141 rev 12 (the fans' figures), **M-K-9 rev 16** (7-31-73, WTC-546: section K-11), M-R-5 for the refrigeration plant's side.  Tools: `tools/plans/b3_ducts.py` (with `level_ducts.py`, for every level from here up), `b3_pipes.py`; code: `src/building/b3_ducts.ts`, `b3_fans.ts`, `b6_pipes.ts`.

## Heights
The plan gives none but its notes ("under 281 slab", "in haunch", "drop dn.") and the two sections of the south registers (sills El 274'-2", lintels 279'-7 1/2" and 280'-7 1/2").  B2's encased steel ends at El 282.36: the storage's ducts have their tops at 282'-1" nearly, under the core's 281 slab right below its 30WF108s (El 278'-10") (ASSUMED, as on B4).

## Ducts (M-A-10)
- 79 ducts, 58 registers.  VS S7-3, -5, -23 and -24 end here and feed the storage; every other riser of B4's goes on up, out through a wall, or over to B2's opening.
- **IS S7-2's shaft:** A-A-12 has it from E 52'-11" to 50'-3", SCA-8 and SCA-10 have B2's and B1's opening from 52'-5" to 49'-9": six inches apart.  The duct jogs under B2's slab, 2" into the wall's head (ASSUMED).
- **IS S7-8 by column 424** was missing on B6, B5 and B4 (it ended in a grille on B6): corrected there too (`b6_ducts.py`, `b4_ducts.py`, `b4_risers.json`).
- **The corridor's register before F.E. 50:** the sheet has it at N 89'-4", where A-A-13 puts the storage's double door: built just north of the door.
- **The toilets of 2002** are on no mechanical sheet: an exhaust register in each ceiling and a 14 x 6 to shaft S7-27, a supply register out of the north-east duct (ASSUMED).
- **T-S2-2** (northeast plenum, on a 4" pad): 14,910 cfm at 1 1/4", 627 rpm, 40" wheel, one inlet, 7 1/2 hp.  Built 11" west of the sheet, over B3's opening as SCA-6 has it.
- **T-S2-1** (fan room by 227 - 230, "SUSPENDED"): 7,000 cfm at 3/4", 478 rpm, down blast, 20" wheel, two inlets, 2 hp, spring hangers.  Its size off the plan (6'-1" x 3'-6"), its make and height ASSUMED.  Both wait for their stands and feeders (21.5).

## Pipes
- Every HVAC riser of B4's goes on up: 24" and 12" chilled water, 12" HPS, LPS-1, LPS-2, LPR-1, LPR-2, the steam shaft's 12" LPR, ACWS-3 and ACWR-3 by column 315.
- **16" CHWR-L and CHWS-L to the Northeast Plaza Building** come up to here only: M-A-10 draws the supply east and out north between columns 139 and 142, the return broken off under it: built one over the other on the same way (axes El 281.2 and 279.2: ASSUMED), ended 1'-6" beyond the wall.
- **WTC-546's 10" ACWS-1 and ACWR-1 and their 2" expansion line "E"**: in through the south wall by 346 - 348, north through the corridor, up by 705.  Height: M-K-9, section K-11, "c. l. el. 7'-8 1/2"" = El 281.71.  In the corridor (E 103'-2", 101'-10", 104'-5") they lie on the low ceiling (+7'-1 1/2"): its three lights have boxes only 1.4" deep there, B2's encased beam at N 80' is notched 1" over them (both ASSUMED).  Two 3" outlets, valved and blanked, by the closets.
- **PATH's exhaust** goes on up with its 18 x 18 access door, its 2" LPS and the 1/2" LPS to the nozzle in it (heights ASSUMED).

## What had kept B3's ducts from being built like the others
The height limits of `throughWalls`, `hangAll`, `bracesBy` (`src/gen/mep.ts`), `openings.ts` and `ribs.ts` ended at B4's top: raised to El 285.  **They must go up again with B2.**  And an opening that only grazed a floor along a duct joined the walls it goes through into one of more than 4 ft, and none was opened: there only what lies across the duct counts now.

## Plumbing (v2.21.4)
Sheet: **P-A-6 rev 7** (10-16-67 to 1-9-74), laid on the tower's columns (1.3" at the median).  Tools: `tools/plans/b3_plumb.py` -> `b3_plumb.json` (built by `b6_pipes.ts` with the rest); fixtures: `src/building/b3_sanitary.ts`; the closet's faucet: `b4_faucet.ts` (`buildFaucets`).
- **Up through the floor:** the four wet columns SL-1 to SL-4, the 4" cold water main by 504, the 4" and 2 1/2" by 1109, the janitor's closet's lines, the standpipes: all of B4's risers go on; none ends in a blind flange any more.
- **The drains of B2's rooms** hang under its slab as the sheet draws them (its revisions 4, 5 and 7), pitched 1/16" to the foot (ASSUMED).  Its notes kept: "run below existing duct", "above duct", "drop tight to wall & run under elev. pit"; the south-west duct by column 1002 is raised to "el. +7'-7" bot. duct".
- **Not built:** what the sheet marks **"HOLD"** (revision 6, 5-1-73): a 4" soil at SL-1 and an ejector by 351.
- **Three fire hose stations:** by columns 604 and 905 in cabinets in the corridor's walls, and in Stair J-4 (Exhibit K-A has the same three: F-SL-1, F-SL-2, F-SL-3).
- **The toilets of 2002:** five closets with flush valves, five basins, three urinals, five stalls with doors, their soil, waste, vent and water: on no plumbing sheet, **all ASSUMED**.  v2.22.12: every fixture on its own soil or waste, vent, cold and hot water (P-A-1's sizes); where the wall has no chase the pipes lie in its block (`inblock`); their vents join one 2" riser at E 45.95, N 115.42.
- The 8" opening of SCA-5 in the janitor's closet's floor has no pipe or duct on any sheet: closed with concrete (ASSUMED).

## Sprinklers (v2.21.4)
Sheets: **SP-J-10 rev 1** (the design plan of Tower A's cellar at El 274), **SP-X-23 rev 1** (the two risers' valves), SP-12 (Tower B's B3 as hung: the heights).  **The contractor's own SP-3 and SP-4 for this floor are not in the archive: B3 is as designed, not as installed.**  Tools: `tools/plans/sprink_kit.ts` (for every level from here up), `b3_sprink.ts` -> `b3_sprink.json`; code: `b3_sprink.ts` on B4's maker (`b4_sprink.ts` `buildSprink`).
- **338 heads:** 287 upright, 13 pendent (eleven of them under ducts wider than 4 ft), 28 in the ceilings (each in the middle of a whole tile), 10 on the elevator pits' walls ("1" dn. to elev. pit": 2'-0" over the floor, ASSUMED).
- **Two systems:** riser A by column 504 (the north main at N 148'-1", the east main, 2 1/2" down the corridor's west side), riser B by column 1005 (the south main at N 59'-5", the 3" up the corridor).  Each has its 4" OS&Y gate (`B3-SP-A`, `B3-SP-B`), a flow detector and a 2" drain onto a drain riser that B4's drains now join.
- **Heights:** lines at El 282.24 - 282.29, over the ducts and under the steel; mains at 281.8, over the ducts with 45 degree elbows.  3" there cuts up to an inch into the concrete round a beam (ASSUMED, as on B4).
- **Beside their places:** the 3" main of the corridor's south leg stands at E 100'-11", not 102'-3" (WTC-546's 10" lines hang there); the mains go round the four duct shafts that stand out of the core's walls; the heads by column 705 are fed from the north; lines at E 148.8, 166.6 and 4.4 moved 6" to 2'-6" clear of a soil line, SL-3 and PATH's exhaust.
- **The toilets** are not on the sheet either: the two lines through them re-headed, a head for each room (ASSUMED).

## WTC-581.00: the second pair of 10" lines (v2.21.5)
Joseph R. Loring, 6-20-88 (the user, 2026-12-30): `2 - Drawings/16 - Shop Drawings/Mechanical Shop Drawings WTC-581.00/other_Page_054 ... 059`: M-2 (the refrigeration room, El 264), **M-3 (B3's part plan, section A-A)**, M-5 (its flow diagram), M-6 (riser diagram), **M-7 (closet C-35)**.  M-3 fitted to 21 core columns: within a foot; its only figure for B3 is the 15".
- **10" ACWS-1A and ACWR-1A:** out of closet C-35 on B2 into Stairway B, down through its landing, east over the women's room, south between the pits of 24 and 29, through the core's "unoccupied space", out between columns 312 and 315 to the refrigeration room.  The existing pair (dashed) runs as built in v2.21.3.
- **Heights (ASSUMED):** "15"" to their middle under B2's slab would cut its cased steel (1'-3" deep), so they hang at 7'-8 1/8" over the floor, a third of an inch under the first pair's height; from N 81' to 60' they drop to El 278.35, under B2's elevator pits and the beam below those, of which the plan says nothing; at N 34' they dip under VS-S5-4's duct (the sheet has "drop down below duct", "rise back up to original height" at one farther on).  In the core they stand 1'-0 1/2" to 2'-4" east of the plan's place, clear of that duct, columns 1107 and 1207 and the 4" risers there.
- **Two 1" drains** with a valve each, "run to nearest floor drain": no sheet of B3 has a floor drain near, so they end over the floor beside column 706 (ASSUMED).
- "Contractor shall lower ceiling so as to conceal all new piping": the **women's vestibule's ceiling at 7'-0"**, its light moved, both vestibules' outer doors 6'-8" (ASSUMED).
- **What else M-3 shows:** the men's and women's rooms of the later plans where they stand; a lunch room, lockers, a mail room (**not built: the user, 2026-12-30**); Freight Elevator 5 (built in v2.21.6).
- **For B2 (v2.22):** M-7: the pair at 7'-10" and 6'-8" over the floor from the stair into closet C-35, its risers 2'-2" and 1'-6" from the first pair's.

## Electrical (v2.21.5)
Sheets: **E-A-5 rev 1** (12-18-67), its marks after E-A-1; closet C after E-A-86 rev 1, the panels after E-A-115 rev 1.  Tools: `tools/plans/b3_elec_place.ts` (places; `elec_place.ts` for every level from here up), `b3_wires.py` (`wire_kit.py`), `b3_floor.py` (`floor_kit.py`), `site_dump.ts`; code: `src/building/level_elec.ts` (B4's and B3's lights, devices, conduits), `b3_elec.ts`.
- **Storage:** 223 fixtures F1 in 115 stands at 7'-6", every sixth or so on ERPCSL2A-1 and -3.  Switches by the sheet's strings: northwest (circuit 5), northeast (3), west (5), east (6), and "SS a b" by the south door: a southwest (2), b southeast (4).  Two lights are not built: the later toilets stand there.  One pair at E 115'-6", N 55'-8" ("7'-0" A.F.F.") stands 5' west of its place, clear of a duct and the toilets' soil line (note 7).
- **The lights' conduits:** 137 links by the sheet's curves, straight rows a foot beside the lights at El 282.04 - 282.14, between the beams' concrete and the ceiling; through a wall square, never inside one; none through an elevator's pit; LPC-2 goes over WTC-546's two 10" lines at E 115'-2".  One of the fan rooms' lights hangs an inch lower than the sheet's 9'-0" (8'-11"): the least its stem takes.
- **Two lights set by hand:** the one by the northeast fan room's door 7'-9" over the floor, not 7'-6": the door swings under it.  Between the pits of 29 and 24 and the later toilets a single fixture, not a double (ASSUMED, on no sheet there): beside WTC-581's two 10" lines, clear of both pits' doors.
- **ERPCSL2A** is 1'-3 5/8" wide: the closet's door leaves no more; the opening of its trim is narrower than the other two panels'.
- **Corridor:** circuit 1, one key switch "S k" by F.E. 50 (B4 has two); "FC1-E" on ERPCSL2A-1.  The later toilets' lights: on no sheet, on the spare circuit LPCSL2A-7 (ASSUMED).
- **Plenums:** 26 vaportight B1, each group on a switch with a pilot light outside its door: RPCSL2A-11 and -13 north, -7 and -9 south; the northeast one's on circuit 5 with the receptacle by its switch, as drawn (E-A-115 says 6).
- **Receptacles:** 32 duplex on RPCSL2A-1 to -6, two cleaning receptacles on -8, "conduit run concealed in floor": 44 runs, 2,045 ft, on two levels in the 4 1/2" slab.  **Pits:** a switch with a receptacle and a lampholder each, ERPCSL2A-2 and -4.
- **Closet C:** LPCSL2A, RPCSL2A and, new here, **ERPCSL2A** on column 804's block, tapped off the 4" emergency feeder in a box over it (ASSUMED); it feeds B4's emergency circuits too.  Everything that came up B4's electric shaft goes on to B2.
- **Fire alarm:** two break-glass stations (the corridor by Stairway B; the passage to J-4), two recessed ceiling speakers (the lobby; by F.E. 50; their form ASSUMED); **B4's two speakers, left out in v2.20, now stand too**.  The sprinklers' two flow detectors have terminal cabinets as B4's, wired on to those (ASSUMED).  No telephone in Stairway B on this floor.
- **The transfer fans' lock-out stations:** T-S2-1 near its place; T-S2-2's 3'-7" north of it, clear of the belts.
