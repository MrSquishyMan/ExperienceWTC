# B2 (Sub-level 1, El 284): mechanical (v2.22.3), plumbing and sprinklers (v2.22.4)
Sheets: **M-A-11 rev 7** (7-31-73, WTC-546's set: the plan, its table of diffusers, section 284-1), **M-A-141 rev 12** (fan T-S1-1), **WTC-581.00 M-7** (closet C-35).  Tools: `tools/plans/b2_ducts.py` (with `level_ducts.py`), `b2_pipes.py`; code: `src/building/b2_ducts.ts`, `b2_fans.ts`, `b6_pipes.ts`.

## Heights
The plan gives none but words: "in haunch", "up", "dn", "bottom duct down 3"", "dn to pass between spr. and beam", "grilles below ceiling"; its note 2: no inserts in depressed slabs, hangers bridged across.  B1's encased steel ends at El 292.40 (girders 292.32, the rows N 141, 66 and 80 at 292.07): the ducts' tops stand at 292.07, under the telephone's 4" conduits at 291.90, all **ASSUMED** within the words.

## Ducts
- 108 ducts, 99 registers, 32 ceiling diffusers type DCA (Anemostat; 6 x 6 and 4 x 4 cores after the table, 3 of them in hung ceilings), 5 ceiling and 7 wall transfer grilles type G.  Every riser of B3's goes on through B1's slab.
- **What feeds what:** VS S7-3 the storage; IS S7-10 the structural shop, its offices, corridor #2; IS S7-16 the lunch room, the lockers, corridor #5; IS S7-11 the electrical shop, its offices, corridor #1; IS S7-3 the P.A. offices, the lockers, the mechanical contractor's office; IS S7-14 the mechanical shop; returns RA S7-2, -7, -8, -9, -10, -11; toilets' exhaust TX S7-1 and -1A; out to the north garage VS S7-4 (62 x 42), T-S1-1 (36 x 24) and VS S7-8 (42 x 96, all the room's height, along the east wall).
- **The base building's ducts are built though the tenants' partitions round them are not**; what hangs in those partitions (their transfer grilles: 18 x 10, 24 x 10, 36 x 20, and the 48 x 18 by E 136, N 54.5, whose wall gave way to corridor #5) is left out.
- **T-S1-1** (M-A-141): 3,320 cfm at 1/2", 526 rpm, top horizontal, one 15" wheel with two inlets, 3/4 hp, suspended on type VI isolators.  Its cabinet's plan off M-A-11, its height and make ASSUMED as T-S2-1's.  Its stand and feeder: 22.5.
- **IS S7-3's main round Freight Elevator 5:** M-A-11 has it at E 16.8, where F.E. 5's hoistway came later (E 28.3 - 15.7, N 122.9 - 114.3): close by its east wall, the branch west along its north wall (ASSUMED).
- **Under the telephone company's conduits** (E-A-6, "run hard to underside of steel") the ducts that cross them hang 3 1/2" lower than M-A-11's words would have them (ASSUMED; v2.22.5).
- **IS S7-10's east leg** runs under the conduits, not "in haunch": a beam crosses it at N 143.6 before corridor #2 (ASSUMED).  The west leg is in the haunch, its last diffuser's neck down between the conduits (22.5 leaves the gap at E 197.4, N 141.4).
- Sizes ASSUMED: the two branches in the men's toilets (20 x 8), TX S7-1A's riser (50 x 18).  RA S7-8's register for corridor #7 a little low (El 290.9): the supply passes before it.
- Transfer grilles over a hung ceiling's end stand in the wall across it (corridor #3 at N 98'-6", the passage's foot at E 37'); the others below the ceiling or under the duct that passes over them.

## PATH's exhaust (section 284-1)
35 x 12 of 10 gage black iron, 2" magnesia block, two 1" layers of vermiculite: up by column 239, south along the east wall, round shaft S7-10, west along the south wall, out between columns 312 and 315 to the 44 x 10 "up" outside.  Eight 18 x 18 access doors in its bottom, each a 10 gage enclosure round a fire door in a frame of 4" channels, with lugs, bolts, bar handles and chains; three 2" capped drains.  **ASSUMED:** its top right under the steel; it dips 8" under the primary feeders' concrete envelope (N 53 - 44, whose underside is El 291.67) and 2 1/2" at the "dn" by E 41.

## Pipes
- All of B3's risers on up: 24" and 12" chilled water, the steam shaft's, ACWS-1 and ACWR-1 with their expansion line.
- **2 1/2" condensate** out of B1 by column 1101, over VS S7-3's duct, over corridor #2's ceiling into the steam shaft, falling all the way (ASSUMED).
- **LPS-1 (6") and LPR-1 (2 1/2")** leave shaft S7-19 westward, go north and up by N 161'-4"; the sheet draws the condensate dashed at return RA S7-10: built over the duct, so that it can drain (ASSUMED), 5" north of its place, clear of the duct.
- **4" ACWS-3 and ACWR-3** (revision 7): up at E 24'-10", the sheet has E 24'-0", where a beam of B1's stands.
- **ACWS-1A and ACWR-1A** (M-7: axes 7'-10" and 6'-8" over the floor, risers 2'-2" and 1'-6" apart, in line with ACWR-1): from Stairway B's landing into closet C-35, short elbows (ASSUMED).  They run at E 95'-8", 5" east of their place, so that the stair's door swings clear.  Over the landing 6'-2" stay free, as the sheet has it.
- **PATH's 2" steam**, pitched on the sheet: along the exhaust to E 32'-8", a 1/2" line over the covering and down through the duct's top to the open head over each access door.  B3's riser now goes over to M-A-11's place under B2's slab, clear of the shaft's wall (v2.22.8: and at N 69.9, 10" south of the sheet's mark, clear of the shaft's access door A-28).

## Where the air goes (v2.22.11): which fan each riser belongs to
- **Toilet exhaust TX S7-1 and S7-1A** (B2's, and B1's S7-27 / 28 later) join over the Concourse and go up shaft S7-51 to **E-7-16** on the 7th floor: M-A-117 rev 6 (riser diagram), M-A-20 rev 5, M-A-141 rev 12 ("toilet exhaust below 1st fl.", 10,195 cfm).
- Supplies IS, returns RA and relief VS "S7-n": to B6's fans, riser by riser in `src/world/systems.ts` (`RISER`), after M-A-116 rev 6.  PATH's exhaust is the Subgrade's own.  Nothing of B2 is left under "Other Equipment".

## Checks (v2.22.3)
Nothing overlaps (the ducts among themselves: `tools/plans/duct_overlaps.ts`, two seconds; then `tools/scoped.mjs`); every pipe's end meets something (`ends_check.ts`); the pictures looked at against the sheet.

## Plumbing (v2.22.4): P-A-7 rev 7 with its details, P-A-6 rev 7
Generator `tools/plans/b2_plumb.py`, fixtures `src/building/b2_sanitary.ts`.
- **Up from B3:** 33 risers (wet columns SL-1, SL-2, SL-3; standpipes; the pump room's mains; columns 603, 903, 1109; vents), all on to B1, capped where B1 will take them on.
- **Restrooms** (T-A-A-284 has the same rooms): men's west of corridor no. 5 (detail 2), men's, secretaries' and women's off corridor no. 4 (detail 3), security toilet (detail 4): 19 closets, 11 urinals, 25 basins.  Their finish and accessory sheet (T-A-A-284A) is not at hand: fixtures, stalls, mirrors, towel and trash cabinets as on B3 after A-AB-214 (ASSUMED).
- **Each fixture on its own pipes (v2.22.12):** closets wall-hung, rim 1'-4" (A-AB-214 rev 7, elevations A, B, E, G; P-A-1 rev 6), their outlet 5 1/2" over the floor into the chase, flush valve at 39".  Sizes by P-A-1's connection schedule: closet soil 4", vent 1 1/2", cold 1 1/4"; urinal 2", 1 1/2", 1"; basin 1 1/2", 1 1/2", 1/2" and 1/2"; an arrestor (Zurn Shoktrol) at the head of each row's cold water.
  Every branch is laid from the fixtures' places by `rough()` in `b2_plumb.py`, in three planes of the chase: drains and vents, cold, hot.  The men's rooms' east and south chases are 1'-0" deep, as detail 2 draws them (v2.22.4 had them too thin for pipes).  In the chase the order of planes is ASSUMED.  Counted by `tools/plans/fixture_check.ts`: B2's 55 and B3's 13 fixtures, 166 joints, none without its pipe (also in the offline suite).
- **Water:** the men's rooms' cold water has its regulating station in corridor no. 5 ("140 g.p.m. @ 100 p.s.i.", "maintain 65#"); branch valves shut off each group (ids `CW-B2-SEC`, `CW-B2-MEN-1/-2`, `CW-B2-WC`, `CW-B2-603`, with their HW and HWC).
- **The rack** by corridor no. 1 (2" cold, 1 1/4" hot, 3/4" circulation, 4" vent): no height on the sheet; built right under B1's steel, over the ducts and the main of the sprinklers (ASSUMED).
- **Standpipes** SL-1, SL-2, SL-3 with their hose stations.  SL-2 goes from its cabinet west round column 1005's shaft and into it from the east at N 64'-8", as the sheet draws it, clear of sprinkler riser B in the same shaft.
- **B1's drains** under its slab on to SL-2: 3" waste, falling 1/16" in a foot.
- **Janitor's closet by 903** as on B3 (its details, P-A-17, not at hand: ASSUMED), with mop, bucket and broom.
- **Moved for B2:** B3's basin vent and the drains under B2's slab where walls or ceilings stood in them.
- **By column 903 (v2.22.11):** the janitor's closet's, the restrooms' and the locker's branches (3" waste, 2" vent, cold and hot water, circulation) had ended in the air: all five now go over corridor no. 3's ceiling, under the telephone conduits, to the wet column at 903; waste falling 1/8" in a foot, its trap in the closet.  Way and heights ASSUMED, both ends P-A-7's.
- **Plugged outlets** (P-A-7 rev 7, "P.O."): waste connections left in the floor for tenants' fixtures, closed with a brass plate; on the drains on purpose.
- **Not built:** what revision 6 clouds as "HOLD"; the kitchen unit and vending (detail 5), the showers and drying room (detail 1), the closet by 1204 with its 2" indirect waste (the tenants' rooms); SL-4 in Stair K-1 (outside the tower); the two 4" soils "up" at E 70'-8" and 54'-5", N 125'-8" (they come with B1's rooms).

## Sprinklers (v2.22.4): SP-5 rev 7 (north) and SP-6 rev 8 (south), WTC-510.00, as installed 2-12-75
Generator `tools/plans/b2_sprink.ts` on `sprink_kit.ts`; built by `src/building/b2_sprink.ts`.
- **399 outlets:** 396 heads (upright, in ceiling tiles, pendent under ducts, sidewall in the pits) and the shower room's three 1/2" plugs; mains 4" to 2", lines 1", 1 1/4", 1 1/2", 3/4" to the last head where the sheet writes it.
- **Riser A** (E 109'-10", N 142'-7"): 4" OS&Y gate at E 112'-2", flow detector E 114'-1 1/2", tee E 116'-1 1/2", axis 7'-2 1/2" over the floor.  **Riser B** (E 97'-4", N 62'-0"): 5" gate N 59'-6", flow detector N 57'-6", 2" angle valve N 55'-6", axis 7'-7".  Ids `B2-SP-A`, `B2-SP-B`.
- **No sprinklers**, as on the sheets, in the telephone equipment room and closets, the plenums, the air shafts, the pump room.
- **Heights** are only written at the risers and as "8'-6"" over the north rooms: the rest under B1's concrete as built, lower or higher where a duct, a beam or the rack is in the way (ASSUMED).
- **Beside the sheet, because of what came later** (ASSUMED): the line of E 172'-7" at E 174'-8", where the telephone conduits do not rise; the line through Freight Elevator 5's hoistway goes round it; the restroom water and vent by E 27'-9" stand in a line's place, its three heads sit on the main beside it; PATH's exhaust in the south-east corner, two lines 5' west of their place; heads that came under a beam, up to 7" along their line; ceiling heads to the middle of their tile.
- **At the lobby of J-1 to J-3** (outside the tower, not built) the line ends plugged in the outer wall.  Riser A's detail asks for a drip pan "and drain to Jan. closet": not built.
