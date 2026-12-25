# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (**public**, seen v2.10.8: its page opens without signing in, though it was meant to be private: nothing goes in that may not be handed on; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.15.16 (2026-12-24; conversation v2.15, B6 and B5, the architecture: in Unreal, the lamps lit).  Tower A's structure stands to **Floor 9, El 414**; the game to share is v2.14.13 (in the user's Builds folder).  **Next: v2.15.17, the benchmark (ask first), changelog, package; the user's further fixes ("there will be a number of other fixes"), then Unreal (the rounds as they stand now: §7, "The rounds from here").**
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
- **Build:** esbuild → **one self-contained HTML file** (`npm run build` → `dist/wtc_v<version>.html` and `release/WTC1.html`, 14.1 MB with the cover; the site's hidden faces are worked
  out at build time, `tools/bake_cull.ts`, about a minute when the world changed).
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
  - **The benchmark on the real card:** `python qa/bench.py <label>` (v2.7.1): a visible Chrome window, the site at default settings, 5 s held still (20 while the light started, to v2.7.2), the six stops; writes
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
src/main.ts            boot, loading the site, frame loop, HUD, benchmark, photo, QA hook (window.__WTC)
src/core/              units (y = El - 302, feet-inches), small vector maths, colour temperature
src/world/             world.ts (solids, emitters, live changes), cutgeom.ts (cut solids), cull.ts (hidden faces), terrain.ts (strata +
                       excavations), sky.ts (sun + sky)
src/gen/               generators: fixture.ts, door.ts
src/render/            dev_view.ts (the viewer's view: meshes by layer and block, edges), plain_colour.ts (its colours, shared with the Unreal export, v2.7.9), face_poly.ts (a face's polygon), photo.ts (P)
                       (v2.7.3: src/light/, materials, textures, the lit mesher and the sun's cascades are at the tag v2.7.2)
src/engine/            player.ts (walk / god, collisions, use), input.ts (keys, mouse, touch)
src/ui/                menu.ts (main / pause menus, options: layers, audio, controls), settings.ts (saved settings, the layer rules), diag.ts, sound.ts (plays them), synth.ts (the sounds, made in code; shared with the Unreal export, v2.7.9)
src/scenes/            site.ts (the WTC site)  (lab.ts, the ENGINE TEST LAB, at the tag v2.7.2)
qa/                    checks.ts (offline), harness.py, run.py + menu_check.py (browser), bench.py (benchmark), out/ (pictures, not committed)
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

**THE PLAN (the user, 2026-12-23), after weighing "keep going up" against "go back": v2.14 is the list below; then "we'll go back to B6".**  From v2.15 the band B6 - Floor 8 gets, one after the other: architecture level by level (the elevators' shafts and entrances with their walls), the elevators, MEP, the fire alarm; then structure from Floor 10 to 46; then the same again (`PROCESS.md` §1).
   Kept for Floor 10's day: SA-18 and SA-19 (framing, Floors 10 and 11) are in no folder of the user's; titles only, not read: SA-20 rev 3 (framing, 12 - 16), SCA-23 rev 3 (the floor, 10 - 40), SCA-24 rev 3 (the core, 10 - 16), A-A-38 / 39, Book 7, SAB-158 (deck, 19 - 40); `2b - Television Antenna` is empty.

**v2.14, "End of Section Revisions, Changes, Updates" (the user's PDF, 2026-12-23): 22 items: done, looked at by the user** (v2.14.0 – v2.14.13; `CHANGES.md` v2.14; the user's words item by item, their answers and every round word for word: `docs/history/handoff_v2.14.md`; the sheets and causes: `docs/readings/v2.14_sources.md`).
   - New in the model: `src/building/louvres.ts`, `b6_pads.ts`, `plaza_seats.ts`, `wall_seats.ts`, `wall_welds.ts`, `wall_corners.ts`; `tools/plans/b6_pads.py`, `welds_b.py`; readings `louvre_walls.md`, `b6_pads.md`, `perimeter_seats.md`, `wall_column_seats.md`, `towerb_core.md`.
   - New in the game (`unreal/WTC1/Source/WTC1`): `WTCLan` (L), the flashlight (F), the running day (Options, Controls), the dim eye (`WTCSite`), Framing and Concrete apart, True-Color.
   - **Left for the architecture (the user's answers):** the concourse's west entrance: the doors and the glass vestibule, on both sides automatic - revolving - double - CENTRE COLUMN - double - revolving - automatic; by bays, north to south: 436 - 439, 433 - 436, 430 - 433, column 430, 427 - 430, 424 - 427, 421 - 424 (the floor's openings are right for it).  The louvres' soffit, end doors and corner pieces.
   - **The user has no copies of the missing sheets** ("if you can't get it then chances are i do not have a copy"): the nearest detail on file, marked ASSUMED.
   - **The optimization (item 1), measured (`docs/bench/v2.14.12_unreal_rtx5080.txt`): the frame rate is the same as before** (99 – 133 fps at 1440p, 162 – 201 at 1600 x 900; -3 to +2%) with all of v2.14 built in; the graphics memory 6.25 GB for 7.2.  The triangles are not what a frame costs: at 1440p it is the bounced light's rays, the upscaling, the shadows, each by the pixel.
     Five of eight stops are under the 120 fps baseline at 1440p.  What could move it is quality against speed (the bounced light's or the resolution's level at Epic): the user's choice, not begun.

**v2.15, begun: B6 and B5, the architecture (THE PLAN above); v2.15.0, the reading, is done.  The user's rounds, word for word (2026-12-23):**
   > Wtc_v2.15.0 – B6 and B5 Architectural Build
   > 1. v2.15.0 - Read documentation, ask questions, request other references, prepare engines, etc.
   > 2. V2.15.1 - Begin B6 base walls, doors, masonry openings, windows & louvers, elevator shaft openings, finish floor and ceiling (if applicable), extra concrete & curbs, pads & pump bases
   > 3. V2.15.2 - Lighting fixtures (Locked on until electrical system implemented) & Signage (where applicable)
   > 4. V2.15.3 - Elevator hardware - doors, frames / tracks, pit components (if applicable to floor).  1. Call buttons, indicator lights, additional signage, to be added during elevator updates later)
   > 5. V2.15.4 - Painting, Finishes, and additional details. (fences/gates, stand-pipe boxes / racks, missing ladders, grating, railings, curbs, etc)
   > 6. V2.15.5 - Review - double check construction for random gaps, inverted corners, poorly applied textures, lighting glitches, stray geometry, etc.
   > 7. V2.15.6 - Unreal Building, Benchmarking & QA Testing, Changelogging, Final Review, Repackage release file.
   >
   > Each minor round is sent to the git-site, while only at the end of each major round is the build sent to unreal to be updated and packaged.
   **The rounds from here (2026-12-24; the walls took v2.15.1, .3, .4, .5 and the audit .6, the page's colours .2; the order is the user's own):**
   > v2.15.7 lights (E-A-2, E-A-3: 184 fixtures read) and signs; v2.15.8 F.E. 50: entrance, doors, frame, lantern, sill, rails, pit; v2.15.9 paint (MER walls yellow); v2.15.10 sprayed fireproofing; v2.15.11 standpipes and hose racks, gates, missing ladders, gratings, rails; v2.15.12 review; v2.15.13 Unreal: the doors with their closers, block at 8" x 16", the wall at 45 deg, benchmark, changelog, package.
   **The user's answers to v2.15.0's six questions, word for word (2026-12-23), and what they mean for the work:**
   > 1. (507 - 508: 7'-0" or 8'-6" high) "Lol neither seems right"
   > 2. (B5 electric closet's door, 4'-0" high) "idk what else it even would be so yes follow schedules where you are able"
   > 3. (paint: cream with a black foot, as the generator plant?) "tower MERs are yellow; inside the plenum is parged (smoothed over the bricks face with concrete)"
   > 4. (fixtures: the generator plant's?) "this room is not like the generator plant- reference Tower A's electric plans"
   > 5. (sprayed fireproofing on the diagonals only?) "Uh it would likely cover all exposed steel"
   > 6. (doors out of the tower locked with a label? Stair K-1 gets its walls) "dw abt locking doors"
      1. Looked at again: 8'-6" stands for now. M-A-2 rev 4's triangle 3 has two dampers there, 15'-0" x 5'-0" and 15'-0" x 3'-6" (55,000 + 40,000 cfm), 8'-6" together; sill +2'-2", about 8'-11" free under the beam.  The user (2026-12-24), with M-A-2's note at 507 - 508 cut out: "I see 15' wide by 3'6 high": that is its last line, the VAR. damper; the line above it is the MIN. damper, 5'-0" high.  Wherever M-A-2 has two dampers in one opening their heights add up to A-A-8's (505 - 506: 7'-0" + 1'-0" = 8'-0"; 907 - 908: 3'-0" + 4'-6" = 7'-6"), so 8'-6" is kept, and the user told why.
      2. Built so.  3. Yellow for v2.15.4 (the shade: look for a photograph of a tower MER); the plenum's side is parged (1", built as `parge`): it reads as smooth concrete, not as block; whether the parging also covers the core's walls seen from the plenum is to be checked.
      4. v2.15.2: from Tower A's electrical plans, not the generator plant.  5. v2.15.4: on all exposed steel, not only the bracing.
      6. **No door is locked** (read so; `locked` in `tools/plans/b6_walls.py`'s `door(...)` calls to be emptied); behind the seven outer ones nothing is built: see that nobody falls out of the model there, by something simple.  Stair K-1's walls: to be built (this contract's sheet).
   **Where v2.15.1 stands: done.**  The user's rules for the rest of v2.15 (2026-12-23): **stay inside the tower's footprint** (Stair K-1 is not important yet: its walls are not built); work as well ordered as the structure rounds, **one kind of piece at a time, each checked before the next**; **the level of detail has not changed: door handles, louvres, openings, jambs count as much as the beam connections**; the user's Revit A-A-8 and the CAD `242-Layout_B6` may be loosely looked at, the original sheets supersede; list cleanly what information is missing.
      - **v2.15.3 replaced v2.15.1's walls** (the user: "gut and restart ... I don't want you tracing ANYTHING"; the doors stay): `b6_walls.py` written anew on `block_cut.py`; strings, proofs and what is not settled: the readings, "v2.15.3".  Lights begun, not built: `b6_lights.py`, `b6_light_place.ts` (its hung places want a new run: walls have moved).
      - *Built (v2.15.1):* `b6_dump.ts` -> `b6_walls.py` -> `data/tower_a/b6_walls.json` (3,011 pieces, 16 doors) -> `src/building/b6_walls.ts`; every wall checked against its string and the Revit sheet (table in `docs/readings/b6_b5_architecture.md`).  **The doors: `src/building/door_set.ts`** on `src/gen/kit.ts` (small parts: prisms, turned pieces, bent sheet, screws) and `src/gen/door.ts` (movers: the leaf and the closer's two arms, each a group about a pivot).  No door is locked.
      - *The engine:* a solid takes up to 25 cuts (4 before), so the hidden faces' masks are 32 bit; moving pieces may be cut and turned (`Solid.own`), and what moves together is drawn as one mesh (`Solid.lead`); the body tests only the doors within 9 ft.  New material `satin_chrome`.
      - *Checks of their own:* `tools/plans/door_walk.ts` (16 doors, shut and open, both sides), `tools/plans/door_check.ts` (moving parts, five openings), `b6_pads.py` (no pad on a trench).  `door_check.ts` is in `tools/test.mjs` (14 checks); the floating-steel check leaves the doors out and keeps 60,000 shapes at a time (it had run out of its 8 GB).
      - *Missing information, and the user's answers (2026-12-24):* the door hardware sets, a cleaner A-A-8 (only the user's own draft PDF) and the HVAC pads' shop drawings **do not exist for us: use what there is, do not ask again**.
      - *For v2.15.2:* fixtures off the electrical sheets (E-A-1; "typically single or double tube" fluorescents).  Signs: inside the stairwells after the 106th floor photograph ("the most updated finishes i know of"); elsewhere the typical black signs with white text and braille dots as room labels.
      - *For v2.15.4:* **all** walls facing the MER are painted yellow, no band at the foot.  Sprayed fireproofing in Tower A: the asbestos-containing mineral fibre up to Floor 36 and parts of 37 and 38 (about 20% chrysotile, 60 - 65% mineral wool, gypsum and Portland cement binder); above, and in all of Tower B, the asbestos-free mineral fibre.
      - *Assumed:* the finish floor is the slab as it is, ceilings unfinished; lintels L 5 x 3 1/2 x 5/16 without the upright leg; the hardware's sizes; the outer doors' warp of the floor left out.
      - *Unreal (v2.15.13):* the doors are not made yet: `WTCDoor` must carry `Door.movers` (pivot and yaw by the opening), hinge 0.29" in front of the buck's face; the exporter still writes moving pieces shut, as if fixed.
      - *To know:* `npm run build` takes 4 1/2 minutes when the model changed; run nothing heavy beside it.  A script that opens the page must use `?offscreen` (or press Explore), or it waits at the menu for ever.  The browser checks' three parts (`viewer_checks`, `menu_checks`, `shots` in `qa/run.py`) can run side by side, each with its own server and browser: 3 minutes.  `walk_check.ts` no longer works out the hidden faces: 30 s.
   - At hand for v2.15.0: A-A-8 rev 6, A-A-9 rev 9 (the two levels), A-A-10, A-A-11 rev 9; A-AB-238 (pump bases); M-A-2 rev 4, M-A-3 rev 6 / 7, M-A-4, M-A-5; items 5 and 6 below; `docs/readings/b6_pads.md` (the pads are built; the pump bases that only the mechanical sheets show are not); every column wrapped in CMU (the user, v2.4.5).
   - Critical reading of every sheet, every "see dwg" followed (RULES 148 – 152); the rounds run on without asking to continue (`PROCESS.md` §3).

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
   `run.py look <views.json>` pictures from given points with the eye's exposure there (v2.7.12; a view can have its "time", v2.8.9), `run.py clock` the clock (v2.8.9; 37 checks), `run.py lan` two games on this computer, a host and its visitor (v2.14.11: 20 checks).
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
`docs/history/handoff_v2.4.md`; v2.5 – v2.12 `handoff_v2.5.md` … `handoff_v2.14.md` there (v2.8 and v2.9 whole, v2.10 whole, v2.11.0 – v2.11.5, v2.12 and v2.13.0 – v2.13.8a whole) (v2.7's §7 item 0 and v2.8's §7 entry as they stood with them).

- **v2.15.0 (2026-12-23): the reading for B6 and B5's architecture.**  Seventeen sheets of five disciplines, each opening on A-A-8 against the dampers of M-A-2, each door mark, finish, light, standpipe and F.E. 50's entrance and pit: `docs/readings/b6_b5_architecture.md`.  Nothing in the model changed.  Six questions asked, each with a recommendation; without an answer the work goes on with it.  Still to read: M-A-4 / M-A-5's sections, the sills, the marks with (?).
- **v2.14.13 (2026-12-23): two last fixes from the user's look round.**
  - *"missing 2 pads in b6 MER on southwest side":* right: VS-S5-10's and VS-S5-11's (A-A-8), and a quarter of VS-S5-9's beside them.  They were read off the sheet but cut away whole: a pad is cut round what stands in it by upright boxes, and the slanted slurry wall's box lies over that corner.  Now the solid's own footprint is asked first (`over`, `src/building/b6_pads.ts`), and a pad that loses more than 15% stops the build.  All pads of both towers measured against their outlines: whole.  (v2.14.9's "23 pads" counted names, not concrete.)
  - *"weird spots on underside of 9th floor where the corrugated metal is wide":* the width is the drawings': 7-AB5-4: one flat 16 ga. plate under the power and the telephone raceway side by side (3 5/8" and 5 5/8").  Wrong was the metal's look on it: its grain ran across the plate instead of along it, as blotches (`slab_`, `src/building/deck.ts`: the plate has the sheets' axes now).
  - Checks: offline 13 of 13, browser 17 of 17, `walk` 76 of 76, the packaged game's smoke check; both places looked at in the game.  The game: `WTC1_v2.14.13.zip` in the Builds folder.
- **v2.14.12 (2026-12-23): the full checks, the benchmark, the game to share, the hand-off (item 6).**  No change to the model.
  - Checks: offline 13 of 13 (v2.14.9, the model's last change), browser 17 of 17; in Unreal `clock` 37, `walk` 76, `menu` 75, `lan` 20, all ok; the packaged game's smoke check; two packaged copies on one computer, host and visitor (`-wtclan=host`, `-wtclan=127.0.0.1`): in within 2 s.
  - *Found by that last one and mended:* a new install stands still some 23 s in its first frames (its shaders), and the visitor's 12 s limit ran out meanwhile: only the time the game runs is counted now, and the first connection may take 150 s.
  - The benchmark: see §7, first entry.
  - The game: `WTC/10 - ExperienceWTC/Builds/WTC1_v2.14.12.zip` (879 MB; v2.13.8's left beside it).
  - **Not tried:** the LAN between two computers (Windows' question on the host's, the code across a real network).
- **v2.11.6 (2026-12-22): Floors 3 - 6 closed: the full QA, the benchmark, Floor 7's sheets looked over.**  No change to the model.  Unreal project built anew from it: walk 62 of 62, menu 71 of 71, clock 32 of 32; `qa/run.py` 16 of 16; bolts (23,197 on the four floors, every one through two plies) and beam ends (1,280, 0 to look at) once more on the final data.
  *Benchmark* (`docs/bench/v2.11.6_unreal_rtx5080.txt`): Epic 173 - 207 fps at 1600 x 900, 106 - 137 at 2560 x 1440, about as v2.10.11; GPU memory + 0.2 GB.  **No stop is inside Floors 3 - 6:** add one with the next floor.  `run.py` has no option for the window's size: the 1440p run changed `run.GAME` from outside.
  *Not done:* the game was not packaged again (the one to share is v2.10.11's).  `release/WTC1.html` is 31.7 MB, over the 30 MB that can be sent to a phone.
  *Next:* `docs/readings/f7_sources.md` (Floor 7, looked over at reduced size: nothing in it is to be built from).  SA-15 settles one assumption: the girders over the braces are 16WF50.  Rule 146 is new.  To know: `bolt_check.ts` takes its floor from `RX="^str:f3:"` and `ONLY=F2,F3`; given as an argument it checks 0 bolts and looks clean.
- **v2.15.1, first part (2026-12-23): B6's walls, openings and doors, and B5's rooms and shafts; pushed unfinished because the user changed conversations.**  What stands, what fails, what is left: §7, "Where v2.15.1 stands".  Checks: `tsc` clean; `tools/test.mjs`: overlap and z-fighting fail, the rest pass; `qa/run.py`: not finished at the push (its result: `qa/out/run_v2151.txt` on the desktop; run it again if that is gone).
- **v2.15.16 (2026-12-24): B6 and B5 lit by their own fixtures in Unreal.**  A rectangular light to each of the 182 emitters (its size, way, lumens and colour from `site.json`; lumens ASSUMED), shadows by MegaLights; the tubes shine as bright as a 40 W T12 is, 6,400 cd/m2 (`build_ways.py` `lamps`, `/Game/Lamps`; also alone: `run.py ways`).  All of them go with the Options' Electrical system (`WTCSite::SetLamps`), out in the True-Color view.  *Cost:* the lamps' own light and shadows under 1 ms; working them out at every bounced ray's end 15 ms: that direct light now comes from Lumen's store (`HitLighting.DirectLighting=0`): B6 134 fps, not 44, the same picture, as steady (`docs/bench/v2.15.16_lamps_rtx5080.txt`).  `look.py` tells each view's frame times.  v2.15.16a: packaged (`WTC1_v2.15.16.zip` in the user's Builds folder); its own check (`run.py standalone --smoke`) counts the doors and lamps and opens Stair 3's door: 18, 182 lit, open and shut by its closer.
- **v2.15.15 (2026-12-24): Unreal has v2.15's architecture; its doors work.**  *Doors* (18 leaves): each group that moves as one is a mesh for each of its materials about its own pivot (`export.ts` `doors`, `doorMeshes`: places and turns at 24 steps of the opening, so the closers' arms follow), put in the map shut (`WTCDoorPiece`, `build_site.py`) and carried by `WTCDoor` (`build_ways.py`); E or a click, 1.1 s, a pair together, the closer after 3 s, waiting while anybody is in the way; in a LAN visit the host's doors lead (`AWTCGameState::Opened`).  New test `run.py doors` (each door opened by the body and shut by its closer: 40 of 40); walk 76 of 76, LAN 11 and 13 of 13 with a door shared.  *Textures* (`tools/materials/unreal_scans.py`): block at its true 8" x 16", courses from B6's floor, along the wall at any angle (`cmuUV`), one layer (the second, turned one broke the joints), plain-faced with joints struck 1/8" back in place of the scan's split-face relief; the same under paint, yellow and cream; the sprayed fireproofing.  Door 14 (El 253, north of J-4) opens over the B5 slab outside the tower, not built.
- **v2.15.14 (2026-12-24): the stairs painted and finished (the user: "spruce up the stairs to our normal high quality", "go ahead and paint the stairs too").**  *Paint*, all pan stairs, after the user's two photographs (Permalight, 1994): steel cream (`stair_paint`), treads, risers and landings dark grey (`stair_grey`), handrails and marks in pale luminous paint (`glow_paint`): 2 3/4" along each nosing and down both sides of the tread, an 8" line across each landing from flight to flight.  *Newels:* a cap the post's full width, bevelled.  *Handrails on the walls* (A-AB-205 R, S, U, V): 1 1/4" pipe, 2'-10" over the nosings, 2 1/2" off the wall, both ends turned into it on a round flange, saddles on goosenecks: on the flights whose wall stands (3L 242a, 242b; J-4 242a, 242b, 253a); **the others come with each level's walls** (`WALLED` in `pan_stair.ts`).  *"Emergency EXIT" plate* (`exit_sign.ts`; the user's photograph of B3's) on the outside of the stairs' doors, on the leaf (the user: "def on the door not wall"; the black signs and the lit EXIT boxes stay): Stair 3 and J-4's vestibule at B6, J-4 at B5.  `lettering.ts` has small letters now.
- **v2.15.13 (2026-12-24): the lights, after the user's photographs and their word that some hung over the roof they belong under.**  *The hung fixture:* round-shouldered wings either side of the ballast's housing, their ends open and 1 1/4" past it (two photographs); *in the stairs:* no wings, two lamps on the channel ("just the dual bulbs"); on walls: as they were ("as you have them").  *Places:* all 184 laid over E-A-2 and E-A-3 again, none missing, none over.  **14 of B6's had come out above the roof or the corridor's ceiling** (the placer tried 10'-0" first and never asked what lay between): now under the first ceiling over the floor they light, 7 ft clear (6'-5" under the west strip's roof, El 249.5: all there is).  B5's over the lower roofs: 10'-0" over the floor that is really there (E-A-3), no longer against B4's slab.  Fixtures keep clear of each other.
- **v2.15.12 (2026-12-24): the full review of B6 and B5.**  New check `tools/plans/b6_look.ts`: rays from 211 standing points in the room, the stairs, the vestibules, the corridor and F.E. 50's shaft (6.3 million), listing what is met first and is not as it should be: another space's colour, bare block, steel without its coat, a gap to the outside.  Put right: (1) the slot before a flange or a plate seen on its edge in a wall, back from the face, was left open and showed as a dark line (Stair J-4's south wall under B4): pointed now (`block_cut.py` `joints`, + 527 pieces; the block itself as it was); (2) a wall that goes up through B5's floor from one space into another had one colour (yellow strip in Stair J-4's vestibule at B5): cut within the floor; (3) a yellow strip in F.E. 50's shaft and bare last inches under B4's slab.  *Seen and left:* column 201's seat angle (1-AB3-51, P02C) stands 1" out of the 3" block at El 252: as drawn.  No gap found.  **After a change to the walls: `b6_dump.ts` -> `b6_walls.py` -> `b6_paint.json` emptied to the new counts -> `b6_paint.ts` -> `b6_spray.ts` -> `b6_look.ts`.**
- **v2.15.11 (2026-12-24): five hose stations** (`src/building/hose_station.ts`): by 1101, 509 and 1206 (P-A-2, A-A-8), Stair J-4 at B6 and at B5 (P-A-3, A-A-18); Stair K-1's stands outside the tower.  After P-A-68's "typical hose station": 4" pipe, tee, 2 1/2" angle valve 5'-6" over the floor (the detail: 5'-0" to 6'-0"), 2 1/2" x 1 1/2" adapter, rack, 125 ft of 1 1/2" hose folded flat over 28 pins, nozzle.  Places beside the columns scaled off P-A-2 (no strings).  *ASSUMED:* makes, red paint, clamps, the cap under the tee, the main's height (El 258.75).  **The mains under B4 (P-A-3) and the risers SL-1, SL-2 come with the piping: a capped stub ends each pipe.**  *Rails, ladders, iron stairs:* all that A-A-8 and A-A-9 call for is there (v2.6.8, `rails_ladders.md`; the pit's ladder v2.15.8); **no gate is on any sheet read, none built.**
- **v2.15.10 (2026-12-24): sprayed fireproofing on the bare steel of B6 and B5**: 1/2" on the beams, their connections, struts, posts and hangers (NIST NCSTAR 1, ch. 5.6: the Port Authority's instruction of October 1969), 1 3/16" on the diagonal bracing (A-A-18 names the spray, gives no thickness: **ASSUMED** from the heavy columns' figure).  Not on the columns (block round every one), stairs, rails, elevator rails, steel in concrete.  **The steel is not touched:** a solid carries `spray` (`src/world/spray.ts`), the coat is drawn from it in the architectural layer (that layer off: the bare steel, as before), on the faces open to the air only (a face in concrete stays bare, also with the concrete hidden); rules `src/building/b6_spray.ts`; where a face lies against a wall or a slab the coat stops: `tools/plans/b6_spray.ts` -> `b6_spray.json` (**run it when the walls or the steel change**).  Colour and grain after `2MVC-007X`, `6MVC-008X`: `sfrm.webp`, made by our own script.  The bracing's coat ends at B4's slab: B4 and up get theirs with their own rounds.  *Unreal:* meshes `architectural__sfrm__*`, their texture to make.
- **v2.15.9 (2026-12-24): the walls painted, side by side** (one kind of piece a round: the fireproofing and the standpipes have their own now).  Every block face the mechanical room sees is yellow, no band (the user); the stairs, their vestibules and the corridor cream (A-A-4 "masonry, painted"; the colour off `106 Floor Stairs.png`, ASSUMED for these levels).  Bare: the shafts, the closets (A-A-4 "unfinished"), the plenum's parging, all concrete, the openings' jambs.  Which face looks where: `tools/plans/b6_paint.ts` -> `b6_paint.json` (**run it after every run of `b6_walls.py`**, the build stops if the two do not match).  Pieces that run past a cross wall are cut at it (`split`).  A piece can carry a second material on some of its faces: `paint` in `src/world/world.ts` (`faceMat`); the page's painted block: `assets/page/cmu_paint.webp`; the exporter puts painted faces in meshes `cmu_yellow` / `cmu_cream` (**Unreal: their textures to make**).
- **v2.15.8 (2026-12-24): F.E. 50 at B6** (`src/building/fe50.ts`).  *Wall put right:* the shaft's south wall at B6 is 6" block with 2" behind it for the doors (A-A-11's chain closes: N 97'-1", 2", 6", 10'-1 1/2", N 86'-3 1/2"; L-A-14 note C), not 8 1/2" solid on the pit's edge; its corridor face as before, flush with 803's block.  *Entrance* (A-AB-240: sill N, jamb B, head H): saddle on its curb in the slab (cut for it in `foundations.ts`), 7 3/4" frame, lantern box, direction indicator, header, fascias, two leaves parting in the middle, shut.  The lantern box is 6", not 8 1/2": B5's concrete stands at El 250'-0".  *Pit, El 227* (A-A-11, 8-AB4-4.1; L-A-14's 18' is older): tie-down channels in the beam pockets, two buffers, the rung ladder, the car's and the counterweight's rails to B4, the pit's lampholder.  *ASSUMED:* sizes of rails, buffers, channels; hangers, track, call button, the indicator's lenses.  Working doors, car and counterweight: with the elevators.
- **v2.15.7 (2026-12-24): the lights and signs of B6 and B5** (`src/building/b6_lights.ts`, places by `tools/plans/b6_light_place.ts` -> `b6_lights_hung.json`, `b6_signs.json`).  181 of the 184 fixtures of E-A-2 / E-A-3, each on its circuit and with its emitter for Unreal (lumens ASSUMED); no make or tube count on the sheets: two tubes under an open reflector (FD), one on a channel (FE, FH), a lit box over the stairs' doors (X-2), porcelain lampholders (R).  *Waiting:* B5's light over Stair J-4's landing El 258.8 and the bracket at 17.7, 11.9 (B4's walls), the pit's lampholder (F.E. 50).  *Signs:* 14: cream stair plates as `106 Floor Stairs.png`, black room signs with raised white letters and braille (`src/gen/lettering.ts`: letters of convex pieces, 0.07" proud).  No RE-ENTRY panel (nothing says a basement stair had one), none inside the corridor (no wall beside its 5 ft pair).
- **v2.15.6 (2026-12-24): B6's architecture audited** (the user: "one more invasive and comprehensive eval of b6 architectural and then you may move forward automatically again").  Done: the walls' section laid over A-A-8 and A-A-9 (new check `tools/plans/b6_overlay.py`: walls drawn and not built, built and not drawn), 281 pictures from every room on both levels, the slot, foot and step lists read to the end.  *Wrong and put right:* the wall by 1009 stood 10" too far south (a figure misread: 11'-1", not 11'-11"; now N 64'-7" / 63'-7", the roof's edge and its rail with it); Stair J-4's north side was open for 4 1/2 ft at B5; the slots at the pipe posts' anchors, block bits beside the beams' webs at Stair 3 and the A.C. shafts, 803's corner in the shaft, the notches under the columns' block on the plenum's roof.  *Looked at and left:* the plenum's north wall is drawn 2 1/2" - 4 1/2" north of its written 145'-6 1/2"; the openings' edges show their layers (no sheet draws a closure); at 803's corner in the shaft 2 1/2" of beam 5894's connection still shows (El 253.0 - 253.6): its steel is flush with the wall's face, a cover would jut out.
- **v2.15.5 (2026-12-24): the user's twelve pictures of v2.15.4** ("You did much better that time").  *Opening* in the north wall of the bay by 908 closed: its fan was never put there (M-A-4 cancels the unit; its pad was left out in v2.14.9).  *Closers:* asked whether they are known: A-A-6's schedule has a column F.P.S.C. (fireproof, self-closing), dotted for every type on B6 and B5 but C-18; the closer's make is off the photographs.  *Page:* a wall at 45 deg is textured along itself (`dev_view.ts`; Unreal's materials to be looked at for the same).  *Pad* VS-S5-9A-C on strings: south edge N 30'-1 5/8", E 162'-5" to 90'-10".  *Slabs over the three set-in doors* whole, the steel cast in.  *Beam ends* by the A.C. shafts in one plane, the slit at Stair J-4 closed (`cast`, "the ends of the encased beams").  *Grout* round all steel that goes through block (`block_cut.py` `joints`: 11,000 pieces, 1/8" behind the face; ASSUMED).  *Channels* outside the south and east columns: 6-AB2-25 has them bolted to the columns, flat side to the tower, toes out: right as built; the block in their hollow is gone.  *F.E. 50's south wall* in one plane with 803's block (A-A-11 draws it straight; 803's steel reaches to 1/2" behind the string N 96'-7", so the wall is 8 1/2" there, its shaft face on its string: the entrance's frame in v2.15.7 must allow for it).  *Parging* on the plenum's columns (A-A-11's note has a second leader on 803's block; 6b floods the plan to find what stands in the plenum).  *The northwest corner's angled wall* (the user, with their draft): from the inner corner of 101's block to the inner corner of 459's, under the corner strut (A-A-8, A-A-9); it stood on the outer corners.  New check `tools/plans/b6_proud.py`.
- **v2.15.4 (2026-12-24): the concrete out to the walls.**  The user, with eight pictures: "need to finish the walls and fix the slabs that are now messed up"; "expand the concrete slabs to the edges of those walls so they are covered"; "the CMU still needs to come down to that curb/ledge".  `b6_walls.py` 1b (`over`, `cast`) fills the casings and slabs out to every wall's faces before the block is laid, as A-A-9's sections A/9, B/9, C/9 draw it (tag `arch:b5:edge`); the northwest pocket's roof whole, the west strip's roof to the outer wall; the step walls between the roofs moved from `b5_concrete.json` (`walls`, off SCA-2, 4" off) to `b6_walls.py` on their strings; the shafts' walls down on the slab; the wall over the corridor's doors; 704; 509 and 1100 closed over the roof; rails and two iron stairs to the new edges.  **No concrete is moved without the user's word** ("you can't just move concrete beams"): the casings, slabs and F.E. 50's pit stand where they stood, concrete is only added up to the walls.  **No skin of block over a beam** ("you cant just cover it with a sliver of a texture … meet the top of the concrete with the CMU and fill that one sliver with concrete"): what is left of a wythe in front of a beam's or a slab's concrete, under 2 7/8", is concrete as high as that concrete, the block stands on it (`block_cut.py` `CONC`, `FILL`; `b6_skins.py` finds any left: 0).  The spaces under Stairs 3 and J-4 closed under the lower flights' strings too (`under`); the corridor's south door in a single 6" wall; the floor through the door by 151 at El 253.  **Doors with a closer shut by themselves 3 s after they stand open** (the user; `gen/door.ts` `stepDoor`, `CLOSER`; they wait for a body in their way; all but Electric Closet C's C-18): the Unreal `WTCDoor` must do the same.  *Asked:* the pit stands 1.4" south-east of the shaft's block over it (readings, "v2.15.4").  Three open corners closed (the northwest A.C. shaft, the closets' wall over the corridor, the slot at 803's block: `block_cut.py` gave touching obstacles one depth).  New: `tools/plans/b6_bare.py` (wall tops and feet left in the air), `b6_slots.py` (narrow gaps in plan).  A steep stair's climbing line passes the wall it climbs to by `low` (`world.climbs`: only pieces no higher than its top); the walk-through check counts a sill stepped over on its top as over, not through.
- **v2.15.3 (2026-12-24): B6's and B5's walls anew, from the strings alone.**  The user, with six pictures: nothing traced; 3" block round the columns first, the walls round it; no block in steel; the odd shapes at 501, 508, 1001, 1008 gone; the walls with doors between wall columns end at El 253 under concrete, the block over them back at the outer face.  *Why v2.15.1 was wrong and passed:* `qa/embed.ts` let block stand in any steel (13,674 pieces did); figures misread by 1" - 6" had each been "checked against its string" without closing the chain; openings were scaled.  *Now:* every face entered as E(ft, in) / N(ft, in); each chain closed (83'-11", 23'-10 1/2", 18'-7", 11'-1", 10'-3 1/2" ...); the exemption gone but for the anchors; `block_cut.py` cuts each layer round the true shape of what is in its way.  The user's draft A-A-8 (exact lines of a Revit export) was the key to the worn figures.  Checks: all 14 offline, 15 in the browser, every door (16) and way (229) walked.
- **v2.15.2 (2026-12-24): the page's true colours like the exe's unlit view.**  The user: "i cant tell what's what with all these colors being identical": the page showed each texture's mean only, and block, concrete and doors have nearly the same (0.34, 0.33, 0.31).  Now each material has its texture, unlit, laid on the world's axes (one texture array, the layer in the upper four bits of a vertex's edge byte).  The block at its true 8" x 16", a joint on B6's floor: **Unreal still lays it 2.0 m square, courses of 9.8": to be put right there (v2.15's Unreal round).**
- **v2.15.1 (2026-12-24): B6's walls audited, the trenches put right, the doors in full detail.**  *Walls:* every one against its string: two moved (the alcove's west wall 2" east, its neighbours to 608 and 908 1" west), the rest stand.  *Trenches:* the condensate trenches and pits of v2.1.2 had been scaled; now on SCA-1's strings, with their T ends: two pads had seemed to cover them.
  *Doors:* bent-sheet bucks with gaskets, sills and mutes, mortised five-knuckle hinges, mortise locks with strikes, knobs and cylinders, crossbars, closers whose arms follow the leaf, true louvres, labels: about 8,000 pieces, 16 doors.  *B5:* the guard rails end at the block, the closet's 2" curb.  Checks: all 14 offline checks (the doors' own one new), all 16 doors walked shut and open, the B6 ladders and trench covers walked, 15 browser checks.
