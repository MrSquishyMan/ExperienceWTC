# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (private; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.7.10 (2026-12-20; conversation v2.7, on the user's computer: **the engine**, §7 item 0; v2.7.1 – v2.7.3 the browser engine measured, settled and made the plain-colour viewer, v2.7.4 the Unreal trial, v2.7.5 **Unreal is the engine** (the user: "Move to Unreal"), v2.7.6 the player walks, v2.7.7 **the menus over a live panorama**, v2.7.8 **Options: Graphics and Controls, kept between sessions**, v2.7.9 **Layers, Audio, the plain-colour view, the menu's sounds**, v2.7.10 **ladders, steep stairs, doors, footsteps**: the viewer's walk is all in Unreal)  ·  **Next (the user, 2026-12-20: "rest of 2.7 getting the unreal engine side back up to snuff with the menus, player interactions, etc."; "2.8 will pick right back up with B1"):** v2.7.11 a standalone build, presets measured, the v2.7 wrap-up.  **v2.8: B1 structure** (El 294), in Claude Code on the desktop (the sheets are read from disk; PROCESS §3a)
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
- **The browser build is the plain-colour viewer (v2.7.3, the user):** three.js r187 `WebGPURenderer`, falling back to WebGL2 by itself; every solid in a flat colour by what it is,
  its edges drawn; the layers switch in place; walk, ladders, sounds.  No light, textures or shadows: the lit renderer (traced light engine, materials, sun shadows, TAA, exposure) is at
  the tag `v2.7.2`; the look is **Unreal's** (the engine since v2.7.5, §7 item 0).  `assets/scans` (the Poly Haven scans) stay as source assets.
- **Build:** esbuild → **one self-contained HTML file** (`npm run build` → `dist/wtc_v<version>.html` and `release/WTC1.html`, 14.1 MB with the cover; the site's hidden faces are worked
  out at build time, `tools/bake_cull.ts`, about a minute when the world changed).
- **QA:** `python3 qa/run.py` (Playwright + headless Chrome; WebGPU in software via SwiftShader). Claude's machine has no graphics card:
  - headless Chrome **cannot present a WebGPU canvas** there (the GPU process dies on the swap chain). QA therefore runs WebGPU with `?offscreen`
    and takes its pictures with `__WTC.snapshot()`: the view rendered into a target and passed through three's own output transform (AgX, sRGB).
    The real canvas is checked through the WebGL2 path (`?gl`), which presents normally.
  - real speed can only be measured on the user's computer: the HUD shows fps, the frame's CPU and GPU time, the load times and memory.
  - v2.7.3: 15 checks (offline 10, the viewer, the menus) and 14 site views; 4 – 5 minutes on the user's card.  The light engine's checks are at the tag `v2.7.2`.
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
  `python unreal/run.py all` (= `compile`: the game code, ~1 min; `export`: the world model -> `unreal/import/site.glb` + `site.json`, ~1 min; `build`: the editor imports it and saves `/Game/Maps/Site`, ~2 min;
  `bench`: the six stops in the game window at 1600 x 900, ~2 min); `walk` and `menu` (the walk and menu tests), `open` (the editor), `play` (the game window: the menu, then walking).  Only text is committed
  (`unreal/WTC1/WTC1.uproject`, `Config/`, `Source/`, the scripts); `unreal/import/` and everything Unreal writes is ignored and rebuilt by those steps.  The editor's and the game's windows open on the desktop while the steps run, and close by
  themselves.  Found in 5.9: `-ExecutePythonScript` closes the editor when its script returns (the build uses it); `-run=pythonscript` has no world to place actors in; anything that
  runs over frames goes through `unreal/scripts/startup/init_unreal.py` on `UE_PYTHONPATH` with `WTC_RUN=<script>` (it works in `-game` too: Python is there wherever content is not
  cooked); `AutomationLibrary.take_high_res_screenshot` is the editor's (the game uses `HighResShot`).

---

## 3. Architecture

1. **Layouts are data, not code.** Every solid and emitter is a data entry that names its **source** (`src`): the sheet, the dimension string, the user's answer, or `ASSUMED: …` / `TEST` / `CATALOG: …`. The offline checks fail on an entry without one.
2. **One generator per element type** (`src/gen/`): so far `fixture.ts` (housing + luminous face) and `door.ts` (hinged leaf). Each is built once to hero level and used everywhere.
3. **One world model, every system derived from it.** `World` (`src/world/world.ts`) holds **solids** (oriented boxes: what is drawn, what stops the player, and what light meets) and **emitters** (luminous faces on circuits). The plain-colour view and the player's collisions read the same list (v2.7.3; the light engine did too, to v2.7.2; the Unreal export will); nothing is kept twice.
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
src/render/            dev_view.ts (the plain-colour view: meshes by layer and block, edges), plain_colour.ts (its colours, shared with the Unreal export, v2.7.9), face_poly.ts (a face's polygon), photo.ts (P)
                       (v2.7.3: src/light/, materials, textures, the lit mesher and the sun's cascades are at the tag v2.7.2)
src/engine/            player.ts (walk / god, collisions, use), input.ts (keys, mouse, touch)
src/ui/                menu.ts (main / pause menus, options: layers, audio, controls), settings.ts (saved settings, the layer rules), diag.ts, sound.ts (plays them), synth.ts (the sounds, made in code; shared with the Unreal export, v2.7.9)
src/scenes/            site.ts (the WTC site)  (lab.ts, the ENGINE TEST LAB, at the tag v2.7.2)
qa/                    checks.ts (offline), harness.py, run.py + menu_check.py (browser), bench.py (benchmark), out/ (pictures, not committed)
tools/                 build.mjs, test.mjs, bake_cull.ts, serve.mjs; unreal/export.ts + export.mjs (v2.7.4: the world model -> GLB + JSON for Unreal), unreal/sounds.ts (v2.7.9: the sounds -> WAV; v2.7.10 the feet's)
unreal/                the engine (v2.7.4 on; unreal/README.md): run.py (compile / export / build / plain / audio / ways / walk / menu / bench / open / play), WTC1/
                       (the project: .uproject, Config/ (v2.7.8: DefaultGameUserSettings.ini, DefaultScalability.ini), Source/ (the game code:
                       WTCCharacter the walking body v2.7.6, WTCPlayerController and WTCMenu the menus v2.7.7, WTCSettings the Options v2.7.8, WTCSite and WTCAudio the layers, the plain view and the sounds v2.7.9, WTCWays and WTCDoor the ladders, steep stairs and doors v2.7.10)), scripts/ (build_site.py, build_plain.py, build_audio.py, build_ways.py, bench.py, walk.py, menu.py, sheet.py, startup/init_unreal.py); import/ and the project's generated folders not committed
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
| Tower A | (**v2.4: B6 and B5 checked again and finished, not yet reviewed:** B5's steel and connections, B5's concrete (v2.5.2 / v2.5.3: its column wraps, the part plan's block walls, the channels' casing and the concrete in the columns' lips taken out, RULES 122), openings on their strings, cavity walls, bands and channel casing, B6's footings against SA-1, 706 / 805 on "89'-0 1/2"", the grillage encasements filled) the foundations from the rock up, the elevator pit, pits and trenches, the B6 slab (v2.1, archive §6ab – §6ah); the exterior wall below the trees and every column below Floor 1 (§6h, §6i); **B5**: framing (SA-3), posts, hangers, connections, slab, casings, step walls, iron stairs (v2.2.1 – v2.2.16, reviewed by the user); **B4**: framing (SA-4), every connection from Book 6, the 15" slab and the ramp (v2.2.17 – v2.2.21); v2.3: checked again sheet by sheet (`docs/readings/b4_review_v2.3.md`), connections corrected in v2.3.1, the concrete in v2.3.2 / v2.3.3 (the band over the wall, square at the corners, H-H, curbs, the corridor at 264'-6", every opening read again), 715 at 605 and SA-4 Z-Z's anchors in v2.3.4, 719 / 719A at 1006 in v2.3.6, Book 5's studs (11,630) in v2.3.7; X-X's two beams skipped (the user); **finished, not yet reviewed**; **B3 (v2.5)**: framing in place from SA-5's strings and Book 5 (v2.5.1, 335 members, 20-A-1 / 20-A-2 / Y-Y; `docs/readings/b3_framing.md`), every connection (v2.5.4 – v2.5.8), no studs (Book 5), the concrete (v2.5.9: slab by SCA-5 / SCA-6's marks, casings, the band, 70 openings, the corridor's ramps; `docs/readings/b3_concrete.md`), the user's answers (v2.5.10: the (+6") rooms, the SE bays 8"; B4's south slab stops at the refrigeration plant), the webless skewed beams and the slab's flicker on the floor-top steel fixed (v2.5.11); **the review (`docs/readings/b3_review_v2.5.md`): steel done (v2.5.12: 5696 at the NE stair, 2689 / 2703 on 904 / 906's centre lines, 310A to its plan), finished in v2.6.1**; **B2 (v2.6)**: framing in place (v2.6.3, 322 members; `docs/readings/b2_framing.md`), connections and concrete next | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| Tower B | the foundations (v2.1, archive §6ad – §6ag); the PATH side: filter stone, ballast, tracks 3 / 4 / 5, piers, walls, Stair K-7 (v2.1.9 – v2.1.15); the 84 perimeter columns below Floor 1 and the whole exterior wall below the trees (struts, bracing, PATH trusses, Floor 1 spandrels, corners), plate by plate (§6j, §6k); core, its trusses over the tube and the interior columns (§6l) | — |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |


The round-by-round sections §6a – §6at (v2.0.2 – v2.2.21) are in **`docs/history/handoff_v2.0-v2.2.md`**, word for word under the same letters; `CHANGES.md` is the user's summary of each conversation (not startup reading).

---

## 7. Queue (the user, 2026-12-15; v2.3's answers 2026-12-16)

0. **v2.7: the engine (the user, 2026-12-19).**  The user's goal for v2.7, in their words: the look and feel of a modern engine ("as if I were running Unreal engine": Minecraft with
   shaders, Satisfactory, Ark), light and shadows that update in real time like real life (waiting ~45 s for the traced light to fill in was "just so disconnecting"), culling and
   occlusion where needed, high-poly geometry and smooth textures, **120 fps as the baseline**, and hardware and memory kept to what each quality preset needs.  Agreed with the user:
   photographs stay the yardstick for how it looks, the games for how it responds and runs; 120 fps is the target on their RTX 5080 at High, the lower presets 60 on the MacBook.
   **The engine moved to Unreal Engine 5 (5.9), after a trial (v2.7.4); the user chose it on 2026-12-19 ("Move to Unreal").**  WebGPU was not yet the limit (v2.7.1 – v2.7.2: the GPU idled 90% of each frame; the cost was our lightmap and
   three.js's per-draw overhead), but the rest of v2.7's plan was building Unreal's own systems by hand (Lumen, Nanite, virtual shadow maps, MegaLights, streaming).  Unity was weighed
   (lighter, text assets, a browser build) and set aside: its real-time GI (6.7 LTS) was ten days old, HDRP no longer gets features, nothing like Nanite.
   - **v2.7.3 (done):** the browser build is the plain-colour viewer (the user's plan for working away from the desktop: `PROCESS.md` §3a); the full lit build is at the tag `v2.7.2`.
   - **v2.7.4: the Unreal trial (done; the user decides).**  Unreal 5.9 (not 5.7: what the user installed).  The site exported from the world model (4.00 M triangles, 498 meshes by
     layer, material and block; 19 materials as flat PBR colours, the scans' mean colour), imported, Nanite on every mesh (3.81 M Nanite triangles), the sun for 2001-09-11 08:00 (59,151 lux,
     az 97.7°, el 15.7°), sky atmosphere, a real-time sky light, height fog; Lumen with hardware ray tracing, virtual shadow maps, MegaLights on; no baked light anywhere.  **Driven
     entirely by scripts, no hand work in the editor** (`unreal/README.md`).  The benchmark in the game window at 1600 x 900 (`docs/bench/v2.7.4_unreal_rtx5080.txt`): **183 – 199 fps
     at every stop and between them, p99 7.4 – 8.2 ms, worst frame 11.7 ms** (four runs: 166 – 207 fps, p99 never above 9.0 ms; one frame of 30 ms once, during a sun sweep); the sun turning 60° over 6 s (the light changing every frame): 187 fps, p99 8.0 ms, the same as still;
     a picture 0.25 s after turning the sun 40° shows the shadows already moved.  GPU 2.8 – 3.2 ms a frame; the limit is the render thread (~5.3 ms, the editor's Development build
     run with `-game`; a packaged build is lighter).  Memory (that same uncooked build): 4.1 GB in use, 7.7 GB committed, 3.6 GB of GPU memory (v2.7.2's browser: 4.8 GB heap, 2.4 GB GPU;
     the v2.7.3 viewer 1.2 GB / 0.27 GB).  Before / after pictures of the six stops (viewer, v2.7.2 traced after 400 s, Unreal) sent to the user, not committed (`unreal/scripts/sheet.py`
     remakes them).  Seen, not yet fixed: beyond the site Unreal's planet shows as a blue "sea" at the horizon (nothing around the site is modelled); the steel's shaded sides read dark;
     the fixtures: the site has none built yet (the export carries them when it has).
   - **The user chose Unreal (2026-12-19, "Move to Unreal").**
   - **v2.7.5 (done): the scans, the ground to the horizon.**  Texture coordinates exported (metres along each face's own axes: a member's texture runs along it, a slab's blocks line
     up), full precision in Unreal; `M_Scan` and an instance per scanned material (11 of 20; 442 of 496 meshes; v2.7.2's repeat sizes, relief, roughness ranges, specular, tints); each scan
     read twice, the second layer turned 37° and blended in soft patches, plus large-scale variation, because a 1.3 m repeat read as a grid under the low sun.  The terrain's surface laid on
     the continuous grade in the export (its 10 ft cells step 0.145 ft, and each step's shadow drew a line every 3 m; the world model keeps its cells).  The ground beyond the site out to
     60 km (ASSUMED plain ground: the blue "sea" is gone).  Measured (`docs/bench/v2.7.5_unreal_rtx5080.txt`): 178 – 199 fps, p99 7.0 – 8.8 ms, GPU 3.0 – 3.3 ms (+0.1 ms); memory unchanged
     (3.9 GB in use, 3.6 GB GPU).  Left: a faint cross-hatch on the soil at grazing light; the 9 materials without scans stay flat (v2.7.2's generated textures are at its tag).
   - **v2.7.6 (done): the player walks.**  Visual Studio Community 2026 installed by the user (MSVC 14.50.35741 in the 14.50.35717 folder: past Unreal's banned 14.50.0 – 35722; 14.52 also
     there).  `unreal/WTC1/Source/WTC1`: `WTCGameMode` (the default game mode) and `WTCCharacter`, the viewer's body (`src/engine/player.ts`) in centimetres: capsule 0.9 ft radius
     (0.75 crouched) and 5.9 ft tall (3.85 crouched), the eyes 5.4 ft over the floor (3.4 crouched; Unreal's 2 cm floor gap taken out), steps 1'-3", walk 5.3 ft/s, Shift 11, crouched
     2.2, jump 12 ft/s, the mouse's raw counts at 0.0022 rad, the view bob, G flies 22 / 90 ft/s without collisions (switching stops the body), Esc quits; the keys read each frame, no
     input assets; the vertical 62° kept on any window shape.  Hooks for the scripts: `SetEyeAt`, `Drive` (the keys' part; the keys and mouse left out meanwhile), `SetLook`,
     `SetGod`, `PlaceTestBox`.  `run.py compile` and `walk` (the walk test, `scripts/walk.py`).  **Walk test** (`docs/bench/v2.7.6_walk_rtx5080.txt`), every number the viewer's:
     eyes 164.6 cm over the floor (5.4 ft), walk 161.5 cm/s, up a 30 cm step, stopped 27.4 cm from a 45 cm block's face, jump 68.2 cm and onto the block, run 335.3, crouch 67.1 cm/s
     with the eyes 103.5 cm and the radius 22.86, fly 670.6 cm/s; 220 fps while walking (p99 6.0 ms, max 11.3).  **Benchmark** (`docs/bench/v2.7.6_unreal_rtx5080.txt`, the body
     holding the camera): 193 – 249 fps, p99 5.2 – 7.4 ms, GPU 2.8 – 3.2 ms.  Found: v2.7.4 – v2.7.5's pictures (Unreal's stand-in DefaultPawn) showed the stops wider and from
     further back than the browser viewer; the body's camera matches the viewer's framing (checked at the pit edge against v2.7.2's picture), so v2.7.5's frame rates were from
     slightly different views and are not compared with these.  Not tried by hand yet: walking it with the keyboard and mouse (`python unreal/run.py play`) is the user's.
   - **The rest of v2.7 (the user, 2026-12-20):** "rest of 2.7 getting the unreal engine side back up to snuff with the menus, player interactions, etc. (maybe you can bring back
     the live panorama for the menu now)"; "2.8 will pick right back up with B1" (in Claude Code at the desktop, steered through Remote Control when away: the sheets are read from
     disk, and the Dropbox connector cannot show their pictures).
   - **v2.7.7 (done): the menus over a live panorama.**  `WTCPlayerController` (the viewer's states: main menu, walk, pause menu over the frozen walk; Esc; Tab frees the mouse,
     Tab or a click takes it back; Explore starts at the spawn) and `WTCMenu` (Slate in C++, the viewer's layout, colours and type: the title over Explore, Experience (dim),
     Options, Exit; paused Resume, Options, Main menu; the panels; the credits; the version from `package.json`).  Behind the main menu the camera circles the site live, as
     v2.0.22's panorama (560 ft out, 150 ft up, once in about five minutes; v2.0.25 had to freeze it in the browser).  The body takes keys only while walking.  `run.py menu`
     (`scripts/menu.py`): 22 checks through every state by the buttons' own calls, Exit last (the game closes itself): all ok; the panorama 228 fps (p99 6.3 ms), the walk 242.
     Benchmark (`docs/bench/v2.7.7_unreal_rtx5080.txt`): 240 – 252 fps, p99 5.2 – 6.0 ms, GPU 2.8 – 3.2 ms; the walk test unchanged.  Found: Lumen's surface cache
     "oversubscribed by 4.30%" on B6 among the columns (shown on screen by the development build): a larger atlas costs graphics memory: measured with the Graphics settings
     (v2.7.8).  Options shows the keys until the settings come over.
   - **v2.7.8 (done): Options, kept between sessions.**  `WTCSettings` (Unreal's user settings with the viewer's added: one file, `Saved/Config/<platform>/GameUserSettings.ini`,
     written at each change; set by name, `SetOption`, by the panel and the scripts alike) and the Options panel in `WTCMenu`: **Graphics** (a preset Low / Medium / High / Epic,
     Custom when the groups differ; resolution 50 / 71 / 87 / 100%; indirect light, reflections, shadows, textures, view distance, anti-aliasing, effects, post-processing, each
     Low – Epic) and **Controls** (frame-rate limit 30 / 60 / 120 / Display / None, windowed or borderless fullscreen, field of view, view bobbing, the info overlay, walking speed,
     mouse sensitivity, invert look, the keys); Defaults and Back.  The info overlay top left over the walk (version, preset, frame and GPU times, x / z, elevation and level).
     Defaults: Epic at 100%, 60 fps (the standard's §8), windowed 1600 x 900, 62°, 5.3 ft/s.  `Config/DefaultScalability.ini`: Low keeps Lumen (as Medium) and the shadows
     (hard-edged), which Unreal's Low turns off (the standard's §9: lower settings reduce precision, not what the place looks like; the presets' pictures show the same place).
     **Lumen's surface cache measured** (`docs/bench/v2.7.8_presets_rtx5080.txt`; the bench now reads it at every stop and at the walk's spawn, with the GPU's memory): the
     warning came from the spawn on B6 among the columns (16.7 M texels wanted; Epic's 4096 atlas full, 26 resolution levels dropped; High's 3584, 225); everywhere else 7 – 26%.
     Now Epic 5120 (67% at the spawn, +235 MB, no measurable time; 6144 was +600 MB) and High 4096 at 80% texel density (93%: the tightest, to watch as B1 and the tower add to
     that view); Low and Medium unchanged (57%).  Presets at 1600 x 900 (CPU-bound there: the render thread ~4 ms): Low 254 – 290 fps, GPU 1.3 – 1.5 ms, 2.1 GB; Medium 249 – 283,
     1.5 – 1.8 ms, 2.4 GB; High 231 – 252, 2.0 – 2.4 ms, 3.0 GB; Epic 223 – 250, 2.8 – 3.4 ms, 3.9 GB.  `run.py`: the scripted runs start from the defaults, the player's file set
     aside and put back; `play` opens in the player's own window.  Menu test 45 / 45 (`docs/bench/v2.7.8_menu_rtx5080.txt`: the limits measured at 60.0 and 120.0 fps; a second
     start finds the first one's choices); walk test unchanged.  Found on the way: Unreal calls the settings' defaults before loading them, so a "first run" marker set there
     hid every first run (the marker is now set when they are written).
   - **v2.7.9 (done): Layers, Audio, the plain-colour view, the menu's sounds.**  Options has all the viewer's tabs: Graphics (its first row the View: lit, or the
     plain colours), **Layers** (the viewer's table: a switch for each layer shown, one for each building system working; a system can be shown without working,
     never work unseen; Structural always shown; a hidden layer's pieces neither drawn nor stopping the body, as the viewer), **Audio** (Master and Interface,
     Player, Environment, Building, Experience, 80 each), Controls; all kept between sessions (`WTCSettings`).  `WTCSite` finds the site's pieces by their meshes'
     names (352 structural, 143 architectural, the ground beyond); `WTCAudio` sets the volumes (Master the device's own, each category a sound class in one sound
     mix).  **The plain-colour view in Unreal** (the browser viewer's, for checking the structure): the export gives every vertex its face's plain colour
     (`src/render/plain_colour.ts`, now shared by the viewer and the export: the piece's colour by what it is, toned by the way the face looks); in the view every
     piece's material is swapped for `M_Plain` (unlit, those colours), a post-process volume over everything draws the outlines and creases (`PP_PlainEdges`,
     before TSR: where the depth jumps or the colour changes, fading out far off) and the sky flat, and shows the colours as they are (`PP_PlainOut`, in place of the
     tone curve; the exposure held); the sun, sky light, sky and fog are off and Lumen with them.  The swap takes 2 – 6 ms.  **The menu's sounds**: the viewer's
     tick and click (made in code, `src/ui/synth.ts`, written as wave files by `tools/unreal/sounds.ts`, imported by `build_audio.py`) on every button, switch and
     slider, as Slate's own button sounds (they play on the pause menu too).  Measured: the plain view **335 – 420 fps, GPU 1.2 – 1.4 ms, 2.8 GB** at Epic
     (`docs/bench/v2.7.9_plain_rtx5080.txt`; lit 218 – 242 fps, GPU 2.8 – 3.5 ms, 3.9 GB: `v2.7.9_unreal_rtx5080.txt`).  The lit frame read ~4% under v2.7.8's
     (~0.15 ms of CPU); with the new code switched off, and with the site rebuilt without the colours (v2.7.8's meshes), the same: the machine's state between the
     sessions, not this round (`v2.7.9_cpu_check_rtx5080.txt`).  Menu test **71 / 71** (`v2.7.9_menu_rtx5080.txt`): the layers' rule and their pieces; the plain
     colours read off pictures (a floor (200, 199, 190) for (201, 199, 190), the sky (214, 224, 233) for (214, 224, 234)); the kept view, layers and volumes from a
     second start; the sounds recorded from the audio device's output (`-DeterministicAudio`): each at its wave's peak x Master x Interface to 0.005, also paused.
     Walk test unchanged.  Found on the way: a post-process material before the tone curve gets the scene's colours with the exposure taken off and has it put back
     on what it returns (`MaterialTemplate.ush`): taking it off twice made the view follow the exposure (black for seconds after the sunlit view).  Left: the ground
     beyond the site has no plain colour of its own (grey at the horizon); the Unreal build took 340 s once for Nanite with the colours (cached after: 80 s).
   - **v2.7.10 (done): ladders, steep stairs, doors, footsteps: the viewer's walk is all in Unreal.**  E (or a click) uses what is in reach, as the viewer's
     (`src/engine/player.ts`, `src/main.ts`): a door looked at within 7 ft opens or closes (`WTCDoor`: one leaf, a quarter turn in 1.1 s; no door is on the
     site yet, the walk test puts up one); a ladder within 4.5 ft and turned to is taken hold of, climbed with W / S at 5.2 ft/s (8.5 with Shift), left at
     either end with a short move and a hop to its step-off point, or let go with E (Space drops); a steep stair (60 – 70°) is climbed on its nosing line at
     0.4 of the pace, past its own pieces, between its stringers, off on the floor at either end.  On those the body is moved by our code (movement mode
     Custom), not Unreal's.  A line under the middle of the view says what E does ("E   climb the ladder", "W up · S down · E let go", "E   open the door").
     The ladders and steep stairs come from the viewer's world (`world.ladders`, `world.climbs`) through the export (`site.json` `ways`, in Unreal's cm) into
     one actor in the map (`WTCWays`, `unreal/scripts/build_ways.py`, `run.py ways`): 4 ladders, 3 steep stairs.  **The feet sound on metal**, as the
     viewer's: a step every stride, one on landing, a rung every other rung; grate, stair, plate, steel, rung, four takes each with the basement's echo baked
     in (`tools/unreal/sounds.ts`; the echo and the surface rule moved into `src/ui/synth.ts`, shared with the viewer); which sound by the floor's material
     and the 9 boxes round the gratings and stairs; concrete silent; on the Player volume.  **Found and fixed:** Unreal plays a mono sound at half level in
     each ear (the browser at full level in both): the menu's tick and click were 6 dB under the feet against the viewer's balance; every sound is now two
     equal channels (the recordings: click 0.708, step 0.719 of their waves).  `run.py audio` alone failed after v2.7.9 (a deleted asset stays in memory
     for the session; one made again under its name fails): it now keeps and sets the assets it finds.  Checks: walk test **41 / 41** for the ways
     (`docs/bench/v2.7.10_walk_rtx5080.txt`): the test door stops the body 27.4 cm from its face (its radius), E opens it, the body walks through; two ladders
     each way, 158.5 cm/s, off on the step-off point, 7 rungs' sounds for 7 pairs; the three steep stairs each way at 64.6 cm/s, off on the floor; none on
     concrete; the architectural layer hidden, its ladder not offered; the v2.7.6 numbers unchanged; walking 225 fps.  Menu test **73 / 73**
     (`v2.7.10_menu_rtx5080.txt`): a recorded step at Player 50 half of 100, at Master 0 silent; the click and the step at the same output gain.  Benchmark
     at Epic (`v2.7.10_unreal_rtx5080.txt`): 227 – 251 fps, GPU 2.8 – 3.4 ms, 3.9 GB: v2.7.8's again (v2.7.9's dip was the machine's state, as isolated).
     Found on the way: the 16 / 17 shaft's 70° stair arrives at the grating's edge; beyond its line's end the body steps down 13 cm on to the steel by the
     opening (the viewer's the same).  A black ladder in the sun reads pale grey in the lit view: its material is right (0.039, rough 0.85), the light is
     direct on it against a shaded ceiling.
   - Next: v2.7.11 a standalone build, its memory and the presets measured; the fixtures as RectLights in lumens (MegaLights) when the site has fixtures; 120 fps checked at every stop.  B1 after v2.7.
   - Still unanswered from v2.7's start: which lighting faults the user sees; the lowest machine to plan for (the M5 Pro MacBook of `docs/rendering_standard.md`?).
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
   concrete floor by floor, each 100% before the next: **B3 (v2.5, above)** -> B2 -> B1 -> concourse / Floor 1 -> ... -> 9.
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
- **Others:** the erection lugs' size.  513A, 19-A-926 and 5910 / 5911 were settled by our own reading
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
   browser build.  v2.7.4: in Unreal the light is real time (Lumen, no baking), the sun moving every frame at 187 fps (§7 item 0); v2.7.5: Unreal is the engine.  Browser QA 15 / 15 on v2.7.5.
5. **Standing items carried from v2.1:** the slurry wall's raised parts; the cover photo (the menu's still is a v2.x lit render).  Browser QA: `python qa/run.py`, 15 checks all ok on v2.7.5.

---

## 8. Log

Entries 000 – v2.2.21 are in `docs/history/handoff_v2.0-v2.2.md` §8; v2.3.1 – v2.3.8 in `docs/history/handoff_v2.3.md`; v2.4.1 – v2.4.8 in
`docs/history/handoff_v2.4.md`; v2.5 and v2.6.1 – v2.6.8 in `handoff_v2.5.md` / `handoff_v2.6.md` there.

- **v2.7.10 (2026-12-20): ladders, steep stairs, doors, footsteps** (the user: "yep").  `unreal/WTC1/Source/WTC1`: `WTCWays`, `WTCDoor` (new), `WTCCharacter`
  (E, ladders, steep stairs, the feet's sounds, the hint; for the scripts `Use`, `GetHint`, `GetHold`, `GetUnderfoot`, `TakeStepCounts`, `CountWays`,
  `PlaceTestDoor`), `WTCAudio` (the steps, `PlayStepTake`), `WTCPlayerController` (`GetHintText`, `PlayStepSound`), `WTCMenu` (the hint line; E in the
  Controls' keys).  `src/ui/synth.ts` (the surface rule, the echo, the step mix; `player.ts` and `sound.ts` use them, the viewer unchanged);
  `tools/unreal/export.ts` (`ways`), `tools/unreal/sounds.ts` (the steps; every sound two equal channels); `unreal/scripts/build_ways.py` (new),
  `build_audio.py` (the steps; keeps its assets), `build_site.py`, `run.py ways`; `walk.py` (the ways' 41 checks), `menu.py` (the steps recorded, the
  balance).  Checks: compiled clean; walk 41 / 41 and unchanged; menu 73 / 73; the benchmark; browser QA.
- **v2.7.9 (2026-12-20): Layers, Audio, the plain-colour view, the menu's sounds** (the user: "you may begin").  `unreal/WTC1/Source/WTC1`: `WTCSite`, `WTCAudio`
  (new world subsystems), `WTCSettings` (view, layers, volumes), `WTCMenu` (Layers and Audio tabs, the View row, the switches, the sounds; the sliders' bars brighter),
  `WTCPlayerController` (`ApplyToWorld`; for the scripts `CountSitePieces`, `IsPlainView`, `GetViewSwapMs`, `GetLookedAt`, `PlayInterfaceSound`, `GetPlayedVolume`);
  `Config/DefaultGame.ini` (/Game/Plain and /Game/Audio cooked, for v2.7.11).  `src/render/plain_colour.ts` and `src/ui/synth.ts` (out of `dev_view.ts` and `sound.ts`,
  shared with the export; the viewer unchanged); `tools/unreal/export.ts` (COLOR_0; the plain colours in `site.json`), `tools/unreal/sounds.ts`, `export.mjs`;
  `unreal/scripts/build_plain.py`, `build_audio.py` (run by `build_site.py`; `run.py plain`, `run.py audio`); `bench.py` / `run.py bench --options`; `menu.py`
  (layers, plain view with picture colours, sounds recorded; part 2 with `-DeterministicAudio`).  Checks: compiled clean; menu test 71 / 71; walk test unchanged; the
  benchmark lit (twice) and plain, the CPU difference isolated; browser QA.
- **v2.7.8 (2026-12-20): Options, kept between sessions** (the user: "Start v2.7.8").  `unreal/WTC1/Source/WTC1`: `WTCSettings` (new), the Options panel and the info overlay in
  `WTCMenu`, the options API in `WTCPlayerController` (`SetOption`, `GetOption`, `ResetOptions`, `GetInfoText`), the body reads its settings (`ApplySettings`, `GetEyesFov`);
  `WTC1.Build.cs` (RHI); `Config`: `GameUserSettingsClassName`, `DefaultGameUserSettings.ini`, `DefaultScalability.ini` (Low's light and shadows, the atlas sizes); `run.py`
  (`defaults()`: the player's settings set aside in scripted runs; `menu` in two starts; `bench --cvars`; `play` without a forced window); `bench.py` (Lumen's atlas and GPU
  memory per stop and at the spawn, its picture); `menu.py` (Options, two parts); `sheet.py` (any numbered pictures).  Checks: compiled clean; menu test 45 / 45; walk test
  unchanged; the benchmark before and after, and at each preset; browser QA (viewer unchanged but the version).
- **v2.7.7 (2026-12-20): the menus over a live panorama** (the user: "Start v2.7.7"; the plan for the rest of v2.7 and v2.8 is theirs, §7 item 0).
  `unreal/WTC1/Source/WTC1`: `WTCPlayerController`, `WTCMenu` (Slate), the game mode's controller, the body's keys gated, `Respawn`; `WTC1.Build.cs` (Slate, SlateCore,
  EngineSettings); `run.py compile` writes the version into `DefaultGame.ini`, `run.py menu`, `scripts/menu.py`; `bench.py` / `walk.py` choose Explore first and free the mouse.
  Checks: compiled clean; the menu test 22 / 22; the walk test unchanged; the benchmark; browser QA (viewer unchanged but the version).
- **v2.7.6 (2026-12-20): the player walks** (the user installed Visual Studio: "I'll install it").  `unreal/WTC1/Source` (targets, module, `WTCGameMode`, `WTCCharacter`; in
  `WTC1.uproject` and `GlobalDefaultGameMode`; `AspectRatio_MaintainYFOV`), `run.py compile` / `walk`, `scripts/walk.py`, `bench.py` (the body holds the camera, keys left out),
  `build_site.py` (the player start at the body's centre).  Also this round: RULES 143 (pushed ahead: no file of the user's opened except under `Dropbox/WTC/`), PROCESS §3a (the
  sources from the cloud: the Dropbox connector reaches `/WTC`, not the scanned sheets' pictures), Remote Control on for this conversation.  Found on the way: Unreal's mouse value is
  scaled by the project's axis sensitivity, the field of view and smoothing (the raw counts are used); a walking body floats 2 cm over the floor (taken out of the eyes); v2.7.4 –
  v2.7.5's benchmark pictures were wider than the viewer's.  Checks: compiled clean (no warnings from the project's code); the walk test, every number the viewer's; the benchmark;
  browser QA (viewer unchanged but the version).
- **v2.7.5 (2026-12-19): Unreal is the engine; the scans, the ground to the horizon** (the user: "Move to Unreal").  `tools/unreal/export.ts`: texture coordinates (32-byte
  vertices), the scan table (`SCANS`, from v2.7.2's mat_defs), the terrain's surface on the continuous grade (1,242 solids), the ground ring to 60 km.  `unreal/run.py export` converts
  the scans to PNG.  `build_site.py`: the scans imported (normals as stored: OpenGL bottom-up rows = Unreal's convention), `M_Scan` (33 nodes, custom HLSL for the turned layer, the
  patches' mask, the variation, the relief) and its instances, full-precision UVs and MikkTSpace tangents.  `bench.py`: shaders compiled before the warm-up; the profile's first row
  and its trailing header skipped (a 22 s compile had shifted the phases' matching).  The engine decision in PROCESS §3a (gameplay in C++), RULES 105, CLAUDE.md, this file, the
  memory.  Found on the way: the soil's 1.3 m repeat and the terrain's 10 ft steps drew grids under the low sun (fixed as above; a faint cross-hatch remains).
  Checks: browser QA 15 / 15 (viewer unchanged but the version); Unreal: build clean (no material errors), the benchmark (`docs/bench/v2.7.5_unreal_rtx5080.txt`), memory sampled.
- **v2.7.4 (2026-12-19): the Unreal trial** (the user: "Unreal is installed").  Unreal 5.9.  `tools/unreal/export.ts` (the world model -> `site.glb`, metres, glTF axes, by layer,
  material and 96 ft block like the viewer, plus three axis probes; `site.json`: materials, fixtures, sun, spawn, stops); `unreal/WTC1` (the project as text: DX12 SM6, Lumen with hardware
  ray tracing, Nanite, virtual shadow maps, MegaLights, no static lighting, TSR); `unreal/scripts/build_site.py` (import, Nanite, complex collision, the axes read from the probes, sun / sky /
  fog / player start, saved); `bench.py` (the six stops measured, then a pass for pictures; the sun turning; frame, thread and GPU times from the CSV profiler, matched to the phases by time);
  `startup/init_unreal.py` (runs a script over frames: `-ExecutePythonScript` closes the editor when it returns); `run.py`; `sheet.py`; `unreal/README.md`.  Results in §7 item 0: 183 – 199 fps
  at every stop, p99 <= 8.2 ms; the sun moving every frame at 187 fps; GPU ~3 ms.  Found on the way: the editor's viewport is held near 115 fps by the editor's own work (game thread
  ~8.8 ms; its GPU 3.6 – 4.0 ms), so the benchmark runs the game window; a picture stalls a frame (125 ms), so pictures come after the measured pass.  The viewer unchanged (version only).
  Checks: offline 10 / 10; browser QA 15 / 15; the Unreal benchmark (`docs/bench/v2.7.4_unreal_rtx5080.txt`).
- **v2.7.3 (2026-12-19): the browser build becomes the plain-colour viewer; the engine goes to an Unreal trial** (the user: v2.7's goal is a modern engine's real-time light at
  120 fps, §7 item 0; "Start v2.7.3").  Tag `v2.7.2` pushed first (the full lit build).  Removed: `src/light/`, the materials, textures, scans loader, lit mesher, the sun's cascades,
  TAA, exposure, the lab, `qa/compare.py`, the light checks.  The menu: Options = Layers / Audio / Controls (with the display rows); Explore opens the plain-colour view; the loading
  screen shows again while the site loads (a comment had swallowed it).  `?hide=` hides the meshes too.  Measured on the RTX 5080: file 32.0 -> 14.1 MB; load ~27 s -> 7 s; JS heap 4.8 GB
  -> 1.2 GB; GPU memory 2.4 GB -> 0.27 GB (geometry only); every benchmark stop 165 fps uncapped (the display's rate), 1.1 - 3.0 ms of CPU and 0.05 - 0.28 ms of GPU a frame (v2.7.2, capped at 60: 23 - 41
  fps at the heaviest stops).  `PROCESS.md` §3a (the three places work happens), `docs/rendering_plan.md` (v2.7's goals), CLAUDE.md, RULES 51 / 105 noted.
  Checks: offline 10 / 10; browser QA 15 / 15 on the card (WebGPU and WebGL2); the benchmark capped and uncapped (`docs/bench/v2.7.3_rtx5080*.txt`).
- **v2.7.2 (2026-12-19): the light fills in and settles** (the user: "go on with v2.7.2").  `GpuLight`: batches sized by their measured GPU time to `lightBudget`, 3 in flight (slots with
  their own timestamp queries), never past the atlas's end; sent after the frame's drawing.  `CapSchedule`: the long average opens on the measured change (the resolve's per-block sums of each
  texel's relative change, `resolveTexel` + a workgroup reduction; `resolveCpu` the same), not after 6 sweeps; its phase and change in the HUD.  QA: `__WTC.hold` (the light held while
  views are taken), `qa/compare.py` (before / after, drawn frames), `open_build(page=)`.  Measured: first sweep 124 s -> ~2 s after ready, settled in 44 s (never before); 10 - 53 M
  texels/s; the residual-light check 0.0000012 fc.  A bug of the round's own, found before delivery: a 9th storage buffer passed WebGPU's default 8 (the block sums went into `irr`'s tail).
  Checks: offline 19 / 19; quick QA 19 / 19 on the card; the benchmark with the light working and settled; the before / after sheets (`qa/out/compare/`, not committed).
- **v2.7.1 (2026-12-19): the engine measures itself** (rendering standard §10; the user's computer, RTX 5080).  The light's trace and resolve passes timed on the GPU (timestamp
  queries, `GpuLight.ts`); `LightRate` (texels / s, the last sweep's length, the first sweep's time); the frame's CPU split into draw / light / walk / meter (`Diag.time`, `Diag.part`); a
  memory line (JS heap after each loading step, the GPU's light / geometry / texture bytes); all of it in the HUD and the benchmark (new columns; light and memory in its header);
  `qa/bench.py` (the benchmark in a visible Chrome window, reports to `docs/bench/`), `tools/serve.mjs` + `.claude/launch.json`.  Nothing drawn or traced changed.  Checks: offline
  19 / 19; quick QA 19 / 19 on the card (233 s; v2.6.9's run had failed the residual-light check: unreliable, §7 item 0); the benchmark run on the card.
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

(v2.6.1 - v2.6.8: `docs/history/handoff_v2.6.md`; v2.5: `docs/history/handoff_v2.5.md`.)
