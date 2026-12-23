# Tower A, Floor 9: the sheets, looked over before the round (v2.12.7)

Read 2026-12-23 at reduced size, titles, notes and layout only.  **No string, number or detail here is to be built from: Floor 9's round 0 reads them at full size.**

## Sheets (all in the user's folder `2 - Tower A`)
| | Floor 9 | The floors after it |
|---|---|---|
| Framing | SA-17 rev 4 | SA-18, SA-19: not in the folder; SA-20 rev 3 is Floors 12 - 16 |
| Concrete | SCA-20 rev 3 (core, 1/4"), SCA-21 rev 1 (the floor round it, 1/8") | SCA-23, SCA-24 |
| Deck | **SA-157 rev 2** (missed in v2.12.7; the user, v2.13.0) | |
| Architect, floor | A-A-37 rev 9 (9th to 16th) | the same |
| Architect, core | A-A-38 rev 15 (9th and 10th, with part plans "at 9th floor" along the north and south edges and column **804**'s detail, read at full size in v2.13.0: "99'-2"", "97'-11"") | A-A-39 rev 16 (11th to 16th) |

A-A-35 and A-A-36 are not in the folder.  The mechanical, plumbing and electrical sheets for Floor 9 are to be looked up in round 0 (RULES 148).

## What Floor 9 is
- **The first office floor, still framed in beams like Floor 7**, not with the floor trusses: those begin above (SA-20 shows them, named panels of Book 7).
- SA-17's notes: core beams at (-7 1/2") under the reference floor line, floor beams at (-9 1/4"), except as noted ((-7 3/4") on many); **all hangers 3 1/2" standard pipe, detail 551 (6-AB2-197)**; Book 5 for the schedules.
- Outside the core: 24x7 1/2WF north and south, 18x7 1/2WF east and west, 27x14WF on the core's corner lines, 14WF34, 12B16.5 and 8 Jr 6.5 in the corners, 4[5.4 between them, rows "B9" and "B12".  At the wall the horizontal trusses H1, H2, H6, H7, H14, H15, H20 - H22, H34 - H36: other numbers than Floor 7's.
- Bubbles 20-AB-8, 20-AB-9, 20-AB-10: **revisions to look up first.**
- SCA-20: slab 8" except as shown; SCA-21: slab 7 3/4" **over steel deck** (Floor 7: 5 3/4"); stone concrete, 3,000 psi (Floor 7: 4,000).  Plate soffits at the corridor's two ends (6-AB7-2, 8-AB1-9).
- **Power and telephone header ducts** in the slab round the core (SCA-20 note 4, SCA-21's rows of crossed boxes along the core): new to the model.

## What already waits for it in the model
- The brackets on the exterior wall (v2.12.4a; their bolts and slots left out until the beams come), Floor 8's hangers from Floor 9 (their upper ends), the three stairs' flights up to El 414, the ladder's top in the pipe shaft, the spandrels.

## Tools that are ready
`f7_8_framing.py` with its joints, seats and trusses at the wall; `f7_concrete.py` and the ribbed deck; `stairs.py`; the checks with `ONLY=F8,F9`; `joint_tiles.py`, `concrete_tiles.py`.

## Read in v2.13.0
`f9_framing.md`, `f9_details.md`, `f9_concrete.md`, `f9_cross_check.md`; Book 5's rows `tools/plans/f9_book5.py`.  Also found: E-A-16, -121, -122 (the header ducts), M-A-26, P-A-18, Book 20's 20-AB-8, 8.1, 20-A-9, 20-AB-10.
