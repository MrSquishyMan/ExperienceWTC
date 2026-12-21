# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (private; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.8.5 (2026-12-21; conversation v2.8, on the user's computer: **B1's structure**, El 294, in the user's six rounds (PROCESS §3, the template of every structural floor): v2.8.1 raw steel (321 members, their openings), v2.8.2 connections (every end from Book 6: 2,618 parts, 4,635 bolts), v2.8.3 concrete (the slab, conduit banks, casings, band, curbs), v2.8.4 platforms, railings, gratings (no iron stair by 1109: the user, v2.8.2), **v2.8.5** every joint and every casing checked one by one (now 2,630 parts, 4,706 bolts), v2.8.6 the full QA.  The user (v2.8): go from round to round without asking, unless there is a real question.  Before it: conversation v2.7, the engine (Unreal 5.9), §7 item 0 and `CHANGES.md` v2.7)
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
tools/                 build.mjs, test.mjs, bake_cull.ts, serve.mjs; unreal/export.ts + export.mjs (v2.7.4: the world model -> GLB + JSON for Unreal), unreal/sounds.ts (v2.7.9: the menus' two sounds -> WAV)
unreal/                the engine (v2.7.4 on; unreal/README.md): run.py (compile / export / build / plain / audio / ways / walk / menu / bench / package / standalone / open / play), WTC1/
                       (the project: .uproject, Config/ (v2.7.8: DefaultGameUserSettings.ini, DefaultScalability.ini), Source/ (the game code:
                       WTCCharacter the walking body v2.7.6, WTCPlayerController and WTCMenu the menus v2.7.7, WTCSettings the Options v2.7.8, WTCSite and WTCAudio the layers, the plain view and the sounds v2.7.9, WTCWays and WTCDoor the ladders, steep stairs and doors v2.7.10, WTCBench the packaged game's own benchmark v2.7.11, WTCCover the trench covers v2.7.13)), scripts/ (build_site.py, build_plain.py, build_audio.py, build_ways.py, bench.py, walk.py, menu.py, look.py, meter.ps1, sheet.py, startup/init_unreal.py); import/, build/ (v2.7.11: the packaged game and its runs) and the project's generated folders not committed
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
| Tower A | (**v2.4: B6 and B5 checked again and finished, not yet reviewed:** B5's steel and connections, B5's concrete (v2.5.2 / v2.5.3: its column wraps, the part plan's block walls, the channels' casing and the concrete in the columns' lips taken out, RULES 122), openings on their strings, cavity walls, bands and channel casing, B6's footings against SA-1, 706 / 805 on "89'-0 1/2"", the grillage encasements filled) the foundations from the rock up, the elevator pit, pits and trenches, the B6 slab (v2.1, archive §6ab – §6ah); the exterior wall below the trees and every column below Floor 1 (§6h, §6i); **B5**: framing (SA-3), posts, hangers, connections, slab, casings, step walls, iron stairs (v2.2.1 – v2.2.16, reviewed by the user); **B4**: framing (SA-4), every connection from Book 6, the 15" slab and the ramp (v2.2.17 – v2.2.21); v2.3: checked again sheet by sheet (`docs/readings/b4_review_v2.3.md`), connections corrected in v2.3.1, the concrete in v2.3.2 / v2.3.3 (the band over the wall, square at the corners, H-H, curbs, the corridor at 264'-6", every opening read again), 715 at 605 and SA-4 Z-Z's anchors in v2.3.4, 719 / 719A at 1006 in v2.3.6, Book 5's studs (11,630) in v2.3.7; X-X's two beams skipped (the user); **finished, not yet reviewed**; **B3 (v2.5)**: framing in place from SA-5's strings and Book 5 (v2.5.1, 335 members, 20-A-1 / 20-A-2 / Y-Y; `docs/readings/b3_framing.md`), every connection (v2.5.4 – v2.5.8), no studs (Book 5), the concrete (v2.5.9: slab by SCA-5 / SCA-6's marks, casings, the band, 70 openings, the corridor's ramps; `docs/readings/b3_concrete.md`), the user's answers (v2.5.10: the (+6") rooms, the SE bays 8"; B4's south slab stops at the refrigeration plant), the webless skewed beams and the slab's flicker on the floor-top steel fixed (v2.5.11); **the review (`docs/readings/b3_review_v2.5.md`): steel done (v2.5.12: 5696 at the NE stair, 2689 / 2703 on 904 / 906's centre lines, 310A to its plan), finished in v2.6.1**; **B2 (v2.6)**: framing (v2.6.3, 322 members; `docs/readings/b2_framing.md`), connections, concrete, gratings, stairs, railings (v2.6.4 – v2.6.9; `CHANGES.md` v2.6); **B1 (v2.8)**: the steel in place with its openings (v2.8.1, 321 members) and every connection (v2.8.2; `docs/readings/b1_framing.md`), the concrete (v2.8.3; `docs/readings/b1_concrete.md`), the pump platform, railings and gratings (v2.8.4), **v2.8.5** every joint and casing one by one; next v2.8.6, the full QA | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| Tower B | the foundations (v2.1, archive §6ad – §6ag); the PATH side: filter stone, ballast, tracks 3 / 4 / 5, piers, walls, Stair K-7 (v2.1.9 – v2.1.15); the 84 perimeter columns below Floor 1 and the whole exterior wall below the trees (struts, bracing, PATH trusses, Floor 1 spandrels, corners), plate by plate (§6j, §6k); core, its trusses over the tube and the interior columns (§6l) | — |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |


The round-by-round sections §6a – §6at (v2.0.2 – v2.2.21) are in **`docs/history/handoff_v2.0-v2.2.md`**, word for word under the same letters; `CHANGES.md` is the user's summary of each conversation (not startup reading).

---

## 7. Queue (the user, 2026-12-15; v2.3's answers 2026-12-16)

0. **v2.7: the engine (the user, 2026-12-19): done, v2.7.1 – v2.7.11.**  The user's goal, in their words: the look and feel of a modern engine ("as if I were running
   Unreal engine"), light and shadows that update in real time, culling where needed, high-poly geometry and smooth textures, **120 fps as the baseline**, hardware and
   memory kept to what each preset needs.  Agreed: photographs are the yardstick for how it looks, the games for how it responds and runs; 120 fps on their RTX 5080 at
   High, the lower presets 60 on the MacBook.  **The engine is Unreal Engine 5.9** (the user, 2026-12-19: "Move to Unreal", after the v2.7.4 trial; Unity weighed and set
   aside).  The browser build is the plain-colour viewer (v2.7.3; the lit browser renderer at the tag `v2.7.2`), kept current for checking the structure away from the
   desktop (PROCESS §3a).  The rounds word for word: `docs/history/handoff_v2.7.md`; the user's summary: `CHANGES.md` v2.7.
   **Where Unreal stands.**  All of it is generated from the world model by scripts, no hand work in the editor (`unreal/README.md`; `python unreal/run.py all`): the site
   (Nanite; the scans on 11 of 20 materials; the ground to the horizon), the sun for 2001-09-11 08:00 and the sky, Lumen with hardware ray tracing, virtual shadow maps,
   no baked light.  The game code is C++ (`unreal/WTC1/Source/WTC1`): the viewer's walking body, the menus over a live panorama, all the viewer's Options (Graphics presets,
   Layers, Audio, Controls, the plain-colour view) kept between sessions, ladders, steep stairs, doors (none on the site yet); the menus have sounds, nothing else has (v2.7.15).  Tests: `run.py walk` (the body
   against the viewer's numbers, the ways, the grating, the trench covers: 62 checks), `run.py menu` (71), `run.py sound` (what the speakers are given, Windows' own meter: the menus' sounds, silence elsewhere), `run.py bench` (the editor's build), `run.py standalone` (the packaged game);
   `run.py look <views.json>` pictures from given points with the eye's exposure there (v2.7.12).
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
   - **v2.8, B1's structure, under way** (the user, 2026-12-20: "2.8 will pick right back up with B1"), in the user's six rounds (PROCESS §3).  Sources, page maps, open readings:
     `docs/readings/b1_sources.md`; the steel: `docs/readings/b1_framing.md`.
     1. **v2.8.1 raw steel: done** (321 members, 195 numbers; `tools/plans/b1_framing.py` on the shared engine `tools/plans/place.py`; the holes and slots of types 415, 416, 417, 470).
     2. **v2.8.2 connections: done** (`tools/plans/conn_b1.py` on `connections.py` / `conn_b2.py`; 81 kinds of joints looked at one by one; section V-V's angles on the (+4) beams, 20-AB-3's Det. C).
     3. **v2.8.3 concrete: done** (`tools/plans/b1_concrete.py`; `docs/readings/b1_concrete.md`, with its assumed readings).  4. **v2.8.4: done** (`src/building/pump_platform.ts`): the pump platform (6-AB2-30 / 31, 19-A-911, with its three 8WF31 at -1'-6"),
        railings, gratings.  5. **v2.8.5: done**: every joint, then every casing, one by one (`tools/plans/bolt_check.ts`, `leg_check.py`).
     6. **v2.8.6: next**: the full QA.  Then `CHANGES.md` v2.8 and the log to `docs/history/`.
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
- **B1 concrete (v2.8.3, for the user's review):** the (+4) beams bare under a 4 1/2" slab (SCA-9 draws no casing along them); the SE shaft's curb 8" high (its figure is smudged); the corner strips 6" wide
  and the place of the 4" curb by 1103, both scaled.  `docs/readings/b1_concrete.md`.
- **B1's pump platform (v2.8.4, for the user's review), assumed:** the isolators' make and shape, the fills under them, the grating's openings over the pump seats, the planks' widths; the frame stands 2" over the
  bare slab of the pump room, whose filler is not built.  `docs/readings/b1_framing.md`.
- **B1's joints (v2.8.5, for the user's review), assumed:** twelve fills under a shallower beam on a shared seat or splice plate (Book 6 shows shims without a size); 331A's three bolts side by side at 703.
  `docs/readings/b1_framing.md`.
- **B2 and B3 have B1's bolt fault (v2.8.5, found, not touched):** framed ends on the second of two girders of one number on one line have no bolts through its web: `python tools/plans/leg_check.py b2` (b3) lists
  them; the cure is `FINE['own']` in `connections.py`, on for B1 only.
- **The iron stair by 1109 is not built** (the user, v2.8.2: "the little stair down to the pump room on b1/b2 was removed. ignore that opening"): not the stair of A-A-14 / A-A-16, nor its well "183'-2"" to
  "176'-2"" in B1's slab, nor the curbs round it; the slab runs through.
- **B1 steel (v2.8, told to the user, not answered):** the 5332s by 201 - 212 on SA-7's 6'-3" (SCA-10: 6'-1"); 5633 (359, 301) has no row in Book 5: as 5634; 3163 as Book 5's 12WF58 (SA-7: 12WF53);
  detail 464 (3135) has no sheet: as 450; 20-AB-3's beam at "110'-8"" is written "18 I 23.0", a size never rolled: built 18I54.7.  `docs/readings/b1_sources.md`.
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
   browser build.  v2.7.4: in Unreal the light is real time (Lumen, no baking), the sun moving every frame at 187 fps (§7 item 0); v2.7.5: Unreal is the engine; v2.7.11: in the packaged game the sun turning every frame at 277 fps (Epic).
5. **Standing items carried from v2.1:** the slurry wall's raised parts; the cover photo (the menu's still is a v2.x lit render).  Browser QA: `python qa/run.py`, 15 checks all ok on v2.7.15.

---

## 8. Log

Entries 000 – v2.2.21 are in `docs/history/handoff_v2.0-v2.2.md` §8; v2.3.1 – v2.3.8 in `docs/history/handoff_v2.3.md`; v2.4.1 – v2.4.8 in
`docs/history/handoff_v2.4.md`; v2.5 and v2.6 in `handoff_v2.5.md` / `handoff_v2.6.md` there; v2.7.1 – v2.7.10 (and v2.7's §7 item 0 as it stood) in `handoff_v2.7.md`.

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
- **v2.7.15 (2026-12-20): the menus' sounds alone.**  The user, having heard v2.7.14: "the sounds are all terrible lol... you can scrap player sounds for now, just leave the gui
  stuff."  Out: the steps, jumps and landings on every ground, the ladders' rungs, the trench covers, the wind, streets, birds and echo (228 of 230 files; `WTCAmbience`, `foley.ts`),
  and the viewer's metal steps (v2.6.9), the same takes.  Kept: the menus' tick and click, the volumes for sounds to come, what the feet are on (`GetUnderfoot`, which the walk test reads
  now in place of the steps heard).  `build_audio.py` now removes a dropped
  sound's file itself (Unreal's `delete_asset` said yes and left it on disk, to be cooked).  Checks: the speakers' 2 / 2 in the packaged game (the click -10 dB, the tick -17; the menu, B6, walking,
  sprinting, a jump: digital silence), walk 62 / 62, menu 71 / 71, browser QA 15 / 15; 721 MB; **257 – 303 fps** at Epic, v2.7.13's code the same evening 258 – 304
  (`docs/bench/v2.7.15_standalone_rtx5080.txt`: 9% under v2.7.13's own record, the desktop's doing; compare runs of one sitting).
- **v2.7.14 (2026-12-20): the user's walk, part 3: the sound (all but the menus' out in v2.7.15).**  *The silent menu:* `run.py sound` (new: the packaged game plays every sound in turn, `-wtcsound` in `WTCBench`, and
  Windows' own level meter of its audio session is read from outside, `scripts/meter.ps1`) found the sounds coming out when called and nothing when the pointer itself moved on to a
  button and pressed it: Unreal 5.9's `SButton` applies its style again at the end of its construction and the sounds given to it go; `SVoicedButton` (`WTCMenu.cpp`) sets them after.
  The tick and the click also louder (peaks 0.18 -> 0.32, 0.45 -> 0.68).  *The sounds* (`tools/unreal/foley.ts`, `sounds.ts`; 230 files listed in `sounds.json`, which
  `build_audio.py` now reads; `node tools/unreal/export.mjs sounds` makes them alone, 7 s): concrete, stone, gravel, soil, wood, tile, and the metal's five (`metalStep`, its walk
  the viewer's own takes, unchanged), each walking (4 takes), running (4), crouched (3), jumping (2), landing (2), left foot and right in turn; matched by loudness as the ear weighs it
  (A-weighted, the loudest 1/8 s: concrete -29 dBA, tile -27.5, gravel -26.5, soil -33, the grating -20; running +5, crouched -8, the jump -3, a landing +8.5); the echo apart from
  the step (a fixed one was baked in, outdoors too); a cover lifted, set down, back on its gaskets.  *The atmosphere* (`WTCAmbience`, new): the wind (47 s), the streets (61 s) and a
  closed space's air (37 s) as loops without a seam, car horns, a truck, a ship on the river, sparrows and gulls now and then from their own directions; 48 rays from the ears, 4 a
  frame, tell how open the place is (1.00 over the site, 0.05 on B6, 0.00 in the foundation pit), which sets how loud and bright the outside is and how much echo a step has: no
  marking by hand, the levels to come are heard at once.  `wtc.Atmosphere 0` turns it off.  Checks: the walk test 70 / 70, menu 73 / 73, the speakers' check 6 / 6 in the packaged game (peaks at 80 x 80: the click -10 dB, the tick -17, concrete -15, sprinting -11, the air -24 at the menu, -30 on B6),
  browser QA 15 / 15; the packaged game 729 MB (721).  Its benchmark was not clean (another game on the card); v2.7.15's is
  (`docs/bench/v2.7.14_standalone_rtx5080.txt`).
- **v2.7.13 (2026-12-20): the user's walk, part 2: the trench covers.**  `tools/unreal/export.ts`: each of the 66 cover plates (tag `arch:fdn:cover:plate`) a mesh by itself, centred
  on the plate (`architectural__checker_plate__cover_NN`; `site.json` `covers`), so the layers, the plain view and the steps' sound take it as any other piece; `build_site.py`
  places them as `AWTCCover` (new: `WTCCover.h/.cpp`): looked at within 7 ft, E or a click lifts it (1.5 s: up 1.1 ft, across, down); its place is found then: beside the
  trench, the side away from the body first, a level floor under nine points of it, the way over and the place clear of every post, curb, other cover and the body; refused with
  the reason under the crosshair (stood on; the body in the opening; no clear floor).  `WTCCharacter`: the body stands on an edge only with its middle within 0.4 ft of it
  (`PerchRadiusThreshold`; Unreal's default held it by its rim, so it walked across the open trench, 1'-11" clear, as if it were shut).  `DefaultEngine.ini`: the ray-tracing
  geometry pool 800 MB (Unreal's 400 warned on screen in the developer builds since the exact meshes; no difference in five benchmark runs).  Checks: the walk test 62 / 62 (new: every
  cover has a place; lifted, open, walked into, not shut over the body, jumped out of, put back exactly, not lifted from under the body, walked across; all 66 aside at once),
  menu 73 / 73, browser QA 15 / 15, the packaged game 274 – 335 fps at Epic at 1600 x 900 (as v2.7.12 within the runs' noise), 164 – 204 fps maximised at 2560 x 1417
  (`docs/bench/v2.7.13_standalone_rtx5080.txt`).
- **v2.7.12 (2026-12-20): the user's walk, part 1: the grating, the pits, the railing.**  The user walked the packaged game and sent six things to do before B1 (their words in §7
  item 0) and five pictures.  *The grating:* `scripts/build_site.py`: Nanite's fallback mesh exact (`fallback_relative_error` 0); before, traces under the grating found no floor at
  81% of 10,201 points and every hit tilted; now each hit on a bar level at El 274.0 (80% fall between the bars, as they should).  The build 2 – 8 min (the first with the exact
  meshes 8, the engine's cache after).  *The pits:* the new `look` command (`scripts/look.py`; `GetExposure` on the controller, read off the view by a scene view
  extension in `WTCSite`): the pit measured 0.03 – 0.09 cd/m2 with the fog, 0.001 – 0.005 without it, B6 7.0 and 4.2: the haze is given a start 100 m from the eye and the eye a
  floor, EV100 0 (`WTCSite::ApplyAirAndEye`); the levels, the grating and outdoors above the floor, unchanged.  *The model (both towers' builders, the browser viewer too):*
  `foundations.ts` the B6 slab over Tower A's pit walls and 703's casing to the inside faces, the 4" x 4" corner whole in it; `data/tower_a/b5_concrete.json` the west strip's rail
  round its north end (A-A-9 at 11.7 px/ft: across the end, the notch, back to the west wall; posts on the slab at El 250.5).  Checks: the walk test 50 / 50 (new: standing still
  on the bars at three spots, walking across them, beyond each steep stair's head), the menu test 73 / 73, browser QA 15 / 15, the packaged game's smoke check and benchmark:
  279 – 327 fps at Epic (v2.7.11: 275 – 320), GPU 2.6 – 3.1 ms, GPU memory 4.11 – 4.14 GB (3.75 – 3.78), RAM 2.00 – 2.06 GB, peak 2.7 (1.77 – 1.82, 1.9), 721 MB on disk (647)
  (`docs/bench/v2.7.12_standalone_rtx5080.txt`).
- **v2.7.11 (2026-12-20): the standalone game, measured; v2.7 closed** (the user: "go ahead").  `unreal/WTC1/Source/WTC1`: `WTCBench` (new: the packaged game's own
  benchmark and smoke check, `-wtcbench` / `-wtcsmoke`; `AWTCStops`, the stops in the map), `WTCAudio` (`CountSounds`, `CountClasses`), `WTC1.Build.cs` (RenderCore);
  `unreal/run.py` (`package`: BuildCookRun, Shipping without its symbol file, or `--development`; `standalone`: the packaged game or the editor's build run with its own
  benchmark, GPU memory from Windows' counter, the same table as `bench`); `scripts/build_ways.py` (the stops and the spawn as `AWTCStops`); `unreal/README.md`;
  `.gitignore` (`unreal/build/`).  `docs/bench/v2.7.11_standalone_rtx5080.txt` / `.json`.  The wrap-up: `CHANGES.md` v2.7; §7 item 0 and v2.7.1 – v2.7.10's log moved word for
  word to `docs/history/handoff_v2.7.md`, v2.6.9's to `handoff_v2.6.md`.  Found on the way: the editor's build in `-game` carries 2.3 GB of RAM and 2 ms of render
  thread a frame that the packaged Shipping game does not (the packaged Development build keeps the render thread's cost: Unreal's checks and stats); the in-game
  benchmark in the editor's build gives bench.py's numbers (229 – 238 fps, the atlas 65.9% at the spawn), so the two agree.  Checks: compiled clean; the Shipping smoke
  check (the menu, Explore, a walk, the plain view; 496 pieces, the ways, 22 sounds cooked); six benchmark runs; the walk test 41 / 41 and the menu test 73 / 73 (the editor's build, after the change); browser QA.

