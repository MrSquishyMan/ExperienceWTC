# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (private; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.7.2 (2026-12-19; conversation v2.7, on the user's computer: **optimization, lighting fixes and engine updates**, §7 item 0; v2.7.1 the engine measures itself, v2.7.2 the light fills in and settles)  ·  **Next:** v2.7.3: the atlas (the 3" asked, not 18.8"), then the draw calls and the exposure meter (§7 item 0); **B1 structure** (El 294) after v2.7
Read `PROCESS.md`, then this whole file, then `RULES.md`, before doing anything. This file is updated and pushed at the end of every round.

---

## 0. Versions and rounds

The full process is in **`PROCESS.md`**: bottom-up, floor by floor, zone by zone; disciplines Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; one conversation = a major version (v2.0, v2.1 …), one round = a minor version (v2.0.1, v2.0.2 …), each round one commit, version in its title, pushed to `main`.

**Keeping this file short** (v2.2, after the user's "why does this fill up so fast"): every new conversation reads this file in full (and only what `CLAUDE.md` lists), so it holds only the current state, the queue, the open questions and the log of the current conversation.  Round-by-round status sections (§6 letters) may be added during a conversation; at its end they and the log move word for word into `docs/history/` and `CHANGES.md` gets the conversation's summary.  Detailed readings belong in `docs/readings/`.

**User starts a session:** new conversation → "v2.x, repo MrSquishyMan/ExperienceWTC" + the work load. If GitHub access fails, upload this file and `PROCESS.md` instead.

---

## 1. The project

A walkable reconstruction of **1 World Trade Center (North Tower)** as of **Tuesday, September 11, 2001, 8:00 AM**. The standard is the user's: *"hero level quality on everything."* This is a **restart on fresh foundations** (decided 2026-11-17). Everything learned in the first 74 rounds is kept as reference in `legacy/`, but none of the old code runs.

**Why restart:** the old build (`legacy/`) reached a lot: floors 77–83 inside, B1, the base, the carport, the crown, plus power, traced light, elevators, alarm and multiplayer. But it was built with hand-placed numbers and patches on a 2021 engine, and quality was drifting. The fresh build turns that knowledge into data and generators.

---

## 2. Stack (approved by the user 2026-11-17; built in v2.0.1)

- **Language:** TypeScript, strict (`npm run check`).
- **Renderer:** three.js r187 `WebGPURenderer` (TSL node materials); falls back to WebGL2 by itself where WebGPU is missing.
- **Light:** traced, our own engine (`src/light/`): WebGPU compute on the renderer's own device; the same algorithm on worker threads for WebGL2.
- **Build:** esbuild → **one self-contained HTML file** (`npm run build` → `dist/wtc_v<version>.html`, 7.8 MB with the scanned materials and the cover). Workers, the scans (`assets/scans`) and the cover (`assets/cover`) are inlined.
- **QA:** `python3 qa/run.py` (Playwright + headless Chrome; WebGPU in software via SwiftShader). Claude's machine has no graphics card:
  - headless Chrome **cannot present a WebGPU canvas** there (the GPU process dies on the swap chain). QA therefore runs WebGPU with `?offscreen`
    and takes its pictures with `__WTC.snapshot()`: the view rendered into a target and passed through three's own output transform (AgX, sRGB).
    The real canvas is checked through the WebGL2 path (`?gl`), which presents normally.
  - real speed can only be measured on the user's computer: the HUD shows fps, the light engine's ms per batch and its sweeps.
- **Running on the user's own computer (v2.7 on, for the rendering work):** Ryzen 9 7900X (12 cores), 96 GB DDR5-6000, RTX 5080 (16 GB), Windows (2026-12-19).  A local session there has the real graphics
  card, so the lit view, the benchmark (B) and the pictures can be taken by Claude.  **This card is far above most: a fps that is fine here says little about weaker machines; judge by milliseconds and by memory too.**
  - First time: Git, Node 22+, Python 3.12+ and Chrome; then `npm ci`, `python -m pip install playwright numpy scipy opencv-python pillow`, `npm run build`.  It is `python` there, not `python3` (so `python qa/run.py`, not `npm run qa`).
    Set `PYTHONUTF8=1` (our files are UTF-8).
  - `qa/harness.py` finds Chrome and uses the real card on Windows by itself (GPU=0 goes back to software).  **Set up and run there in v2.7.1:** Python 3.12.10 installed per user
    (winget; `C:\Users\<user>\AppData\Local\Programs\Python\Python312\python.exe`, on PATH in new shells), the pip packages in; build 41 s cold, offline checks 19 / 19, quick QA 226 s.
  - **The benchmark on the real card:** `python qa/bench.py <label>` (v2.7.1): a visible Chrome window, the site at default settings, 20 s held still, the six stops; writes
    `docs/bench/v<version>_<label>.txt / .json`.  The Claude app's built-in browser runs WebGPU on the card too (`.claude/launch.json` serves `dist/` with `tools/serve.mjs` on port
    8137): numbers only while its pane is on screen (hidden, it runs as a background page at 30 fps or less).
  - **Light before / after (RULES 105):** `python qa/compare.py before.html index.html` (v2.7.2): two builds in `dist/` (copy the last release there as `before.html` before building),
    each in a visible window with its frames drawn, four site views at the same moments of the light (first sweep, 20 s, 60 s, 16 sweeps into the average), one exposure per view;
    sheets in `qa/out/compare/`.  Offscreen (nothing drawn) is no test of how fast the light fills in: v2.7.1 ran as fast as v2.7.2 there.
  - The generators and checks in `tools/plans/` write to `/tmp`, some read `/home/claude/...`, and a few need gcc and poppler (`view.py`, the PDF readers): leave them for the structure rounds, in the cloud workspace or WSL.
  - The same rules hold: one commit a round, pushed to `main`; the source drawings' folders are only read.  Pull before starting, and never work in both places at once.
- **Not chosen, and why:** Unreal/Unity (desktop editors Claude can't drive); Godot and Rust/Bevy (lose the link, headless self-checks and fast iteration, for no visible gain).

---

## 3. Architecture

1. **Layouts are data, not code.** Every solid and emitter is a data entry that names its **source** (`src`): the sheet, the dimension string, the user's answer, or `ASSUMED: …` / `TEST` / `CATALOG: …`. The offline checks fail on an entry without one.
2. **One generator per element type** (`src/gen/`): so far `fixture.ts` (housing + luminous face) and `door.ts` (hinged leaf). Each is built once to hero level and used everywhere.
3. **One world model, every system derived from it.** `World` (`src/world/world.ts`) holds **solids** (oriented boxes: what is drawn, what light is traced against, what stops the player) and **emitters** (luminous faces on circuits). The mesher, the light engine and the player's collisions all read the same list; nothing is kept twice.
4. **Plans pipeline** (from v2.0.2 on, as sheets arrive): scans registered once to model coordinates; dimension strings entered as numbered checks.
5. **Tests from day one** (`qa/`): type check, data (sources, no overlapping solids), BVH vs brute force, light physics (energy conservation, no light without a source, a shut door stops light), GPU tracer vs CPU tracer, live changes, reference views.

**Repo**
```
data/floors.ts         floor table (from legacy EL_A), floor names, zones
src/main.ts            boot, scene loading, frame loop, HUD, auto exposure, QA hook (window.__WTC)
src/core/              units (y = El - 302, feet-inches), small vector maths, colour temperature
src/world/             world.ts (solids, emitters, live changes), cutgeom.ts (cut solids), cull.ts (hidden faces), terrain.ts (strata +
                       excavations), sky.ts (sun + sky)
src/gen/               generators: fixture.ts, door.ts
src/light/             prepare.ts (atlas, BVH, light grid, portals, packing), kernel.wgsl.ts (GPU), kernel_cpu.ts (CPU),
                       engine.ts (GpuLight / CpuLight), engine_shared.ts (uniforms, history schedule), cpu_worker.ts
src/render/            dev_view.ts (the dev view, v2.6.2), mat_defs.ts (materials as data), texgen.ts + tex_worker.ts (procedural textures), materials.ts (TSL), mesher.ts
src/engine/            player.ts (walk / god, collisions, use), input.ts (keys, mouse, touch)
src/ui/                menu.ts (main / pause menus, options), settings.ts (saved settings, the layer rules)
src/scenes/            site.ts (the WTC site), lab.ts (ENGINE TEST LAB, not part of the building)
qa/                    checks.ts (offline), harness.py, run.py (browser), out/ (pictures, not committed)
tools/                 build.mjs, test.mjs
legacy/                the old project, text only (read-only reference)
```

### The light engine (what to know before touching it)
- **Sources:** only emitters (fixtures' luminous faces, in lumens, on circuits), the **sun** (NOAA position for 2001-09-11 08:00 EDT, clear-sky extinction) and the **sky** (Preetham, turbidity 2). Nothing else adds light: no ambient, no fill, no emissive "glow" except a lens showing the very luminance it emits.
- **Where light is stored:** a lightmap atlas. Every built face of every opaque solid has a chart (default texel 3" on the GPU, 6" on the CPU; terrain coarser), plus a dominant-direction map that lets the normal maps respond to the traced light. Moving solids (doors) have charts too, re-traced where they stand.
- **Per texel, per sweep:** the fixtures' direct light (v2.2.11: each fixture's **unshadowed irradiance exact** (Lambert's polygon formula over its rectangle, clipped to the surface's hemisphere), only the shadows sampled: up to 8 fixtures in reach one shadow ray each, more: one drawn by its exact share; over 64: the old RIS), one sample through the **portals**, one sun sample (shadow ray through the sun's disk), one bounce ray (cosine; reads the hit texel's last irradiance, so every sweep adds one more bounce).
- **Sweep order:** linear over the atlas, as before (v2.2.11 tried coarse to fine in 16 steps, nearest block first: on the user's GPU the first sweep showed a lattice of single samples, worse than the rows; reverted in v2.2.12, the code in git at 66fef80).
- **Portals:** every pane of glass is sampled like a light for whatever lies beyond it (sky, sunlit ground, a lit room); bounce rays that pass through glass add nothing (no double count).
- **Plane groups (v2.1.15):** coplanar faces on a world axis that touch share one chart (a virtual box per group; members point at it): the floor or wall made of many pieces is lit, filtered and interpolated as one surface (§6an).
- **Resolve:** direct light kept sharp; bounce light smoothed over its chart (5×5 Gaussian, wider while samples are few, edge-stopped) — it varies slowly and this removes its noise; texels inside other solids take a Gaussian-weighted fill from every valid texel within 3 (v2.1.15); chart gutters filled.
- **Live changes** (`World.setCircuit`, `moveSolid`): every texel's history is dropped at its next visit, newest-sample-only while the bounce settles, then the window doubles each sweep to 2,048 samples (`CapSchedule`).
  v2.7.2: "settled" is measured: the resolve sums each texel's signed relative change since its last sweep (per 64-texel block, kept in `irr`'s tail); the long average opens when the mean
  is under 0.2% a sweep or turns sign (only noise left), 2 - 48 sweeps (it had been a fixed 6: the dying bounce then faded only as 1 / samples).
- **Batches** (v2.7.2): sized by their GPU time (timestamp queries) to the light's budget a frame (`lightBudget`: 3/4 of the cap's frame interval less the render's GPU time, 1 - 8 ms;
  14 ms when nothing is drawn); 3 in flight, none waiting on the frames; sent after the frame's drawing, never before it.
- **Units:** feet, lumens, foot-candles (irradiance), cd/ft² (radiance). Auto exposure (the eye adapting) meters the view.
- **Checked:** a closed room receives its fixture's lumens (5,002 of 5,000); with ρ = .5 everywhere it receives Φ/(1−ρ) (9,803 of 10,000); every texel exactly 0 with no source; GPU = CPU within noise.
- **Known limits (to do):** RIS draws candidates uniformly from a cell's list (fine for tens of fixtures in reach; a floor with hundreds wants per-cell weighted tables); one lens mesh per fixture (merge per circuit when floors fill up); glass is drawn as reflection + transparency without its tint on what is behind it; specular highlights are not traced (all surfaces so far are matte); beyond the model's terrain edge the sky's below-horizon colour shows as a flat grey band (the earth past the model) — to be replaced by distant ground when the site is built out.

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
| Foundation (renderer, light engine, builders, world, QA) | **built v2.0.1** — see §3 | WebGL r128, light by layers |
| Site world | terrain sloping El 307 → 323 west to east; the slurry wall from the user's 242.dxf and the bathtub dug to El 241 inside it; Tower A and Tower B as columns (§6a, §6g); rock top ASSUMED El 252 | — |
| Engine test lab | built (not part of the building) | — |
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

0. **v2.7 first: optimization, lighting fixes, engine updates** (the user, 2026-12-19: "2.7 will need to be some optimization work and lighting fixes / engine updates"); B1 after it.  Ask him at the start which lighting
   faults he sees (screenshots) and for his benchmark (B, the six stops) on v2.6.9.  His computer: §2 (96 GB, RTX 5080); **run v2.7 there, in a local session** (recommended to him 2026-12-19).  Read `docs/rendering_standard.md`, `docs/rendering_plan.md` and Standing items 4 and 5 below.  Measured in v2.6.9:
   - **Memory while the light is prepared.**  The lit view no longer loads in the workspace (8 GB, software rendering): v2.6.8 and v2.6.9 both crash (v2.6.6 still loaded).  `prepareLight` alone, in node: 4.3 - 4.4 GB resident after a
     run at texel 1, 5.4 - 5.7 GB after a second at texel 2 (both runs in one process); world 373,159 solids, 0.77 GB of heap.
   - **The charts are mostly small faces.**  3.12 million chart records, 3.98 million texels (v2.6.8: 3.03 and 3.87 million).  With the atlas capped (2048 wide) the texel grew 1.3x a try to over 20 ft and still did not shrink it: the least
     size of a chart and its 1-texel gutter set the height, not the texel.  So: fewer faces charted (bolts, welds, fillets, grillage webs: share a chart, sample probes, or cull), and no chart record for faces not built.
   - `cullHidden` (site.ts) covers col, str, fdn, arch:fdn, arch:path only: not strut, brace, spandrel, nor arch:b2 - b5.  The weld beads' two legs are already left out (v2.6.9, not measured after).
   - Biggest families of solids: grillages 68 K, B4 steel 45 K, Tower B's columns 33 K, the upper wall 28 K, B5 concrete 27 K.
   - Not seen lit by anyone yet: the checkered plates, the welds, B6's one floor.
   **v2.7 so far** (baseline `docs/bench/v2.6.9_rtx5080.txt`, then `v2.7.1_rtx5080.txt`, `v2.7.2_rtx5080.txt` (the light working) and `v2.7.2_rtx5080_settled.txt` (resting); the user's
   answers to v2.7's questions 1 - 3 (which lighting faults, "engine updates" = three.js and / or ours, the lowest machine to plan for) still to come):
   - **The light settles now (v2.7.2).**  Until v2.7.1 a batch was sized on its latency (submit -> done, waiting on the frames: 9 - 100 ms) for 0.3 - 0.95 ms of GPU time, so it sat at
     its floor (3,435 texels): 0.02 - 0.4 M texels/s, the first sweep of the site's 7.29 M texels after 124 s, never settled.  v2.7.2: 10 - 53 M texels/s with frames drawn (94 M offscreen),
     the first sweep within ~2 s of the level being ready, **settled (asleep) 44 s after loading**.  While it works it costs some frames on the heaviest stops (aerial held: 41 fps, 48
     settled; v2.7.1 43).  What it shows settled is the next fault: the B6 floor and the slab over it in soft blotches (the 18.8" atlas, below; then the noise: denoise, Standing item 4).
   - **The atlas is 18.8", not the 3" asked**: 7.29 M texels in a 4096 x 7292 atlas (about a quarter used; small faces' minimum size + gutter).  Light memory on the GPU 973 MB.
   - **The frame is the CPU's drawing**: about 16 us a draw call in the big views (aerial: 21 ms of 23 ms); the exposure meter's own render of the scene costs 7 - 9.5 ms a frame while moving; the
     render's GPU time is 0.3 - 1.5 ms.
   - **Memory**: JS heap 0.9 GB after the world, 2.5 - 3.5 GB after light prep, 4.6 - 4.8 GB after geometry; GPU: light 973 MB, geometry 635 MB, textures 790 MB.
   - **QA**: the residual-light check (every circuit off: what had bounced dies away) had been unreliable on the real card (0.0045 fc on v2.6.9, 0.0001 on v2.7.1, limit 0.002): with
     one bounce a sweep the long average opened after a fixed 6 sweeps while the bounce was still dying.  v2.7.2 (settled measured): 0.0000012 fc.
   - **Also seen (for the lighting rounds):** a view in the core under B5's slab (`qa/compare.py` core_from_sw) reads as a bright white veil over everything at the eye's exposure.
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

4. **The light, toward "instant" (the user, v2.2.11: no baking):** after v2.2.11 take the user's benchmark (B) at the six stops and
   time-to-settle; then, in order of what B shows: (a) blocks in the view's frustum before those behind (not only nearest); (b) the
   sky / bounce term denoised edge-aware with its measured variance (a-trous in chart space) so the first sweeps read smooth;
   (c) settle on measured variance, not a sweep count; (d) if switching fixtures must be exact in the very frame: the fixtures' direct
   light drawn by the renderer (analytic, with cached shadow maps per fixture) and the tracer left with the bounce only.
5. **Standing items carried from v2.1:** rendering plan (settle by variance, a-trous pass, cached light prep, contact shadows); the
   user's benchmark on the current build; browser QA (`python3 qa/run.py`; checks all ok on v2.3.4, the site views too slow here);
   the build size (20.9 MB); the slurry wall's raised parts; the cover photo.

---

## 8. Log

Entries 000 – v2.2.21 are in `docs/history/handoff_v2.0-v2.2.md` §8; v2.3.1 – v2.3.8 in `docs/history/handoff_v2.3.md`; v2.4.1 – v2.4.8 in
`docs/history/handoff_v2.4.md`; v2.5 and v2.6.1 – v2.6.8 in `handoff_v2.5.md` / `handoff_v2.6.md` there.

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
