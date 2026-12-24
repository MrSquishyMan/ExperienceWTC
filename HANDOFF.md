# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (**public**, seen v2.10.8: its page opens without signing in, though it was meant to be private: nothing goes in that may not be handed on; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.14.11 (2026-12-23; conversation v2.14, the user's list of 22 fixes and changes: §7, first entry: the eye in the dark, the flashlight, the running day, the LAN).  Tower A's structure stands to **Floor 9, El 414** (Floor 9 not yet reviewed), in Unreal and in the game's zip (v2.13.8, also in the user's Builds folder).  **Next: v2.14.12 (the "after" benchmark, the new game into the Builds folder, the hand-off).  After v2.14 back to B6 for the architecture (v2.15 on).**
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
- **The browser build is the true-colour viewer (v2.14.1, every material in its own colour, flat; the plain colours by what a piece is, v2.7.3, stay under `?code`):** three.js r187 `WebGPURenderer`, falling back to WebGL2 by itself; every solid in a flat colour by what it is,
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

**v2.14, "End of Section Revisions, Changes, Updates" (the user's PDF, 2026-12-23): 22 items, their words, and what v2.13 found on each while preparing.**  The sheets for each and the cause of each fault, place by place: `docs/readings/v2.14_sources.md` (v2.14.0).
   1. **Optimization.**  "a. Cull / Occlude objects and geometry when they are not in the field of view.  Instancing is your friend.  Make sure there aren't exuberant amounts of the tower made up with only a few meshes.  b. If a layer completely covers a specific component, then that component may be culled or removed from the build at that time.  For example, when concrete is on, the encased steel doesn't need to be rendered.  But when only framing is on, then it should be rendered.  c. Honestly i don't know all the proper terms and explanations, so do what you know to do that can help performance under this type of umbrella."
      *Found:* exactly that is the case: 718 meshes, but the 14 heaviest (all `structural__steel_primer`) hold 57% of 14.5 M triangles, four of them over 1.1 M each; no instancing at all (1.04 M solids merged into 96 ft blocks by `export.ts`; every bolt's faces stored by themselves); the fallback meshes are as heavy as Nanite's (v2.7.12, for walking and Lumen's rays).  Nanite does cull what is hidden, cluster by cluster.  To beat: `docs/bench/v2.13.7_unreal_rtx5080.txt` (1440p: six of eight stops under 120).
      1b needs item 2 first.  Any edit of `build_site.py` means one full build (25 min); `setup_meshes` may build each mesh two or three times over: look there too.
   2. **Layers.**  "Separate / Split Concrete from Architectural Layer.  a. Concrete Walls, Curbs, Finish Floor Ramps, etc : Remain Architectural.  b. Floor Slabs, Encasements, Certain Walls (Elevator Pits), Foundations, etc : Move to Structural.  c. Split Structural Layer into two visibility toggles: Framing (always on) & Concrete (togglable)."
      *Found:* `src/world/layers.ts` reads the layer off the tag's front ('arch:' = architectural); RULES 77 (concrete that encases is architectural) is overruled by this: rewrite it in that round.  Also the menus (viewer and Unreal), the saved Options, `WTCSite`, the walk with a slab hidden (`site.ts`), the tests.
   3. **Tower A's vertical steel.**  "Comprehensively & Invasively review Tower A vertical steel (perimeter columns, below-grade intermediate columns, and core columns) for any potential missing hand-holes, welds, connections, pre-installed brackets, etc.  [**Ensure this item occurs before item 4 on this list**]"
      *Sheets, all in the folder:* Book 1 (1-A2, 1-AB3), Book 2 (2-A1, 2-AB2), Book 3 (3-A1, 3-AB2), Book 6, Book 10, Book 19; readings `book1_A2_exterior_wall.md`, `upper_to_floor9.md`, `columns_below_floor1.md`.
   4. **Tower B.**  "Update Tower B Steel (Columns Primarily) to match any detailing updates made to Tower A.  a. Steel Brackets, Bowtie Upgrades, Fork Curves, Welds, Bracing & Struts, etc."
      *Tower B's own sheets are there and govern where they differ:* 1-B2 (102), 1-AB3, 2-B1 (13), 2-AB2, 3-B1 (50), 3-B3 (16), 3-AB2.  Its splice schedules (1-B2-7, 8, 2-B1) were never read: no bolts at the trees' splices yet.
   5. "Move the player spawn point to the concourse entrance looking east."  *Found:* `site.ts` `w.spawn` (B6 now).  The benchmark's warm-up and the tests use the spawn as their B6 place: give them that place by itself, so the numbers stay comparable.
   6. "Move shipping file to a Dropbox location to allow for sharing & easy access: `Dropbox/WTC/10 - ExperienceWTC/Builds`."  *Found:* the folder exists, empty.  The user confirmed it (2026-12-23): RULES 143 has this one folder as its exception; no older build is deleted without asking.  About 1 GB a build.
   7. "Add day-night cycle & passage of time."  *Found:* the clock (v2.8.9, `WTCClock`) has the sun and the night for any time but stands still.  No moon or stars.
   8. "Corrugated steel decking at the underside of the 9th floor slab has regularly placed solid faces that span the width of about 2-3 normal corrugations.  Is that intentional?"  *Answered (v2.13.9a): yes:* the power and telephone cells of SA-157 / SCA-21, 7-AB5-4: 92 closed raceways between two deck sheets, for the offices' cables.
   9. **LAN multiplayer.**  "Add LAN-Multiplayer ability.  a. Force visitors game to conform to host game clock & visible layers.  b. (Similar to old WTC82 style) Press L to open LAN menu- If hosting show code & Name, if joining have spot to enter code."
      *Found:* the old one is `legacy/src/95_mp.js` (a name, HOST with a 4-digit code, JOIN; a jointed figure with the name over it; every use sent to the others); the user's three complaints then (`legacy/docs/phase2_wrap_plan.md`): players walked through each other, were not seen on joining, and one player's sitting moved everybody.  Things that act now: the 66 trench covers.  Two copies must be the same version.  A test needs two copies of the game on one computer.
   10. "Correct ALL tube steel & stair railings to have proper texturing, not overly stretched single textures."  *Found:* texture coordinates are laid by `export.ts` `addSolid` along each face's axes; look at the round pipes' and skewed pieces' (`guard_rail.ts`, `pan_stair.ts`, `iron_stair.ts`, `setback_rail.ts`).
   11. "Remove stray trench / pit in Tower 2 sitting between intermediate cols. 1101 and 1102."  *Likely:* a pipe post's pit at (-57.0, -76.3) in `data/tower_b/foundations.json` `pipeposts` (from R-74); look before taking it out.
   12. "FE.50 Pit Iron Ladder [See dwgs: A-A-8, A-A-11]."  (Both in the folder.)
   13. "Check catwalk bracing plates - some are only one sided."
   14. "Catwalk missing bracing / hangers / railings at east and west cross-walk and inner projection on the inner catwalk ring portion."  *Both:* A-AB-271, A-AB-272, A-AB-258A; `f7_8_catwalk.md` (what is listed there as not built was not found on the scan: read those places again first).
   15. "Correct stairwell (A & C) slab intersection with corridor curbs.  a. Currently there is a gap between the two (in theory for a wall but that would have just been filled IRL)."
   16. "Add 7th & 8th Floor MER Level perimeter louver walls.  Do not add corner vestibules or walls yet - ONLY add the louvers & the supports [see A-AB-313 & A-AB-314]."  *Found:* the steel frame (6-AB4) and the posts' bases are built; also A-AB-315 - 317, 322; RULES' base notes: louvres the full height, mullions at 3'-4".
   17. "The side plates of most iron ladders (not goosenecks) stop at the middle of the highest rung.  They should extend up further to exactly halfway between the last rung and the theoretical next rung."  *Found:* `ladder.ts`: the bars and the last rung both end at `k.top`: the bars half a rung's spacing on.
   18. "Review Auto-Exposure settings : currently the dark areas are able to get far brighter than human eyes would naturally adjust to.  a. I know this was intentional, but it needs to be reverted to natural auto-adjustments in preparation for proper lighting elements to be added."  *Found:* `WTCSite.cpp`: `wtc.ExposureMinEV100` 0, night 1.5 further, `wtc.LocalDark` 0.75.  In v2.13.8's pictures under Floor 7 a scene of 0.08 cd/m2 was shown bright (EV100 -1.0).
   19. "Update Plain-Color mode to be True-Color Mode (So options are Lit / True-Color.  a. Currently Plain-Color is just a color-coded version of all the geometry in the game, some is more correct than others.  This should either be a true flat color per geometry, OR true textures applied without the other graphics engines / lighting & shadow components.  Whichever is easier."  *Found:* `plain_colour.ts` (the code colours), `build_plain.py` (`M_Plain`, unlit), `WTCSite`; the menu test reads a colour off a picture.
   20. "Add Concrete Pads at B6/B5 Level Mechanical Room (Similar to 7th Floor)."  *Sheets, all in the folder:* A-A-8, A-A-9 (outlines), M-A-2 rev 4 and M-A-3 rev 7 (Sub-Level 5's MER, lower and upper plan), M-A-4, M-A-5 (sections), A-AB-238 (the pads' details); Tower B's: M-B-2 .. 5, A-B-8, A-B-9 (the item does not say Tower B: ask).
   21. "At the concourse lobby (west side entrance) there are currently two spots for revolving doors and two standard doors.  This is accurate to the original lobby plans.  The design was changed and is as follows if being viewed head-on from outside.  (looking east from outside the building)  a. [window - Automatic Door - Revolving - Double Door -CENTER COL- Double Door - Revolving - Double Door - window]."  *Found:* today only the slab's openings there tell of doors (`f1_concrete.py`, SCA-12).  WTC-861.089 A-1 and A-2 (1996) do not show this wall.  **A sheet or photographs of the later doors: asked of the user.**
   22. "There is a sliver gap at the corner perimeter columns on their side faces without the bowtie connection.  Review this."  (With item 3: 2-AB2-17 .. 22.)

   **The rounds, proposed** (what touches the same files together; what others lean on first):
   | round | items | why there |
   |---|---|---|
   | v2.14.0 **done** | the sheets gathered, the questions answered, every place on the list looked at in the model; 6, first half: v2.13.8's zip in the Builds folder | |
   | v2.14.1 **done** | 2, 19: the layers, True-Color | 1b needs the concrete by itself |
   | v2.14.2 **built; measured before, after still to do** | 1: the optimization, benchmark before and after (ask for a pause) | before items 3, 4 and 16 add steel |
   | v2.14.3 **done** | 5, 10, 11, 12, 15, 17 | small, all geometry |
   | v2.14.4 **done, in v2.14.3** | 13, 14: the catwalk | 13's cause was cured in v2.14.2 |
   | v2.14.5 **done** | 3, 22: Tower A's vertical steel read against every sheet; the finds told to the user | |
   | v2.14.6 **done, in v2.14.5** | 3, 22: the finds built | |
   | v2.14.7 **done, in v2.14.5** | 4: Tower B | after 3 (the user) |
   | v2.14.8 **done, in v2.14.9** | 16: the louvre walls | |
   | v2.14.9 **done** | 20, 21: the pads, the lobby's entrance | |
   | v2.14.10 **done, in v2.14.11** | 18, 7: the eye, the day running | |
   | v2.14.11 **done** | 9: LAN | last of the code: it sends what the others settle (clock, layers) |
   | v2.14.12 | the full QA, Unreal, benchmark, 6: the game into the Dropbox folder, the hand-off to v2.15 | |

   **Answered by the user (2026-12-23; "all your questions / self answers are good to go with how you recommended"):**
   - *21:* the openings and the floor now, the doors and the glass vestibule with the concourse's architecture.  **The order corrected by the user: it is the same on both sides: automatic - revolving - double - CENTRE COLUMN - double - revolving - automatic** (the list above has a double door at the south end: overruled).  By bays, north to south: 436 - 439, 433 - 436, 430 - 433, column 430, 427 - 430, 424 - 427, 421 - 424.
   - *7:* real time, with faster speeds and stop in the Options.  *18:* a flashlight till the fixtures come.  *20:* both towers.
   - *3:* the seats on the perimeter columns' plaza side are built, though the floors they carried are not modelled.  Where their sheet is missing (P01, P03 ..) after the nearest detail on file (P02, P05, P08), marked ASSUMED: the user has no copies ("if you can't get it then chances are i do not have a copy").
   - *11:* only that one pit goes; the other 18 stay for Tower B's posts.  *16:* with the insulated panels behind the inactive louvres; the soffit, end doors and corner pieces later.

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
   against the viewer's numbers, the ways, the grating, the trench covers: 62 checks), `run.py menu` (71), `run.py sound` (what the speakers are given, Windows' own meter: the menus' sounds, silence elsewhere), `run.py bench` (the editor's build), `run.py standalone` (the packaged game);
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
   - **Later (the user, v2.9.6: "we can make a sharable exe / installer later"): a version of the packaged game for other people.**  v2.10.11: a zip of the folder for a friend of theirs, Microsoft's Visual C++ runtime in it; **v2.13.8a: the latest, `unreal/build/WTC1_v2.13.8.zip`** (975 MB; not in git; v2.13.7's and v2.12.8's beside it).  To do still:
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
`docs/history/handoff_v2.4.md`; v2.5 – v2.12 `handoff_v2.5.md` … `handoff_v2.13.md` there (v2.8 and v2.9 whole, v2.10 whole, v2.11.0 – v2.11.5, v2.12 and v2.13.0 – v2.13.8a whole) (v2.7's §7 item 0 and v2.8's §7 entry as they stood with them).

- **v2.14.11 (2026-12-23): the eye in the dark, the flashlight, the running day, the LAN (items 18, 7, 9; the rows v2.14.10 and 11 in one commit).**
  - *18:* a dim place now looks dim.  Before, the exposure brought every place's average to the same grey, so that B2 at 1 - 2 cd/m2 looked like noon.  Now the average is shown the darker the less light there is, by a published measure of it (Krawczyk, Myszkowski, Seidel 2005; `wtc.Dimness`):
    the open day as before, the open basements some 1 1/2 stops darker, the closed pit under FE 50 black, the night by the same rule (its own constant `wtc.DuskEV` is 0 now).  The shadows are no longer lifted (`wtc.LocalDark` 1).  Going into the dark the eye takes its time (`wtc.EyeToDark` 0.6 stops a second; into the light 3).
    **F** is a flashlight (`AWTCCharacter::SetTorch`: 2,500 candela, 20 deg, warm; ASSUMED), until the building's own lights come.
  - *7:* the day runs while one walks: Options, Controls, "Passage of time": Stopped, Real time (the default), 10, 60, 300 times.  It stands still on the menus and while a script holds the body.  At midnight the same day begins again.  The sun's shadows are drawn anew each time it has moved 0.02 deg (about 5 s of the day).  No moon and no stars.
  - *9:* **L** opens the LAN page, from the walk and from the menus (`WTCLan`, `SWTCMenu::LanPage`): one's name; Host shows a code of seven letters and figures and who is here; Join has the place to type it.  Nothing leaves the local network: the code is the host's address in it, and the two games speak directly (Unreal's own network driver, port 7777, UDP).
    A visitor comes in at the start and has the host's clock, its speed, its layers and working systems, and cannot change them; its own are back when it leaves.  The others are plain figures with a name over the head, seen through walls; they walk, crouch and carry their flashlights.  The trenches' covers move in every game.  The host's pause menu does not stop the site for the others.
    When the host stops or the line is gone, the visitor is home on the main menu with a line saying why.  **On the first hosting Windows asks whether the game may use the network: allow it (private networks).**  Both computers need the same version of the game.
  - The trenches' covers look for a place up to 10 ft away (6 before): one lay beside a new pad.
  - Checks in Unreal, on the site as of v2.14.9 (built whole: 1,623 blocks, each in its place): `clock` 37 of 37, `walk` 76 of 76, `menu` 75 of 75, the new `lan` 20 of 20 (two games on one computer; **not tried between two computers**).  Pictures of all that v2.14 built looked at in the game.
- **v2.14.9 (2026-12-23): the louvre walls, the pads at B6, the west entrance's floor (items 16, 20, 21; the rows v2.14.8 and 9 in one commit).**
  - *16:* Floors 7 - 8 of Tower A have their four louvre walls (A-AB-313, 314, 316): 228 mullions at 3'-4", 224 bays of 4" aluminum louvres 16'-7" high, 126 of them with active areas as the four elevations show them, insulated panels behind the rest, covers, sill, head, 460 brackets to the girts.  47,300 solids.  `docs/readings/louvre_walls.md`.
  - *20:* 23 concrete pads in Tower A's lower mechanical room and 19 in Tower B's, outlines off A-A-8 / A-B-8, heights off the sections (10", 8", 4").  `docs/readings/b6_pads.md`.
  - *21:* the concourse's west entrance: the four air slots along the wall between 421 and 439 closed, so that the floor runs whole to all six doorways; the curved openings round the revolving doors were in the right bays already.  The doors and the glass vestibule come with the concourse's architecture (as agreed).
  - *Left out, and why:* the louvres' corner panels, doors, soffit and plenums (the user: later); two pads by 908 / 1009 whose unit the 1972 mechanical sheets took out; bases that only the mechanical sheets show.
  - *ASSUMED:* the blade's metal 0.1", the brackets' 3/8" plate and 5/8" bolt; Tower B's pad heights as Tower A's; the elevations drawn as seen from outside.
  - **Question for the user (nothing waits on it):** (5) the two pads by 908 / 1009: the architect's 1970 plan has them, the 1972 mechanical plan cancelled their unit; recommended: leave them out, as built.
  - Checks: 13 of 13 offline.  Unreal: with the next build.
- **v2.14.5 (2026-12-23): both towers' vertical steel against every sheet, and what was missing on it (items 3, 4, 22; the rows v2.14.5 - 7 in one commit).**
  - *Tower A, what the reading found missing, now built:* the seats, angles and brackets on the perimeter columns' **plaza side** (details P01 - P42, 1-AB3-50 .. 65: 249, and 531 ft of the L 2 x 2 between them; `docs/readings/perimeter_seats.md`, `src/building/plaza_seats.ts`);
    the brackets on the columns' **sides** at El 264 (1-AB3-1, 2: 172; `docs/readings/wall_column_seats.md`, `wall_seats.ts`); details 765 and 769 as 759 (they had "no sheet" before); at El 363 the wall columns' splice welds and lugs; the spandrels' splices A15, A16.  All the other tower-side seats were compared with their sheets: they agree.
  - *Tower B, brought to the same level:* the plaza seats (226, 535 ft of angle), the tower side's (426 at El 253 - 310; Floor 2's and 7's as Tower A's, turned), the side brackets; the perimeter columns' field splices by their own details (1-B2-41 .. 46: welds, lugs, two with a 2" butt plate) and shop splices;
    weld no. 1 of every strut, brace, spandrel and PATH truss by its own schedule (1-B2-10 .. 18, `tools/plans/welds_b.py`), the butt seams, the webs' fillets (`wall_welds.ts`, one routine for both towers); the corner channels turned out with their returns and welds, as the sheets draw them (they were turned in; `wall_corners.ts`, both towers);
    the splices of the panels, spandrels and Floor 9's seats above El 363; the splices of the 47 core columns above Floor 1 and of 704B; the interior columns' splices, 1308B's and 1406B's own details, type 216 as drawn, the bases of the PATH side's 16 columns at El 243.50 (602B; 243.0 before).  `docs/readings/towerb_core.md`.
  - *Left out, and why:* 301A's seat P06D at El 284 (its place is the corner channel's, on the sheets themselves); the stiffeners of Floor 2's girder 842 and everything else that belongs to Tower B's floors (not built); the PATH trusses' welds 2 (to the cover plates).
  - *ASSUMED:* the sheets 1-AB3-19 .. 27, 29 .. 45, 50, 52, 53, 58, 58.1, 60.1, 60.3, 60.6 - 60.8 are missing: the nearest detail of the same kind taken, each marked in its source line; Tower B's beam depths (its sub-grade framing plans are not in the collection); the slide plates' studs 4"; 101A's P07A cut to 10 3/8" clear of the corner channel.
  - **Questions for the user (nothing waits on them):** (1) at 23 places the plaza-side schedule and the beam schedule name different details (list in `perimeter_seats.md`); recommended: keep the beam schedule's, as built.  (2) Tower B's tree splices between 103 / 106 and 439 / 442: two sheets, two details; the heavier (B13) taken.
    (3) 257B's seat 752E: scheduled at El 274, its sheet gives a height over El 242; the schedule's level taken.  (4) 301A's P06D, above.
  - Checks: 13 of 13 offline (nothing overlaps, floats or flickers), the viewer's menus and walk.  Unreal: with the next build.
- **v2.14.3 (2026-12-23): the small places of the list, and the catwalk (items 5, 10 - 15, 17).**
  - *5:* the walk begins at the concourse's west entrance looking east (`START`, `src/scenes/site.ts`); with the concrete hidden (no floor there) at B6 as before (`BENCH_SPAWN`, which the benchmark's warm-up and the tests keep).  *10:* round pipes carry their texture along the arc (`Solid.round`, `roundUV` in `tools/unreal/export.ts`): seen in Unreal with the next build.
  - *11:* the pit at (-57.03, -76.29) is out.  *12:* FE 50's pit has its iron ladder (A-A-11 rev 9, plan below 242'-0" and Section A): Tower A; its place and its bars' spacing scaled, 7" off the wall as the others.  *15:* the stairs' raised floor runs on to the corridor curb, Stairs 1 and 2.  *17:* a plain ladder's bars go on half a rung's spacing over the last rung.
  - *14:* beside the crossed bays (west and east) the inner stub's two corners have their L 3 x 3 hangers (the typical details want them at every corner; the plan's cross hides the ticks: ASSUMED), and the handrails run between them: 804 hangers.  *13:* the 38 one-sided gussets are whole since v2.14.2.
  - Checks: 13 of 13 offline, the viewer's menus; four places looked at in the viewer.  Unreal: with the build after v2.14.2's.
- **v2.14.2 (2026-12-23): what the graphics card has to draw (item 1).**
  *Measured before* (the game closed by the user; time per pass, `r.GPUCsvStatsEnabled 1`), 2560 x 1440: 98 - 132 fps; of about 9 ms the bounced light's rays take 2.5 - 4.5, the upscaling 1.3, reflections 0.5 - 0.9, Nanite 0.8 - 1.2, shadows 0.7 - 1.0.  **70% of the 14.5 M triangles were bolts and studs, each also in the rays, the shadows and the collision.**
  *Changed:* (1) bolts and studs in meshes of their own (`isBolt`, `tools/unreal/export.ts`): out of the rays and the collision, drawn to 300 ft (half a pixel at 1440p): the rays' and the body's scene from 14.5 to 3.9 M triangles.  (2) The user's 1b: `Solid.inner` (`src/world/cull.ts`): the faces wholly covered by the structure's concrete are pieces by themselves (`..__in`, `..__boltin`), drawn only while the concrete is hidden (`WTCSite`, the viewer too): 5.1 M triangles.  (3) A 96 ft block of over 150,000 triangles is split into 48 ft ones: no mesh over 162,000 (1.1 M before); 1,492 meshes for 718.  (4) The vertex colours gone (a fifth of the vertex data).  (5) `build_site.py` builds each mesh once, not twice.
  *Found and mended with it:* the hidden-face test went by points 1" apart, so an open strip under 1" was missed: a second look at 1/8" where a slanted or cut face seems covered: 1,994 faces on 1,464 pieces are back, the catwalk's 38 gussets (item 13) among them.
  *Not done:* no instancing: Unreal's rays pay for every instance, and a merged block of bolts thins out with distance as single ones cannot.
- **v2.14.1 (2026-12-23): the structure's concrete a layer by itself, True-Color (items 2 and 19).**
  *Layers:* `concrete` between structural and architectural (`src/world/layers.ts` `CONCRETE`, by the piece's tag; RULES 77 rewritten): 39,551 solids (slabs, bands, ledges, casings, collars, encasements, the grade beam, the elevator and escalator pits, foundation walls, footings, grout, the PATH side's slabs).  Architectural keeps walls, curbs, ramps, raised floors and pads, stairs with their fill, railings, ladders; the condensate pit's curb, rail and ladder moved to it.  Framing (steel, deck, gratings, with the slurry wall and the ground) cannot be hidden.  The body falls through a hidden slab, as through any hidden layer.
  *True-Color* (Unreal: Options, View): each surface's own base colour, textures and all, without light, outlines drawn: the materials stay on, nothing is swapped (`PP_PlainEdges` reads the G-buffer's base colour and normal; `M_Plain` gone).  The browser: each material's mean colour, flat (`TRUE_BASE`); the old colours by kind of piece: add `?code` to the address.
  *For the next Unreal build:* the mesh names change with the layer (blocks renamed: rebuilt); the vertex colours the export still writes are no longer read by anything: take them out with v2.14.2.  Till then the game in Unreal shows the old layers.
- **v2.14.0 (2026-12-23): v2.14 begun: the sheets, the answers, the places.**  No change to the model.  Which sheets each of the 22 items needs and where they are, what is missing (Book 1's P details), and the cause of every fault in the user's nine pictures: `docs/readings/v2.14_sources.md`.  The user's answers: §7.
  *Found beside the list:* the hidden-face test (`cullHidden`) can drop a face that is partly in the open where the open strip is under 1" (38 gussets of the catwalk; other cut plates not counted yet): with items 13 / 14.  The v2.13.8 game copied to the user's Builds folder (checksums the same).
- **v2.13.9a (2026-12-23): the hand-off to v2.14.**  No change to the model.  The user's list for v2.14 (22 items) set down word for word with what was found on each (§7); the way on after it decided with the user: back to B6 (§7, `PROCESS.md` §1).  v2.13's queue and log are in `docs/history/handoff_v2.13.md`.
- **v2.13.9 (2026-12-23): Unreal builds only what changed, on the user's question ("why not just correct a specific place?" - "Yes, build that").**  `unreal/blocks.py` takes a fingerprint of each of the export's 718 blocks (its vertices, indices, material, a cover's place); `run.py build` hands Unreal only those unlike the last build that ended well (`unreal/import/built.json`).
  Every block again by itself when the recipe changed (**any edit of `build_site.py`**, the materials, the scans, the engine), over 60% of the triangles changed, the last build did not end well, or with `--full`.  Every build ends with `check_site.py`: each block once, in its place, with its material, Nanite and collision (alone: `run.py check`, 20 s).
  *Proved:* the full build of v2.13.8 taken back to v2.13.7 and forward again by the changed blocks alone (14 of 718): all 715 blocks in the map the same as the full build's in triangles, vertices, box, place, material and settings.
  *Time:* 102 and 107 s, against 25 min; **both versions had been built that day, so Unreal may have had their results stored: on new geometry not measured** (the user: no more timing).  The export still writes the whole site (6 min).  Seen on the way: those 14 blocks hold half the site's triangles; each mesh may be built two or three times over (`setup_meshes` applies its settings one by one): not looked into.
  Also: `run.py package` stops at once when the packaged game is open.  The finished script run once more with nothing changed: 0 of 718 blocks, the map the same as the full build's; all 13 offline checks ok.  The game and its zip stay v2.13.8 (nothing in the model changed).
- **v2.11.6 (2026-12-22): Floors 3 - 6 closed: the full QA, the benchmark, Floor 7's sheets looked over.**  No change to the model.  Unreal project built anew from it: walk 62 of 62, menu 71 of 71, clock 32 of 32; `qa/run.py` 16 of 16; bolts (23,197 on the four floors, every one through two plies) and beam ends (1,280, 0 to look at) once more on the final data.
  *Benchmark* (`docs/bench/v2.11.6_unreal_rtx5080.txt`): Epic 173 - 207 fps at 1600 x 900, 106 - 137 at 2560 x 1440, about as v2.10.11; GPU memory + 0.2 GB.  **No stop is inside Floors 3 - 6:** add one with the next floor.  `run.py` has no option for the window's size: the 1440p run changed `run.GAME` from outside.
  *Not done:* the game was not packaged again (the one to share is v2.10.11's).  `release/WTC1.html` is 31.7 MB, over the 30 MB that can be sent to a phone.
  *Next:* `docs/readings/f7_sources.md` (Floor 7, looked over at reduced size: nothing in it is to be built from).  SA-15 settles one assumption: the girders over the braces are 16WF50.  Rule 146 is new.  To know: `bolt_check.ts` takes its floor from `RX="^str:f3:"` and `ONLY=F2,F3`; given as an argument it checks 0 bolts and looks clean.
