# HANDOFF's log of conversation v2.9 (rounds v2.9.1 - v2.9.5), word for word; v2.9.6, the last, is in HANDOFF §8 (moved here in v2.11.6: at the end)

- **v2.9.5 (2026-12-21): every joint, casing, curb and slab edge of Floor 1 and the intermediate level looked at (`docs/readings/f1_audit.md`).**
  567 steel joints and 355 places of the casings drawn and looked at one by one; `tools/plans/sliver_check.py` (new) lists the slots, nibs and ledges nobody would form.  Put right: 283I / 260C's top clips (whole, two bolts; also on B1 and B3: the shared builder),
  four bolt rows; the slab strips that floated over 720, 630, 848 and 849; the slots of 1/2" to 3" round the columns on both levels (cast against the steel), the slits at the (±0) floor's step, the west corners' triangular holes, the marble backings' and the
  (+18'-6") lines' one top (El 328'-10"), the curbs' ends, 660 / 717's stubs, 4945's bare end.  **Left:** B1 to B6 have the same column slots (offered to the user); B5's same clips (26 ends) come in v2.9.6, with `b5_joints.py` (no PDF needed).
  The packaged game (`WTC1.exe`) had stood at v2.8.9: packaged again at v2.9.4 for the user; again at the end of v2.9.
  Checks: overlaps 0, floating 0, five coplanar pairs of 5 sq in or less, every way walked, `qa/run.py` 16 of 16, Unreal walk 62, menu 71, clock 32.  Benchmark: stops 222.8 / 242.7 / 242.8 / 242.5 / 239.7 / 243.1 fps before (v2.9.4's run, two hours earlier),
  223.2 / 245.0 / 244.8 / 239.7 / 239.6 / 242.4 after (`docs/bench/v2.9.5_unreal_rtx5080.txt`).
- **v2.9.4 (2026-12-21): Stair No. 3 from Floor 1 to B6, stair J-4 from B1 to B6 (A-AB-204 / 205, A-A-8 - A-A-20), and Floor 1's guard rail and iron ladder (A-A-20).**
  `tools/plans/stairs.py` -> `data/tower_a/stairs.json`, built by `src/building/pan_stair.ts`: 23 flights, 190 risers, stringers bent into the platforms, cement treads in steel pans, newels, balusters, the well-side rail, level guards; every string closes.
  A-A-19 / 20 / 20a draw no platform and no grating on the level, and one rail and one ladder, both in the steam shaft (`f1_concrete.py`).  The ladder ends at the intermediate level's narrow slab (ASSUMED: no sheet draws its top): a ladder with nothing to step
  off on to stops the body at its top, in the viewer and in Unreal (its `head` is its hang).  **B3's Stair 3 opening corrected** to E 90'-0" (SCA-5; read 90'-6" before).  Not built: wall handrails and partitions (architecture), the flights up from Floor 1 and
  J-4's up from El 294.  Readings and assumptions: `docs/readings/stairs.md`.
  Checks: overlaps 0, floating 0, every flight and turn walked both ways (`walk_check.ts`), `qa/run.py` 16 of 16 (the offline part run again after its allowances took in Floor 1's rail), Unreal walk 62, menu 71, clock 32.  Benchmark: stops 217.1 / 232.8 / 230.9 /
  233.0 / 227.9 / 230.8 fps before, 222.8 / 242.7 / 242.8 / 242.5 / 239.7 / 243.1 after (`docs/bench/v2.9.4_unreal_rtx5080.txt`).
- **v2.9.3 (2026-12-21): Floor 1's and the intermediate level's concrete (SCA-11 rev 3, SCA-12 rev 4, SCA-13 rev 3; 8-AB4-14, 8-AB3-2, 17, 18, 47).**
  Generators `tools/plans/f1_concrete.py`, `f1i_concrete.py` -> `data/tower_a/f1_concrete.json`, `f1i_concrete.json`, built by `concrete.ts`: the slab (top El 309'-6", 310'-0" in the service rooms), every opening on its strings with the two pairs of
  curved ones at the revolving doors, the beams' casings, the escalator pit, the band over the wall, the twelve marble backings and the conduit casings at 505 / 1004, the intermediate level's casings and its 6" slab.
  **The wall columns 106 - 354 are cased above the floor because SCA-12's note 6 names them** (RULES 122's own condition).  What was assumed, moved 1/8" or left out: `docs/readings/f1_concrete.md`, "Settled while building".
  Checks: overlaps 0, floating 0, the three plans laid over their sheets, `qa/run.py` 16 of 16, Unreal walk 62 of 62, menu 71, clock 32.  Benchmark: stops 221.5 / 243.6 / 243.8 / 243.7 / 237.5 / 241.9 fps before,
  217.1 / 232.8 / 230.9 / 233.0 / 227.9 / 230.8 after, the card's time a frame the same (`docs/bench/v2.9.3_unreal_rtx5080.txt`).
- **v2.9.2 (2026-12-21): Floor 1's and the intermediate level's connections: 3,650 plates and angle legs, 6,239 bolts, 8,397 studs.**
  `tools/plans/conn_f1.py` holds the 60-odd Book 6 details new to this floor, over B1's and B2's; what was assumed: `docs/readings/f1_framing.md` (The connections).  With them the hangers' hardware, 788's corner frames, 20-AB-4's pipe anchor, Book 19's
  906 / 907, the four 1/4" shear plates of the west side (6-AB7-5, 6, 9) and Book 5's studs (written a beam a row, `stud_rows`, so the file stays small).  `framing.ts`: a channel's web is cut in two stretches where its flanges stop apart.
  Checks: overlaps 0, floating 0 (the waiver of v2.9.1 is out), every bolt on steel at both ends, `qa/run.py` 16 of 16, Unreal walk 62, menu 71, clock 32; one joint of each kind looked at (the full look: v2.9.5).  Benchmark: stops 222.2 / 240.0 / 241.2 / 238.5 / 237.6 / 237.6 fps
  before, 221.5 / 243.6 / 243.8 / 243.7 / 237.5 / 241.9 after (`docs/bench/v2.9.2_unreal_rtx5080.txt`).
- **v2.9.1 (2026-12-21): Floor 1's raw steel (SA-8 rev 4) and the intermediate level's (SA-9 rev 6): 304 + 134 members, the hangers, the interior columns' tops.**
  Generators `tools/plans/f1_framing.py` ('F1') and `f1i_framing.py` ('F1I') over the shared `f1_common.py`; Book 5's rows `f1_book5.py`; readings `docs/readings/f1_sources.md`, `f1_framing.md`, `f1_details.md` (Book 6, with its page map).
  Floor 1's steel stands with its top at El 309'-1 1/2" (-10 1/2"); 5288s 6" higher; the 6 x 4 tubes at -1'-1 1/2".  The intermediate level: typical El 324, its inner lines El 328'-6", 14B26s El 322, 6[12s and detail 788's four corner
  frames El 319'-4".  The box beams have their plates and guide brackets (types 201 - 207), 20-AB-4's pipe anchor and 19-A-905's new beam are in, thirteen angle hangers rise to Floor 2's line (not built).  **The interior columns stop level with
  the beams (El 309'-1 1/2", 101C / 102C), not at El 310.**  No beam opening is scheduled on this floor.  Both plans laid over their scans: every line on its own, but for 4950 (its string, printed on two sheets, taken over the drawn line).
  Checks: overlaps 0, `qa/run.py` 16 of 16 (`qa/checks.ts` lets the beams that wait for their seats hang until v2.9.2: take the line `waiting` out there), Unreal walk 62 of 62, menu 71, clock 32.  Benchmark: stops 231.5 / 242.3 / 245.2 /
  243.4 / 244.9 / 244.4 fps before, 222.2 / 240.0 / 241.2 / 238.5 / 237.6 / 237.6 after: 1 - 4 % for 438 members (`docs/bench/v2.9.1_unreal_rtx5080.txt`).

- **v2.9.6 (2026-12-21): the full QA of Floor 1, B5's top clips, the game packaged again.**
  B5's 283I / 260C top clips (26 beam ends: 5852, 5864, 5880 - 5882, 5920) whole, two bolts each, as on B1, B3 and Floor 1 since v2.9.5: made with `tools/plans/b5_joints.py`, which needs no PDF (1,705 -> 1,731 bolts, the parts' number the same, nothing else moved).
  The user's Revit set is at `Dropbox/WTC/2 - Drawings/17 - CAD Drawings/<the user's folder>/PDF drawings/TowerA_Structural—Modernized.pdf`; `b5_framing.py` itself also needs poppler's `pdftocairo`, which is not installed.
  Checks: `qa/run.py` 16 of 16, B5 overlaps 0, floating 0, every bolt on two plies or more, Unreal walk 62 of 62, menu 71, clock 32; the game packaged again (782 MB; it starts, the menu, the walk and the night looked right).  The end-of-conversation benchmark:
  stops 236.4 / 246.7 / 244.0 / 245.1 / 237.7 / 243.8 fps at v2.8.9, 224.1 / 243.4 / 242.2 / 242.2 / 239.0 / 243.0 now: Floor 1 whole costs 5 % from the air, nothing measurable inside (`docs/bench/v2.9.6_unreal_rtx5080.txt`).
  **The user (v2.9.6): the benchmark once per conversation, at its end** (PROCESS §3).
