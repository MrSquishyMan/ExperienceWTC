# B6 and B5: mechanical, plumbing, electrical, fire alarm (v2.17)

One table for each trade, made by a script from the readings; the builders read the tables.  What no sheet says is marked ASSUMED in the script and in the solid's `src`.

## v2.17.0: mechanical
| What | Sheets | Table | Builder |
|---|---|---|---|
| Units, fans, coils, filters, pumps | M-A-2 rev 4 (plan), M-A-4 rev 4, M-A-5 rev 5 (sections S5-1 .. S5-10), M-A-139 .. 143, 156, 158 (schedules, details) | `b6_schedules.json` (`tools/plans/b6_schedules.py`) | `src/building/b6_units.ts`, `b6_gear.ts`, `src/gen/ahu.ts`, `fan.ts` |
| Ducts, 86 | M-A-2, M-A-3 rev 7, the sections | `b6_ducts.json` (`b6_ducts.py`) | `b6_ducts.ts`, `src/gen/mep.ts` |
| Pipes, 315, with 78 valves | M-A-3 rev 7 on its own grid (`ma3_cal.json`), S5-1 .. S5-10, M-A-156 rev 2 | `b6_pipes.json` (`b6_pipes.py`) | `b6_pipes.ts` |

- **The trades agree:** every duct's riser lands in an opening of the structural sheets; every wireway height on E-A-3 (8'-6", 10'-0", 10'-6", 14'-6") is free under the ducts as built.
- **Works:** each fan's wheel, its sheaves and shaft turn at the schedule's rpm; the coil pumps too.  A valve's handwheel turns and its stem rises; its state is written to `Saved/Plant/state.json`, each change to `Saved/Plant/log.csv` (`WTCPlant`): `IsOpen(id)`, `IsFed(id)`, `Runs(unit)` are there for whatever is to depend on them later.  At each grille faint streaks of dust go the air's way.
- **Lights under the ducts** hang from their own channels, not from the ductwork (E-A-2, note 6): 28.
- **"Not in contract" on the tower's sheets, built since from the subgrade's (v2.17 - v2.19.14):** VS-S5-S11, ACS-S5-S6/S7, ACR-S5-S6/S7, the PATH ducts.  **On the electrical sheets only, not built:** ACS-S5-4, ACR-S5-4, ACR-S5-8: the user, 2026-12-27: "ACS-S5-4 was removed during planning. the electrical plans are just early stage."  (Its two detectors, 005-050 and -051, still stand on WTC-861.082 E-3 of 1999: told to the user.)

## v2.17.1: plumbing
| What | Sheets |
|---|---|
| Risers, hose bibbs, the fill station, the sump pumps' places | P-A-2 rev 4, P-A-3 rev 6 |
| Hose stations | P-A-68 rev 6 (built in v2.15; the mains now join them) |
| Sump pumps: 30 gpm, 25 ft, 1/2 hp in the condensate pits; 20 gpm, 25 ft, 1/3 hp in F.E. 50's | P-A-94 rev 5 |

- `tools/plans/b6_plumb.py` -> `b6_plumb.json`: 34 lines, 19 valves; `src/building/b6_plumb.ts`: the pumps, the drains, 8 hose bibbs that turn.
- **The ways:** the plans give the risers and the columns, no heights and no routes between.  They were found with `tools/plans/route3d.mjs` (a search on a 3" grid through everything that is built), square to the building, high under B4's floor.
- **The south pit's pump** stands in the pit's sump, south-west, where SCA-1's detail 8-AB4-3A has it; P-A-2 and E-A-2 draw it in the north-west corner.
- **Under the slab (v2.20.16):** another contract (P-A-2, note 2): **P-J-2 rev 3**, zone J, sub-level 5: drains, soil, waste and vents with their centre line elevations; `tools/plans/p_j_2.py`.  B4's mop basin drains by column 903's 3" waste down into it.

## v2.17.2: power and lighting
| What | Sheets | Table | Builder |
|---|---|---|---|
| Two motor control centres, MCC-MN-S5 (800 A bus) and MCC-MS-S5 (800 A main breaker), each unit with its handle, its lighting panel of 12 | M-A-150 rev 3; places E-A-2 rev 1 | `b6_schedules.json`, `b6_power.json` (`tools/plans/b6_power.py`) | `src/building/b6_elec.ts` |
| 31 motors' stands with lock-out station and junction box, 13 filter switches, casings' lights and switches, receptacles, three sump pump starters | E-A-2 rev 1, E-A-130 | the same | the same |
| Wireways and feeders | E-A-3 rev 1 | the same | the same |
| Closet C: LPCSL5A, RPCSL5A, ERPCSL5A with their mains and every circuit | E-A-86 rev 1, E-A-115 rev 1 | the same | the same |

- **What feeds what** (`w.feeds`): a machine <- its lock-out <- its unit <- the centre's main or bus <- its feeder; a lamp <- its circuit's breaker <- the panel's main; a casing's lights <- its own switch.  Off is off: the fan runs down, the lamps and their glass go dark.
- **The sheets disagree** on two units (question 27): built after the control centre's schedule.
- **Not built:** F-ESB (question 23); the lighting circuits' conduits in the slabs (question 24); the two lights by the control centres, the sump pumps' floats; one of VS-S5-7's lights (no free place under its roof); START and STOP on the control centres are there but do nothing.

## v2.17.3: fire alarm
Contract WTC-861.082, "Fire Alarm System Phase III, XL3 Conversion" (5-20-99, in force 2-3-00), is the last state of B6's system: E-1 (legend, notes), E-2 (riser diagram), E-3 (plan, the cabinets' elevation), E-4 (what was taken out),
E-5 (shut-down circuits), E-55 and E-56 (details), MXL-NT-B6 (Siemens' cabinets).  How it works: WTC-499.18 E-1, "System operation at all MERs".  On the walls, from the originals: E-A-98, E-A-107, E-A-130.

- **v2.20.18: the new manual stations of B6 and B5 are out again** (the user; NIST NCSTAR 1-4C: the subgrade at 0 percent); the break-glass station of 1967 stands.
- `tools/plans/b6_fire.py` -> `b6_fire.json`; `src/building/b6_fire.ts`: 44 smoke detectors with their addresses (28 in ducts, 16 in casings between filter and coil), 42 pull boxes with red covers and the tower's white "1",
  the XL3 cabinets 1 to 3, XNET 1 and 2, NTC-X4 and the interface cabinet before columns 124 and 127, 90 conduits; the first smoke detection panel (23 zones, its detectors gone), three horns, the emergency station, the telephone.
- **The first alarm's conduits, put right (v2.22.11):** E-A-98 rev 1 and E-A-107 rev 1 tie it together thus.  The smoke detection panel: 2 1/2" to its terminal strip cabinet (50 no. 14), 2" to MCC-MN-S5 (28), 1 1/2" to MCC-MS-S5 (22), 3/4" each to an alarm bell and a trouble bell, its power ERPCSL5A-16.  The horns and the emergency station: to the communication pull box (C.P.B.) in closet C's southeast corner and from there 3 pairs in 3/4" to B4's C.P.B.  The telephone: 1" to the fire line's riser.  From the terminal strip cabinet 1 1/2" up the A.C. pipe shaft to "Big Blue" on B2.  E-A-107 gives the panel no wire to the horns or the C.P.B.  The way of every run ASSUMED (`tools/plans/fa_ways.ts`); the C.P.B.'s size (10" x 12" x 6") and the bells' places ASSUMED.
- **Its circuits:** a detector tried with the magnet is in alarm until RESET on XNET cabinet 1.  A supply's detector stops its fan; duct and casing together its return fan as well; a return's stops it and the supplies it feeds
  (`w.alarms`; `WTCPlant::IsStopped`).  The panel hangs on ERPCSL5A 16 through the fuse cut-out in closet C: off, its power lamp goes dark and TROUBLE lights.  The Options' "Fire alarm" switches the system.
- **E-3 calls its conduits "for general information":** each detector is on the nearest straight clear piece of its unit's own duct, up to 13 ft from where the plan's symbol is.
- **PATH's units' nine detectors, its panel and its control center: built in v2.19.14 (below).**  **Not built:** the detectors of ACS-S5-4 (removed in planning, the user; the loop runs on through its box); the deluge valves over the filters and the flow and tamper switches
  (no sprinkler sheet of B6; question 29).
- **No sound:** question 30.

## v2.18.0: the paints, the words on the machines, the levels gone over
**The paints** (the user: chilled water green, steam red, domestic black or white, condensate white, fire standpipe red or black with red hardware; "use the M&H report photos ... and the wtc inspection pictures folder for mechanical finishes").  Looked at: the Merritt & Harris report's machine room photographs 2WTC-M1, -M3, -M7, -M8, -M15, -M16, CP-7, CP-8 and the inspection pictures 1MVC-010X, -011X, 2MVC-008X; Freight Elevator 50: FE50_IMG_2028.  None is of B6's room: the colours are the towers' other machine rooms'.
- Chilled water: green covering, its valves green with yellow wheels.  Steam: red, red wheels.  Condensate, cold water: white, black words.  Standpipe: red.
- Each line's name in full on the paint itself ("CHILLED WATER SUPPLY", an arrow), not on a band.
- Casings, ducts, fan housings, cabinets: cream; pads, fan pedestals, motor bases, lock-out stands, starters, control panels' bodies: blue; conduit painted; the alarm cabinets red.
- On each unit its name and what it serves, stencilled in black on the smooth panel of its door side.  The form is the photographs'; which units had one is not known (ASSUMED: all).

**The levels gone over** (the user: "make sure you have things at the right elevation"): M-A-4 rev 4 and M-A-5 rev 5, all sections, with a line at each foot between Sub-level 5's floor (242) and Sub-level 3's (264).  They agree with the model within about 5" (the sheets themselves are stretched by as much) except:
- **VS-S5-3's long duct is flat-bottomed at El 255.5** (S5-8 48 x 32: 255.5 - 258.2; S5-3 48 x 23; S5-2 48 x 14: 255.5 - 256.7).  Built with one middle line it had climbed to 256.5 at the east end: put right.
- **ACR-S5-3's spill duct** (S5-3: 253.7 - 255.1): its middle from 253.72 to 254.3.
- Left as built, the sheets disagree: the 24" lines to the 7th floor (S5-4 has them 1'-4" lower, through VS-S5-4's duct); ACR-S5-2's outside air duct (S5-3 253.9, S5-8 255.5; built 254.7).
- The duct over B5's west stair is ACR-S5-1's at El 256.6, as S5-4 has it (46 x 18, 255.7 - 257.2): left, as the user says.

## v2.19.14: PATH's motor control center MCC-ME-S5 and what hangs on it
Sheets: E-P-43 rev 7 (the machine room's power, detail A), E-P-39 rev 10 (its feeders, fuses and panel), E-P-38 rev 7 (its own feeder), E-P-42 rev 6 (the smoke detectors' riser), M-JK-42 rev 8 (its front, dimensioned), M-JK-40 and -41 rev 7 (the fans' and coils' schedules), M-J-35 rev 1 (its place), WTC-861.082 E-2 to E-5 (what stood in 1999).

- **The center:** 9'-0" high (pull box 1'-6", bus 7", units 5'-10", filler 4 2/3", foot 8 1/3"), four sections of 20", 6'-8" wide: M-JK-42 writes 4'-8" but draws 6'-8" by its own scale, E-P-43 rev 7 plots 6'-8", M-J-35 5'-2"; the user: the same cubicles and depth as the tower's.  M-A-150's sketches are drawn to the same heights: all three centers have them now.  Its feed: 600 A bus, fed by F-SNA-1 from switchboard SN (2 sets of 3-350 MCM, 3 1/2"C.).  By the east wall, z -19.03 to -12.37, its back 1'-5 1/2" off the columns' block (M-J-35).  ASSUMED: its depth, 20", like the tower's.
- **Its units:** 2A ACS-S5-S6 60 hp, 2B ACS-S5-S7 25, 2C ACR-S5-S7 15 (M-JK-42's front says 5: the schedule and E-P-39 agree on 15), 3A VS-S5-S11 100, 3C ACR-S5-S6 20, 4A FP-S5-S2, 4B FP-S5-S3, 4C and 4D FP-S5-S1's two, 3 hp each; 3B, 4E spare; 1B - 1D its lighting panel LP-MES5 with its transformer.  Interlocks: a supply with its return.
- **LP-MES5:** 1 the roll filter of S11, 2 the temperature panels, 3 the receptacles by the casings, 5 and 7 the lights in the casings, the rest spare.  Lights (vaportight): S11 5, S6 6, S7 5, ACR-S6 2; which circuit S7's and ACR-S6's are on cannot be read: 5 (ASSUMED).
- **One coil pump too many until v2.19.13:** FP-S5-S2 is one pump on M-J-35, M-JK-40, M-JK-42, E-P-39 and E-P-43 alike.  The pump by column 807, faint on M-J-35, was ACS-S5-4's own coil freeze pump: E-A-2 rev 1 (12-18-67) draws and names it on that very spot (F-MSS5-2A), M-A-2 and M-A-150 of 7-19-72 cloud it away with its unit; M-JK-40's pump list asks for two pumps for VS-S5-S11 only.  Pumps: S1 88 gpm each, S2 135, S3 60.
- **The smoke detection:** PATH's first panel, 17 zones, across the braced bay between columns 221 and 224, with its terminal cabinet and two bells (E-P-42, E-P-43; still "existing high voltage smoke detection panel" on E-3).  Nine detectors of 1999: 006-049, 006-052, 007-041 to -047.  Their shut-downs: 14 #14 in 1" to MCC-ME-S5 (E-2).
- **The conduits:** the ends, sizes and numbers are the sheets'; the ways between are ASSUMED (E-P-43 is a diagram).  F-SNA-1 passes a pull box by column 1109 and leaves through the north wall between columns 157 and 159.  The junction box where circuits 3, 5 and 7 part is ASSUMED.
- **Not as the schedules yet:** the fans' wheels (S6 80 3/4", S7 33", S11 89", ACR-S6 54", ACR-S7 49") and the coils' sections: with the scheduled wheels the ducts of S6, S7 and S11 no longer meet their fans; the user, 2026-12-28: with B4's MEP.
- `tools/plans/b6_path.py` lays all of it into `b6_power.json`, `b6_fire.json`, `b6_lightpower.json`.
