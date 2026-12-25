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
- **Not built, "not in contract":** VS-S5-S11, ACS-S5-S6/S7, ACR-S5-S6/S7, the PATH ducts.  **On the electrical sheets only:** ACS-S5-4, ACR-S5-4, ACR-S5-8.

## v2.17.1: plumbing
| What | Sheets |
|---|---|
| Risers, hose bibbs, the fill station, the sump pumps' places | P-A-2 rev 4, P-A-3 rev 6 |
| Hose stations | P-A-68 rev 6 (built in v2.15; the mains now join them) |
| Sump pumps: 30 gpm, 25 ft, 1/2 hp in the condensate pits; 20 gpm, 25 ft, 1/3 hp in F.E. 50's | P-A-94 rev 5 |

- `tools/plans/b6_plumb.py` -> `b6_plumb.json`: 34 lines, 19 valves; `src/building/b6_plumb.ts`: the pumps, the drains, 8 hose bibbs that turn.
- **The ways:** the plans give the risers and the columns, no heights and no routes between.  They were found with `tools/plans/route3d.mjs` (a search on a 3" grid through everything that is built), square to the building, high under B4's floor.
- **The south pit's pump** stands in the pit's sump, south-west, where SCA-1's detail 8-AB4-3A has it; P-A-2 and E-A-2 draw it in the north-west corner.
- Under the slab (drains, waste, vents) is another contract (P-A-2, note 2).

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

- `tools/plans/b6_fire.py` -> `b6_fire.json`; `src/building/b6_fire.ts`: 44 smoke detectors with their addresses (28 in ducts, 16 in casings between filter and coil), 42 pull boxes with red covers and the tower's white "1",
  the XL3 cabinets 1 to 3, XNET 1 and 2, NTC-X4 and the interface cabinet before columns 124 and 127, 90 conduits; the first smoke detection panel (23 zones, its detectors gone), three horns, the emergency station, the telephone.
- **Its circuits:** a detector tried with the magnet is in alarm until RESET on XNET cabinet 1.  A supply's detector stops its fan; duct and casing together its return fan as well; a return's stops it and the supplies it feeds
  (`w.alarms`; `WTCPlant::IsStopped`).  The panel hangs on ERPCSL5A 16 through the fuse cut-out in closet C: off, its power lamp goes dark and TROUBLE lights.  The Options' "Fire alarm" switches the system.
- **E-3 calls its conduits "for general information":** each detector is on the nearest straight clear piece of its unit's own duct, up to 13 ft from where the plan's symbol is.
- **Not built:** the detectors of ACS-S5-4, -6, -7, -11, ACR-S5-S6, -S7 (their units are on no mechanical sheet here; the loops run on through their boxes); the deluge valves over the filters and the flow and tamper switches
  (no sprinkler sheet of B6; question 29); the PATH's control centre and panel by the east wall.
- **No sound:** question 30.
