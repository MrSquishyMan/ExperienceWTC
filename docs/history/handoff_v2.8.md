# HANDOFF's §7 entry and log of conversation v2.8 (rounds v2.8.1 - v2.8.7), word for word; v2.8.8, the last, is in HANDOFF §8

## §7, B1's structure, as it stood after v2.8.5

   - **v2.8, B1's structure, under way** (the user, 2026-12-20: "2.8 will pick right back up with B1"), in the user's six rounds (PROCESS §3).  Sources, page maps, open readings:
     `docs/readings/b1_sources.md`; the steel: `docs/readings/b1_framing.md`.
     1. **v2.8.1 raw steel: done** (321 members, 195 numbers; `tools/plans/b1_framing.py` on the shared engine `tools/plans/place.py`; the holes and slots of types 415, 416, 417, 470).
     2. **v2.8.2 connections: done** (`tools/plans/conn_b1.py` on `connections.py` / `conn_b2.py`; 81 kinds of joints looked at one by one; section V-V's angles on the (+4) beams, 20-AB-3's Det. C).
     3. **v2.8.3 concrete: done** (`tools/plans/b1_concrete.py`; `docs/readings/b1_concrete.md`, with its assumed readings).  4. **v2.8.4: done** (`src/building/pump_platform.ts`): the pump platform (6-AB2-30 / 31, 19-A-911, with its three 8WF31 at -1'-6"),
        railings, gratings.  5. **v2.8.5: done**: every joint, then every casing, one by one (`tools/plans/bolt_check.ts`, `leg_check.py`).
     6. **v2.8.6: next**: the full QA.  Then `CHANGES.md` v2.8 and the log to `docs/history/`.

## §8, the log of v2.8.1 - v2.8.5

- **v2.8.7 (2026-12-21): the missing bolts of B2, B3 and B5; the FE 50 pit's access opening (the user).**  `connections.py`'s `girder_of` takes the girder each end stands on, where two of one number share a line, on every
  level (`FINE['own']` gone; B5's ends carry no `gi`: the one whose span holds the end): **216 bolts for 67 framed ends at 38 places** (B2 84 / 26 ends, B3 72 / 24, B5 60 / 17), no other bolt or plate moved, B1 unchanged; every
  place drawn and looked at from both sides; `bolt_check.ts`: nothing of B2's and B3's new bolts, four of B5's 0.53" from a leg's edge.  349A, 283J and the rest listed in v2.8.5 were right.  B5 made by its connection step alone on the
  committed members (no `pdftocairo` here for its Revit sheet; the old rule gave the committed data back exactly first).  The access opening in the west wall of the elevator pit for 703 / 704 / 803: 3'-0" x 4'-0", centred on
  103'-0" (was 2'-0", ASSUMED, on 103'-3 1/4").  The user asked what the two boxes on the shaft beams of CE6 / PE7 are: type 208's brackets on 3135 and 3138 (5-AB2-2.1, "Bracket Support Detail", "Type 208 Location"): right.
  `qa/run.py` 15 of 15; Unreal rebuilt, walk 62 of 62, menu 71 of 71, six pictures looked at (the opening from both sides; the joints stand inside the beams' casings: seen with the concrete layer off), the game packaged again (739 MB; it starts, its sounds as they
  should be).  Benchmark: stops 223.5 / 247.1 / 246.5 / 245.1 / 243.6 / 245.4 fps before, 224.1 / 244.6 / 245.0 / 244.1 / 240.4 / 244.9 after: no cost (`docs/bench/v2.8.7_unreal_rtx5080.txt`).  A window of the user's over the game's locks it to 60 fps: run the
  benchmark when nobody is at the desktop.
- **v2.8.6 (2026-12-21): the full QA of B1, and v2.8's close.**  Every check run on the whole level: `end_check.py` (584 scheduled ends: all on their supports; 18 listed, un-numbered members and details whose support it
  cannot name), `leg_check.py`, `bolt_check.ts`, overlaps 0, floating 0, bare steel by raster (only what is meant to be bare), `zfight_scan.ts`, which now lists only shared faces that can be seen (`VIS=18`): the casings
  of 3139, 2560, 3147 and 2541 ended in one plane with their steel at the core's corners; they run on under the crossing casing to its far face.  `end_check.py` and `view.py` run on Windows now.  `qa/run.py` 15 of 15;
  Unreal rebuilt, walk 62 of 62, menu 71 of 71, ten pictures looked at, the game packaged again, its sounds as they should be.  Benchmarks, each in one sitting: the editor's build 223.9 / 246.9 / 246.6 / 246.4 / 238.9 / 244.0 fps before, 223.6 / 247.4 / 248.5 / 245.6 / 241.2 / 244.5 after (`docs/bench/v2.8.6_unreal_rtx5080.txt`); the packaged game, all of B1 against v2.7.15's package:
  275 – 325 fps before, 274 – 325 after, peak RAM 2842 -> 2761 MB, GPU memory 4223 -> 4250 MB, 739 MB on disk (`docs/bench/v2.8.6_standalone_rtx5080.txt`).
- **v2.8.5 (2026-12-21): every joint of B1, then every casing, one by one.**  All 642 ends looked at alone from above and below; every bolt measured (`tools/plans/bolt_check.ts`) and every leg without a bolt
  listed (`tools/plans/leg_check.py`).  **Put right:** 23 framed ends without their bolts through the girder (two girders of one number on one line: the generator took the wrong one), bolts 1" from the
  edges where the detail leaves the choice (a few it fixes stand .63" - .81" off), 5557's skewed angles, twelve fills under shallower beams (ASSUMED); 2,630 parts, 4,706 bolts, none on nothing, none through fewer than two plies.  **Casings:** each spliced run one pair of faces and one
  soffit, corners closed at the columns, the slab whole at the north-east corner.  Overlaps 0, floating 0.  `docs/readings/b1_framing.md`, `b1_concrete.md`.  `qa/run.py` passed; Unreal rebuilt, walk 62 of 62,
  menu 71 of 71, ten pictures looked at.  Benchmark in one sitting: stops 223.8 / 244.7 / 246.7 / 242.4 / 241.6 / 243.3 fps before, 223.9 / 246.9 / 246.6 / 246.4 / 238.9 / 244.0 after
  (`docs/bench/v2.8.5_unreal_rtx5080.txt`).
- **v2.8.4 (2026-12-21): the pump platform, railings and gratings** (6-AB2-30 / 31, 19-A-911, A-A-16; `src/building/pump_platform.ts`, `docs/readings/b1_framing.md`).  Three 8WF31 hung under the floor's
  beams, six spring isolators on them, the 7'-0" x 18'-0" frame (8WF31, 8[11.5) with its pump seats, 34 planks of Grip Strut; the 3'-0" rails on the NW and SW shafts' curbs.  3102's casing stopped at the
  box beam's casing (it ran 1' into a hoistway).  Overlaps 0, floating 0.  `qa/run.py` passed; Unreal rebuilt, walk 62 of 62, menu 71 of 71, ten pictures looked at.  Benchmark in one sitting: stops
  217.1 / 244.6 / 247.2 / 246.3 / 243.0 / 245.8 fps before, 223.8 / 244.7 / 246.7 / 242.4 / 241.6 / 243.3 after (`docs/bench/v2.8.4_unreal_rtx5080.txt`).
- **v2.8.3 (2026-12-21): B1's concrete** (SCA-9 / SCA-10 rev 3, 8-AB4-13, A-A-16; `tools/plans/b1_concrete.py`, `docs/readings/b1_concrete.md`).  The slab at El 294, 35,472 sq ft: 4 1/2", 6" by the core,
  the 14 1/2" conduit banks with their two diagonals and their drop into the east wall, the pump room and the core's toilets 2" down, 64 openings on their strings, the casings, the band over the wall, the curbs.
  Not built: the well of the removed iron stair by 1109 and its curbs (the user).  Overlaps 0, floating 0; 14 casing joints closed (`joints.py`).  `qa/run.py` passed; Unreal rebuilt, walk 62 of 62,
  menu 71 of 71, ten pictures looked at.  Benchmark in one sitting: stops 219.0 / 239.7 / 245.3 / 242.8 / 239.6 / 243.6 fps before, 217.1 / 244.6 / 247.2 / 246.3 / 243.0 / 245.8 after
  (`docs/bench/v2.8.3_unreal_rtx5080.txt`).
- **v2.8.2 (2026-12-21): B1's connections.**  Every end of the 321 members from Book 6 (`tools/plans/conn_b1.py`, on `connections.py` and `conn_b2.py`): **2,618 parts, 4,635 bolts** (the welds named in each part's note, no bead modelled); section V-V's
  angles along the (+4) beams (SA-6), 20-AB-3's Det. C at 504.  81 kinds of joints looked at one by one; overlaps 0, floating 0; B2, B3 and B5 unchanged.  `qa/run.py` passed; Unreal rebuilt, walk 62 of 62, menu 71 of 71,
  seven pictures looked at.  Benchmark in one sitting: stops 219.4 / 239.4 / 235.5 / 239.2 / 239.2 / 239.0 fps before, 219.0 / 239.7 / 245.3 / 242.8 / 239.6 / 243.6 after
  (`docs/bench/v2.8.2_unreal_rtx5080.txt`).  The user, during the round: the iron stair by 1109 was removed; neither it nor its opening is built (open questions).
- **v2.8.1 (2026-12-21): B1's raw steel.**  SA-7 rev 5 read tile by tile, every member on its strings, shapes from Book 5: **321 members, 195 numbers** (`tools/plans/b1_framing.py`,
  `b1_book5.py`; the placing itself is now a shared engine, `place.py`, for the levels above).  The openings in the webs (types 415, 416, 417 round, 470 slots), covers 400, plates 201 / 204, brackets 208;
  20-AB-3's pipe shaft between 503 and 504.  Checked: Book 5's support kinds against every placed end (no mismatch), SA-7 laid over the model (120 columns registered; all but 17 members within 0.4 ft,
  those read again), overlaps 0, floating 0.  `qa/run.py` 15 of 15; Unreal rebuilt (415 s: B1's new meshes), walk 62 of 62, menu 71 of 71.  Benchmark in one sitting: stops 224.7 / 240.0 / 237.6 / 241.2 /
  238.4 / 238.2 fps before, 225.1 / 247.8 / 248.0 / 247.0 / 246.7 / 244.6 after: no cost (`docs/bench/v2.8.1_unreal_rtx5080.txt`).  Only 3136's four ends have their hardware (nothing else holds them).
