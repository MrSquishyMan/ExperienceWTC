# HANDOFF's log of conversation v2.10 (rounds v2.10.0 - v2.10.5), word for word; v2.10.6, the last, is in HANDOFF §8

- **v2.10.5 (2026-12-22): every joint and casing of Floor 2 looked at.**
  The 351 scheduled beam ends and the 363 joints of Book 6 drawn and looked at one by one; the bolts, beam ends, slots and nibs, outlines and casings' joints checked by the tools (`outline_check.py` and `top_map.ts` know Floor 2 now).
  Put right: 847A's web plate on the wrong beam at two joints, 842A / 842B's and 869A's bolts too near an edge, 1906's casing 2 1/2" short of column 703, a groove under the doors' floor.  What was looked at, found and left on purpose: `docs/readings/f2_audit.md`.
  Checks: `qa/run.py` 16 of 16 (the first cast of 1906's end ran 2" into the slab: put right); Unreal menu, walk and clock pass; ten pictures looked at.
- **v2.10.4 (2026-12-22): the building stairs up to the Plaza Level, and the ledges under the plaza's stairs.**
  Stair 3 goes on from El 310 to 332 (`stairs.py`: 12 + 12 + 11 risers, platforms at El 317.54 and 325.09); J-4 goes on from El 294 by ten risers to a passage at El 300'-9" with its guard rail (`pan_stair.ts`: a platform can have
  one stringer at its side, a 4" slab and a rail along it).  The concrete ledges that carry the plaza's stairs along the north and south walls (`f2_ledge.py`, new; Book 8, 47.2 - 47.4), their angles and studs on the columns, and the
  casings of 106 - 121 / 354 - 339, which now end under them.  Stair 3's opening in Floor 2: its west edge E 99'-11".  Readings, and what is ASSUMED: `docs/readings/stairs.md`.
  **Not built, and why:** J-4's last flight (out of the tower, on to the concourse outside); the plaza's stairs on the ledges ("Plaza contract drawings"); the balcony's railing, the escalators and the revolving doors (their
  sheets, A-AB-252, 264 and others of 250 - 270, are in the folder: misread here as 750 - 770, put right in v2.10.7).  Stairs No. 1 and 2 start at this floor and go up: with Floor 3.  A-A-22 draws no ladder, grating or other rail at this floor.
  Checks: `qa/run.py` 16 of 16 (its walk check climbs every flight, the new ones too); Unreal menu, walk and clock pass; twelve pictures looked at.
- **v2.10.3 (2026-12-22): Floor 2's concrete: the slab, its openings and lip, the casings, the core's walls.**
  `tools/plans/f2_concrete.py` (new; B1's and Floor 1's method, every opening from its own strings: SCA-14, SCA-15, Book 8's 8-AB3-2 / 3 / 17 / 18 / 47 / 53 / 54) writes `data/tower_a/f2_concrete.json`: the core's 7" slab at El 332, the floor outside it
  at (-2 1/2), 4 1/2" thick, the doors' lowered floors (-4 1/2) with the curved slots, the balcony's edge, the lip over the exterior spandrel with its two pitches, the corners' curbs, the band on the spandrel's web, 31 casings, the shafts' backings and
  conduit casings.  535 slab pieces, 700 polygons, 80 sloped pieces (`slopes`, new in `src/building/concrete.ts`; an outline of more than four slanted edges is cut in two there).  Readings and what is ASSUMED: `docs/readings/f2_concrete.md`.
  With it: the corner spandrels' 3/4" plates are on the outside, with stiffeners behind them (`upper_wall.ts`, El 332 and 350'-3"; `upper_to_floor9.md`).
  Noted, not changed: the studs of the balcony's edge beams (their steel at -5", Book 5's 3" studs) stand 1/2" out of the slab, inside the finish's height, and about 1" inside the doors: the three sheets say so together.
  Checks: no overlap, nothing floating; the near-coplanar scan of the floor from 227 pairs to 16 tiny ones, then those moved apart; `qa/run.py` 15 of 16 at first (107 slivers under 1/50" wide where slab pieces met the skew flanges lay in one plane: such pieces are no longer made, `concrete.ts`), then all 12 offline checks clean on the final build; Unreal menu, walk and clock pass; twelve pictures looked at.
- **v2.10.2a (2026-12-22): every column splice of Tower A from B6 to the Floor 9 spandrel, with its own welds, plates and bolts.**
  `tools/plans/splice_check.ts` lists what stands at each splice: nothing missing.  New: the core's box splices at El 313, 347, 370 and 393 by their rows' details (3-A1 / 3-AB2-10 .. 19); 704's bolted ones (3-AB2-3: 40 bolts each);
  the rolled columns on their butt plates at El 393 (3-AB2-13); the interior columns' at El 277 (6-A6: 16 bolts each); the corner columns' at El 309.5 and 363; the wall's: Floor 2's spandrel 80 joints of 44 bolts,
  El 350's 72 of 64 and 8 of 96, the trees' (Floors 7 and 9) 72 of 138, the corner panels' ends 8 of 138.  Readings and what is ASSUMED: "The splices, column by column" in `docs/readings/columns_below_floor1.md`, "v2.10.2a" in `upper_to_floor9.md`.
  **Tower B's splice schedules were not read**: it has no bolts at its spandrels and trees, and no plates at its new core and interior splices.
  Checks: `qa/run.py` 16 of 16; Unreal menu, walk and clock pass; twelve pictures looked at.
- **v2.10.2 (2026-12-21): Floor 2's connections: every joint of the beams, the core's trusses, the welded girders, the balcony, the wall's bracing.**
  New: `tools/plans/f2_joints.py` (what stands where, the plate / bolt / stiffener helpers, the studs), `f2_core.py` (6-AB1's core joints, the trusses' brackets, gussets and splices, the four shear plates), `f2_balcony.py`, `f2_edge.py`,
  `f2_wall.py`; they write into `data/tower_a/f2_framing.json` (now one record a line).  The library (`connections.py`, `conn_*.py`) takes the standard angles, 408A / 414B / 401C and 170E / 175A.  What the enlarged sheets corrected and what is
  ASSUMED: the last sections of `docs/readings/f2_details.md` and `core_trusses.md`.  Studs: 7,344 (Book 5's counts).  The exemption of v2.10.1 in `qa/checks.ts` is out: nothing of the floor floats.
  Checks: no overlap; two of 842's stiffeners reach 1/2" - 5/8" into Floor 1's column casings at 151 and 309, named in `qa/checks.ts`'s list as cast in; each joint's bolts through their plies; close-ups of every kind of joint beside its sheet; Unreal's menu, walk and clock pass, ten pictures looked at; `qa/run.py`: 15 of 16, its offline part stopped on those two stiffeners, and all 12 offline checks pass since they are listed (rerun alone: only the list changed).
  `tools/test.mjs` runs its sections with 8 GB (the float check outgrew 4).
- **v2.10.1 (2026-12-21): Floor 2's raw steel (SA-10) and the core's trusses, Floor 2 to 3 (6-AB5).**
  465 members: `tools/plans/f2_framing.py` (the core, through `place.py`), `f2_outer.py` (new: everything outside the core and every skewed beam: work points, ends cut clear of each other, the girders welded of plates, the web openings
  of 7056 and 7161), `f2_trusses.py` (new: 12 members A, 10 B and C, 14 brackets).  All three write `data/tower_a/f2_framing.json`; its `skew` part is built by `src/building/skew.ts` (new).  How the ends are cut: `docs/readings/f2_framing.md`.
  No overlap in the whole site.  Without connections yet: `qa/checks.ts` lets Floor 2's steel float for this round only (the line marked "v2.10.1 ONLY": out with v2.10.2).
  Checks: `qa/run.py` 16 of 16; Unreal menu, walk and clock pass; ten pictures of the floor looked at.
- **v2.10.0 (2026-12-21): Floor 2's drawings read; the flicker between the concourse's beams and its slab.**
  Read: SA-10 rev 5 whole, Book 5's 365 rows (`tools/plans/f2_book5.py`), Book 6's 798 - 887 (`docs/readings/f2_details.md`), the core's trusses (`core_trusses.md`: they start at Floor 2; rows 500 and 1000 Floors 2 - 3, 4 - 5, 6 - 7;
  rows 600 and 900), the new built-up girders and web openings (`f2_sources.md`), the layout (`f2_framing.md`).  The concrete's sheets (SCA-14, SCA-15, Book 8) are read with round 2.10.3, the stairs' with 2.10.4.
  The user's picture: the tops of the 21WF55 beams flickered in the concourse's soffit, their flange's underside 0.022" under the slab's.  The slab is now cast round every bare beam's top flange (`src/building/concrete.ts`, Floor 1 and up):
  448 such pairs before, none after (`zfight_scan.ts`, new option `GAP=0.06`).  Still there and older: near-coplanar pairs on B2 (44), B3 (4), B4 (44), B5 (70) and 4 small ones at Floor 1's steam shaft, 1 at 4944's casing: for round 2.10.5.
  Checks: `qa/run.py` 16 of 16 (its first run found the slab's corner triangles built as whole rectangles by the new code: put right), Unreal menu, walk and clock all pass, 235 fps in the menu test's measure (248 at v2.9.6, with other work running beside it).
  To know: `python unreal/run.py menu | walk | clock` end with exit 0 even when a check fails: read the log for FAIL.
