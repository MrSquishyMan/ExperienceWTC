# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/wtc82_prototype (private)  ·  **Branch:** main
**Last version:** v2.0.1 (process + infrastructure: renderer, traced light engine, builders, world)  ·  **Current session:** v2.0 — North Tower B6 & B5 (Zone Sub-thru-7)  ·  **Next:** v2.0.2, B6 / B5 Structural (first true release)
Read `PROCESS.md`, then this whole file, then `RULES.md`, before doing anything. This file is updated and pushed at the end of every round.

---

## 0. Versions and rounds

The full process is in **`PROCESS.md`**: bottom-up, floor by floor, zone by zone; disciplines Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; one conversation = a major version (v2.0, v2.1 …), one round = a minor version (v2.0.1, v2.0.2 …), each round one commit, version in its title, pushed to `main`.

**User starts a session:** new conversation → "v2.x, repo MrSquishyMan/wtc82_prototype" + the work load. If GitHub access fails, upload this file and `PROCESS.md` instead.

---

## 1. The project

A walkable reconstruction of **1 World Trade Center (North Tower)** as of **Tuesday, September 11, 2001, 8:00 AM**. The standard is the user's: *"hero level quality on everything."* This is a **restart on fresh foundations** (decided 2026-11-17). Everything learned in the first 74 rounds is kept as reference in `legacy/`, but none of the old code runs.

**Why restart:** the old build (`legacy/`) reached a lot: floors 77–83 inside, B1, the base, the carport, the crown, plus power, traced light, elevators, alarm and multiplayer. But it was built with hand-placed numbers and patches on a 2021 engine, and quality was drifting. The fresh build turns that knowledge into data and generators.

---

## 2. Stack (approved by the user 2026-11-17; built in v2.0.1)

- **Language:** TypeScript, strict (`npm run check`).
- **Renderer:** three.js r187 `WebGPURenderer` (TSL node materials); falls back to WebGL2 by itself where WebGPU is missing.
- **Light:** traced, our own engine (`src/light/`): WebGPU compute on the renderer's own device; the same algorithm on worker threads for WebGL2.
- **Build:** esbuild → **one self-contained HTML file** (`npm run build` → `dist/wtc_v<version>.html`, ~0.9 MB). Workers are inlined.
- **QA:** `python3 qa/run.py` (Playwright + headless Chrome; WebGPU in software via SwiftShader). Claude's machine has no graphics card:
  - headless Chrome **cannot present a WebGPU canvas** there (the GPU process dies on the swap chain). QA therefore runs WebGPU with `?offscreen`
    and takes its pictures with `__WTC.snapshot()`: the view rendered into a target and passed through three's own output transform (AgX, sRGB).
    The real canvas is checked through the WebGL2 path (`?gl`), which presents normally.
  - real speed can only be measured on the user's computer: the HUD shows fps, the light engine's ms per batch and its sweeps.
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
src/world/             world.ts (solids, emitters, live changes), terrain.ts (strata + excavations), sky.ts (sun + sky)
src/gen/               generators: fixture.ts, door.ts
src/light/             prepare.ts (atlas, BVH, light grid, portals, packing), kernel.wgsl.ts (GPU), kernel_cpu.ts (CPU),
                       engine.ts (GpuLight / CpuLight), engine_shared.ts (uniforms, history schedule), cpu_worker.ts
src/render/            mat_defs.ts (materials as data), texgen.ts + tex_worker.ts (procedural textures), materials.ts (TSL), mesher.ts
src/engine/            player.ts (walk / god, collisions, use), input.ts (keys, mouse, touch)
src/scenes/            site.ts (the WTC site), lab.ts (ENGINE TEST LAB, not part of the building)
qa/                    checks.ts (offline), harness.py, run.py (browser), out/ (pictures, not committed)
tools/                 build.mjs, test.mjs
legacy/                the old project, text only (read-only reference)
```

### The light engine (what to know before touching it)
- **Sources:** only emitters (fixtures' luminous faces, in lumens, on circuits), the **sun** (NOAA position for 2001-09-11 08:00 EDT, clear-sky extinction) and the **sky** (Preetham, turbidity 2). Nothing else adds light: no ambient, no fill, no emissive "glow" except a lens showing the very luminance it emits.
- **Where light is stored:** a lightmap atlas. Every built face of every opaque solid has a chart (default texel 3" on the GPU, 6" on the CPU; terrain coarser), plus a dominant-direction map that lets the normal maps respond to the traced light. Moving solids (doors) have charts too, re-traced where they stand.
- **Per texel, per sweep:** one direct sample (resampled importance sampling over the emitters and **portals** that can reach its light-grid cell, then one shadow ray), one sun sample (shadow ray through the sun's disk), one bounce ray (cosine; reads the hit texel's last irradiance, so every sweep adds one more bounce).
- **Portals:** every pane of glass is sampled like a light for whatever lies beyond it (sky, sunlit ground, a lit room); bounce rays that pass through glass add nothing (no double count).
- **Resolve:** direct light kept sharp; bounce light smoothed over its chart (5×5 Gaussian) — it varies slowly and this removes its noise; texels inside other solids take their neighbours'; chart gutters filled.
- **Live changes** (`World.setCircuit`, `moveSolid`): every texel's history is dropped at its next visit, newest-sample-only for 6 sweeps while the bounce settles, then the window doubles each sweep to 2,048 samples (`CapSchedule`).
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
- **Axes:** +x east, +z south, yaw 0 looks north (−z). Tower centre (0,0).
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
| Site world | terrain (fill over rock, ASSUMED elevations), sun + sky of 8:00 AM | — |
| Engine test lab | built (not part of the building) | — |
| B6 (El 242) | not started | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| B5 (El 253) | not started | not built |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |

---

## 7. Queue

1. **v2.0.2 — North Tower B6 + B5, Structural** (one double-height level, together): references from the user (foundation plan, footing / grillage schedule, column schedules, B6/B5 framing and slabs, slurry / foundation walls, rock profile; architectural plans and sections and elevator pits for openings). Then: excavation and rock in the site terrain, footings, columns, slabs.
2. B6 / B5: Architectural & Elevator → Mechanical & Plumbing → Electrical; then B4 … 7th (Zone Sub-thru-7), then Zones I, II, III.
3. Engine, as floors need it: plan registration tool; generators (wall with openings, stair, elevator, …); per-cell weighted light sampling; merged lens meshes per circuit; glass tint; site plan north (ASSUMED N 29° E) and grade / rock elevations (ASSUMED) from the sheets.

---

## 8. Log

- **000 (2026-11-17):** The user decided to restart on fresh foundations with TypeScript + three.js WebGPU. Created the repo; `legacy/` holds the round-074b project, text only (code, data, docs, tools; no images or builds).
- **v2.0.1 (2026-11-17):** The user set the new working process (`PROCESS.md`): build bottom-up from B6 (El 242), one floor at a time, by zone (Sub-thru-7, I, II, III), disciplines in order Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; conversations are major versions, rounds minor versions. The old "round ###" numbering and the floor-82-first build order are retired. Session v2.0 covers North Tower B6 and B5.
- **v2.0.1 (2026-11-18), infrastructure:** The user's answers recorded in `PROCESS.md` (zones I 7–40, II 41–74, III 75–110; B6 + B5 built together; the user approves each floor; lights stay on until Electrical). Built the new project: TypeScript + three.js r187 WebGPU (WebGL2 fallback), one-HTML build; our own **traced light engine** (GPU compute + CPU workers, same algorithm; lightmaps with direction; fixtures, sun and sky only; portals for glass; live switching and moving doors); procedural textures at true scale (concrete, CMU, steel, schist, fill, …); the world model (solids + emitters with sources), terrain with excavations, sun and sky of 8:00 AM 9/11/2001; player (walk, god mode, touch); the site and an engine test lab; QA (12 offline checks, 7 browser checks, reference views). Headless WebGPU can't present a canvas on Claude's machine: QA renders offscreen.
