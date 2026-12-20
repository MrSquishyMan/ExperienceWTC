# HANDOFF's log of conversation v2.6 (rounds v2.6.1 - v2.6.9), word for word

- **v2.6.9 (2026-12-19): the conversation's last fixes** (the user's eight items, then the casings).
  (1) **Condensate pits** (A-AB-238): the rail open 2'-4" at the ladder; the curb stops each side of the trench, the rail goes on over it.  (2) **Trench covers**: 1/4" checkered plate flush in the floor
  (new material `checker_plate`), edge angles L3x2x1/4, L1 1/2 under the edges on gaskets, "T"s 4'-0" o.c., both towers (`trenchCovers` in foundations.ts).  (3) **Ladders**: E or a click takes hold
  (`world.ladders`, `Player.useLadder` / `climb`), W / S straight up and down at 5.2 ft/s (Shift 8.5), off at either end, E or Space lets go; a prompt under the view.  (4) **Sounds** on ladders, iron
  stairs, grating, checkered plate and bare steel (`src/ui/sound.ts` `footstep`, made in code; Options > Audio > Player); concrete is silent still.  (5) **B4's plenum curbs** only on the two outer sides of each shaft (SCA-4's notes).
  (6) **B6's finish floor is one slab** over encasements, pit and trench walls, the elevator pit's walls, the pipe posts' piers and the grade beam; they all end at El 241'-6".  (7) **B3's south band** stops on the
  columns' outer faces.  (8) **The exterior wall below the trees**: every weld of Book 1 (Weld No. 1 per column off 1-A2-10 - 17, butt seams, webs' fillets, the splices at El 287 and 318 with lugs), about 14,000 solids;
  only the web laps are bolted.  Found on the way: **wall 200's braces differ at 224** (G204A / G205A / G213A, SA-126) and each wall's X's run their own way; **the corner channels' flanges turn out**, with a return along
  each column (1-A2-42 / 43): both had been wrong.  (9) **Casings B5 - B2**: tops at the floor round and across every opening, 32 joints closed (`tools/plans/joints.py`); clips that ended level with the
  floor (about 410 on B3 / B2, 68 on B5) now 1/8" under it, the slab whole over them.  New checks: `top_map.ts` + `outline_check.py` (looking down), `joint_check.py` (looking up).
  Checks: 0 overlaps, 0 floating, every way walks (ladders taken in the real page too), offline QA 19 / 19.  Browser QA not run; the lit view no longer loads in this workspace (8 GB: v2.6.8 runs out the same way; the light map grew 3%): look at lit things on the user's screenshots or in `?dev`.

- **v2.6.8 (2026-12-19): the rails, curbs, stairs and ladders of B6 - B2** (the user, on new full-size sheets): `docs/readings/rails_ladders.md`.  B6: curb, yellow rail and black ladder at both
  condensate pits.  B5: the unpainted rail round every plenum roof, two black gooseneck ladders, the stairs at 60 / 60 / 40 deg, 3'-0" wide, unpainted.  B4: rails on the A.C. shafts' curbs.  The 16 / 17
  shaft's stair back at 70 deg (the user).  New: `src/building/ladder.ts`, `guard_rail.ts` takes closed loops and lower floors, `world.climbs` a `pace`; `walk_check.ts` walks all of them (ONLY=regex).
  Checks: 0 overlaps, 0 floating, offline QA 19 / 19; browser QA not run.

- **v2.6.7 (2026-12-19): B2 checked whole** (the user: "run a comprehensive check and analyze the entire level").  `docs/readings/b2_audit.md`: what was checked, how, and what was found.  On B2: gaps in
  the casings over the pits' hung beams (an uncased member no longer claims a strip), the A.C. shaft by 1008 2" long.  On B3: two A.C. shafts opened over whole bays, the shaft north of 5678 and 903 - 904's
  north edge, sixteen casing faces brought flush to their openings, the curbs complete from A-A-12 (6" wide).  The user's notes: **the 16 / 17 grating at El 274'-0"** (its stair 60 deg, taken back in v2.6.8); railings at openings are
  built now (yellow; black in elevator shafts; unpainted in the plenums).  New: `tools/plans/walk_check.ts` (every way of B2 walked by the player's code).  `qa/checks.ts` takes 8 min here.  Checks: 0 overlaps,
  0 floating, bolts 0 flagged, offline QA 19 / 19; browser QA not run.

- **v2.6.6 (2026-12-19): the user's B2 review, and the handoff.**  (1) The beams across the open elevator shafts bare: 91, 93, 2651 along FE 48's opening; B3's 91 / 93 too.  (2) 3120's
  6" wall out, its casing in.  (3) The 16 / 17 shaft: grating floor, the iron stair from the pit and the rail (El 276, put right in v2.6.7), painted black (`shaft_grating.ts`,
  `guard_rail.ts`, `data/tower_a/shaft_16_17.json`; new material `black_paint`, shape of `iron_stair.ts` by options).  (4) The A.C. plenums' 8" curbs (B2 NW / SW, B3 west of the core).  (5) `world.climbs`: a ship ladder the body climbs along its nosing line (player.ts).
  A generator slip found: an uncased strip wholly inside an opening was skipped before its own rule was read (93 had been bare by accident).  Checks: 0 overlaps, 0 floating; offline QA
  19 / 19; the stair walked up and down in a simulation; browser QA not run.  Live view loaded and looked at: light engine set-up 364 s here in software (v2.6.5: 326 s, the same way).

- **v2.6.5 (2026-12-19): B2's concrete and the nine elevator pits** (SCA-7 / SCA-8, Book 8 8-AB4-12.1 - 12.7; the user: "you may continue").  `tools/plans/b2_concrete.py` (B3's
  method): the slab bay by bay, the corridor's 18 / 16 / 12 / 8 / 6" steps, the pump room 2" down, 58 openings, casings, the band seated on the wall's struts with their trough filled, the
  two ramps and the "(+6")" floor; the pits' floors, 8" walls, dividers, landings and stairs; the 6" wall round 3120.  `concrete.ts`: `prisms` (outlines in the x - elevation plane).
  `qa/checks.ts` pairs solids by plan cells, as steel_check.  Checks: 0 overlaps, 0 floating, no two concrete faces in one plane; offline QA 19 / 19; browser QA not run (dev-view pictures
  looked at).  Regenerate: band_dump (the query is in the script's header), then the script.  `polyPlate` takes convex outlines only: split the others.

- **v2.6.4 (2026-12-19): B2's connections** (the user: "keep'er goin buddy"; "don't forget to slightly shrink the small rectangular shaft on b5 next to the stair").
  Every end from Book 6 (`tools/plans/conn_b2.py`, a hook of `connections.py`), V-V, Y-Y, type 469.  Found on the way and put right on B5 / B4 / B3: 283I's angle 7/8", 370's seat at
  the column's other end, 5 1/2" top clips without bolts on wide flanges (296 bolts on B3), 16B26's depth.  The small shaft by 805 on one set of strings on B5 / B4 / B3 (2'-2" x 4'-4").
  `steel_check.ts` by plan cells (its sweep had grown to minutes; RX=':b[2345]:' covers all four levels); Offline QA 19 / 19; 0 overlaps, 0 floating, 14,535 bolts 0 flagged (B5 - B2); browser QA not run.  `bolt_grip.ts` takes b2; `end_check.py` skips splices.  Regenerate with
  `b5_framing.py` / `b4_framing.py` <TowerA_Structural_Modernized.pdf>, `b3_framing.py`, `b2_framing.py`.

- **v2.6.3 (2026-12-19): B2's steel** (SA-6 rev 5; the user: "go").  322 members, 158 numbers, each on its string with Book 5's shape; the nine pits'
  30WF108s at (-2'-8"), their flanges cut where they pass the columns (325A); SCA-7's 20-A-1 channels and 20-A-2 beams; 2602 (SCA-8).  In
  `b2_framing.py` the ends 'pass' (325A), 'under' (312A), 'side' (265A) and splices are new.  Each member measured against its drawn line; no
  overlaps.  3919 ×4, 2628, 3986 and what they carry touch nothing until v2.6.4.  **No B2 clips, bolts or seats yet.**  Offline QA 18 of 19: "no floating steel" fails
  on those pieces (157) and is left failing on purpose: v2.6.4's seats and hangers must clear it.  Browser QA not run.

- **v2.6.2 (2026-12-19): the dev view** (the user: "what if we add a dev mode where there's no shading? ... simple colors and a universal
  light level ... a toggle switch in the gameplay tab ... only from the menu").  Options > Gameplay > View: Live / Dev view, changeable
  on the main menu only (`settings.devMode`; locked while paused, left alone by Defaults; `?dev` for QA).  `src/render/dev_view.ts`: every solid
  in one flat colour by what it is (`devColor`; the key under H), a fixed tone by the way its face looks, steel edges in the shader, the
  concrete's only where its boxes make a real corner (`boxEdges`: no lines between pieces of one slab); no textures, light prep, light
  engine, sun or shadows (`NoLight` stands in).  The layers work as in the live view.  **Load time, both views:** the hidden-face pass was 47 of
  the site's 60 s here; it is now worked out by the build (`tools/bake_cull.ts`, 20 KB in the file, kept in dist/ by a hash of its sources;
  `src/world/cull_baked.ts` applies it when the solids' signature fits, else works it out as before).  The first build after a model change
  takes a minute longer.  Here, without a graphics card: dev view 11 s; live 157 s (195 s in v2.6.1), same texels, triangles and meshes.
  QA: `qa/menu_check.py` walks the toggle there and back.  To look at the model: `?scene=site&offscreen&dev` and `__WTC.snapshot()`.

- **v2.6.1 (2026-12-18): B3 finished, B4's shafts** (the user: "FE50 opening on b4 isn't fully open yet"; "on b3 you made openings that
  weren't there for the diagonal bracing"; "most of the slab openings are not perfectly consistent across each level, and all beam
  encasements need cleaning up"; "yes 4" a.f.f.").  (1) The twenty (+4) members raised 4" (El 274'-4"), their ends rebuilt as 472A - 472E
  (the top flange cut back, its 1/2" plate under the girder's flange) and 472F (type 445's right end).  (2) B3's casings laid out again:
  runs of members share faces and soffits, ends on the girder casing's far face, a partner, a closed corner or the column (RULES 127);
  thickness slivers beside casings taken into their bay.  (3) The band cut round the columns only; the braces cast in.  (4) Every core
  shaft read again on SCA-3 / SCA-5 / SCA-7 side by side and one string used on B4 and B3 (RULES 128): FE 50 whole from "116'-9"" to
  "107'-3"" on both, with its 8" sill at (-2"); three shafts B3 had left out (507, 805, the 8" one at 903).  (5) The header by the corridor on
  "202'-3"" (was misread 200'-3"), 2693 on "126'-1"".  (6) B4's (+6") floor widened to A-A-10's room.  (7) The connection review: all 654
  scheduled ends touch what they hold and what holds them (`tools/plans/end_check.py`; 364 / 445 ends by plates on the neighbouring
  piece), all 3,647 bolts grip (`bolt_grip.ts` now takes b3: until now it silently read B5's data for b3), each of the 70 details rendered
  and looked at.  Checks: steel_check 0 / 0; no steel face shares B3's or B4's floor plane; offline QA 19 / 19.  New: `view.c` / `view.py`.

