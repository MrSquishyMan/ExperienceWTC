# Tower A, Floor 7 and what follows it: the sheets, looked over before the round (v2.11.6)

Read 2026-12-22 at reduced size, titles, notes and layout only.  **No string, number or detail here is to be built from: Floor 7's round 0 reads them at full size.**

## Sheets (all in the user's folder `2 - Tower A`)
| | Floor 7 | Floor 8 | Floor 9 |
|---|---|---|---|
| Framing | SA-15 rev 6 | SA-16 rev 5 | SA-17 rev 4 |
| Concrete | SCA-17 rev 3 (core, 1/4"), SCA-18 rev 3 (the floor round it, 1/8") | SCA-19 rev 2 (core; "elevations refer to finish Floor 7") | to be looked up (SCA-20 on) |
| Architect, floor | A-A-31 rev 13, "lower mech. equip. rm. level" | A-A-33 rev 8, "upper mechanical level" | A-A-35, 36: not in the folder under these names; look before the round |
| Architect, core | A-A-32 rev 19 | A-A-34 rev 16 | |
| The catwalk under Floor 7 | A-AB-271 rev 3 (framing), A-AB-272 rev 2 (hanger supports) | | |
| Lobby details | A-AB-270 rev 6 | | |

## Floor 7 (El 390'-0")
- **The first whole floor plate since Floor 2:** the core and all of the floor out to the exterior wall, on every side.  Several times the steel of one of Floors 3 - 6 (not counted).
- SA-15's notes: core beams at (-7 1/2") under the reference floor line, floor beams at (-9 1/4"), except as noted ((-7 3/4") and (-6) are written on many); posts 3 1/2" x-strong pipe except as noted, detail 552 (6-AB2-197); Book 5 for the schedules.
- Outside the core: beams 27x10WF, 30x15WF, 16x8 1/2WF, 16WF36 to the wall's columns; 4[5.4 between them; the rows "B1", "B3", "B4", "B6", "B8"; the horizontal trusses "H23" - "H28", "H51" - "H53" at the wall (Book 6-AB4 for the struts, as SA-16 says).
- Part by part: sections D-D to H-H on SA-15 (plates in the core's beams' webs at 604 / 605, 704 / 705, 804); sections A - C on 6-AB5-2 to -4 (the trusses, whose upper ends 812C - G come with this floor); "19-AB-925" and "20-AB-7" in bubbles: **revisions to look up first**.
- SCA-18's notes: stone concrete, 4,000 psi, slab 5 3/4" **over steel deck** at (-2), except as noted; curbs at the openings as the architect draws them (their reinforcement 8-AB1-8); equipment pads by the architect's sheets and the mechanical shop drawings (not in hand).  Large openings beside the core on the north, east and west.
- **Steel deck** is new to the model: its profile and the way it runs are to be found (Book 8-AB2 is what SCA-18 points at).
- **The catwalk** hangs from Floor 7: a ring along the exterior wall, a second round the core, runs between them and short arms in under the floor (north and south): angles 6 x 3 1/2 x 1/4, hangers and ties of small angles, grating 3/4" x 1/8" bars 1 3/16" apart with cross bars 4" apart (the shaded parts "subway type"), bolts 5/8" A307 with lock washers, open holes 11/16"; it is reached by two 60 deg iron stairs that bear on Floor 6.
- With it as well: the stairs' flights Floor 6 - 7 (19 risers) and whatever Floors 3 - 6 left for it (`f3_6_sources.md` "Belongs to Floor 7", `stairs.md`).

## Floor 8
Not a floor of its own over the whole plate: the core and two arms north and south, its beams at (+12'-0") over Floor 7's line, (+13'-8") outside, on posts from Floor 7 and pipe hangers from Floor 9 (details 512, 552; "6B12 at (+12'-10")", details 530 - 533).  The mechanical floors 7 and 8 belong together.

## Tools that are ready
`f3_6_framing.py` with its tables a floor, `conn_f1.py`, `f2_joints.py`, `f3_6_edge.py`, `f3_6_core.py`; the checks with `ONLY=F6,F7`; `joint_tiles.py` and `concrete_tiles.py` for the looking over; the exterior wall's spandrel at Floor 7 is built (`upper_to_floor9.md`).
