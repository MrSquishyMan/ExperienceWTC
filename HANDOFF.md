# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (**public**, seen v2.10.8: its page opens without signing in, though it was meant to be private: nothing goes in that may not be handed on; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.23.0 (2027-01-01: B1's structure reviewed, its readings filed, corrections on B2 to B6; the package is still `WTC1_v2.22.12.zip` in the Builds folder).  Tower A's structure stands to **Floor 9, El 414**; B6, B5, B4, B3 and **B2 are finished**; the user's 61 corrections on v2.21.9 are done (`docs/history/list_2026-12-31.md`).  **In work: B1 (v2.23, §7).**
Read `PROCESS.md`, then this whole file, then `RULES.md`, before doing anything. This file is updated and pushed at the end of every round.

---

## 0. Versions and rounds

The full process is in **`PROCESS.md`**: bottom-up, floor by floor, zone by zone; disciplines Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; one conversation = a major version (v2.0, v2.1 …), one round = a minor version (v2.0.1, v2.0.2 …), each round one commit, version in its title, pushed to `main`.

**Keeping this file short** (v2.2, after the user's "why does this fill up so fast"): every new conversation reads this file in full (and only what `CLAUDE.md` lists), so it holds only the current state, the queue, the open questions and the log of the current conversation.  Round-by-round status sections (§6 letters) may be added during a conversation; at its end they and the log move word for word into `docs/history/` and `CHANGES.md` gets the conversation's summary.  Detailed readings belong in `docs/readings/`.

**User starts a session:** new conversation → "v2.x, repo MrSquishyMan/ExperienceWTC" + the work load. If GitHub access fails, upload this file and `PROCESS.md` instead.

**Where the work happens (v2.7.3, the user):** at the desktop (local session), away with the desktop on (the same session through Remote Control), away with it off (a cloud
conversation, structure and viewer only, pushed; the desktop pulls when back): `PROCESS.md` §3a.  One place at a time.

---

## 1. The project

A walkable reconstruction of **1 World Trade Center (North Tower)** as of **Tuesday, September 11, 2001, 8:00 AM**. The standard is the user's: *"hero level quality on everything."* This is a **restart on fresh foundations** (decided 2026-11-17). Everything learned in the first 74 rounds is kept as reference in `legacy/`, but none of the old code runs.

**Why restart:** the old build (`legacy/`) reached a lot: floors 77–83 inside, B1, the base, the carport, the crown, plus power, traced light, elevators, alarm and multiplayer. But it was built with hand-placed numbers and patches on a 2021 engine, and quality was drifting. The fresh build turns that knowledge into data and generators.

---

## 2. Stack (approved by the user 2026-11-17; built in v2.0.1)

- **Language:** TypeScript, strict (`npm run check`).
- **The browser build is the true-colour viewer (v2.14.1, every material in its own colour; since v2.15.2 with its texture, `src/render/page_textures.ts`, `assets/page`, made by `tools/materials/page_textures.py`: the exe's free scans, and grain of our own where the exe has the user's textures, which may not be handed on: never put those in the page; the plain colours by what a piece is, v2.7.3, stay under `?code`):** three.js r187 `WebGPURenderer`, falling back to WebGL2 by itself; every solid in a flat colour by what it is,
  its edges drawn; the layers switch in place; walk, ladders, sounds.  No light, textures or shadows: the lit renderer (traced light engine, materials, sun shadows, TAA, exposure) is at
  the tag `v2.7.2`; the look is **Unreal's** (the engine since v2.7.5, §7 item 0).  `assets/scans` (the Poly Haven scans) stay as source assets; the concrete and the red steel are the user's own textures since v2.10.9, on their computer only (`unreal/user_scans/`).
- **The page builds nothing since v2.22.10: it loads one floor at a time** (the user: "just take the site version down to its studs ... a static model with the only functionality being more critical things like doors").  `npm run build` → `tools/page_floors.mjs` builds the world once
  (`tools/pack_floors.ts`) and writes `dist/floors/*.bin` + `works.json`, copied with the page to `release/` (`WTC1.html` 3.9 MB, `floors/` 12 MB in all, 0.7 – 3 MB a floor; Pages serves both).  The files: `src/page/floors.ts` (B6 with B5, B4, B3, B2, B1, 1 – 6, 7 – 9, outside), `src/page/pack.ts`
  (format and reader; each piece with what its generator knew: round shading, lamp circuit, a door's way).  A piece is in every floor it is seen from: its storey, the stairs one storey on, pits, the walls round every shaft as far as it stands open.  **A new floor finished: add it to `SETS`, and `NEWEST` is the one shown first.**
  By address: `?floor=B3`, `?floor=all` (the whole site, slow), `?equipment`.  Walking or flying, the next floor follows by itself; doors stay as they were left.  **Working equipment** (Options → Layers, and V) is off on every opening: then no machine, switch, water or elevator is there at all; on, the floor loads again with them.
  The browser's own benchmark (B) is gone.  The hidden faces are worked out first (`tools/bake_cull.ts`, 4 – 5 minutes when the world changed; the floors then 1 1/2).
- **QA:** `python3 qa/run.py` (Playwright + headless Chrome; WebGPU in software via SwiftShader). Claude's machine has no graphics card:
  - headless Chrome **cannot present a WebGPU canvas** there (the GPU process dies on the swap chain). QA therefore runs WebGPU with `?offscreen`
    and takes its pictures with `__WTC.snapshot()`: the view rendered into a target and passed through three's own output transform (AgX, sRGB).
    The real canvas is checked through the WebGL2 path (`?gl`), which presents normally.
  - real speed can only be measured on the user's computer: the HUD shows fps, the frame's CPU and GPU time, the load times and memory.
  - v2.8.8: the offline checks run side by side (`tools/test.mjs`: 8 sections, 2 minutes instead of 4 1/2); the menus' run also stands still and walks again (the frozen view).  v2.7.3: 15 checks (offline 10, the viewer, the menus) and 14 site views; 4 – 5 minutes on the user's card.  The light engine's checks are at the tag `v2.7.2`.
- **Running on the user's own computer (v2.7 on, for the rendering work):** Ryzen 9 7900X (12 cores), 96 GB DDR5-6000, RTX 5080 (16 GB), Windows (2026-12-19).  A local session there has the real graphics
  card, so the lit view, the benchmark (B) and the pictures can be taken by Claude.  **This card is far above most: a fps that is fine here says little about weaker machines; judge by milliseconds and by memory too.**
  - First time: Git, Node 22+, Python 3.12+ and Chrome; then `npm ci`, `python -m pip install playwright numpy scipy opencv-python pillow`, `npm run build`.  It is `python` there, not `python3` (so `python qa/run.py`, not `npm run qa`).
    Set `PYTHONUTF8=1` (our files are UTF-8).
  - `qa/harness.py` finds Chrome and uses the real card on Windows by itself (GPU=0 goes back to software).  **Set up and run there in v2.7.1:** Python 3.12.10 installed per user
    (winget; `C:\Users\<user>\AppData\Local\Programs\Python\Python312\python.exe`, on PATH in new shells), the pip packages in; build 41 s cold, offline checks 19 / 19, quick QA 226 s.
  - **The benchmark** is the game's alone since v2.22.10 (`unreal/README.md`); the page's (`qa/bench.py`, v2.7.1, in git to v2.22.9) was: a visible Chrome window, the site at default settings, 5 s held still (20 while the light started, to v2.7.2), the six stops; writes
    `docs/bench/v<version>_<label>.txt / .json`.  The Claude app's built-in browser runs WebGPU on the card too (`.claude/launch.json` serves `dist/` with `tools/serve.mjs` on port
    8137): numbers only while its pane is on screen (hidden, it runs as a background page at 30 fps or less).
  - (v2.7.2's `qa/compare.py`, light before / after at the same sweep counts, went with the light engine: at the tag `v2.7.2`.)
  - The generators and checks in `tools/plans/` write to `/tmp`, some read `/home/claude/...`, and a few need gcc and poppler (`view.py`, the PDF readers): leave them for the structure rounds, in the cloud workspace or WSL.
  - The same rules hold: one commit a round, pushed to `main`; the source drawings' folders are only read.  Pull before starting, and never work in both places at once.
- **Not chosen in 2026-11, and why:** Unreal/Unity (desktop editors Claude can't drive); Godot and Rust/Bevy (lose the link, headless self-checks and fast iteration, for no visible gain).
  **Reopened 2026-12-19 (v2.7):** working on the user's own computer, and the user's goal of a modern engine's real-time light at 120 fps, put Unreal on trial (§7 item 0).
- **Unreal Engine, the engine (the trial v2.7.4; the user's choice 2026-12-19, "Move to Unreal"):** Unreal Engine **5.9** (the user installed it, `C:\Users\<user>\Epic Games\UE_5.9`, registered as "5.9" under `HKCU\SOFTWARE\Epic Games\Unreal Engine\Builds`;
  Visual Studio Community 2026 since v2.7.6, for the game code in C++).  `unreal/README.md` is the whole of it; in short, from the repository's root:
  `python unreal/run.py all` (= `compile`: the game code, ~1 min; `export`: the world model -> `unreal/import/site.glb` + `site.json`, ~1 min; `build`: the editor imports it and saves `/Game/Maps/Site`, v2.13.9: only the blocks that changed since the last build, `--full` every one (25 min);
  `bench`: the six stops in the game window at 1600 x 900, ~2 min); `walk` and `menu` (the walk and menu tests), `open` (the editor), `play` (the game window: the menu, then walking).  Only text is committed
  (`unreal/WTC1/WTC1.uproject`, `Config/`, `Source/`, the scripts); `unreal/import/` and everything Unreal writes is ignored and rebuilt by those steps.  The editor's and the game's windows open on the desktop while the steps run, and close by
  themselves.  Found in 5.9: `-ExecutePythonScript` closes the editor when its script returns (the build uses it); `-run=pythonscript` has no world to place actors in; anything that
  runs over frames goes through `unreal/scripts/startup/init_unreal.py` on `UE_PYTHONPATH` with `WTC_RUN=<script>` (it works in `-game` too: Python is there wherever content is not
  cooked); `AutomationLibrary.take_high_res_screenshot` is the editor's (the game uses `HighResShot`).

---

## 3. Architecture

1. **Layouts are data, not code.** Every solid and emitter is a data entry that names its **source** (`src`): the sheet, the dimension string, the user's answer, or `ASSUMED: …` / `TEST` / `CATALOG: …`. The offline checks fail on an entry without one.
2. **One generator per element type** (`src/gen/`): so far `fixture.ts` (housing + luminous face) and `door.ts` (hinged leaf). Each is built once to hero level and used everywhere.
3. **One world model, every system derived from it.** `World` (`src/world/world.ts`) holds **solids** (oriented boxes: what is drawn, what stops the player, and what light meets) and **emitters** (luminous faces on circuits). The viewer and the player's collisions read the same list (v2.7.3; the light engine did too, to v2.7.2; the Unreal export will); nothing is kept twice.
4. **Plans pipeline** (from v2.0.2 on, as sheets arrive): scans registered once to model coordinates; dimension strings entered as numbered checks.
5. **Tests from day one** (`qa/`): type check, data (sources, no overlapping solids, nothing floating, nothing walk-through, no z-fighting), the sun, the viewer and the menus, reference views.  (The light physics checks, to v2.7.2, are at that tag.)

**Repo**
```
data/floors.ts         floor table (from legacy EL_A), floor names, zones
src/main.ts            boot, loading the site, frame loop, HUD, photo, QA hook (window.__WTC)
src/core/              units (y = El - 302, feet-inches), small vector maths, colour temperature
src/world/             world.ts (solids, emitters, live changes), cutgeom.ts (cut solids), cull.ts (hidden faces), terrain.ts (strata +
                       excavations), sky.ts (sun + sky)
src/gen/               generators: fixture.ts, door.ts
src/page/              floors.ts, pack.ts: the page's floors as files, and their reader (v2.22.10); written by tools/pack_floors.ts
src/render/            dev_view.ts (the viewer's view: meshes by layer and block, edges), plain_colour.ts (its colours, shared with the Unreal export, v2.7.9), face_poly.ts (a face's polygon), photo.ts (P)
                       (v2.7.3: src/light/, materials, textures, the lit mesher and the sun's cascades are at the tag v2.7.2)
src/engine/            player.ts (walk / god, collisions, use), input.ts (keys, mouse, touch)
src/ui/                menu.ts (main / pause menus, options: layers, audio, controls), settings.ts (saved settings, the layer rules), diag.ts, sound.ts (plays them), synth.ts (the sounds, made in code; shared with the Unreal export, v2.7.9)
src/scenes/            site.ts (the WTC site)  (lab.ts, the ENGINE TEST LAB, at the tag v2.7.2)
qa/                    checks.ts (offline), harness.py, run.py + menu_check.py, systems_page.py, plant_page.py, lift_page.py (browser), out/ (pictures, not committed)
tools/                 build.mjs, test.mjs (v2.8.8: the offline checks, 8 sections side by side), bake_cull.ts, serve.mjs; unreal/export.ts + export.mjs (v2.7.4: the world model -> GLB + JSON for Unreal), unreal/sounds.ts (v2.7.9: the menus' two sounds -> WAV)
unreal/                the engine (v2.7.4 on; unreal/README.md): run.py (compile / export / build / check / plain / audio / ways / walk / menu / bench / package / standalone / open / play), WTC1/
                       (the project: .uproject, Config/ (v2.7.8: DefaultGameUserSettings.ini, DefaultScalability.ini), Source/ (the game code:
                       WTCCharacter the walking body v2.7.6, WTCPlayerController and WTCMenu the menus v2.7.7, WTCSettings the Options v2.7.8, WTCSite and WTCAudio the layers, the plain view and the sounds v2.7.9, WTCWays and WTCDoor the ladders, steep stairs and doors v2.7.10, WTCBench the packaged game's own benchmark v2.7.11, WTCCover the trench covers v2.7.13)), blocks.py (v2.13.9: which blocks changed), scripts/ (build_site.py, check_site.py, build_plain.py, build_audio.py, build_ways.py, bench.py, walk.py, menu.py, look.py, meter.ps1, sheet.py, startup/init_unreal.py); import/, build/ (v2.7.11: the packaged game and its runs) and the project's generated folders not committed
legacy/                the old project, text only (read-only reference)
```

### The light (v2.7.3)
The browser build has no light engine: every solid is drawn in a flat colour by what it is (`src/render/dev_view.ts`), for checking the structure.
The traced engine (v2.0.1 – v2.7.2: lightmap atlas, GPU / CPU kernels, the settle) is at the tag `v2.7.2`; its notes and v2.7's measurements of it are in
`docs/history/light_engine_v2.0-v2.7.2.md`.  The world model still holds what lighting needs (emitters in lumens on circuits, the sun and sky for 2001-09-11 08:00, glass):
Unreal (§7 item 0) reads it from there (`tools/unreal/export.ts`).

---

## 4. Build order

Bottom-up (`PROCESS.md` §1–2). First zone: **Sub-thru-7** (B6 → 7th floor), starting at **B6, El. 242'-0"**, then B5, B4 … Each floor goes Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical and is 100% finalized before the next floor up. Then Zone I, Zone II, Zone III. Floors 77–83 and the other areas the legacy build reached are rebuilt when the climb reaches them, from the legacy knowledge plus the user's references.

The engine foundation was laid in v2.0.1. Plan registration tooling comes with the first sheets (v2.0.2).

The old build stays published at https://claude.ai/artifact/U9pc1iW5cwwV7dTEkCP6KG as the reference to match or beat. The new build publishes to its own page.

---

## 5. Coordinates and facts carried over (verify against legacy before relying on them)

- **Units:** feet. **y = elevation − 302** (El 294 → −8, B1; El 310 → 8, concourse level; El 332 → 30, plaza-level lobby).
- **Floors:** the floor table is `data/floors.ts` (ported from `legacy/src/01_core.js` `EL_A`). Never assume a 12-ft module.
- **Axes:** +x east, +z south, yaw 0 looks north (−z). Tower centre (0,0) = **Port Authority N4800.00 W10063.00** (R-64): x = 10063 − W, z = 4800 − N (decimal feet, the foundation drawings' system: the user, v2.0.2: "use the coordinate system on those foundation drawings"). Plan north is the PA grid (Church St line); true north ASSUMED N 29° E.
- **Streets (the user, v2.0.2):** Vesey St north of Tower A, West St west, Church St east, Liberty St south.
- **Grade (the user, v2.0.2):** site ground level El 310'-0" (concourse); west grade about El 304–310 rising to about El 320–326 on the east; the fore-plaza steps up to the plaza at El 332 (2nd floor). Everything outside the tower footprint is **Subgrade** (PATH station and tracks on B6/B5 there; the old PATH tubes were removed). The slurry wall is optional.
- **Tower geometry:** perimeter column line ±103.7, glass line 102.03, chamfered corners (K 198.33). Facade columns and pitch are in `legacy/src/03_world.js` and `25_tower*.js`.
- **Where the knowledge lives in `legacy/`:**
  - `docs/phase3_plan.md` (and the earlier phase docs): every user message verbatim, and how it was read
  - `RULES.md`: the rulebook
  - `HANDOFF.md`: round-074b state, systems and the light engine design
  - `CHECKLIST.md`: per-round history
  - `docs/b1_notes.md` and the base notes
  - `data/*.json`: floor layouts 77–83, escalators, fire, alarm
  - `tools/`: plan readers and registration scripts, including sheet homographies
  - `src/`: every settled position and dimension (e.g. `29_ylobby.js` for the lobby, `29_yservice.js` for B1, `18–21` for floors 77–83, `26_*` for the crown)
- **Plan sources:** the user's own drawings first; among Port Authority sheets, the one dated closest to 9/11 wins. Drawings come as scans (Port Authority FOIL), so ask for 400–600 dpi lossless when filing.

---

## 6. Status

| Area | New build | Legacy had |
|---|---|---|
| Process (`PROCESS.md`) | set v2.0.1 | — |
| Foundation (renderer, light engine, builders, world, QA) | **built v2.0.1** — see §3; v2.7.3: the browser build is the plain-colour viewer, the lit renderer at the tag `v2.7.2`; the engine is Unreal 5.9 (v2.7.4 trial, v2.7.5 on) | WebGL r128, light by layers |
| Site world | terrain sloping El 307 → 323 west to east; the slurry wall from the user's 242.dxf and the bathtub dug to El 241 inside it; Tower A and Tower B as columns (§6a, §6g); rock top ASSUMED El 252 | — |
| Engine test lab | removed v2.7.3 (at the tag `v2.7.2`) | — |
| Terrain | blocks split where their sides are hidden (no lightmap below the neighbours' surface); charts at least 2 texels across | — |
| Tower A | (**v2.4: B6 and B5 checked again and finished, not yet reviewed:** B5's steel and connections, B5's concrete (v2.5.2 / v2.5.3: its column wraps, the part plan's block walls, the channels' casing and the concrete in the columns' lips taken out, RULES 122), openings on their strings, cavity walls, bands and channel casing, B6's footings against SA-1, 706 / 805 on "89'-0 1/2"", the grillage encasements filled) the foundations from the rock up, the elevator pit, pits and trenches, the B6 slab (v2.1, archive §6ab – §6ah); the exterior wall below the trees and every column below Floor 1 (§6h, §6i); **B5**: framing (SA-3), posts, hangers, connections, slab, casings, step walls, iron stairs (v2.2.1 – v2.2.16, reviewed by the user); **B4**: framing (SA-4), every connection from Book 6, the 15" slab and the ramp (v2.2.17 – v2.2.21); v2.3: checked again sheet by sheet (`docs/readings/b4_review_v2.3.md`), connections corrected in v2.3.1, the concrete in v2.3.2 / v2.3.3 (the band over the wall, square at the corners, H-H, curbs, the corridor at 264'-6", every opening read again), 715 at 605 and SA-4 Z-Z's anchors in v2.3.4, 719 / 719A at 1006 in v2.3.6, Book 5's studs (11,630) in v2.3.7; X-X's two beams skipped (the user); **finished, not yet reviewed**; **B3 (v2.5)**: framing in place from SA-5's strings and Book 5 (v2.5.1, 335 members, 20-A-1 / 20-A-2 / Y-Y; `docs/readings/b3_framing.md`), every connection (v2.5.4 – v2.5.8), no studs (Book 5), the concrete (v2.5.9: slab by SCA-5 / SCA-6's marks, casings, the band, 70 openings, the corridor's ramps; `docs/readings/b3_concrete.md`), the user's answers (v2.5.10: the (+6") rooms, the SE bays 8"; B4's south slab stops at the refrigeration plant), the webless skewed beams and the slab's flicker on the floor-top steel fixed (v2.5.11); **the review (`docs/readings/b3_review_v2.5.md`): steel done (v2.5.12: 5696 at the NE stair, 2689 / 2703 on 904 / 906's centre lines, 310A to its plan), finished in v2.6.1**; **B2 (v2.6)**: framing (v2.6.3, 322 members; `docs/readings/b2_framing.md`), connections, concrete, gratings, stairs, railings (v2.6.4 – v2.6.9; `CHANGES.md` v2.6); **B1 (v2.8)**: the steel in place with its openings (v2.8.1, 321 members) and every connection (v2.8.2; `docs/readings/b1_framing.md`), the concrete (v2.8.3; `docs/readings/b1_concrete.md`), the pump platform, railings and gratings (v2.8.4), every joint and casing one by one (v2.8.5), the full QA (v2.8.6): **reviewed, good (the user, 2026-12-21)**; **Floor 1 and the intermediate level (v2.9)**: framing (438 members), connections, concrete, Stair 3 and J-4 down to B6, the rail and ladder, every joint and casing looked at, the full QA: **built, not yet reviewed**; **the Plaza Level / Floor 2 (v2.10)**: **reviewed, good (the user, 2026-12-22)**; **Floors 3 - 6 (v2.11)**, the core alone: framing (950 members), 1,570 joints, concrete, Stairs 1 - 3 up to Floor 6: **built, not yet reviewed** | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| Tower B | the foundations (v2.1, archive §6ad – §6ag); the PATH side: filter stone, ballast, tracks 3 / 4 / 5, piers, walls, Stair K-7 (v2.1.9 – v2.1.15); the 84 perimeter columns below Floor 1 and the whole exterior wall below the trees (struts, bracing, PATH trusses, Floor 1 spandrels, corners), plate by plate (§6j, §6k); core, its trusses over the tube and the interior columns (§6l) | — |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |


The round-by-round sections §6a – §6at (v2.0.2 – v2.2.21) are in **`docs/history/handoff_v2.0-v2.2.md`**, word for word under the same letters; `CHANGES.md` is the user's summary of each conversation (not startup reading).

---

## 7. Queue (the user, 2026-12-15; v2.3's answers 2026-12-16)

**In work: v2.23, B1 (Service Level, El 294'-0"); rounds 23.0 to 23.4 are done, next 23.5 (electrical), then 23.6 (SS-PA, `docs/readings/b1_sspa.md`); what is decided and the rounds: `docs/readings/b1_plan.md`.  A conversation of its own, in B3's and B2's order (the user, 2027-01-01: "Follow a similar order of development that you did for 2.21 and 2.22"):** 23.0 planning (the sheets, what waits in the slab, the questions) - 23.1 walls, doors, floors, ceilings, finishes - 23.2 fireproofing, signs, railings, gratings - 23.3 mechanical - 23.4 plumbing and sprinklers - 23.5 electrical, lights, fire alarm, telephone - 23.6 **SS-PA, the main substation** - 23.7 elevators - 23.8 looked at and checked - 23.9 the game: built, lit, tested, packaged.
   - **The user's words:** "The Facing Tile on the B1 level is white, and there are these (maybe solid) black wall rail things (maybe cart buffers) along the walls at about waist level ... B1 has SS-PA, the main substation ... This should be a major undertaking reviewing as many electrical plans you can for it. This is a room to go all out on just like Big Blue. Make sure it is top notch ... be sure to go back over the various sprinkler and remodel sets of plans too."  Floors: dustproof concrete; elevator doors black.  "DETAIL IS CRITICAL"; the big optimization run comes after B1.
   - **Their picture of B1 by Freight Elevator 5** (theirs, never into the repository): white facing tile in horizontal courses; a solid dark board about a foot high at waist level along the walls and round the corner, ending at the elevator's wall; dark base; smooth white ceiling with a surface fluorescent; black signs with white letters; equal wall on both sides of the black bi-parting door, its frame flush; the cab yellow with light posts.
   - **SS-PA's sheets:** E-A-72; E-A-6, 7, 86, 98, 99, 118 to 120, 126 to 128; E-X-1 to 11; E-AB-1 to 4; contracts WTC-176 (B1's sprinkler loop), 749.00, 804.041, 802.072a, 861.082, 861.089, 881.073.  Decided by default, told to the user: E-A-72 is followed (WTC-802.071 of 1995 covers floors 41 and 75 only); the commissary and the U.S. mail room get the walls A-A-16 rev 24 draws, no tenant equipment.
   - **What waits in B1's slab:** fifteen 4" conduits of the 13.8 kV service with plugs (SS-PA by 1105; the chambers by 505 and 1004: `primary_feeders.ts`); F.E. 5's feeder (x 73.83, z -15.4, El 293.8: the user wants its load center in SS-PA); the feeders of B2's disconnects; "Big Blue"'s conduits 3 to 5 by column 903; 33 water risers; every duct riser; the condensate by 1101; two 4" soils "up"; the NTC risers in corridor no. 1's north wall; the stairs' conduits; the fire line telephone (x 13.485, z -7.7).
   - **With it:** the main pump room with its hung platform (in red primer since v2.8.4); J-1 to J-3's lobby; the landings of F.E. 48, 49, 50 and 5 and of the cars 5, 6, 7, 17, 24, 29, 30, 35, 36, 41, 42, 47; the railings at the fresh air plenums when their walls come (the user's correction 13); the police desk, from which B6's horns' and all speakers' system is spoken into (E-A-98; NIST NCSTAR 1-4C).
   - **Raise with it:** the height limits in `src/gen/mep.ts`, `openings.ts`, `src/building/ribs.ts`; `SETS` and `NEWEST` in `src/page/floors.ts`; `dustproof.ts`.
   - After B1 the user means to go over B6 to B1 once more, with the later plans' layouts.
   - **Tests in the game** (RULES 240, the user: "why do you test EVERY door so many times?"): `doors` tries what is new or changed and one of each kind; give `plant` (28 minutes, 323 checks) the same memory (`unreal/scripts/door_memory.py` shows how) before its next long run.
   - v2.22 (B2: all of it, the page down to its studs, the 35 corrections): built; the queue and the log word for word in `docs/history/handoff_v2.22.md`; `CHANGES.md` has the summary.
   - Still open from v2.20.3: the 4" LPR main before both doors of B6's transfer plenum.
   - **For the optimization run after B1** (found with v2.22.9's measurements; `docs/bench/v2.22.9_lumen_store_rtx5080.txt`): the whole site is one map, loaded at once (11,000 pieces, 30 M triangles, 1,049 lamps): load the floors about the  Also: the engine's log says now and then "Ensure condition failed: GroupCount.X <= MaxDispatchThreadGroupsPerDimension.X" (RenderGraphUtils.h line 424): harmless so far, not looked into.
     player alone (asked about by the user, 2026-12-31).  A lamp reaches 98 ft (`attenuation_radius` 3000, `build_ways.py`), through every slab: those of the next floors fill the grid of lights and the store's tiles and light nothing there: switch
     lamps by floor and shaft.  Lumen's store is 86% full in F.E. 50's lobby on B2 and cannot be made larger (8192 is the engine's limit).  The page: 1.93 M solids, 43 M triangles, 2.7 GB of geometry, 82 s to load v2.21.12 and 144 s v2.22.8 (both beside a running build).
   - **For the user, nothing waits on them** (B3, ASSUMED): the second freight elevator's place and machinery; the heights, dip and ends of the second 10" pair; the toilets' measures, lights' circuit and plumbing; the stairs' conduits; glazed block over the concrete of B2's pits in the corridor's east wall; T-S2-2's lock-out switch 3'-7" north of its place; the register before F.E. 50 moved north of the double door; P-A-6's "HOLD" clouds not built; SP-3 and SP-4 not in the archive.
   - v2.21 (B3: all of it): built; the queue and the log word for word in `docs/history/handoff_v2.21.md`; `CHANGES.md` has the summary.
   - **Carried over:** the rails opened at B5 for PATH's ducts are not the only ones: ACS-S5-1's 30x42 by 501 and the 30" and 24" mains have openings too (`NO_ROOM`, `concrete.ts`).  PATH's fans' wheels and coils at their scheduled sizes: not before the user says so (`docs/readings/b6_b5_mep.md`).
   - v2.20 (B4: all of it, the player's figure, the water): built; the queue and the log word for word in `docs/history/handoff_v2.20.md`; `CHANGES.md` has the summary.
   - v2.15 - v2.19 (B6 and B5: architecture, F.E. 50, MEP, fire alarm, the user's 95 items; page and game): built; the queue and the log word for word in `docs/history/handoff_v2.15-v2.19.md`; `CHANGES.md` has the summaries.

**THE PLAN (the user, 2026-12-23), after weighing "keep going up" against "go back": v2.14 is the list below; then "we'll go back to B6".**  From v2.15 the band B6 - Floor 8 gets, one after the other: architecture level by level (the elevators' shafts and entrances with their walls), the elevators, MEP, the fire alarm; then structure from Floor 10 to 46; then the same again (`PROCESS.md` §1).
   Kept for Floor 10's day: SA-18 and SA-19 (framing, Floors 10 and 11) are in no folder of the user's; titles only, not read: SA-20 rev 3 (framing, 12 - 16), SCA-23 rev 3 (the floor, 10 - 40), SCA-24 rev 3 (the core, 10 - 16), A-A-38 / 39, Book 7, SAB-158 (deck, 19 - 40); `2b - Television Antenna` is empty.

**v2.14, "End of Section Revisions, Changes, Updates" (the user's PDF, 2026-12-23): 22 items: done, looked at by the user** (v2.14.0 – v2.14.13; `CHANGES.md` v2.14; the user's words item by item, their answers and every round word for word: `docs/history/handoff_v2.14.md`; the sheets and causes: `docs/readings/v2.14_sources.md`).
   - New in the model: `src/building/louvres.ts`, `b6_pads.ts`, `plaza_seats.ts`, `wall_seats.ts`, `wall_welds.ts`, `wall_corners.ts`; `tools/plans/b6_pads.py`, `welds_b.py`; readings `louvre_walls.md`, `b6_pads.md`, `perimeter_seats.md`, `wall_column_seats.md`, `towerb_core.md`.
   - New in the game (`unreal/WTC1/Source/WTC1`): `WTCLan` (L), the flashlight (F), the running day (Options, Controls), the dim eye (`WTCSite`), Framing and Concrete apart, True-Color.
   - **Left for the architecture (the user's answers):** the concourse's west entrance: the doors and the glass vestibule, on both sides automatic - revolving - double - CENTRE COLUMN - double - revolving - automatic; by bays, north to south: 436 - 439, 433 - 436, 430 - 433, column 430, 427 - 430, 424 - 427, 421 - 424 (the floor's openings are right for it).  The louvres' soffit, end doors and corner pieces.
   - **The user has no copies of the missing sheets** ("if you can't get it then chances are i do not have a copy"): the nearest detail on file, marked ASSUMED.
   - **The optimization (item 1), measured (`docs/bench/v2.14.12_unreal_rtx5080.txt`): the frame rate is the same as before** (99 – 133 fps at 1440p, 162 – 201 at 1600 x 900; -3 to +2%) with all of v2.14 built in; the graphics memory 6.25 GB for 7.2.  The triangles are not what a frame costs: at 1440p it is the bounced light's rays, the upscaling, the shadows, each by the pixel.
     Five of eight stops are under the 120 fps baseline at 1440p.  What could move it is quality against speed (the bounced light's or the resolution's level at Epic): the user's choice, not begun.

**v2.13, Floor 9 (El 414), structure only: done, not yet reviewed as a whole** (v2.13.0 – v2.13.9, 2026-12-23; `CHANGES.md` v2.13; the queue and the rounds word for word: `docs/history/handoff_v2.13.md`).  Generators `tools/plans/f9_framing.py` (`f9_plan.py`, `f9_walls.py`, `f9_book5.py`, `conn_f9.py`, `f9_joints.py`, `f9_core.py`, `f9_wallends.py`), `f9_concrete.py` (`f9_ducts.py`); readings `docs/readings/f9_*.md`.

**v2.12, Floors 7 and 8 (El 390, 402) and the catwalk under Floor 7 (El 381'-6"): done, not yet reviewed as a whole** (v2.12.0 – v2.12.8a, 2026-12-22 – 12-23; `CHANGES.md` v2.12; the user's round table and every round word for word: `docs/history/handoff_v2.12.md`).  The user checked v2.12.4 twice (v2.12.4a, .4b); the catwalk they walked in v2.12.7 ("absolutely royally stoked") and gave eleven points: done in v2.12.8.  Then: "we can hit the 9th floor".
   - Generators: `tools/plans/f7_8_framing.py 7|8` (`f7_8_common.py`, `f7_plan.py`, `f7_walls.py`, `f8_plan.py`, `conn_f7.py`, `f7_8_joints.py`, `f7_shear.py`, `f7_wallends.py`, `f8_joints.py`, `f8_louvre.py`, `f7_8_posts.py`), `f7_concrete.py`, `f8_concrete.py`, `catwalk.py` (`catwalk_plan.py`), `stairs.py`; in the model `src/building/deck.ts`, `setback_rail.ts`, `grating_cover.ts`, `catwalk.ts`, `upper_wall.ts` (the trees, Floor 9's seats).
   - Readings: `docs/readings/f7_8_framing.md`, `f7_8_details.md`, `f7_8_concrete.md`, `f7_8_cross_check.md`, `f7_8_catwalk.md`, `joint_check_v2.12.6.md`, `upper_to_floor9.md`.
   - **What the user asked of the work (2026-12-23), for every round from here:** every sheet read critically, the disciplines against each other, more questions; the mechanical floors and the catwalk are harder than the core floors were (RULES 148 – 152).
   - The Unreal build takes 12 minutes to half an hour now (Nanite for 13 M triangles, most of it in the steel's meshes; the half hour when all of them are new): run it in the background, and only near a conversation's end.

0. **v2.7: the engine (the user, 2026-12-19): done, v2.7.1 – v2.7.11.**  The user's goal, in their words: the look and feel of a modern engine ("as if I were running
   Unreal engine"), light and shadows that update in real time, culling where needed, high-poly geometry and smooth textures, **120 fps as the baseline**, hardware and
   memory kept to what each preset needs.  Agreed: photographs are the yardstick for how it looks, the games for how it responds and runs; 120 fps on their RTX 5080 at
   High, the lower presets 60 on the MacBook.  **The engine is Unreal Engine 5.9** (the user, 2026-12-19: "Move to Unreal", after the v2.7.4 trial; Unity weighed and set
   aside).  The browser build is the plain-colour viewer (v2.7.3; the lit browser renderer at the tag `v2.7.2`), kept current for checking the structure away from the
   desktop (PROCESS §3a).  The rounds word for word: `docs/history/handoff_v2.7.md`; the user's summary: `CHANGES.md` v2.7.
   **Where Unreal stands.**  All of it is generated from the world model by scripts, no hand work in the editor (`unreal/README.md`; `python unreal/run.py all`): the site
   (Nanite; the scans on 11 of 20 materials; the ground to the horizon), the sun for 2001-09-11 08:00 and the sky, Lumen with hardware ray tracing, virtual shadow maps,
   no baked light.  The game code is C++ (`unreal/WTC1/Source/WTC1`): the viewer's walking body, the menus over a live panorama, all the viewer's Options (Graphics presets,
   Layers, Audio, Controls, the True-Color view) kept between sessions, ladders, steep stairs, doors (none on the site yet); the menus have sounds, nothing else has (v2.7.15).  Tests: `run.py walk` (the body
   against the viewer's numbers, the ways, the grating, the trench covers: 76 checks), `run.py menu` (75), `run.py sound` (what the speakers are given, Windows' own meter: the menus' sounds, silence elsewhere), `run.py bench` (the editor's build), `run.py standalone` (the packaged game);
   `run.py look <views.json>` pictures from given points with the eye's exposure there (v2.7.12; a view can have its "time", v2.8.9), `run.py clock` the clock (v2.8.9; 37 checks), `run.py ride` two players in F.E. 50 (v2.19.15: 6 checks), `run.py lan` two games on this computer, a host and its visitor (v2.14.11: 20 checks).
   **The packaged game (v2.7.11):** `run.py package` -> `unreal/build/Shipping/Windows/WTC1.exe`, 647 MB.  At Epic, 1600 x 900: **275 – 320 fps**, the worst 1% of frames
   under 4.6 ms; GPU 2.6 – 3.1 ms a frame, which now sets the pace (the render thread 2.0 ms, the editor's build 4.1); **1.8 GB of RAM** (the editor's build 4.1), 3.8 GB of
   GPU memory; the menu up 2.2 s after the start.  High 351 – 390 fps and 2.9 GB of GPU memory, Medium 426 – 446 and 2.3, Low 428 – 450 and 2.1
   (`docs/bench/v2.7.11_standalone_rtx5080.txt`).  120 fps is met with room at every stop, in every move and at every preset.
   **The user's walk (v2.7.12; "everything looks good. I have a few odds and ends things that either didn't translate over OR they just need to be done before B1"):**
   1. **Sound:** "the game is missing sound design. There needs to be outside atmosphere, steps on varying materials like concrete, tile, metal, etc. Jumping / landing,
      sprinting vs walking, etc. I'm unable to hear any of the GUI sounds." – **the menus: done, v2.7.14** (their buttons had been silent since v2.7.9:
      Unreal 5.9's button drops the sounds it is given; the tests had only ever played them by call).  **The rest: made in v2.7.14, taken out in v2.7.15**, the user having heard it:
      "the sounds are all terrible lol... sound design doesn't seem to be your strong suit. you can scrap player sounds for now, just leave the gui stuff."  **Do not make sounds by
      formula again.**  When the user wants them back: recorded ones, chosen or approved by their ear, one surface first; the code that played them is at `96bceb2` (`WTCAmbience`,
      `WTCAudio`), and what the feet are on is still told (`GetUnderfoot`).
   2. **The subway grating** ("I am forced to slide in one direction and then either reach a beam or fall through") – **done, v2.7.12**: Unreal's collision, and what Lumen's
      rays hit, came from Nanite's fallback mesh, reduced to about 1% of the steel's triangles; it is exact now (3.83 M triangles, +360 MB of GPU memory, +230 MB of RAM).
   3. **The FE50 pit's stray piece "at the little chamfered corner"** – **done**: Tower A's pit data names no kind, so the B6 slab took Tower B's rule and stopped at the outer
      faces of the pit's walls and round 703's casing; its two corner triangles stood alone.  Now over the walls to the inside faces (as v2.6.9 meant it).
   4. **The foundation pit "bright blue"** – **done**: Unreal lights the height fog with the whole sky, unshaded: it gave the closed pit 30 – 90 times its own light, and B6 40%
      more.  The haze now begins 100 m from the eye, and the eye adapts no darker than EV100 0 (`WTCSite`: `wtc.FogStartM`, `wtc.ExposureMinEV100`).
   5. **"I want to be able to click on panels of the trenches and them move over as if i just picked it up and set it to the side to access the trench"** – **done, v2.7.13**:
      E or a click on any of the 66 checkered plates (`trenchCovers`, `foundations.ts`; `WTCCover`): lifted, carried over and laid flat on the first clear floor beside the
      trench, the same again puts it back.  The body can drop into the open trench (2'-1" deep) and jump out.  In the browser viewer they stay shut.
   6. **"the western side of the FAI plenum is missing some of its railing around the end"** – **done**: the FAI plenum (fresh air intake; A-A-9 names it along the tower's west
      side) is the double-height B6 / B5 space, the B5 slab its roof (the user, v2.7.12); the west strip's rail carried round its north end, across it, down the notch and back
      to the wall, as A-A-9 draws it.
   **Tests on the user's desktop (v2.7.14):** they may be at it: a test window in the background is muted by Unreal and its buttons cannot hold a press (the sound check
   works round both), the user may click or play in it (the check says DISTURBED), and another game on the card makes a benchmark worthless (`nvidia-smi` first).
   **Left for when its time comes:** the fixtures as RectLights in lumens (MegaLights on) once the site has fixtures; the doors once the architecture has them (`WTCDoor`
   is ready); textures for the 9 flat materials (paint, mill-scale steel, enamel, plywood, checker plate, the doors; v2.7.2's generated ones at the tag); a faint
   cross-hatch on the soil under the low sun; the surroundings (the ground beyond the site is plain, the city not modelled); High's Lumen atlas 92.7% full at the B6
   spawn (watched; nothing dropped); the packaged game's own icon, an installer, the unused plugins left out (34 MB).  A black ladder in direct light reads pale grey:
   the light, not its material.  The user tried the game by hand after v2.7.11 (the six items above).
   - Still unanswered from v2.7's start: which lighting faults the user sees; the lowest machine to plan for (the M5 Pro MacBook of `docs/rendering_standard.md`?).
   - **v2.8, B1's structure: done** (v2.8.1 – v2.8.8, 2026-12-21; `CHANGES.md` v2.8, the rounds in `docs/history/handoff_v2.8.md`): 321 members, 2,652 connection parts and 4,708 bolts, the concrete, the pump platform,
     the rails; every joint and casing looked at alone.  Generators `tools/plans/b1_framing.py`, `conn_b1.py`, `b1_concrete.py`, `src/building/pump_platform.ts`; readings `docs/readings/b1_sources.md`, `b1_framing.md`,
     `b1_concrete.md`.  **The user, 2026-12-21: "B1 is good, concourse will be in 2.9."  Next, conversation v2.9: the concourse / Floor 1 (El 310)**, in the same six rounds (PROCESS §3); what B1 - B5 taught is in
     the shared rules now (`connections.py`'s edges and fills, `casing_ends.py`, `place.py`), and an outer line's 445A splices stand where the sheet breaks the line (3'-0" past the columns), not at a column.  B2's, B3's and B5's missing bolts: done, v2.8.7; their older bolts, fills, skewed legs and shared faces by B1's rules, and B3's splices: done, v2.8.8.
   - **v2.9, Floor 1's structure (the concourse, El 310, with the intermediate level, El 324): done, not yet reviewed** (v2.9.1 – v2.9.6, 2026-12-21; `CHANGES.md` v2.9, the rounds in `docs/history/handoff_v2.9.md`).  Generators `tools/plans/f1_framing.py`, `f1i_framing.py`,
     `conn_f1.py`, `f1_concrete.py`, `f1i_concrete.py`, `stairs.py`; readings `docs/readings/f1_sources.md`, `f1_framing.md`, `f1_details.md`, `f1_concrete.md`, `f1_audit.md`, `stairs.md`.  **Next, on the user's word: the floor above, with the stairs' flights that reach it**
     (the user, v2.9: "they can follow us upward now").  **The slots round the columns on B1 to B6 stay as they are (the user, v2.9.6): do not offer it again;** they would be closed as on Floor 1 (`sliver_check.py`: about 86 at B1's core columns, some of them one slot counted at two heights; the 289 first written here counted the pump platform's grating too; B2, B3 and B5's concrete scripts lack their inputs here).
   - **v2.10, Floor 2's structure (the Plaza Level, El 332): done and reviewed (the user, 2026-12-22: "the construction looks good, no notes")** (v2.10.0 – v2.10.11, 2026-12-22; `CHANGES.md` v2.10, the rounds in `docs/history/handoff_v2.10.md`).  Generators `tools/plans/f2_framing.py` (with `f2_outer.py`, `f2_trusses.py`,
     `f2_joints.py`, `f2_core.py`, `f2_wall.py`, `f2_balcony.py`, `f2_edge.py`), `f2_concrete.py`, `f2_ledge.py`, `stairs.py`; readings `docs/readings/f2_sources.md`, `f2_framing.md`, `f2_details.md`, `core_trusses.md`, `f2_concrete.md`, `f2_audit.md`, `upper_to_floor9.md`, `stairs.md`.
     Small and older, not taken up: near-coplanar faces of a few square inches at casings' ends (`zfight_scan.ts` GAP=0.06): Floor 1 13, B2 44, B3 4, B4 44, B5 70.
   - **v2.11, Floors 3 - 6's structure (the core alone, El 344 - 378.5; the lobby round it is open): done and approved (the user, 2026-12-22: "3-6 are good")** (v2.11.0 – v2.11.6, 2026-12-22; `CHANGES.md` v2.11, the rounds in `docs/history/handoff_v2.11.md`).  Generators `tools/plans/f3_6_framing.py` (`f3_6_book5.py`, `f3_6_joints.py`,
     `f3_6_edge.py`, `f3_6_core.py`, `f2_trusses.py`'s `TIERS`), `f3_6_concrete.py`, `stairs.py`: one generator for the four, a table a floor for what differs; readings `docs/readings/f3_6_sources.md`, `f3_6_framing.md`, `f3_6_concrete.md`, `f3_6_audit.md`, `stairs.md`.
     Quick checks for single floors: `ONLY=F6,F7` (`light_world.ts`) with `steel_check`, `bolt_check`, `zfight_scan`, `top_map`; `joint_tiles.py` and `concrete_tiles.py` draw every joint and every piece of concrete.
   - **Later (the user, v2.9.6: "we can make a sharable exe / installer later"): a version of the packaged game for other people.**  v2.10.11: a zip of the folder for a friend of theirs, Microsoft's Visual C++ runtime in it; **v2.14.13: the latest, `unreal/build/WTC1_v2.14.13.zip`** (879 MB; not in git; the older ones beside it; copied to the user's Builds folder, RULES 143).  To do still:
     the Windows user name out of the exe (Unreal writes its own install folder's path into it); an installer (`WTC1.exe` alone is only the launcher: the whole folder goes); a try on another computer, and on a card without ray tracing
     (never done).  It is not signed: Windows warns at the first start.
1. **B4 is finished (v2.3)** pending the user's review of the v2.3 builds.  Skipped by the user: SA-4 section X-X's two small beams
   by 508 (no size found; `docs/readings/b4_review_v2.3.md`).
2. **v2.4 — B6 and B5 checked again: done** (v2.4.1 – v2.4.8; `CHANGES.md` v2.4; its queue and the user's answers word for word in
   `docs/history/handoff_v2.4.md`).  Since then (v2.5.2 / v2.5.3): B5's column wraps, block walls, the channels' casings and the concrete
   in the columns' lips taken out (RULES 122).
3. **v2.5 — B3 (SA-5 rev 5): steel, connections and concrete built (v2.5.1 – v2.5.11); the review begun (v2.5.12).**
   **The rest of the B3 review: done in v2.6.1** (`docs/readings/b3_review_v2.5.md` §v2.6.1), with B4's shafts and its (+6") floor.
   **B2 now, in this order (the user, v2.6): steel -> connections -> concrete**, each checked before the next; sources and first
   readings in `docs/readings/b2_sources.md`.  **The user's answers (v2.6.0):** (+4) = 4" above the finished floor; 8B13 at 1003 is
   "110", top at (-6); the 6" pipe post stops where it was built (S-2), but build B2's steel that is called for and shown (SCA-7: 20-A-1's channels
   at 503, 20-A-2's beams at 1003); SCA-8 is later than SA-6: 2602 (-3'-4") at 1001 stays; the nine elevator pits' concrete built
   with the structure (no block walls).
   **Steel: done (v2.6.3); connections: done (v2.6.4, `docs/readings/b2_framing.md`); concrete and the nine pits: done (v2.6.5, `docs/readings/b2_concrete.md`).
   The user's review: done (v2.6.6); the whole level checked (v2.6.7, `docs/readings/b2_audit.md`).  Next: B1 (v2.7).  Its sheets are on the user's computer, folder "2 - Tower A" > WTC 1 - Structural / Architectural and "14 - Structural Drawing Books" (connected read-only in v2.6; ask to connect them again): framing SA-7 rev 5, concrete SCA-9 rev 3 and SCA-10 rev 3, arch. A-A-15 and A-A-16; Book 8's sections for the level are in hand.  The 2'-6" wide 60 deg iron stair up from B2's pump room by 1109 goes in with it (`docs/readings/rails_ladders.md`).**
   The order as the user set it (2026-12-16, "order looks good"): v2.5.1 steel from the strings and Book 5,
   20-A-1 and 20-A-2 (**done**) -> **connections v2.5.4 / v2.5.6 – v2.5.8 (every end); studs: none (Book 5); concrete v2.5.9 (done)** -> v2.5.2 the user's review fixes (**first: B5's column wraps and block walls out, done**; B3's steel review pending) -> v2.5.3 every connection from Book 6 (index WTCI-20 pp9 – 12) and
   20-AB-16 Det. A / B -> v2.5.4 concrete (SCA-5's 5" core, SCA-6's 4 1/2" floor and its 8" / 12" / 18" / 11" bays, Book 8 8-AB4-11.1 –
   11.5, the core pits' slabs 8-AB3-8, **no concrete round any column and no walls but the step walls** (RULES 122, v2.5.2), **the corridor's ramp again at its north end** (as B4's
   A-A-10), the curbs / sills SCA-6 sends to A-A-12) -> v2.5.5 studs (Book 5: none on SA-5's members so far), checks, handoff.
   **The user's answers (2026-12-16):** (1) members with no detail by the pipe shafts: best guess, read whichever copy is clearer;
   (2) a channel's flat side goes against what it is mounted to, trust the Manual; (3) "(+4)" = top of steel at El 274 (the typical
   -4" plus 4": **corrected by the user in v2.6: 4" above the floor, El 274'-4"**); (4) 20-A-1 / Y-Y: other pipe shafts, do what we can; (5) **no concrete wraps the columns**: CMU on all columns
   (architecture); the plenums' insides are parged (with the architecture); (6) the subgrade members drawn for reference (Book 8
   8-AB4-11.6 / 11.7, Tower B, SCB-144, 1308 / 1407): ignored.  Defaults accepted: the core elevator pits' slabs now, their CMU walls with
   the architecture; curbs / sills SCA-6 sends to A-A-12 built as structure.
4. **Next: the structure up to the 9th floor** (the user, 2026-12-16; PROCESS §1): the columns are built to that height; framing and
   concrete floor by floor, each 100% before the next: B3 (v2.5), B2 (v2.6), B1 (v2.8): built -> concourse / Floor 1 (v2.9): built, waits for the review -> Plaza Level / Floor 2 (v2.10): built, reviewed -> Floors 3 - 6 (v2.11): built, waits for the review -> **Floor 7** -> 8 -> 9.
   Every beam's shape from Book 5 and the 1966 Manual; every member placed from its sheet's dimension strings (RULES 111); ask where
   a type, purpose or elevation is uncertain.
5. **Then the architecture, B6 to the 9th floor**, floor by floor (held until then: walls, doors, ceilings, lights, railings; every
   column wrapped in CMU, the user, v2.4.5;
   concrete tied directly to the structure, such as curbs, pads, ramps, is built with the structure, RULES 120).
6. **Then MEP, B6 to the 9th floor:** mechanical equipment system by system; plumbing lines (FSP, sprinkler, domestic water /
   sanitary); electrical equipment (panels, conduits, transformers, MCCs).  Each its own timeline and process when reached.
7. **Then the next band** in the same order; Tower B after.

### Open questions (asked, not yet answered)

- **The later plans of the subgrade, answered (the user, 2026-12-29):** (1) B6's northeast "room" is the wire fence that is built; the door in the east wall and the wall across the core's corridor were asked with it and are not built.  (2) WTC-177's four risers through B4: **not to be built**.  (3) B4's layouts of about 2001 come later, from the user: nothing before that.
- **B4's MEP, answered (the user, 2026-12-29) but for (2):** (1) shaft S7-13's south end after the mechanical sheet, M-A-9 rev 7 (some 4' further south than A-A-10's N 39'-6"): built in v2.20.13.  (2) PATH's exhaust 35 x 12 with a 2" LPS at about (99.7, 31.6): not in Tower A's contract, built inside the footprint since v2.20.16; no sheet says from where it comes.  (3) Stairs J-4 and K-1: "no re-entry" and locked, as built.
- **Asked again in full in v2.5.1's report** (the user, 2026-12-16: "remind me when we start up again after the first push"):
- **715's top clip on 3929 (B4, 6-AB1-221 plan, v2.4.8):** the plan writes "3"" and "2 3/4"" by the clip's 2 - 1" bolts, read as 2 3/4" and
  5 3/4" from 605's W face; but the clip is L 6 x 3 1/2 x 3/8 with its 6" leg on the flange, which would leave the outer bolt 1/4" from
  the toe (a 1" bolt wants 1 1/4").  Built at 2" / 5" (v2.3.4's scaled reading) until the user reads the dimension.


- **B5:** settled in v2.4 (above); still open: the stair by 608's angle (40 as the user reads it; drawn steeper).
- **B4 framing:** settled in v2.3: the NE stair's west hanger on "201'-3""; X-X's beams skipped; Book 5's studs built;
  "(+4)" is the top of steel 4" over the floor line (SA-4 section Z-Z); 3916 is at El 264 (Book 5 remark 7, SA-4's 19-AB-912 bubble).
- **B4 connections:** 3915's two
  19-AB-912 supports (nothing to weld to on 3954; 707 draws no schedule angles).  727's 3943 clip and 707's PL 1 1/4 outline as v2.2.20.
- **B4 concrete:** settled in v2.3.3 (the band square round the corners; the elevator lobby beyond the wall is subgrade, not the Tower A
  contract: skipped).
- **B3 concrete (answered v2.5.10):** the south band as drawn; B4's south face stops on the plates east of half way between 345 and 342
  (the refrigeration plant, M-R-3); the (+6") rooms built at B3; the SE bays 8".  B4's (+6") floor built in v2.6.1 (A-A-10); the 601 / 901 shafts stop 7" each side of 2617 / 2719's centre lines (SCA-5's chain "7" | 7"").
- **B3 connections (v2.5.8, answered):** 310A / 436A built after the user's reading (the 900 row: 2721 / 2707 / 2722 on one line,
  `docs/readings/b3_framing.md` §v2.5.8).  Still assumed: 2661 / 2667 (220A, too wide to pass beside 505 / 1005) built with 220's plates
  on the face; the two splices' places (8" past the north-south lines).  The other assumptions of v2.5.6 / v2.5.7 are listed in
  `docs/readings/b3_framing.md` §v2.5.6 / §v2.5.7.
- **B3 review:** 2693 settled in v2.6.1 on "126'-1"" (SCA-5's two openings stand each side of its 8" casing; SA-6 has the same string).
  The deeper connection seats hang below the casings at columns and are left bare (no sheet cases them).
- **B3 (v2.5.1, for the user's review):** 2629's number (not written); "118'-4""'s number (read "3084", no such row: built 2690); 2609 on
  "81'-7 1/2"" (no string); three pit members placed by symmetry and 2690's two unlabelled lines; Y-Y's 3" leg up; 3121's back north;
  5343's cover plate centred (no A).  `docs/readings/b3_framing.md` §Assumed.
- **v2.14, for the user (nothing waits on them; built as recommended):**
  (1) Tower B: 23 members on the plaza side where the column schedule and the beam schedule differ: the beam schedule taken.  (2) Tower B: two sheets give a tree's splice differently: the heavier, B13's, taken.  (3) 257B's seat 752E: two levels: the schedule's taken.
  (4) Tower A: 301A's seat P06D at El 284 stands where the corner channel is, on the sheets themselves: left out.  (5) Two pads by 908 / 1009 at B6: the architect's 1970 plan has them, the 1972 mechanical plan cancelled their unit: left out.
- **Floor 9 (v2.13), for the user's review; ASSUMED or left out** (the full lists: the last sections of `f9_framing.md`, `f9_details.md`, `f9_concrete.md`, `f9_cross_check.md`):
  *Answered (the user, 2026-12-23: "the sleeves can wait"), with the electrical work:* the conduit sleeves of the electric and telephone closets (E-A-16, E-A-83: 10 - 4", 2 - 3", 2 - 1 1/2", 6" ones; no places given).
  *Assumed:* the deck's ribs 6" apart; the closets' slots and 5" x 9" holes by the scan (good to 2"); FE 50's sill (-1 1/2"); the corners' eight pipe sleeves and the two 12" by 705 by the sheets' scale; the studs spread off the header ducts and the cells; a piece of sheet at the core's four corners.  *Left out:* the lobbies' entrance sills, the header ducts and their covers, 20-A-9's sloping angles.
- **Floors 7 and 8, the catwalk (v2.12), for the user's review; ASSUMED or left out:**
  *Floors:* the pipe shaft's grating at El 390'-0", made as B3's; Floor 8's duct pads 6" high; the west side's plumbing bases solid to +0'-8"; the level of three side rooms; the return air fans' bases and the trolley beam not built;
  the setback railing without A-AB-317 A's 1/4" bent plates, on the user's word; a 1" step on Floor 8 where a 9" casing meets an 8" one by 703 (as the strings give); the ramps' feet 2" over the bare slab until the finish.
  *Catwalk:* 5'-0" – 5'-8" under Floor 7's steel, passed crouched; no braces on the core's north walk (none drawn, read three times); the bays of the north loop's inner line read with the south loop's (smudged); the 6[ channels under the stringers; two bays of the south middle walk without room for theirs; the steps' foot by A-A-30 (A-AB-258A of 1969 says 170'-2"); the hanger at 192'-2" an L 3x3x1/4 (thickness assumed).
  *Read in v2.13.5, nothing to correct:* P-A-15, P-A-16, L-A-2, 14, 15, 19, A-AB-201, 209, 210, 212, 258, 259, A-A-33.
- **Floors 3 - 6 (v2.11; approved); ASSUMED:** FE 50's north sill 5 1/2" (its figure not legible) and 1852's studs under it 2" long; the sleeves by 804 as Floor 2's; 12[30.4 of Floor 6 with its back north; the bolts of tube 66 through 1946 / 1952's holes.  All of it: `docs/readings/f3_6_framing.md`, `f3_6_concrete.md`.
- **Floor 2 (v2.10), for the user:** the balcony's railing (A-AB-252), the escalators (A-AB-264) and the revolving doors wait for the architecture ("this is just structural"; the railing "debatable"); their sheets are in the folder (A-A-21's note reads A-AB-250 - 270 (its digits are smeared; v2.10 misread them as 750 - 770, numbers that do not exist)).  The studs of the balcony's edge beams stand 1/2" out of
  the slab, 1" inside the doors (SA-10, Book 5 and SCA-15 together): built so.  What is ASSUMED: `docs/readings/f2_framing.md`, `f2_details.md`, `core_trusses.md`, `f2_concrete.md`, `stairs.md`.
- **B1 concrete (v2.8.3; B1 reviewed, good; what stays assumed):** the (+4) beams bare under a 4 1/2" slab (SCA-9 draws no casing along them); the SE shaft's curb 8" high (its figure is smudged); the corner strips 6" wide
  and the place of the 4" curb by 1103, both scaled.  `docs/readings/b1_concrete.md`.
- **B1's pump platform (v2.8.4; reviewed), assumed:** the isolators' make and shape, the fills under them, the grating's openings over the pump seats, the planks' widths; the frame stands 2" over the
  bare slab of the pump room, whose filler is not built.  `docs/readings/b1_framing.md`.
- **The night (v2.8.9), assumed:** the city's glow (0.06 cd/m2 at the horizon, a third overhead, warm), eight times its light on the site for the city around that is not built; no moon, stars or lamps.
- **B1's joints (v2.8.5; reviewed), assumed:** twelve fills under a shallower beam on a shared seat or splice plate (Book 6 shows shims without a size); 331A's three bolts side by side at 703.
  `docs/readings/b1_framing.md`.
- **B3's 445A splices (v2.8.8): where the user's words and SA-5 part.**  The user: the middle beam's connections "should match the beams above them", "slightly wider than the span between the columns".  SA-5's breaks stand 3'-0"
  from the columns **in the 12WF65's own bay** (measured on 7 of the 8; "3'-0" Typ." at 1007), as B2's and B1's do: the middle beam is 6'-0" shorter than the columns' spacing, not longer.  Built as the sheet and the floors above; told to the user.
- **Bolts left as their details give them (v2.8.8):** B5's 260C (24, 4" flange's own gage), 26.5K on 5914 / 5896 / 5860 / 5878 (16), 508 (4" flanges of 5355 / 5359, .91"); B3's 370A (.66"), 283F, 283I; B1's 254B / C and the few of
  v2.8.5.  445A / 435A / 436A web plates: the thinner web 1/8" off its plate on one side.
- **The iron stair by 1109 is not built** (the user, v2.8.2: "the little stair down to the pump room on b1/b2 was removed. ignore that opening"): not the stair of A-A-14 / A-A-16, nor its well "183'-2"" to
  "176'-2"" in B1's slab, nor the curbs round it; the slab runs through.
- **B1 steel (v2.8, told to the user, not answered):** the 5332s by 201 - 212 on SA-7's 6'-3" (SCA-10: 6'-1"); 5633 (359, 301) has no row in Book 5: as 5634; 3163 as Book 5's 12WF58 (SA-7: 12WF53);
  detail 464 (3135) has no sheet: as 450; 20-AB-3's beam at "110'-8"" is written "18 I 23.0", a size never rolled: built 18I54.7.  `docs/readings/b1_sources.md`.
- **Others:** the sizes of the erection lugs' stubs at the splices and at the core columns' feet (from photographs, ASSUMED: `columns_below_floor1.md`).  513A, 19-A-926 and 5910 / 5911 were settled by our own reading
  in v2.2.6 (docs/readings/b5_framing.md): change them if a photo or sheet says otherwise.

- **B2 steel (v2.6.3, for the user's review):** four members SA-6 draws 1' - 1'-9" off their own strings (597, 110, an 8B15, a 5332: built on
  the strings); "5645" on 327's line built as 5647; 2629 north of 2643 and 2602's line assumed; the dashed "178'-9"" by 1107 unexplained.
  `docs/readings/b2_framing.md`.
- **B2 connections (v2.6.4, for the user's review):** 2602's hanger is detail 514, which Book 6 does not have (built as 510C); 111E's seat is scheduled only 4" wide
  under a 12WF72; 3120 meets 372A's plate on 703.
- **B2 / B3, left as assumed (v2.6.7):** `docs/readings/b2_audit.md` §Left as assumed (the 16 / 17 grating's beam size, the small A.C. shaft's south edge, the NW corner's 6" strip, four members on
  their strings though drawn off).  No better scans of A-A-12 exist (the user); the one in hand reads.

### Standing items

4. **The light, toward "instant"** (the user, v2.2.11: no baking): v2.7.2 settled the traced light (settle measured, batches by GPU time); v2.7.3 took it out of the
   browser build.  v2.7.4: in Unreal the light is real time (Lumen, no baking), the sun moving every frame at 187 fps (§7 item 0); v2.7.5: Unreal is the engine; v2.7.11: in the packaged game the sun turning every frame at 277 fps (Epic).
5. **Standing items carried from v2.1:** the slurry wall's raised parts; the cover photo (the menu's still is a v2.x lit render).  Browser QA: `python qa/run.py`, 16 checks all ok on v2.8.8.

---

## 8. Log

Entries 000 – v2.2.21 are in `docs/history/handoff_v2.0-v2.2.md` §8; v2.3.1 – v2.3.8 in `docs/history/handoff_v2.3.md`; v2.4.1 – v2.4.8 in
`docs/history/handoff_v2.4.md`; v2.15 – v2.19 `handoff_v2.15-v2.19.md`; v2.20 `handoff_v2.20.md`; v2.21 `handoff_v2.21.md`; v2.22 `handoff_v2.22.md`; v2.5 – v2.12 `handoff_v2.5.md` … `handoff_v2.14.md` there (v2.8 and v2.9 whole, v2.10 whole, v2.11.0 – v2.11.5, v2.12 and v2.13.0 – v2.13.8a whole) (v2.7's §7 item 0 and v2.8's §7 entry as they stood with them).

- **v2.23.4 (2027-01-02): B1's walls, doors, ceilings, signs, spray, ducts, pipes, pumps and sprinklers (rounds 23.1 to 23.4 in one commit; the whole suite passes, 21 checks and a new one).**
  - *Architecture* (`b1_walls.py`, `b1_paint.py`, `b1_board.py`, `b1_ceiling.py`; `b1_walls.ts`, `b1_ceiling.ts`, `b1_fittings.ts`; readings `b1_architecture.md`): every wall by strings and thicknesses, scaled ones marked; 62 doors; white glazed block with rounded corners, the black board 12" high with its middle 3'-0" up; face brick and five openings at the loading platform; roll-up doors, the revolving door, the letter box; acoustic tile ceilings, metal pan, smooth white only before Freight Elevator 5; 2" cement fill in the lowered slabs.
  - *Signs and spray* (`b1_signs.ts`, `b6_spray.ts`): 32 signs, the exit lights, the steel over B1 sprayed.  No railing and no grating is drawn on B1's sheets beyond what stands.
  - *Mechanical* (`b1_ducts.py`, `b1_pipes.py`, `b1_fans.ts`; `b1_mep.md`): all ducts with their registers, the garage's fresh air unit VS SL-1 in the fan room, chilled water, steam and condensate.
  - *Plumbing and sprinklers* (`b1_plumb.py`, 196 pipes; `b1_pumps.ts`, `b1_sanitary.ts`, `b1_sprink.ts`): the main pump room (four house pumps, the fire, sprinkler and jockey pumps, three hot water heaters, meter, backflow preventer), the two toilets, risers A and B, riser "C" of 1977.
  - *New helper:* `edge_fit.py`: the floor's concrete over the walls, each piece once and clear of the steel; called at the end of `b1_walls.py`.  After any change of the walls `b1_paint.py` has to run, or the site does not build.
  - *Counted:* one piece of steel left without spray (beam 2566's web at a slab's edge).  *Not done in these rounds:* pictures looked at place by place (23.8), B1 in the game (23.9).
  - *Found by the page's test:* the page could not enter B1 (risers IS S7-20 and S7-25 had no place in `systems.ts`): given one; a 22nd check of the suite (section `data`) asks it of every piece.  *To look at in 23.8:* the spandrels' bare red inner faces over SS-PA's north wall.
  - *Begun:* the electrical places and wires (`b1_elec_place.ts`, `b1_wires.ts` and their data): not built into the model yet.  Trap: "maintenance storage" on A-A-16 is the large room west and north-west of the core (E-A-7: "unassigned space #2"); "unassigned #1" is the commissary; the room at E 179 - 194, N 85 - 102 is Corridor #2.
- **v2.23.0 (2027-01-01): B1's structure reviewed again before its walls, its readings filed.**
  - *The user's order, said again:* "Structural review and confirmation, Architectural, Mechanical, Plumbing, Electrical, Elevator."
  - *The structure* (`docs/readings/b1_audit.md`): steel over SA-7, concrete over SCA-9 and SCA-10, 584 ends, 4,772 bolts, overlaps, floating steel: it holds.  Right now: SS-PA's two doorway curbs, electric closet C's curb (new), two feeders of B2 into the shaft behind it.
  - *Corrected on the way:* LPCSL1A to 5A hang on F-LCAL-6; SS-PA's five 13.8 kV conduits from west to east PF-P9 (spare), P4, P3, P2, P1 (both E-A-72 rev 1).
  - *Filed:* `b1_plan.md`, `b1_architecture.md`, `b1_mep.md`, `b1_sspa.md`, `b1_audit.md`; RULES 241 (the tower's own sheets first) and 242 (then the later dated one).
  - *Trap:* `fe5_data.py` runs after `b1_concrete.py` (it cuts Freight Elevator 5's hoistway).  `ONLY=B1` makes the steel checks a matter of seconds.
- **v2.22.12 (2027-01-01): the game with the 35 corrections: built, tested, packaged; the log of v2.22 moved to `docs/history/handoff_v2.22.md`.**
  - *The build:* 4,555 of 11,067 blocks changed: 39 minutes; `figure light` once, for the materials that show the own figure in mirrors.  After the user's look: 572 of 11,109 blocks: 22 minutes.
  - *The user's look at it (2027-01-01): "Like half the work is still missing."  Right: several corrections had been true at the place on the picture, not everywhere.  Each now has a counter over B6 to B2 (RULES 236); every count is in `docs/history/list_2027-01-01.md`:*
    - **Fixtures on their own pipes:** 68 fixtures, 166 joints (`sanitary.ts` `jointsOf`, `fixture_check.ts`, in the suite's `data` section); B2's closets wall-hung, two chases 1'-0" deep as P-A-7 draws them, 130 new pipes (`rough()` in `b2_plumb.py`; `inblock` in `b6_pipes.ts`).
    - **Lines to every electrical device:** 1,479 lights, signs, switches, receptacles, stations, speakers, detectors, panels and landing devices of B6 to B2: 591 had none, now none is without (`fed_check.ts`, the suite's section `wired`; it follows each line from end to end to a source of the right kind).  251 new lines, 7,500 ft, 121 boxes in the slabs (`device_ways.ts`, tools and building; `closed_space.ts`: hoistways, door swings and stairs are closed to them); circuits and panels off E-A-2 to E-A-6, E-A-98, M-A-150, WTC-861.082; the ways ASSUMED (`docs/readings/device_wiring.md`).
    - **Ceilings of B2, B3, B4:** 54 openings closed, six lights that hung under the grid set into it; `ceil_dump.ts` with `ceil_check.py` finds any opening that holds 1/16".
    - **Bare steel:** B3 and B4, and column 903's side in shaft 7 (`b6_spray.ts`: lists seen2, seen3, seen4; `seen_steel.ts` also tells from where a piece is seen).
    - **Riser clamps:** five in fitted openings gone (`mep.ts` `fitted`).  **Layers too thin for the game:** `thin_scan.ts` with CULL= runs in minutes: F.E. 5's read-outs, "Big Blue"'s surrounds, speakers' holes, washroom plates, extinguishers' labels.
    - **"Big Blue":** read against the film once more: green momentary buttons, white and blue indicators, a fourth kind found (dark blue over cream over red, four of them, nobody knows what for), SMOKE PURGE runs B6's fans to throw smoke out, lines to both motor control centers, lettering in Gorton.  The leaves of 1 WTC and 2 WTC differ: compare each with its own film frame (18:38:49 is 1 WTC, 18:39:16 is 2 WTC).
    - **F.E. 5's gate:** stays (the user: "i see it now. the 3 evenly spaced posts with the fencing"), its mesh lighter.
  - *Found by the page's test against the export:* the water of taps and flush valves (98 streams) stood under "Other Equipment" in the game: now with the domestic water (`tools/unreal/export.ts`, `vents`).
  - *New test:* `trial.py` `board` ("Big Blue": STOP and START at the real fan, a unit not built, no current, the purge key in smoke, a leaf open): `WTC_ONLY=board python unreal/run.py trial`.
  - *The doors' test remembers* (the user: "why do you test EVERY door so many times? ... a waste"): `door_memory.py`: new or changed doors, locks and valves and one of each kind, minutes instead of 50; `WTC_ALL=1` for every one; RULES 240.  A test's script that breaks off at its start now closes its window (`startup/init_unreal.py`).
  - *Tests in the game:* `trial` 48 of 48 (two of `board`'s were one aim of a few mm: it aims again now, as the buttons' step does), `plant` 323, `lift` 77, `walk` 97, `menu` 91, `lan` host 15 and visitor 22, `doors` 468 of 468 (404 in a full run, the last 64 and 18 samples with the memory); `clock` 37 and `figures` 38 on the build before; the user's eleven places looked at (`look`).  The offline suite: 21 checks; the page's: 24, 12, 59, 20, 25.
  - *Not in the page's list of systems, as always:* "Windows & Louvers" and the elevators not on the floor one stands on.
- **v2.22.11 (2027-01-01): the user's 35 corrections on v2.22.10, and dustproof floors; item by item with answers: `docs/history/list_2027-01-01.md`; rules 225 - 235.**
  - *New in the model:* `webs.ts` (+ `tools/plans/webs.py`, `webs.json`: every web on B2 - B4 looked at by itself), `lobby_reveal.ts`, `dustproof.ts`, `primary_feeders.ts` (+ `.py`), home runs (`tools/plans/home_runs.py`, `home_runs.json`, drawn by `level_elec.ts`), `fe5_unit.ts`, `big_blue.ts` from the ground up, `tools/plans/fa_ways.ts`.
  - *New in the game:* `WTCBoard` ("Big Blue"'s 960 controls and 51 keys as instances), slide bolts (`Mover.slide`, `lock.latch`), `ByHand` (thumbturns for visitors), the horns' sound round corners, the own figure in mirrors, F.E. 5's valves and its death without power.
  - *How a level's files are made now (order matters):* `LV=3|4 b6_dump.ts <out> LO HI` (2: as before; it leaves out the home runs and F.E. 5's oil line, which open the walls themselves) -> `b4_walls.py` / `b3_walls.py` -> `b3_over_pits.py` -> `b3_paint.py` / `b4_paint.py` -> `b3_pit_ends.py <solids>`;
    ceilings know what lies over them: `b2_ceiling.py <dump> <site.tsv>`, `OVER=<site.tsv> b3_ceiling.py <dump>`, the same for B4 (`site_dump.ts <out.tsv> 263.5 295`); B2: walls, paint, ceiling, pipes, plumbing, ducts, sprinklers, `b2_elec_place.ts`, `site_dump.ts`, `b2_wires.ts` (`KEEP=<old wires>,<old lights>`: only what changed is laid anew),
    last `home_runs.py <site.tsv>` with `ONLY=b2`, `b3`, `b4` one after the other (on a dump with the home runs emptied: they know each other).
  - *Checked:* overlaps of the whole model from 2,649 pairs in the middle of the work to none; the coplanar faces likewise; every one of 1,350 doors through its swing with the closers of A-A-6.

- **What v2.22 teaches whoever builds the next floor** (the rounds themselves: `docs/history/handoff_v2.22.md`):
  - *The order, when walls, pipes, ceilings and lights are all touched:* walls - paint - ceilings - pipes, ducts, sprinklers - ceilings again (they know what lies over them) - lights - wires - home runs - spray - `node tools/scoped.mjs '.'` (10 min) - `tools/plans/door_check.ts` (3 1/2 min): the v2.22.11 entry has the calls.
  - *From the first wall on:* webs clear (`webs.py`, `webs.ts`), what lies under the floor above (`L.under`, `wall_level.py`), closers by A-A-6, every circuit home in the round that lays its lights, every door mark of the schedule against the list of doors built.
  - *Look for the as-installed sheets first:* T-A-A-284 and the SP-J sheets were B2's best sources.  `seen_steel.ts` wants its `TOP` and `TRIED` raised for a new level.  Two views straight up from every standing place: between the ducts is where faults hide.
  - *The page shows one floor at a time* (v2.22.10): a new floor goes into `SETS` and `NEWEST` of `src/page/floors.ts`; pictures of it: `index.html?offscreen&floor=B1`.
  - *The game:* one big job at a time (the suite beside the export used up 95 GB); any change in `build_site.py` is a full rebuild (65 min); a new level's doors alone first (`WTC_ONLY='<words>' python unreal/run.py doors`); after a fault read what the test looks at before touching the model (all 19 of B2's, and both of v2.22.12's, were places to stand); read `Saved/Logs/WTC1.log` for "MaxCulledLightsPerCell".
  - *Small things worked by hand in great number* ("Big Blue"'s 1,011 controls) are instances of one actor (`WTCBoard`), not doors: for SS-PA's relays, lamps and switches the same way is open.
  - *Counters before the user looks* (RULES 236): `fixture_check.ts` (every fixture on its pipes), `fed_check.ts` (every device on its line), `ceil_dump.ts` + `ceil_check.py` (ceilings closed), `seen_steel.ts` (bare steel in view, the level and the two under it), `ends_check.ts 296`, `thin_scan.ts` with CULL= (layers too thin for the game), `door_check.ts` after every laying of conduits.  Add B1 to each one's tables.
- **What v2.21 teaches whoever builds the next floor** (the rounds themselves: `docs/history/handoff_v2.21.md`):
  - *Made for every level from here up* (`tools/plans/`): `wall_level.py`, `level_paint.py`, `level_ceiling.py`, `level_ducts.py`, `sprink_kit.ts`, `elec_place.ts`, `wire_kit.py`, `floor_kit.py`, `site_dump.ts`; `src/building/`: `level_signs.ts`, `level_fittings.ts`, `level_elec.ts`, `b4_sprink.ts` `buildSprink`.
  - **The order:** `b3_walls.py` (on a fresh `b6_dump.ts` 272 286), `b3_paint.py`, `b3_pipes.py`, `b3_ceiling.py`, `b3_sprink.ts`, `b3_elec_place.ts`, `b3_wires.py`, `b3_floor.py`; after a change, all that follow.
  - *The tests in a frozen copy:* the tree copied, built and tested apart (15 minutes), so the next round is written meanwhile; what is committed is what was tested.  `node tools/scoped.mjs '<regex of tags>' [nofaces]` for what a round touched.
  - *What only looking found:* pictures from a standing place in every 22 ft square, all round and up (576 in a minute, four browsers), laid against the last ones; a count of rays to steel without a coat; skins of block before concrete (`cast_skins`); sky seen through a gap.
  - *Traps:* a new elevator wants its kind in `src/world/systems.ts`; a register snaps to its duct's middle (7th value: off it); walls dumped with the ceiling in place are cut round its tiles; a changed material or build script rebuilds every block in Unreal (55 minutes, else 4).
- **What earlier rounds of v2.20 teach whoever builds the next floor** (the rounds themselves: `docs/history/handoff_v2.20.md`):
  - *Water is one field* (`src/world/water.ts`, the same rules in the game's `WTCField.cpp`: **change both; `qa/water_field.ts` tries them in seconds**).  The page has no water, spray or things in the hand (RULES 215).
  - **The order the files of a level are made in:** `b4_concrete.py` - (empty `shaft_fill.json`) `b6_dump.ts` 262 276 - `b4_walls.py` - `b4_paint.py` - `b6_dump.ts` ALL=1 240 276 - `web_clear.py` - `shaft_fill.py` - `b4_ceiling.py` - `web_block.py`; then `b4_sprink.ts` (it does not look at the lights' conduits), `mep_check.ts` (the dump), `b4_wires.py`, `b4_floor.py`.
  - *A mesh's name* has letters, figures, _ and - alone (the export stops at any other).  *A check for good:* every switch, button and starter has something on it (`qa/checks.ts`).
  - *One check for what was touched:* `ONLY=<regex> SEC=overlap` with `qa/checks.ts` bundled by esbuild: a minute and a half instead of the whole suite's five.
  - ***Do not end a game's test run from outside*** (a time limit) while it is healthy: on 2026-12-29 such a process hung in Windows, and the next one froze as it closed.  A process of one's own that is stuck may be ended by force (the user, 2026-12-30).
