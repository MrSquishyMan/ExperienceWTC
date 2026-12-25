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
