# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (**public**, seen v2.10.8: its page opens without signing in, though it was meant to be private: nothing goes in that may not be handed on; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.20.17 (2026-12-30; package `WTC1_v2.20.17.zip`, 1.7 GB, in the Builds folder; started once from the packaged folder: menu, walk, door, the figure with the mop before a running sprinkler, night, True-Color).  Tower A's structure stands to **Floor 9, El 414**; B6, B5 and **B4 are finished** (architecture, MEP, fire alarm, shafts' pits; B4 to be looked over by the user in the package).  The player is a person who holds, touches and crawls; water runs over the floors.  **Now: B3 (§7): its strings are being read (`docs/readings/b3_architecture.md`: the core closes and agrees with the slab's openings; the outer rooms are next), then its walls, doors, finishes, MEP, by B4's process.**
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

**v2.20, B4's architecture (Sub-level 3, El 264'-0"), begun 2026-12-28: all of it, at B6's and B5's level** (doors, openings, jambs, louvres count as much as a beam's connections; the user: "be so so so careful and try your best").
   - **The reading is done (v2.20.0): `docs/readings/b4_architecture.md`:** sheets, finishes, every wall's string, doors, what of B4's concrete is off its strings, five questions with what is done without an answer.
   - **The rounds:** **v2.20.1 the concrete on its strings, the walls, the doors with their hardware: done; v2.20.2 paint, the blue glazed block, the corridor's floor, ceiling and fixtures: done; v2.20.3 the casings and the webs, F.E. 50's entrance: done**; **v2.20.5 the user's eight corrections, the closets' slabs, the janitor's closet, the fan room's louver: done**; **v2.20.6 the user's fourteen points, the signs and exit lights, the hose cabinets, J-4's rack, words as pictures: done**; **v2.20.7 the user's twenty-two points of the night, every wall against the sheets: done**; **v2.20.8 B4's MEP** (ducts M-A-9 rev 7, pipes M-A-9 and P-A-5 rev 5, electrical E-A-4 rev 1, T-S3-1): **done**; **v2.20.9 its sprinklers** (SP-1, SP-2, WTC-510.00 as installed): **done**; two of the user's points of that night with it (stripes, stair doors' locks); then the detail passes; Stair 3's and J-4's rails looked over; the other rooms' lights (with the MEP); the audit (`leak_check.ts`: no daylight in B6 once the shafts' walls stand), page and game alike.
   - **v2.20.7, the user's night list (2026-12-29), shortened to its points; done, but where said:**
     1. thumbturns move.  2. the corridor's end lights sit in the grid.  3. lights in the stairwells (two wait for B3's walls).  4. the stairs' stripes glow.  5. stair signs after the user's photographs and list (`docs/readings/stair_signs.md`, `data/tower_a/reentry.json`).
     6. metal floors diamond plate (A-AB-238: "checkered stl. pl.").  7. the fresh air plenum's walls the same line at B5 and B4.  8. three dampers that stood turned round ("it's intake not exhaust").  9. the conduit in F.E. 50's shaft, bent only as far as it must.
     10. strut everywhere, its flat back up.  11. the stairwells' concrete floors painted, a line to the flight up.  12. the plenum's sound goes up its shaft to B4.  13. light leaking at the NE corner and the SE ceiling: *to be looked at in the game's next build* (at the SE two outer walls ran on past the sheet's corner: taken out).
     14. J-4's exit plates on the doors toward it.  15. the gaps between slab and block closed.  16. the corridor's light: older lamps, warmer and duller, not all alike.  17. a denser click of the doors.  18. the bell at an arrival only.  19. the hose valves sound.
     20. the read-out carries the arrows, the lanterns gone; the panel's own window is too narrow for one.  21. keyholes, buttons, switches rebuilt (`src/gen/hardware.ts`).  22. the car's sill ribbed as the landing's (no sheet gives its profile); the dark strips are the leaves' rubber safety edges: kept.
     **And:** "rigorously checking each wall individually on the floor against the plans": done (`docs/readings/b4_architecture.md`, "Every wall against its sheet").
   - **v2.20.6, the user's list after walking v2.20.5 in the game (2026-12-28), word for word; done:**
     1. "the lights are def too bright" (B4's corridor).  2. "opening above the NW corner?"  3. "lumen error" ("Lumen surface cache atlas oversubscribed by 8.33%").  4. "several steel tabs are still visible".
     5. "lots of light leakage - this particular example at the NW corner, east of the FAI plenum".  6. "louvers on Sub3 different than Sub5 - is Sub3 set not ALD? verify on MA drawings".  7. "SE corner - same as NW corner - top not connected to slab above; why?"
     8. "grout around openings in the perimeter CMU where cross-bracing is visible".
     9. "There are only a handful of conduit runs on B6 that still need reworked. I don't want you to assign a generator to do it that applies a blanket fix. I want you to independently evaluate each of these (their locations seem to be pretty obvious in the photos) and route them in the clearly simpler paths that are available."
     10. "hanging things should be done with strut, not angle iron. or if you do have to use angle iron, why on earth would you have a narrow side facing up instead of on a flat side..."
     11. "cross bracing on b4 will be needing fireproofing- only those open to the room or shafts, if they are directly enclosed by CMU on both sides then they do not."
     12. "at the southern wall, there is a portion of the CMU that is butted outward. I'm not sure why."
     13. "on doors that have dead-bolt locks, there needs to be another keyhole or thumbturn on the other side of it. for most enclosed rooms a thumbturn is probably the right call? for doors that can be locked where both sides are both semi-public access then maybe two key holes? idk, maybe the plans confirm something."
     14. "add all appropriate signage in the next round as well."
     Then: "Thresholds look good; jan closet looks good; ceiling looks good; stair 3 strip not gone; J-4 strips ARE gone and the beam is fine as is; FE50 good."  "overall during this round as well, go around the build sprucing up the text, 3d and 2d, smooth over things that should be rounded but may not be, flesh out detail that maybe was only half way done or just a first pass, (key holes, text, outlets, switches, etc are all big things. Just work on these other items ive mentioned and a global increase in the level of detail."
   - **Carried over:** a closet's floor opening is slabbed shut once its conduits are through, its curb stays (RULES 163).  *Still to be answered:* the rails opened at B5 for PATH's ducts are not the only ones: ACS-S5-1's 30x42 by 501 and the 30" and 24" mains have openings too (`NO_ROOM`, `concrete.ts`).
   - **For B4's MEP, not before the user says so (ask once the architecture nears its end):** PATH's fans' wheels and coils at their scheduled sizes with the ducts of ACS-S5-S6, ACS-S5-S7 and VS-S5-S11 fitted (`docs/readings/b6_b5_mep.md`).  The order on record: the architecture B4 to Floor 8, then the MEP.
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
`docs/history/handoff_v2.4.md`; v2.15 – v2.19 `handoff_v2.15-v2.19.md`; v2.5 – v2.12 `handoff_v2.5.md` … `handoff_v2.14.md` there (v2.8 and v2.9 whole, v2.10 whole, v2.11.0 – v2.11.5, v2.12 and v2.13.0 – v2.13.8a whole) (v2.7's §7 item 0 and v2.8's §7 entry as they stood with them).

- **v2.20.16 (2026-12-29): the user's list of the afternoon (22 points, `docs/history/list_2026-12-29b.md`), and the rest of B4.**
  - *Water is one field* (`src/world/water.ts`, the same rules in the game's `WTCField.cpp`: **change both; `qa/water_field.ts` tries them in seconds**): cells of 6", each with its depth; it runs downhill (the ramp), a second head adds to the same water, a door holds it only while shut, over an edge it falls to what is below (F.E. 50's shaft: its own head now; the pit's pump starts by its float).  Indoors a puddle takes hours to dry (`Haste` hurries it for the tests).  Each footstep: one wet sole mark, one ring, one slosh.  Drops, spray and steam (`M_Spray`, `M_Steam`) are fuller, and what falls makes rings in the water that is there.
  - ***The page has none of this*** (the user: "the webpage doesnt need those physics. its starting to get very bogged down"; RULES 215): water, spray, mop, extinguishers in the hand and drifting dust are the game's only; `src/render/water_view.ts` and `qa/water_page.py` are gone, the page gives its geometry back after the 4th picture (`dev_view.ts`): copies of it 1901 MB -> 110 MB, heap 3724 -> 1674 MB, a picture 20 - 30 ms -> about 6 ms, ready after 67 s instead of 77.
  - *Things to take in hand* (`World.items`): extinguishers (ten, in cabinets beside each stair door on B6 and B4: `stair_gear.ts`): the nozzle goes where one looks, the hose after it.  The janitor's mop in its bucket (`mop_bucket.ts`, a 44 quart one): the bucket rolls after one, the mop takes a gallon and must then be wrung out over it.  E takes and sets down, the left mouse button sprays, mops, wrings.  Near a wall both are drawn in (`WTCWater.cpp` `Way`).
  - *The player's figure* (`WTCFigure.h/.cpp`; the user: "drastically overhaul the playermodel"): a MetaHuman body and head from the engine's install (`unreal/scripts/figure_out.py`), clothes cut and draped on it (`tools/figure/dress.py`: the shirt is let settle once more with the arms hanging), face, hands and hair painted (`paint.py`), Epic's mannequin's movements turned to its own bones (`moves.py`; the crawl is worked out there), built by `build_figure.py`: **`python unreal/run.py figure`** makes it all, some 5 minutes.  Nothing of Epic's is in the repository: it lies in `unreal/import/figure` and `Content/Figure` (gitignored).  Clothes after the user's photographs: collar even all round, normal rise, flat front, hems resting on the shoe.
  - *It touches what is round it* (the user: "full collisions and cannot phase through itself or other objects"): `UWTCFigureAnim::Touch` moves the body off walls, sets each foot on its own step, stops a hand; players stand in one another's way.  `tools/figure/touch.py` measures every movement for limbs in one another; `DeepestInWorld`, `PalmSide`, `WristStrain`, `HeldInWorld` do it in the game.  ***Hands*** (the user: "the hands themselves look so contorted and spun around to hold things, and was doing so backwards"): a fist round a bar is not set, it is looked for (`Take` in `WTCFigure.cpp`): of all the ways an arm could take it, the one with the least roll of the forearm, bend of the wrist and swing of the elbow (`FStrain`), shared out along the forearm's two twist bones; what is held has a direction toward the thumb (`Bar`: the light, the nozzle's tip, up the mop's handle).  Seen from outside things are carried where arms carry them (extinguisher at the left side, nozzle and flashlight before the right hip, mop at the breast); out of one's own eyes they are held up into the picture as before.  The right hand goes out to knobs and switches (`HandTo`), the shoulder after it if it is far (`Lean`).  E takes a switch by its plate too (2 1/4" round the place looked at).
  - *Keys:* F5 own eyes / from behind / from the front; **C crawls** (till C, Ctrl or Space), Ctrl crouches.  LAN page: oneself, turned by the mouse, and twelve shirts.
  - *Tests:* `python unreal/run.py figures` (`WTC_ONLY=hold`: hands from all sides, walls, steps, switch and knob, crawl; one part alone with `WTC_HOLD=hands`, `steps`, `use` or `crawl`; `f5`), `WTC_ONLY=hand python unreal/run.py plant` (extinguisher, mop, footsteps), each about a minute.
  - *Fire alarm* (all five NIST NCSTAR 1-4 reports read whole; RULES 205 turned round, 209): B4 has its break-glass station (a push button behind a door), the terminal cabinet and the five conduits to the southeast corner again; flow alarms on risers A and B with cabinets and conduits, saying whether water flows; conduits of the stairs' lights, signs, stations and phone.
  - *F.E. 50:* the compensating wheel 4'-1" across (the ropes' distance), pairs of buffers; the pit's controller, receptacles and light where one reaches them and fed; hoistway doors open by hand on inspection; the car does not run with a door open, on inspection neither (door contacts: Manual No. 20).
  - *Electrical:* the storage's lights on the ceiling again, their conduits beside them; the receptacles' conduits in the slab (`tools/plans/b4_floor.py`, RULES 213); a light in the refrigeration plant's vestibule (ASSUMED).
  - *Sprinklers, SP-1 / SP-2 read again:* all 371 heads; the garage's 4" feed down riser B's shaft; flushing connections, hose-end drains.  Nothing grooved: "screwed".  *Risers:* where no clamp had room, lugs on the floor or a frame off the shaft's wall (`lugsOn`, `frameOn` in `mep.ts`).
  - *Also:* braille on the stair's floor sign; the mop basin's drain on into P-J-2's lines under B6's slab; PATH's 35 x 12 inside the footprint.
  - *Checks (2026-12-29, night):* the page's suite 17 of 17, `menu_check`, `lift_page` 51 of 51, `plant_page` 24 of 24; in the game `figures` 38 of 38, `lan` 28 of 28, `plant` 259 of 260, `lift` 61 of 63, `doors` 409 of 443, of which all but the three below were the test's own (it did not know the stair doors' locks and bars, nor the small cabinets; mended, the cabinets 37 of 37).  The three left open were closed in v2.20.17.
  - ***v2.20.17 (2026-12-30):*** F.E. 50's sump pump: the tie-down channels lay flat on the pit's floor and dammed the water (4 1/2" deep between them, dry at the pump): they stand on 1/2" shims now (ASSUMED: no sheet says how they are set), and the water runs under whatever stands off the floor (`WTCField.cpp` `Look`, `At`; `src/world/water.ts` the same; a door's leaf, shut, still holds it): the pump starts after 29 s, 20 s in `qa/water_field.ts`' own copy.  In the game: water 13 of 13, `lift` 63 of 63 (Floor 9's button had been looked at while the body was still being moved by the wall), `doors` 447 of 447 (the stairs' locks and panic bars as the user's rules have them; the small cabinets from where a body can stand); page: 17 of 17, `lift_page` 51 of 51.
  - ***Never end a game's test run from outside*** (a time limit, Stop-Process): on 2026-12-29 such a process hung in Windows, one core busy, and the next one froze as it closed; Stop-Process did not clear them; the user ended them in Task Manager (End task on the main Unreal process under Claude), and that did, no restart needed.  `run.py` does not count one that has ended.
  - *Order of the generated files after a change on B4:* `b4_sprink.ts` (it does not look at the lights' conduits), `mep_check.ts` (the dump), then `b4_wires.py`, then `b4_floor.py`.
- **v2.20.15 (2026-12-29; v2.20.14 and .15 in one commit): rounds 2 and 3 of the user's 17 points: conduits, clamps, the shuttles' pits, sprinklers and water.**
  - *(2) Conduits:* the storage's lights and lampholders have theirs: which light hangs on which after E-A-4 (`LINKS` in `tools/plans/b4_wires.py` -> `b4_wires.json`, 154 links), run exposed right under the beams, box to box.  The sheet draws most as concealed; the storage is bare, so they show.  **After any change of a duct or a light there: `mep_check.ts` (the dump), then `b4_wires.py`.**
  - *(17) Riser clamps* on pipes and ducts that go up through a floor (`riserOn`, `shaftOn` in `mep.ts`).  Without room for one (listed by the build, RULES 203): ducts ACS-S5-2, ACS-S5-1 to the shaft by 502, ACS-S5-5 by 1006, ACR-S5-2's return and 25 x 13, VS-S5-10 south west; pipes 16" CHWR/CHWS-L to the Northeast Plaza, 24" CHWR/CHWS-L to the 7th floor, 6" LPS-1, 4" cold water main, 1" cold water SL-2, 4" ACWR-3.
  - *(3) The pits of elevators 5, 6, 7, 16, 17:* tie-down channels, buffers' pipes, rails, compensating wheels, governors' and selectors' weights, ladders (`shuttle_pits.ts`, `docs/readings/shuttle_pits.md`).  What stands above B3's floor comes with B3.
  - *(11) Sprinklers and water:* a head looked at is set off with E (again: a new head in its place); water while the valves before it are open (`World.heads`, `needs`).  The water spreads over the floor from where it falls, round what stands there; walls and shut doors hold it, an open door lets it through; it dries.  Hose bibbs too; the mop basin drains.  Game: `WTCWater.cpp` (`M_Spray`, `M_WetDark`, `M_WetGloss` in `build_ways.py`); (the page's own went in v2.20.16).  Tests: `WTC_ONLY=water python unreal/run.py plant`.  The rates are ASSUMED.
  - *The user, on the way:* the 25 x 13 return went through Stair J-4's vestibule: M-A-9 rev 7 has that vestibule's south wall 3'-6" further north than the architect's later plan; the duct goes round it now, the EXIT sign over that door stands beside it, under the duct.  T-S3-1 (and T-S2-1, T-S2-2) are units of their own in the layers; the toilets' exhaust has a place of its own: nothing of B4 is left in "Other".
  - *The water, corrected on the user's word* ("instantly turning a square shaped area into "wet" with a wet paint looking surface instead of puddling water that expands outward"): its material had not compiled and Unreal drew a black stand-in over the whole square; now a puddle with an uneven edge that creeps out (128 ft square at most).  `plant.py` asks since then whether every material compiled.
  - *What remains for B4:* the garage's 4" feed off riser B (route ASSUMED); the sidewall head in F.E. 50's shaft; couplings, flushing connections, hose-end drains; the twelve risers above without a clamp.  With other levels: the pits' upper parts (B3), the drains below the slab (B5's sprinklers), the storage's layouts (from the user), the west openings (the sub-grade).  **Asked:** where PATH's 35 x 12 comes from; whether a sprinkler's flow detector rings the alarm.
  - *Checks:* the page's suite 17 of 17 (none of the old overlaps left); in the game the water 8 of 8, pictures of the pits and the duct.  **Still to run in the game:** `lift`, `plant` (whole), `doors`.
- **v2.20.13 (2026-12-29): what the user found broken on B4 (17 points; rounds 1 - 3).**  Their review of the game at v2.20.11.
  - *Round 1, done:* (1) no light on B4 hung on its switch: now after the letters on E-A-4 (`LAMPS`, `BREAKS` in `b4_elec.ts`; a switch may break two circuits: id `.../2`), the corridor's two key switches turn with their keys (a: south, LPC-1; b: north and F.E. 50's lobby, LPC-3); three pit lampholders that were missing.  (4) the register's branch by F.E. 50's lobby left its duct 2" under the duct's bottom.  (5) yes: four corridor fixtures FC1-E are on the emergency panel, by no switch.  (6, 8, 9) **the 1967 alarm's station, five cable conduits, pull box and terminals are gone** (the system was made new after 1993; no sheet of the new one shows B4); the telephone in Stairway B works, a manual station stands at each stair's entrance (NIST NCSTAR 1-4C; places ASSUMED), all in the fire alarm layer.  (7) stair signs measured again on `106 Floor Stairs.png`: 16 x 13 3/4" and 12 x 9 3/4".  (10) the ducts' access doors open (kind `access`).  (12) the lamps' glass came back dark after a breaker was off and on: the game had let its material go (`Glows`).  (13) a lit button's number shines, not its square (`M_GlowInk`).  (14) the car's upper read-out stood 0.02" before its window.  (16) T-S3-1's lock-out hung past its starter (built before the MCC).  Shaft S7-13's south end by column 409 (M-A-9 rev 7).
  - *A check for good:* every switch, button and starter has something on it (`qa/checks.ts`); `unreal/run.py` starts no second Unreal while one runs.
  - *Read wrong before, now right:* the fan room's lights hang on LPC-10, the light at (-43, 32) on LPC-4, the north plenum's east row on RPC-9 (always on), the south plenum's pilot switch is by its own door.
  - *(15) kept, the user to be told:* the only wall openings on B4 without a duct are the eight over the corridor's ceiling: M-A-9 rev 7 itself writes "transfer air above ceiling, see dwg. no. A-A-10" across them.
- **v2.20.12 (2026-12-29): round things look round on the page too.**  Fans' scrolls, elbows, cones: the page takes the true normal of each piece (`Solid.smooth`, as the game does since v2.18.1): the tone runs over the joints, lines only at true edges (`dev_view.ts`).  The game: no change.
- **v2.20.11 (2026-12-29): the "light leaks" were dust, and the mop basin runs.**  The bright flecks in the northeast by J-4 and at the southeast ceiling were the dust at the registers (v2.17.0): specks up to 1.5 cm, lit by the light Unreal reckons for the air, which knows no
  shadow of the lamps; now under half as large, darker, seen only from close by (`M_Motes`; a hose bibb's drops as before, by `Wet`).  B4's mop basin: its two handles turned but no water came (only names in HB- counted as taps): `tap` in `plant.ts`, `IsTap` in the game, its
  two pipes a load of the building's cold water main (`b6_net.py`; the net made anew also follows seven pipes moved since v2.19.13).  The grid of lamps has room for 48 lights a cell (one overrun seen on B4).  Read: B5 on the lease exhibit (agrees), B3's plans A-A-13 and A-A-12, with a list of
  what is as on B4, new or gone.  **Not run to their end:** the game's plant tests (114 passed, then the process hung on files another pass was writing; the basin is tried on the page only), `doors` and `lift` on this build; one Unreal process at a time, `build` does plain, audio and ways itself.
- **v2.20.10 (2026-12-29): the small things, and the later plans found.**  The overlap check's old list of 54 trifles is empty (pull boxes' drops on their covers, F.E. 50's hinge, bends in walls); every duct and pipe on B4 has a hanger or a strap (two flat straps where there is no room for strut), the pits' sprinklers are clipped to the walls.  Read: the REOA set of 2002, the lease exhibit of about 2001 and the fire safety plans: B4, B5 and B6 agree with them; three later changes on B6 asked.  B3's sources listed there.
- **v2.20.9 (2026-12-29): B4's sprinklers as installed.**  370 heads on 661 lengths of screwed pipe, two risers with working OS&Y valves, flow detectors and drains, the pits' sidewall heads; the 12" condensate main moved to where the sprinklers' contractor found it (SP-2), four ducts under it; the ducts 1 1/2" lower; the five cable conduits 1'-5" south, clear of main G; **B4's ducts and pipes have their hangers** (v2.20.8 had none: `hangAll` looked no higher than B4's own floor); 13 more lights hang lower, one more aside.  Also: v2.20.7's C++ had not compiled (a hidden member in `WTCLift.cpp`): fixed.
- **v2.20.8 (2026-12-29): B4's mechanical, plumbing and electrical work; stripes and stair doors' locks after the user (RULES 198 - 201).**  96 ducts with 107 registers, 53 pipes, 246 lights, 55 devices on the walls, two panelboards, the five cable conduits through the beams' own sleeves, the transfer fan T-S3-1 with its lock-out, the mop basin's water, drain and faucet.  Column 903's riser at B6 and B5 is waste, not vent.  New: a stair's door is locked by the re-entry list and free by its bar, in the page and the game.
- **v2.20.7 (2026-12-29): the user's twenty-two points of the night; every wall of B4 against its sheet (RULES 193 - 197).**
  - *The wall check* found one error: the outer walls ran on past 301 and 259 round a corner that is outside the tower (A-A-10, A-A-12): they stop at the columns' blocks.
  - *Small things put right on the way:* walls end under the 18" edge of B3's slab; the guard rails' posts stand clear of the columns' parging; no black patches for a strut's slots, real holes; six light stems, five boxes and four conduits that touched what is beside them; the suite counts sixteen checks.
  - *Built and tested in a frozen copy* (the tree as it stood, outside the repository) while the MEP went on in the repository: page, whole suite.  58 pairs of the oldest kind left (a hub through a cover, 0.1"), 110 before.
- **v2.20.6 (2026-12-28): the user's fourteen points after walking v2.20.5, B4's signs and hose cabinets, painted words as pictures (RULES 185 - 191).**
  - *1, light:* the corridor's fixtures give 1,600 lm (one 40 W lamp each: ASSUMED), their lens a dimmer material of its own (`lamp_lens`).  *3, "lumen error":* the store of lit surfaces is 5632 (High) and 7168 (Epic).
  - *2, 5, 7, the corners' open tops:* the corner walls had stopped level at El 271'-9" (my mistake): each now goes up to the concrete over it.  *8, grout:* `Walls.seal` closes the perimeter columns' own block too, in 1/2" steps beside a slanted brace.  *11:* the bracing a room or a shaft can see is sprayed up to B3, plates and webs (`open4` in `b6_spray.json`).
  - *4, tabs:* cut back (`b4_tabs.ts`), the eight at the tower's corners too, where a brace's plate lies between the seat and the column.  *12, the south wall's part that stands out:* built (A-A-10 rev 14; 5" read off a worn string); B5's block under it ends at El 257 (`south_jog.py`, run after B6's walls).
  - *6, the louver:* a plain fixed louver on A-A-10 and M-A-9; B5's and B6's are automatic dampers: different on purpose.
  - *9, conduits:* ten ways laid by hand, `tools/plans/b6_hand_ways.py`: **run it after `b6_lightpower.py` and `b6_fire.py`, which overwrite them.**  *10:* duct hangers of strut (`mep.ts`).
  - *13, locks:* a thumbturn inside enclosed rooms, a second cylinder elsewhere; both work in page and game (`back` in the door's lock).
  - *14, signs:* `tools/plans/b4_signs.ts` -> `b4_signs.json`: 4 exit lights (E-A-4), 18 signs.  Stair 3 reads STAIRWAY B on B4's and B6's signs (RULES 192); J-4's and K-1's public names are not known: **ask**.  None on the storage rooms until the user's layouts come.
  - *Hose cabinets:* closed steel boxes with a glass door, the risers behind them (RULES 191); J-4's rack at B4; the page and the game draw clear glass on moving pieces now.
  - *Words:* `tools/plans/letter_sheet.py` (Roboto Bold, Apache 2.0, from the Unreal install) -> `data/letters.json`, `assets/page/letters.webp`, `unreal/letters.png`.  Painted, stencilled and printed words are one flat piece with `Solid.text`; raised ones solid, with round letters.
  - *Detail:* receptacles and switches with real plates, slots and screws; the key cylinders' keyways; the glazed block's four outside corners rounded.
  - *`unreal/blocks.py`:* a game build that only adds materials stays partial.  (This round: 2,152 of 6,944 blocks, 14% of the triangles.)
  *Checks (page):* type check; the whole suite against v2.20.5's: overlaps 99 (110), z-fights 6 (31), none new; F.E. 50's doors at one conduit and the count line as before; `lift_check.ts` 129 of 129; `door_walk.ts`: B6's transfer plenum's two doors and F.E. 50's closer as before; a picture of each of the user's places.
  *The game:* compiled, exported, 2,155 blocks imported; the closing check: 6,941 blocks and 724 doors, no fault.  Looked at in 22 places, shaded and True-Color: the corridor's light calm, the leaking corners dark, no surface cache warning.  `blocks.py` now takes the old pieces off the disk before the editor starts (inside it, 1.4 s apiece).  **Still to run when the user's test window is closed:** the build with Stairway B's signs (they are in the page), `run.py doors` (its lock test now unlocks from the other side) and `run.py lift`.
- **v2.20.5 (2026-12-28): the user's eight corrections to B5 and B4; the janitor's closet finished, the closets' floor openings cast shut, the fan room's louver.**
  - *J-4 at B5, "two of those strips again":* the air over B6's vestibule partition belonged to no space in `b6_paint.ts`, so the wall there stayed gray: what is empty beside a stair is now the stair's.  Only J-4's pieces were taken over into `b6_paint.json` (74 pieces, 9 splits).  Beam 5161's casing goes on to the stair's west wall (ASSUMED so far; its flanges had shown as gray lines).
  - **Asked, open: J-4's headroom at B5.**  Beam 5160 (16WF40) hangs by SA-4 rev 6 note 1 ("beams at -15" below reference floor line except as noted") with its casing's underside at El 261.21: 8'-2 1/2" over the floor, 6'-11" over the flight's second step.  A-A-18's section draws it about 8" higher.  Left on the structural sheet until the user says.
  - *Janitor's closet:* the 2" over the waterproofing (A-A-11) was missing, so the walls hung; block with spray glazed coating (material `spray_glaze`; `Paint.room` in `b6_walls.ts`), hung ceiling, the mop receptor a white fiberglass basin (the user: "the same white fiberglass as normal ones"); its door 7'-0" (RULES 184).
  - *F.E. 50:* B6's number lights in the same color as every other on the page (it burned orange; the game had it right); the shaft's north wall ends at column 704, which is sprayed up to B3's slab (RULES 183).
  - *Doors:* aluminum strip where the floor's finish changes, ten doors (RULES 181; `saddles` in `b4_ceiling.json`).  *Ceiling:* the metal edge round concrete that comes through (RULES 182); `b4_ceiling.py` no longer takes its own last ceiling for an obstacle.
  - *Stair 3 at El 274, east side:* the casing was there, 1/4" behind the wall's face under a strip painted as block: one flush strip of concrete now (`b4_walls.py`; `b4_paint.py` leaves a casing's concrete bare).
  - *Cast shut (RULES 163):* Electric Closet C, the shafts by 508 and 1008.  *`src/building/b4_fittings.ts`:* louver 9'-0" long, receptor.
  - *Told, not decided:* A-A-4 has the stairs' ceilings "concrete, painted"; the model's are bare.
  - *`src/gen/openings.ts`:* an overlap under 1/80" is no longer cut (it left hairs of concrete beside a conduit's hole).
  *Checks (page):* type check; the whole suite: nothing new (the old 110 overlaps, 31 z-fights, F.E. 50's doors at one conduit, the count line); `lift_check.ts` 129 of 129; `door_walk.ts`: a body through every door of B4, the two doors of B6's transfer plenum as before; a picture of each corrected place; three calls put in on the page's panel, all lamps alike.
  *The game:* exported; its build went whole (the round changed the export's own files), 1 h and more: **its walk and pictures were still to come when this was pushed; what they gave stands in the next entry.**
- **v2.20.4 (2026-12-28): F.E. 50's arrows tell the way it goes, STOP stands on its button; Manual No. 20 read whole.**  The user, watching the game's test: "the STOP should be in white text on the button, not under it"; "the up arrow above the b6 button illuminated instead of the down one".  P. 2-23 and figure 2.44 have it so: the number lights with the direction of travel (it had always been the one up, never read in the manual).  `lift.ts` / `WTCLift.cpp`: `u..`, `d..`, `b6up`, `b6dn`; the lettering in `pushPull` (`fe50_car.ts`), cab and roof alike.  *"go ahead and read that entire manual"*: `docs/readings/manual20_elevators.md`: every car's stops, pits and rooms in Tower A, how a car answers, what each picture is good for: **opened before anything of an elevator is built (RULES 179)**.  RULES 180: time saved where it is safe.
  *Checks:* type check, `lift_check.ts` 129 of 129, the game's elevator test 63 of 63, the car's pieces against each other (its old hundredths alone).  The whole suite: v2.20.3's.  *v2.20.4a:* pushed before its z-fight check had ended (it had run out of memory): STOP's letters lay in the head's plane at 24 spots; now 1/16" before it, 31 old pairs left of 37.  **The z-fight check run alone needs `CULL=dist/cull_<newest>.txt`** (`SEC=zfight:0/2` and `1/2`), or it works the hidden faces out itself and dies; a check is read to its end before the push, in a step of its own.
- **v2.20.3 (2026-12-28): B4's missed encasements, no block in any beam's web, F.E. 50 at B4, and the user's corrections to v2.20.2 (RULES 174 - 178).**
  - *The casings:* 42 pieces round Stair 3, Stair J-4 and both A.C. shafts by the plenums (`tools/plans/b4_concrete.py`; which beam and why: `docs/readings/b4_concrete.md`, v2.20.3).  v2.2.21 had taken "no casings" for all of B4.
  - *The webs:* `tools/plans/web_clear.py` cuts B6's and B5's walls (`b6_walls.json` with `b6_paint.json`, together: **after a new `b6_walls.py` / `b6_paint.ts` it has to be run again**) at the casings and out of every web, grout where a wall crosses a beam; `web_block.py` lists what is left: slivers of 0.8 ft and under in all, at 11 places.  Not cased on any sheet, so the wall goes up beside them: 3950, 3998, 3942, 3943, 3947: **ASK** if the user knows otherwise.
  - *Flush:* the slabs' edges and casings in shafts and stairs on the walls' faces (`shaft_fill.py`, `src/building/shaft_fill.ts`; measured by `shaft_flush.ts`); Stair 3's and J-4's openings on their strings.
  - *The corridor:* the beam seats' plates cut back into the block (`src/building/b4_tabs.ts`); the ceiling's metal tees between the tiles; the slot by CE6 / PE7's pit closed; every slot left beside steel grouted, the tile over it (`Walls.seal()`); no boards in the openings to the unbuilt sub-grade (they are open: one can step out and fall).
  - *F.E. 50:* its entrance at B4 (page and game: a list of landings, each with its hall station, key and doors); the cab's doors ride with the cab (page: they had stayed at the floor the trip began).
  - *Checks:* type check, build, floating steel, floor drops, walk-through, the mesher, grilles; the suite's old findings alone (110 overlaps, 37 z-fights, F.E. 50's doors at one conduit, the count line), none of this round's; a body through all 22 doors of B4 (`door_walk.ts`), `lift_check.ts` 128 of 128, the page's viewer 6 of 6 and menu 9 of 9.  *The game:* every block built and in its place; F.E. 50 ridden to B4, stepped out of, called from B4's hall and ridden home (`unreal/scripts/lift.py`).  Not measured: the benchmark.
  - *A mesh's name* has letters, figures, _ and - alone (the export stops at any other: Unreal writes a space or an @ as _, and the build does not find the block again: it cost this round an hour).
  - **Found, older than this round, left for a follow-up:** the 4" LPR main stands across the way before both doors of B6's A.C. transfer plenum (`door_walk.ts`: one can get out, not in; v2.20.2's model gives the same); a 6" strip of B5's wall in Stair 3 (E 78'-2", N 104'-10") has no paint; `door_walk.ts`'s closer test does not know that F.E. 50's doors are the car's.
  - **The order the files are made in:** `b4_concrete.py` - (empty `shaft_fill.json`) `b6_dump.ts` 262 276 - `b4_walls.py` - `b4_paint.py` - `b6_dump.ts` ALL=1 240 276 - `web_clear.py` - `shaft_fill.py` - `b4_ceiling.py` - `web_block.py`.
- **v2.20.2 (2026-12-28): B4's finishes; the corridor in blue tile (the user's word, RULES 173), its suspended ceiling with 25 recessed fixtures, its dark vinyl tile.**  `tools/plans/b4_paint.py` writes `data/tower_a/b4_paint.json` (each face by the room before it, A-A-4 rev 19): glazed block in the corridor and both lobbies, paint in the stairs and the janitor's closet, parging in the plenums, the storage, the columns in it and the shafts bare (the user; tenants' layouts to come).
  The glazed block: 8" x 16" in stack bond, blue over four courses of gray slate (to El 266'-8"), up to +8'-0", plain block over it (`buildWalls`: `Paint.mats`, `band`, `top`).  `tools/plans/b4_ceiling.py` writes `data/tower_a/b4_ceiling.json`, `src/building/b4_ceiling.ts` builds it: 1,580 tiles at +8'-0" and +7'-6", the steps at N 177'-6", 146'-11 1/2", 56'-2", 14'-3" (A-A-10, plan and sections A, C, D), carriers and straps over it.
  New materials `glazed_blue`, `glazed_slate`, `vinyl_tile`, `acoustic_tile` (page: layers 13 - 15, **the last three of the four bits**; Unreal: `SCANS`), their pictures by `tools/materials/unreal_scans.py glazed`.  ASSUMED: the blue's shade, the paint's cream, the floor tile's size, the fixtures' lumens; they burn on a circuit of their own, `B4 corridor`, till the MEP gives them theirs.
  *Told to the user, not decided:* some ten beam seats and clip angles stick 1" - 2 1/2" out of the corridor's block just under the ceiling, no sheet covers them; a casing hangs 1" under the ceiling at N 80'.  *Checks:* the suite as at v2.20.1 (the same 110 + 37 old findings, none of this round's).
- **v2.20.1 (2026-12-28): B4's masonry and its 22 doors; its concrete on its strings.**  `tools/plans/b4_walls.py` writes `data/tower_a/b4_walls.json` (dump: `b6_dump.ts <out> 262 276`; the tools both levels' walls are made with are now `tools/plans/wall_kit.py`, B6's output proved the same byte for byte);
  `src/building/b4_walls.ts` builds it with B6's builder (`buildWalls`), tag `arch:b4w`.  The corridor and its two lobbies in 8" glazed face block, the pits, the shafts, Stair 3, the closets, 3" block round every column, the plenums' 1'-0" double walls, the shafts along the outer wall, the outer wall with J-4 and the fan room.
  Laid over A-A-10 and A-A-11 and looked at wall by wall; that found seven shafts alone by the core's columns (502, 507, 508, 608, 1002, 1007, 1008) the reading had left out, and two doors hinged on the wrong jamb.
  The five openings on the west side, the lobby's, J-4's and the plant stair's door have a plain hoarding at the tower's line (kind `stop`, on no sheet).  ASSUMED: two doors as drawn (electric closet C, the janitor's), the louver's foot, the northeast corner's walls (the reading says which).
  *Checks:* type check, floating steel, floor drops, walk-through, the mesher, grilles ok; nothing of this round's overlaps or z-fights; a body through every door of B4, B5 and B6 (`door_walk.ts`, now with B4's); `leak_check.ts`: 25 holes left, slits under 1 1/2" in B6's own outer wall at braces and pipes, none at B4.  **Failing since before this round (v2.20.0's own model gives the same 110 pairs), listed for a follow-up:** 110 overlaps and 37 z-fights by hundredths (light stems 0.6", jbox covers, conduit hubs and hangers, F.E. 50's car), F.E. 50's doors 1/4" into the conduit to its pit's receptacle, `tools/test.mjs` counting 16 checks for 15.  `ONLY=<tag regex> SEC=overlap` now checks what a round touched alone, in about a minute.  *Moved with it:* both standpipes SL-1 and SL-2 and the 3" vent by 903 come up inside B4's hose cabinets' boxes and pipe space (P-A-5 rev 5), 22 conduits and VS-S5-10's risers inside B4's corrected openings.
- **v2.20.0 (2026-12-28): the reading for B4's architecture; the hand-off tidied.**  Nothing in the model changed.  A-A-10 rev 14 and A-A-11 rev 9 read chain by chain against SCA-3 and SCA-4: the core closes from N 146'-8" to 60'-6", all fourteen shafts along the outer walls agree with the concrete's openings.  Found: five places of B4's concrete off their strings by inches (listed there); the plenums (the fresh air intake's, M-A-9) and the storage open to the sub-grade on the west side in five places.  The logs and queues of v2.15 - v2.19 moved to `docs/history/handoff_v2.15-v2.19.md`.
  *Checks:* the page builds.  The offline suite: 9 of its checks ok, **6 lines fail, all of them in the model as v2.19.15 left it** (this round touched no model file; v2.19.13 to .15 had not run the suite, at the user's word): the lights' stems of B6 / B5 up to 0.6" in concrete and flush with a beam's plate (110 pairs, 37 z-fights), one conduit (ERPCSL5A-2, FD-E at -9 / 12, to F.E. 50's pit receptacle) 1/4" in the way of F.E. 50's doors at B6.  To be put right before B4's walls are built (told to the user).
