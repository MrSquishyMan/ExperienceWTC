# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (private; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.2.21 (2026-12-15; conversation v2.2 — Tower A's framing, level by level)  ·  **Next:** a new conversation, v2.3: the user's review of B4 (start with CHANGES.md v2.2's "weak spots"), then B5's architecture / MEP and B3's framing (§7)
Read `PROCESS.md`, then this whole file, then `RULES.md`, before doing anything. This file is updated and pushed at the end of every round.

---

## 0. Versions and rounds

The full process is in **`PROCESS.md`**: bottom-up, floor by floor, zone by zone; disciplines Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; one conversation = a major version (v2.0, v2.1 …), one round = a minor version (v2.0.1, v2.0.2 …), each round one commit, version in its title, pushed to `main`.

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
src/render/            mat_defs.ts (materials as data), texgen.ts + tex_worker.ts (procedural textures), materials.ts (TSL), mesher.ts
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
| Tower A | the exterior wall below the trees (§6h) and every column below Floor 1, plate by plate (§6i); the B5 framing (SA-3, §6aq) | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| Tower B | the 84 perimeter columns below Floor 1 and the whole exterior wall below the trees (struts, bracing, PATH trusses, Floor 1 spandrels, corners), plate by plate (§6j, §6k); core, its trusses over the tube and the interior columns (§6l) | — |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |

### 6a. Tower A, first pass (v2.0.2 – v2.0.8): removed in v2.0.9

The user (v2.0.9): "reduce tower 1 down to steel columns – perimeter and core … remove all of that code – no need since we're going to redo it." The B6 – Floor 1 structure (footings, grillages, framing, slabs, casings, braces, struts, stairs B / J-4) and the B6 – B1 walls are deleted. That means the builders `src/building/tower_a_*.ts` and `framed_floor.ts`, their data in `data/tower_a/` (all but `b6b5_rvt.json`), and the tools that wrote that data (`arch_levels.py`, `extract_framing.py`, `read_b2b1f1.py`). All of it is in git history: the last commit with it is `0634a84` (v2.0.8).
- **Kept:**
  - the generators `src/gen/` (steel, column, stair, plan, door, fixture);
  - the scan and Revit reading tools in `tools/plans/` (registration, ink verification, `rvt_plan.py`, `rvt_walls.py`, `scan_walls.py`);
  - `data/tower_a/b6b5_rvt.json`, the Revit column positions and sizes.
- **What the user taught in those rounds** stays in `RULES.md` (rules 60 – 71) and in the log (§8). It applies to the redo: beam tops at the slab's underside, connections drawn short, encasement, slab 4½" unless noted, cover the area worked on, slab openings, unbroken columns, repetition before tracing, level of detail 50 – 60%.
- **Built in v2.0.9:** Tower A's 84 perimeter and 47 core columns as plain boxes (`src/gen/column.ts`, now used only by Tower B). Replaced in v2.0.15 by the plate-by-plate columns (§6i).

### 6g. The slurry wall and Tower B's footprint (v2.0.9; mitred v2.0.13)

`src/building/slurry_wall.ts`, data `data/site/slurry_wall.json`, tool `tools/plans/slurry_wall.py <242.dxf>`; the terrain takes polygonal excavations (`Terrain.excavatePoly`).

- **Source:** the user's site plan `242.dxf` (Revit, "Elevation 242'-0" Sub-Level No.5 (B6 Level)", inches), filed in `refs/v209/`. It is registered on Tower A: the DXF's perimeter-column centre is (0, 0), 1/12, DXF y up = north = −z. As a check, Tower B's columns fall exactly on Tower A's column pattern (73 of 73).
- **Wall:** it is drawn as its two faces, 3'-0" apart, with overlapping and crossing corners and a face broken where a box abuts it. To read it, collinear pieces are merged, each face is paired with its parallel twin, and each pair becomes one run along the centre line: 28 runs, 48 L-corners and 8 T-joints.
  - Height: El 241 to El 305 (the user: "generally; other spots we will raise later").
  - Corners (v2.0.13): each run is one cut solid; at an L both are cut on the mitre (through the meeting points of their inner faces and of their outer faces), at a T the run stopping is cut at the other's face. Nothing overlaps; all tops are at El 305.
  - Faces: those against the soil are not built.
  - The four boxes on the west side (two at the NW, two at the SW) are built as drawn and dug out.
- **Bathtub (v2.0.13):** everything inside the wall's outside face is dug to El 241. The outside face (`SLURRY.outer`) is worked out exactly from the runs (their centre-line graph walked round its outer face, each edge set out by half its thickness). The terrain grid is 2 ft; in every cell the outline crosses, the ground outside it is built back as cut solids (`excavatePoly(…, exact)`), so the soil meets the wall's back face to face and stands over its top in one straight face, with no steps and no overlap. Grade is sampled every 10 ft so the grid merges.
- **Tower B:** its centre is 217.0 ft east and 337.0 ft south of Tower A's. The DXF's 73 column positions are now only the check on Tower B's columns (§6j, v2.0.16).
- **Not yet:** the wall's raised parts (the user will say where), tiebacks / bracing, the wall's real bottom (into rock), Tower B's foundations, slabs and core.

### 6h. Tower A exterior wall below the trees (v2.0.10 – 2.0.13)

`src/building/tower_a_ext_wall.ts`. **Every reading, sheet by sheet: `docs/readings/book1_A2_exterior_wall.md`** (SA-125..128; Drawing Book 1 1-A2-2..67; PDF page = sheet number + 2).

- **Columns:** see §6i (v2.0.15: each wall's own schedule, plate by plate).
- **Workpoints:** H 241.333, X 262.083, E 282.667, D 292.958.
- **Face plates (PL1):** the struts', spandrel's and braces' face plates sit on the outside of the columns and run across them (the user, v2.0.11). Face plates are built in the schedule's pieces, butted at column centres:
  - C / D / E / H: x01-12, 12-24, 24-36, 36-48, 48-59.
  - F: x01-06, 06-18, 18-30, 30-42, 42-54, 54-59.
- **D / E / H webs:** two ¾" halves, each 2½" past the centre, lapped one on the other. Each stops 3" short of the columns with an exact 9¼" taper (one cut solid).
- **F strut:** two tees with no web (1-A2-53 section b-b). The 4" stems stop 3" short with a 4" taper.
- **Braces:** 1½" flanges (the user), all in one plane, their ends cut to the joint details (v2.0.13, 1-A2-60 .. 66; every rule in the readings file):
  - D tops (7 – 10): cut horizontally on the D strut's underside.
  - Corner columns at E (11 / 12): cut on the E strut's top / bottom edges and 7" in from the corner face; at H (21 / 22): on the finish line El 240'-8" and 7" in.
  - E crossings (13 / 14): G102A, G104A, G107A, G109A run through; the other arms and the E struts stop at their edges.
  - X's at F (17 – 20): one diagonal runs through (mitred on the workpoint); the other's arms and the F struts stop at its edges.
  - H V's (23): the two arms butt on the column centre line, cut at El 240'-8"; the H struts stop at their edges.
  - The web is two ¾" halves lapped 2½", only between the columns, 3" short of them with an exact 9¼" taper.
- **Spandrel C (Floor 1):** top El 309'-3" (9" under Floor 1, SA-125), 5'-0" deep.
  - Face plates: 1" thick.
  - Flanges: PL2 5" × 1⅜", 3" in from the plate edges, stopping 3" short of the columns with a 5" taper.
  - No web.
  - Pipe sleeves: 18" O.D. standard pipe through both plates, 3" proud, in C201A (C411) and C402A – C404A (C412 – C414), where 1-A2-67 places them. Each ring is 96 sectors; the plate round it is cut in 96 matching sectors (rule 73).
- **Corners:** members run across the chamfer from inner corner to inner corner (1-A2-42 / 43). 12C20.7 at H, 18C42.7 at F / E / D with the flanges turned in. At Floor 1: a 1" plate, 5'-0" deep at the NW, SE and SW corners and 1'-0" at the NE (SA-125 – 128, v2.0.14), with ¾" plates 1" in from its edges (their 3" width ASSUMED).
- **Ground:** see §6i.
- **Not yet:**
  - splice plates, bolts and gussets (1-A2-60..66);
  - the El 318 – 363 pieces and the Floor 2 / El 350 spandrels (trees round);
  - walls 200 – 400's own strut and brace schedules (1-A2-12 .. 17);
  - Tower B's wall.

### 6i. Tower A columns below Floor 1, plate by plate (v2.0.15)

`src/building/tower_a_columns.ts`, data `data/tower_a/columns.json` (from `tools/plans/b6_columns.py <TowerA_B6framing.pdf> <Drawing_Book_1.xlsx> <out>`). **Every reading: `docs/readings/columns_below_floor1.md`.** The user sent the Revit B6 plan (`TowerA_B6framing.pdf`), the transcriptions of Drawing Books 1, 3 and 6 and of the foundations, and the AISC 1966 database and Manual (filed in `refs/v215/`). The user: "make each plate, and then after it's made, occlude faces that are not nor ever will be visible to a player."
- **Sources and checks:** the originals give the sizes. Book 1: 1-A2-2 .. 5 and 18 .. 22. Book 3: 3-A1 rows, read by eye from the scans; 3-AB2-18, 20, 21, 22. Book 6: 6-A6. The tool checks the B6 plan against them plate for plate, to 1/64":
  - all 84 perimeter columns and all 47 core columns match;
  - 3 of the 24 interior columns differ, and Book 6 is taken.
- **Perimeter (84):**
  - Each wall's own types (walls 200 / 400 run lighter: 1001 / 8023 corners, 2004 – 2011), in two pieces, El 240.67 – 287 – 318.
  - Face plates PL2 the full width, side plates PL1 between them.
  - The 8000 corners above the splice (El 309.5) are 1'-8½" deep, 7" outside the reference line: PL2A carried 2'-0" down inside, a 5/8" butt plate. Their lower box is left open at the outside strip, as drawn.
  - 1" cap at El 318 (ASSUMED until the trees).
- **Core (47):**
  - Boxes: PL2 the full D along z, PL1 1½" in from the ends; PL3 two back to back (type 567) or one (463).
  - Pieces El 241 – 277 – 313 (splices 3'-0" over floors 274 and 1). 703 and 803 stand in pits from El 227 (603A), splice El 245; below El 241 they are built hidden (no pit yet).
  - 704 is rolled: 14WF550 / 500 / 455, its depth along x.
  - 601A wing plates at 501, 508, 1001, 1008.
  - 1" cap at El 313 (ASSUMED).
- **Interior to Floor 1 (24):** 500, 509, 1000, 1009, 1100 – 1109, 1200 – 1209: 14WF, El 241 – 277 – 310. Fillets in 8 strips each. Top at Floor 1 ASSUMED.
- **Hidden faces (`src/world/cull.ts`, RULES 75):** after the columns are built, every face that lies against another solid all over, or looks into a sealed box, is turned off. The cavities are given by the builders: ground below, cap or butt plate above. About 10,800 of 19,000 column faces are hidden.
  - Axis-aligned faces are tested exactly, by subtracting rectangles. Slanted and cut faces are tested at points at most 1" apart.
  - The face mask now carries the cut faces too (bit 6 + j).
- **Ground in the tower:** El 241.00 (the core base plates, 3-AB2-20 / 21). A band along the wall (1'-0" inside its inner face) and the corners are at El 240.67 (the perimeter base plates).
- **Not yet:**
  - the base plates (`Foundations.xlsx` has the perimeter's, A10 – A44);
  - the pits under 703 / 704 / 803;
  - the column pieces above El 313 (core) and 318 (perimeter: the trees);
  - welds and backing bars.

### 6j. Tower B perimeter columns and PATH trusses (v2.0.16)

`src/building/tower_b_columns.ts`, data `data/tower_b/columns.json` from `tools/plans/towerb_columns.py` (the 1-B2 schedules transcribed in it; checks built in). **Readings: `docs/readings/towerb_1B2_perimeter_trusses.md`.** Sources filed in `refs/v216/` (A-B-13/15/17/21, SB-125..128, the user's screenshots and photos; `refs/v216/b3/`: 3-B3-1..16 and WTCI-000020..23-L = Drawing Book 6, sent for the core).
- **Frame:** Tower A's turned a quarter: wall 100 faces west (101 at the south end), 200 north, 300 east, 400 south. The 73 columns standing on the bathtub floor each land on a 242.dxf column (0.05 ft); the 11 the trusses carry are the 11 the DXF leaves out.
- **Columns (84):** Tower A's builder logic (box PL1 / PL2, 8000 corners above the splice, 1" cap at 318 ASSUMED), each column's own type (1-B2-2..5, 19, 24). New here:
  - types 3000 / 4000 at the truss nodes: PL3 (T3 × 28 / 29") outside both face plates, PL4 (T4 × 18") outside both side plates (4000), from the piece's bottom to the truss node's chord top (the stopping point ASSUMED);
  - 139 / 148 splice at El 290;
  - 142, 145, 230, 233, 245, 251, 315, 318, 409, 427, 430 start on the truss at 283.17 – 309.25 on bearing plates (details 81/82, 89/90, 93, 98, 181/182, sizes from the details).
- **Trusses (7, 33 members, 1-B2-18):** wall 100 T101B–T106B (cols 139–148, El ~283–299); wall 300 T301B–T306B (312–321, ~293–309); wall 200 T201B–T206B (227–236, ~262–283), T211B–T213B (242–248, ~300–309), T221B–T223B (248–254, ~262–283); wall 400 T401B–T403B (406–412), T411B–T416B (424–433).
  - Members (1-B2-68): PL1 face plates outside the columns (v2.0.17, the user), the web PL2 in two halves lapped 2½" between the column faces with the 3" / 9¼" taper; bolts not modelled. Built by the exterior-wall tool (§6k).
  - Geometry (v2.0.17): the lower workpoints where the wall's bracing meets them (its scheduled lengths: E 282.667 wall 100, X 262.083 walls 200 / 400, El 300.0 under 245, El 292.248 wall 300); the upper ones from the diagonals' lengths, within 4" of the bearing plates' underside, where the diagonals are cut; V's at mid-bay; top chords under the plates.
- **Ground:** Tower B's band along the wall dug to El 240.67 like Tower A's, out to 105'-6" (the PL3 plates stand 5" outside the wall face).
- **Not yet:** Tower B's struts / bracing / spandrels (1-B2-9..17, types D/E/F/H/G/C; SB-125..128 draw bracing all round), the core (3-B1 schedules, 3-B3 trusses PT507 … PT1007; positions from Tower A's + the A-B plans), interior columns (Book 6), base plates, the gusset plates "same thickness as the truss diagonal" in details 81 / 181.

### 6k. Tower B exterior wall below the trees (v2.0.17)

`src/building/tower_b_ext_wall.ts` places the plates; `tools/plans/towerb_extwall.py` works them out (data `tools/plans/towerb_extwall_data.py` → `data/tower_b/ext_wall.json`). **Readings: `docs/readings/towerb_1B2_perimeter_trusses.md` (second half).**
- **The user (v2.0.16 review):** the truss face plates belong outside the columns like Tower A's members; Tower B's other perimeter bracing was missing; go through every drawing-book page.
- **Read:** 1-B2-9 .. 17 (schedules, OCR'd then checked by eye), 51 .. 68 (sections, types), 69 .. 99 (details 1 .. 100, 181, 182), 100 .. 102 (spandrel pipes); placement from SB-125 .. 128 and the detail numbers. All 241 struts and braces come out within 1/4" of their scheduled lengths.
- **Built:** every member as a band in the wall's plane: face plates PL1 outside the columns, webs PL2 (lapped halves, 3" + 9¼" tapers) only between the column faces, F as two tees; the trusses are members of the same system (their lower workpoints now from the bracing: E / X / El 300 / El 292.248, §6j). Joints by rules drawn from the details (header of the tool): a through member cuts the ends; strut holds at E, D, Floor 1, the truss lower nodes and at cover-plate columns, brace holds at H, X and the mid levels; V's on the centre line or the bisector; crossings by the detail's through diagonal; cover-plate columns: members stop at the column's side; corners 7" in; struts stop short of the bearing plates.
- **PL3 / PL4** (types 3000 / 4000) now stop under the truss chord at the node.
- **Spandrels:** per type, with the pipe sleeves of 1-B2-100 .. 102 (18", 20", 24"). **Corners:** as Tower A's (sizes ASSUMED).
- **Not yet:** C46 insert plates (1-B2-57 d-d), spandrel splices (1-B2-50), gussets of details 81 / 181, bolts, weld 3 gaps; the corner sizes off SB (illegible).

### 6l. Tower B core, core trusses, interior columns (v2.0.18, v2.0.20)

`src/building/tower_b_core.ts` (columns by Tower A's refactored `buildCoreColumns` / `buildInteriorColumns`, now taking a set and Tower B's quarter-turned frame); data `tools/plans/towerb_core.py` → `data/tower_b/core.json`. **Readings: `docs/readings/towerb_core.md`.**
- 47 core columns from 3-B1-2..48 (OCR'd, checked by eye, each row's PL1 + 2·PL2 = B asserted); no pits in Tower B.
- 6 trusses over the tube (3-B3-2..7, members 3-B1-49): PT507, PT1007 (apex at Floor 1), PT707, PT806 (apex El 296), TT607, TT907 (the column runs through), each with N / S posts from El 241 and a channel-and-plate tie at 286'-6" / 290.
- v2.0.19: the TT607 / TT907 "temporary column" posts kept (the user first said remove them, then, shown 3-B3-3: not convinced they were removed).
- 22 interior columns (Book 6, WTCI-000023-L pp. 149–152); 1300B, 1301B, 1308B, 1405B..1408B (rows 1300 / 1400, Tower B only) transcribed, waiting for positions; 1000B, 1200B..1208B start at El 243 (base 602B).
- v2.0.20: the trusses stayed (the architectural sheets still show them): TT607 / TT907's "permanent" through column was never added, so 607B / 907B start on the apex (El 310) and the TT diagonals meet on the centre line over a whole tie, like the PT trusses. The interior columns are placed by the ordinate strings of A-B-12 / A-B-10 (Tower B's own pattern, readings table in `docs/readings/towerb_core.md`), and rows 1300 / 1400 (1300B, 1301B, 1308B, 1405B..1408B) are built: 29 interior columns.
- v2.0.20, renderer: a box face of a cut solid that the cuts remove whole was drawn as the full uncut box face (`src/render/mesher.ts`): the stray strips over wing plates and the hairlines round the trusses and diagonals, everywhere sloped plates are used. Fixed in `src/render/face_poly.ts` (shared with a new offline check that the mesher draws only each solid's own faces).
- **Open:** what is under the El 243 bases (with the foundations); the readings 509, 1000, 1206, 1308, 1405, 1408 confirmed by the user in v2.0.33 (1405 moved to 9'-8"); only A-B-10 and A-B-12 of the sub-level set arrived.

### 6m. Both towers to Floor 9: core rows "3 1" .. "9 7", the exterior wall El 318 – 363, the trees (v2.0.21)

Data `tools/plans/upper.py` → `data/upper.json`; exterior `src/building/upper_wall.ts` (both towers, one builder over the perimeter columns' frames); core rows merged into `buildCoreColumns` (`src/building/tower_a_columns.ts`). **Readings: `docs/readings/upper_to_floor9.md`.**
- Core: 94 sheets of Book 3 read for rows "3 1" .. "9 7" (El 313 – 417); types 214 / 215 (14WF + cover plates), 112 (rolled); 507B / 1007B "3 1" from the truss. Caps at El 417.
- Exterior El 318 – 363 (Book 1, 1-A2 / 1-B2 -7, 8, 23 .. 41, 58, 59): 168 columns; the Floor 2 spandrel (PL8 + PL9 flanges) and the El 350'-3" "bow tie" (PL5 bent and tapered in plan, curved in elevation, PL6 top / bottom); corner chamfer plates. The El 318 caps are gone.
- Trees (Book 2, 2-A1 / 2-B1 schedules, 2-AB2-2 .. 22): 152 panels, Levels F, E (the trident with its curved forks), D (the Floor 7 band, D4 through the boxes), C (tapering), B (the Floor 9 band B4 and the stubs) to El 418'-11 1/2"; 8 corner panels with column 2 on the chamfer.
- The scene now has ~71,000 solids: the site loads noticeably slower.
- **Open / ASSUMED:** D7 / D8 thicknesses (per panel in the schedules, not transcribed), the corner columns' exact per-level shapes, PL6 laid over PL5's edges, 14WF730 / 426 / 287 dimensions, cover plate placement, the 1" caps / butt plates.

### 6n. The main menu, options, layers (v2.0.22)

`src/ui/menu.ts` (DOM over the view), `src/ui/settings.ts` (kept in localStorage under `wtc.settings.v1`), `src/world/layers.ts`. QA `qa/menu_check.py` (in `qa/run.py`).
- Start: the site loads behind the loading screen, then the **main menu**: title "World Trade Center" over Explore / Experience / Options / Exit on the left, the camera circling the site (radius 560 ft, at y 150, about once in five minutes, `orbit()` in `main.ts`). Not in `?offscreen` QA runs; `?nomenu` skips it, `?menu` shows it over the lab.
- **Explore**: the walk from the spawn (pointer taken). **Esc** (pointer released) or the touch MENU button: the **pause menu** (Resume / Options / Main menu). **Experience**: not built yet (says so). **Exit**: tries `window.close()`, otherwise tells the person to close the tab (a page the person opened cannot close itself).
- **Options**: Graphics (display windowed / fullscreen, resolution 50–100 %, field of view, light & shadow detail = the traced light's texel 1 ft / 6" / 3" / 1 1/2" (reloads the world; processor light: Medium at most), texture quality 512 / 1024 / 2048 (restart), geometry detail Full only (no LOD exists), exposure auto / fixed and bias, info overlay); Audio (master, player, environment, building, experience: kept, no sounds yet); Gameplay (the layers); Controls (sensitivity, invert, keys).
- **Layers**: a solid's layer comes from its tag prefix (`arch:`, `elev:`, `mech:`, `plumb:`, `elec:`, `fa:`; anything else structural, always on). The mesher builds one mesh per layer and material; the menu shows / hides them. Rows: Structural (locked on), Architectural (incl. lighting fixtures; Elevators shown with it, own Working switch), Mechanical, Plumbing, Electrical, Fire alarm (own row: ASSUMED), each with Visible and Working. Working needs Visible: switching a function on shows its layer, hiding a layer stops its systems. **New builders must tag parts with these prefixes.** Hidden layers are hidden from view only: the light engine still traces them (to do when the first non-structural layer exists). The Working switches are stored for the systems to read; nothing functional exists yet.

### 6o. The upper wall per its sheets; Tab frees the mouse (v2.0.23)

The user (review of v2.0.21/22): the tridents looked flipped — the spandrels are on the interior face; the upper bow ties and
spandrels must follow their own sheets ("generalizing … is just not allowable"); x01 – x03 is a plain spandrel; the corner column 2
too big; a key to free the mouse without pausing; explain the lab. Readings: `docs/readings/upper_to_floor9.md` ("v2.0.23").
- **Book 2 orientation:** the corner sections put the building's corner at the top of the sheet, so the stub's 6 1/2" side
  (2-AB2-4 d-d) is inside: **B4 (Floor 9) is on the inside face** and the stub stands 7" out / 6 1/2" in; B2 (outside) slopes
  7 7/8" → 7" over the band (now modelled with `B.prism`: a prism with sloping faces). Levels C, D symmetric: unchanged.
- **El 350'-3"** (`side350()` in `upper_wall.ts`: one description per sheet): bow ties only on the 5'-0" sides (1-A2-28, 31, 32,
  59, arc now level at the splice); **plain 3'-2" spandrels** at x01 – x03 / x57 – x59 (1-A2-25, 28); PL6 between the PL5s;
  1" stiffeners 8 1/2" from the splices; **splice plates** A11 – A13 / A14 / B11 – B13 (1-A2-38 .. 40), bolts not drawn.
- **Corners:** chamfer plates mitred to the column faces, 4 3/4" (Book 1) / 5" (Book 2) inside the reference lines, TB4 on the
  B4 line; El 350 chamfer 1 1/2" (was 1/2"); corner columns per level (C inside taper to 7 3/8", B outside kept at 7", stub 1'-2"
  with B5); **column 2** 6" deep, 1'-10" over the sides to Floor 9's spandrel top, 1'-4" above (19 h-h, b-b).
- **Tab** frees the mouse while walking (no pause; Tab again or a click takes it back); Esc still pauses. In the help and the
  Controls tab.
- **The lab** (T, `src/scenes/lab.ts`): the light engine's test rig, not part of the building — two rooms, fixtures on circuits
  LAB-A / LAB-B (L, K), a door. `qa/run.py` and `tools/test.mjs` use it for the physics checks (no light without a source, a shut
  door stops light, energy balance, GPU = CPU engine). If the user removes it, those checks need a stand-in scene (it can stay as
  a QA-only scene without the T key).

### 6p. Quality: physically based surfaces, the sun's shadow maps, rounded arrises; levels load on demand (v2.0.24)

The user: High looked low-to-medium, Ultra too; textures must be much closer to the real ones (texture, roughness, reflectivity);
the geometry looked like a cartoon; Apply should reload the level, not the page; opening the page should only start the engines,
a level (Explore, later Experience) loads when chosen.
- **The sun** is drawn by the renderer: a `DirectionalLight` of the sky model's own sun irradiance, cascaded shadow maps
  (`CSMShadowNode`; quality levels in `SHADOWS`, settings.ts). The light engine leaves the direct sun out of the drawn lightmap
  (flag 8, `SUN_DRAWN` in engine_shared.ts) but keeps it in every bounce (`irr` is whole): the sun's share rides in `iacc.w` (its
  count is `acc.w`), both kernels. Shadows Off = the old way (the sun in the lightmap; switching reloads the level). `?lmsun`
  forces the old way.
- **Surfaces** (materials.ts): `MeshStandardNodeMaterial` — base colour, roughness (texture), F0 0.04 (every surface so far is a
  dielectric: primer, mill scale, concrete, soil, rock), the normal map; the traced light enters as emissive: diffuse × cavity,
  GGX toward the lightmap's dominant direction (its directional share), and the sky reflected (blurred by roughness through the
  sky texture's mips, occluded by the ratio of the lightmap's light to open sky, so no sky shines in a covered room). A world-space
  variation map (two scales, tri-planar) breaks every texture's repeat.
- **Textures** (texgen.ts): albedo.a = cavity (from the relief), normal.a = roughness; red oxide primer redone (spray tone, thin
  film, rust blooms and runs, mill scale at scuffs, settled dust), slab trowel burnish, concrete efflorescence and fins, soil
  pebbles and tracks, schist seepage. Sizes 1024 / 2048 / 4096; kept while the size stays the same.
- **Rounded arrises** (mesher + material): every face carries its own coordinates (`aFace`) and which of its edges are arrises
  (`aMask`: the neighbouring face of the same solid is drawn; an edge against a hidden face is a seam inside one surface and stays
  plain); within 3/16" (about a pixel far off) the normal turns toward the neighbour, so edges catch light. Slanted edges of cut
  faces are not rounded (only those along the face's frame).
- **Presets** Low / Medium / High / Ultra (settings.ts `PRESETS`; storage key v2): render scale, sun shadows, light detail,
  texture size. Shadows and resolution apply live; light detail and textures with **Apply**, which reloads the level in place
  (`reloadLevel`: the view kept; the page, renderer and workers stay).
- **Start**: the page starts the renderer, input and menus over the morning sky (`showBackdrop`); **Explore** loads the site
  (`explore`); Experience is dimmed (nothing of it exists). QA (`?offscreen`), `?nomenu` and the lab load at once as before;
  `__WTC.booted` / `__WTC.loading` for the harness; menu check adds "no level until Explore".
- The exposure meter renders the view again (shadows included): now at most 4 times a second (once a second offscreen).
  QA's site run uses `?shadows=1&tex=1024`: SwiftShader draws the site's cascades very slowly (a 2048 x 4 run took over an hour).

### 6q. The white flicker; the menu a still (v2.0.25)

The user (v2.0.24 on a laptop, 120 fps): the world flickered white about once a second; the menu should be a still shot.
- **Flicker:** the exposure meter rendered its small view with the exposure set to 1 and the sun light raised to match, then put
  them back. three updates a light's uniforms once per frame, so the frame's real render kept the sun at exposure 1: a white flash
  at every meter. The meter now renders the view as it stands and divides by the exposure afterwards; nothing shared is touched
  between renders in a frame (keep it so: any per-render change to a light is held for the rest of the frame).
- **Menu:** the main menu shows a still of the site (`src/ui/menu_still.ts`, a JPEG rendered by the QA renderer: the view and
  settings are in that file's header; since v2.0.39 the user's own photo, key P, §6y: `assets/cover/cover.webp`) and nothing 3D is drawn behind it, before or after a level is loaded; the orbit is gone. The
  pause menu still shows the held view.
- Soil: cobbles and pebbles sparser (the fill read as camouflage).

### 6r. Lighter on the hardware, the same picture or better (v2.0.26)

The user: keep (or raise) the quality while cutting the heat and the hardware needed, before the structure grows (the next rounds
are the tipping point). Done:
- **The light engine rests** once settled: after `lightSettle` sweeps of the long average (`CapSchedule.settled`, both engines) it
  stops tracing until something changes (a door, a circuit, a moved solid: the world events that already reset its averages).
  `SETTLE_SWEEPS` (engine.ts) from the settings ("Light settling": 64 / 128 / 256 / 1024 / never); QA runs (`?offscreen`) never
  rest unless `?settle=N` (the agreement checks need the engine running). Each engine counts `version` (landed updates).
- **A frame rate limit** (30 / 60 / 120 / the display's; default 60) and **no frame when nothing changed** (`present()`: the view,
  the doors, the light's `version`, the exposure still adapting and the settings make the key; a still view draws nothing and the
  last frame stays up). Nothing at all while the page is hidden or unfocused outside the walk.
- **Blocks**: static meshes are split by layer, material, 48 ft block (`CHUNK`, mesher.ts) and size: whole blocks off-screen or
  outside a shadow cascade are skipped. **Small plates** (under 1 1/2 ft every way, `DETAIL`) are drawn within the "Small plates"
  distance (150 / 250 / 400 ft / always), checked when the view has moved 4 ft.
- **Shadow maps kept** (`CachedCSMShadowNode`, render/csm_cached.ts): a cascade is refitted and redrawn only when the view has moved
  0.75 x 3^i ft or turned 2.5 degrees since its last fit; one not due keeps its placement with its map.
- **Temporal AA with upscaling** (three's TAAU through a `RenderPipeline`): the scene at the resolution setting (67 / 75 / 100 %),
  jittered and accumulated into a full-resolution image; smooths thin plates' edges. QA snapshots and the meter render straight.
- **Textures kept in the browser** (IndexedDB, render/tex_cache.ts), keyed by a hash of texgen.ts made at build time
  (`__TEXGEN__`): a later load reads them instead of generating them. Not GPU-compressed (no encoder in the page; the noted next
  step if graphics memory becomes the limit, with the 4096 set at about 1.4 GB).
- **Presets** carry all of it; a **Battery** preset (High's look: 30 fps, 75 % upscaled, shadows Medium, light 6", rests sooner).
- Not done: simplified far versions of whole blocks (impostors / merged LODs) — to be built with the towers' structure, when
  there is distance enough for them to matter. QA: "rest" checks (settles and stops; a circuit wakes it) and "no console errors
  through the temporal AA" in the menu check.
- **The user's rendering standard** arrived mid-round (Improve_Rendering_Prompt.pdf): kept as **docs/rendering_standard.md**,
  the standard every rendering change is judged against, with **docs/rendering_plan.md** (the causes found in the code and the
  plan in the brief's order). Its first step, measurement, is in this round: `src/ui/diag.ts` — frame-time distribution (p50 /
  95 / 99 between presented frames), CPU per frame, GPU per drawn frame (WebGPU timestamp queries: `trackTimestamp`), calls,
  triangles, idle share, shadow cascades redrawn per second, load phases (cold / cached textures) and light settle time, all on
  the info overlay's "frame" lines; **B** runs the benchmark (six fixed stops, held then travelled, each measured; the report is
  shown, copied, logged as JSON and left in `__WTC_BENCH`). MSAA is off when TAA is on (TAAU needs it off; changing TAA later
  takes a page reload for MSAA to come back).

### 6s. The baseline, corrected measurement, credits, Pages (v2.0.27)

The user's first benchmark (M5 Pro, High and Battery) is kept with its reading in **docs/benchmarks/2026-12-10_m5pro_v2.0.26.md**:
on the 60 / 30 fps cap at p50, p95 18 - 22 ms at 60, CPU 2 - 8 ms, cold load 8.3 s textures + 21 s world and light prep, and the
**light settling for 9.3 minutes** at 3" detail. Corrected in v2.0.27: the GPU column (three's timestamp resolve gives the *last*
frame's time; v2.0.26 divided it by the frames in the window, so its figures are about 30x / 15x too small: High about 12 - 14 ms
estimated), draw calls and triangles counted over the whole frame (`info.autoReset` off, reset per drawn frame), world and light
prep timed apart, the mesh count on the overlay. The light engine aims its batches at 14 ms of GPU on frames where nothing is
drawn (6 ms beside a drawn frame: `budgetMs`). **Credits** link at the bottom right of the main menu (three.js; Poly Haven,
"Powered by Poly Haven", and ambientCG named for the scanned materials to come). **GitHub Pages**: the API is not reachable from
here (the proxy refuses it); `.github/workflows/pages.yml` publishes release/WTC1.html as index.html on each push once the user
turns Pages on (Settings > Pages > Source: GitHub Actions) and sets the repository variable `PAGES_ON` = `true`. Pages on a private
repository needs a paid GitHub plan, and the site it publishes is public.

### 6t. The second baseline: load time cut, benchmark stops aimed, shader stall (v2.0.28)

The user's v2.0.27 benchmark (docs/benchmarks/2026-12-10_m5pro_v2.0.27.md): GPU 6 - 8 ms at the close stops, 13 - 16 ms at and
from the aerial (the brief's 8 - 12 ms). Found and fixed: (1) **cold load 20 s was the hidden-face pass**: `cullHidden` scanned every
cavity for every test point; the cavities now sit on the same 2 ft plan grid as the occluders, with numeric cell keys (38.5 s ->
9.1 s in node, result identical by a hash of every solid's faces); (2) **the benchmark stops** were typed yaws, several looking away
(one at open sky): now aimed at named points (`STOPS` in diag.ts; earlier rows not comparable); phases timed by the clock, not the
clamped frame step; (3) **whole-second stalls after a live shadow change** (new cascades, shaders compiled lazily per material):
`compileAsync` on the scene right after `setupSun`. Remaining profile of the build: the cull still about 70 % (its per-face
allocations, the occluder grid's `near`): a cache of the culled faces per geometry hash is the next step if load matters.

### 6u. The last structure fixes to Floor 9: the corner band, the corner posts, splices (v2.0.29)

The user: the corner spandrels at Floor 9 do not come far enough past the column; go back through all of Book 2 against the model;
the corner posts alternate (SA-140 .. 143). Readings: `docs/readings/upper_to_floor9.md` (v2.0.29 section).
- **Corner B band:** the walls' B4 now runs past the corner columns to 2-AB2-18 e-e's work point (10 1/2" from the column centre on
  B4's inside line), mitred there to the chamfer's TB4 (whose outer face moved to suit); the chamfer's B stiffeners end on B4.
- **Corner post (column 2):** 100 / 300 from Level D to the band's top, no stub; 200 / 400 the band and the stub with detail 41's
  butt PL on top (2-AB2-17, 22, 28). Above Floor 9 the diagonal pairs alternate floor by floor (floor 10: 200 / 400) — for the
  rounds above Floor 9.
- **New from Book 2:** the Floor 7 / Floor 9 spandrel splice plates (2-AB2-23, 24; the typical panels' D type ASSUMED D13), the
  column splices at the stubs' tops (102 / 103 butt PL 1 3/8" with hand holes on the corner columns, 700's 5/8" on the typical trees,
  replacing the 1" ASSUMED plate on top), B5 4" under the corner stubs' tops.
- **Not built (with the floors):** the truss seats, 2-AB2-31 .. 36. Bolts nowhere.
- Texture: the primer's height and normal were "hammered" (the user's close-up): bump and cavity cut to a third, the scuffs rare and
  faint, the dust lighter (`steel_primer`, texgen.ts).

### 6v. Every plate's place in the sections (v2.0.30)

The user (2-AB2-5 b-b and a view of the stubs): make sure every steel shape is right. Readings: `docs/readings/upper_to_floor9.md`
(v2.0.30 section). Book 2 read again at 400 dpi for which plate runs through at each corner of each section:
- **Stub and Floor 9 band:** sides B1 the full depth; B2 between them, its inner face 4 1/2" out at the stub (a 2 1/2" channel
  outside), sloping in from the edge over the band; B3 on B4's line, 7/8" wider than the sides each way; B6 1" in at both ends of the
  band. The typical stubs' splice is 102 / 103 (butt PL 1 3/8" Fy 50, hand hole in B3), as the corners'.
- **Level C:** sides full depth, faces between (corner columns: the other way, as drawn in g-g). **D:** faces full width (as built);
  D5 / D6 and the flanges D7 / D8 1" in; D7 / D8 only between the boxes. **E:** E3 also in the outer prongs; E8 1" up.
- Checked as built: Level F, Level E faces, corner Level D, column 2, Book 1 types 1000 / 2000 / 5000 / 6000 / 8000.

### 6w. The final steel pass and the light's early noise (v2.0.32)

The user: review all of the steel as the final pass, correct and check again until flawless; the blotches on the soil and the white
on the steel shift with every rewrite of the light; dark lines between plates.
- **New offline check: no floating steel** (`qa/checks.ts`): every steel piece must reach the ground (or a non-steel solid) through
  pieces it touches (separating axes, 1/32" tolerance). It found TT607 / TT907 and the columns over them touching nothing that stands.
  With the overlap, z-fighting and mesher checks it runs on every `node tools/test.mjs` (17 checks).
- **Core trusses from their details (3-B3-9 .. 16, `docs/readings/towerb_core.md`):** PT507 / PT1007 cap PL 24" x 4" x 4'-6" under
  the column and PL 3" / 2" between the diagonals (detail A1); PT707 / PT806 cap PL 28" x 6" x 2'-8" (A3); 607B / 907B carried down
  through the TT apex with the diagonals framing into their faces (A2); posts and diagonals narrower than the tie's channel gap seat
  on its middle plate (section 2-2).
- **Re-read for which plate runs through:** core types 3xx (D < / >= 18"), 459 - 464, 567 (3-AB2-9, 14, 18), 213 - 215 (cover plates
  centred, as drawn: no longer ASSUMED); Tower B types 3000 / 4000 / 7000 (1-B2-25, 26, 34); El 350 spandrel sections (1-A2-28,
  1-B2-35 .. 37). All as built, except the El 350 PL6, now 1" under the PL5 edges (was 1/2", too little for the 3/4" welds).
- A near-miss scan (pairs of plates 1/32" - 3/4" apart) found only intended gaps (PL1 notched clear of PL5, plates with a face plate
  between them, PL3 ending under a strut).
- **Light (rendering plan step 4, first part):** the drawn lightmap's dominant direction no longer carries float residue from the sun
  (the white glints on steel); the bounce / sky filter widens to 9 x 9 while a texel has few samples (soft, not blotchy, from the
  first sweeps); a texel whose centre lies inside another plate is sampled at a free point of it (validation, bits 28 - 30 of texFace),
  so narrow faces half against a thicker plate are lit instead of black (the dark seams).

### 6x. Scanned materials (v2.0.37)

The user: the scanned textures were meant for this conversation.  Rendering plan step 5, first part: the four surfaces the site
shows are now scans (Poly Haven, CC0; credited in the game's Credits), each at its real size and calibrated to a reflectance:
| material | scan | size | mean albedo (Y, x AO) | notes |
|---|---|---|---|---|
| steel_primer | Green Metal Rust (Rob Tuytel) | 1.0 m, 2k | 0.05 | the green paint recoloured to the red-oxide primer (113, 48, 37) by hue; its wear, rust drips, roughness and relief kept |
| slurry (new; was `concrete`) | Concrete Wall 006 | 2.0 m, 1k | 0.30 (ASSUMED, weathered concrete 0.2 - 0.4) | half its warm stain taken toward grey; its form-tie holes filled (a slurry wall has no forms) |
| rock | Rock Face 04 (Dimitrios Savva) | 2.0 m, 1k | 0.11 (the generated schist's) | |
| fill | Brown Mud Dry (Rob Tuytel) | 1.3 m, 1k | 0.14 (ASSUMED, dry sandy fill 0.1 - 0.25) | |
- `tools/materials/scan_import.py` downloads the sources (api.polyhaven.com), calibrates them and writes `assets/scans/<id>_a|n|d.webp`
  (albedo sRGB; OpenGL normal; R = AO, G = roughness; rows bottom-up) and `scans.json` (what it did). 3.7 MB, inlined in the build
  (7.0 MB now). `src/render/scans.ts` decodes them in the browser into the generator's packed form (albedo + AO, normal + roughness),
  at most the texture-quality size (Medium halves the 2k steel); `MaterialLib.load` takes scans before the generator.
  `MatDef.scan` marks a scanned material, its `scale` the scan's real size in feet. The texture cache key now includes the scans.
- The generated `concrete` (plywood forms) stays for cast-in-place work to come; the slurry wall has its own material `slurry`.
- Seen: steel close and far, slurry wall, bathtub rock, fill at grade (headless shots).  The 2 m concrete still repeats visibly from the
  air (a darker band and a light patch every 6'-7"): stochastic (non-repeating) sampling is the fix if it bothers.

### 6y. The raw screenshot, P (v2.0.38)

The user: a cover screen of much higher quality, from a raw screenshot command that captures only the environment, none of the
overlays.  `P` in the walk: waits until the light engine has settled (a toast says so; P again takes it at once; Esc cancels), then
draws the view again into its own target, 3840 px on the long side in the window's proportions (`?photo=<px>`), 32 times with the
camera moved by a fraction of a pixel (Halton 2, 3; `?photosamples=<n>`), each with 4x MSAA, through the screen's output transform
(AgX, sRGB), averages them and downloads `WTC1_v<version>_<date>_<time>.png`.  Every detail plate is drawn whatever the draw
distance, and the shadow cascades are redrawn for it.  The HUD, crosshair, help and menus are HTML over the canvas and never in it;
the temporal AA is not used (the samples do its work).  The walk holds while it is taken.  `src/render/photo.ts`; QA check
"photo (P)" (640 x 360, 4 samples).  Plan: the user takes the cover on his desktop and sends it; it replaces `src/ui/menu_still.ts`
(WebP or JPEG, about 0.5 - 1 MB in the build).

### 6z. The user's six fixes (v2.0.40)

- **Esc unpauses:** Esc on the pause menu (no panel open) resumes the walk. The browser will not give the pointer back on an Esc press
  (not a user gesture for pointer lock), so the walk resumes with the mouse free and a toast says to click the view; the Esc that
  paused is ignored for 250 ms. QA check "Esc on the pause menu goes back into the walk".
- **Menu sounds:** a tick when the pointer comes onto a button, a click when one is chosen (title screen, pause menu, their panels),
  made with Web Audio (`src/ui/sound.ts`, no sound files); volume Master x Interface (a new channel in Options -> Audio). Silent until
  the page's first click or key press (browser rule).
- **Collision on everything** (`src/engine/player.ts`): every colliding solid stops and carries the body whatever its orientation
  or cuts: spheres every 0.5 ft from step height to the head pushed out along the deepest plane of each solid (box faces and cuts);
  the feet are 17 vertical lines (centre, rings at 0.4 / 0.8 ft) through the solids for the ground and ceiling. Before, only upright
  uncut solids carried you and their cuts were ignored: the slurry wall's top (12 / 12 drops fell through), struts (10 / 20), braces.
  Offline checks: drops onto a sample of 150 solids' tops and walks into 60 pieces on the bathtub floor from four sides. The near list
  is kept per 1-ft square (the old code scanned all 83k solids for moving ones every substep).
- **Tower B north corners (SB-125 .. 128, v216):** the Floor 1 chamfer plates of the north wall's corners (201B / 159B and 301B / 259B)
  1'-0" deep, drawn short in revision clouds at both ends of SB-126 and SB-125's right end, as Tower A's NE; SB-127's left end draws the
  NE one full, SB-126 (the wall's own sheet, and the user) governs. The south corners stay 5'-0".
- **Tower B core trusses (detail B, 3-B3-12):** every diagonal lands on the tie's plate at mid depth and every post bears under it;
  the channels stop short of each joint (at the diagonal's inner edge on the plate or the post's inner face; their ends square,
  ASSUMED). v2.0.32 did this only for members narrower than the channels' gap; the others sat on the channels' flanges.
- **Bow ties:** the El 350 bow tie's arc in 12 chords (was 5: kinks along the top and bottom edges); a cut face's edge is rounded only
  where the face across it is drawn (the mesher rounded the hidden joints between chords: dark lines across the plates).

### 6aa. The horizon and the slurry wall (v2.0.41)

- **Far ground:** the grey band where the model's ground ended (the sky texture's flat "earth" below the horizon) is now ground: four
  render-only strips round the modelled terrain (`SITE_EXTENT`, x / z -700 .. 1100) out to 250,000 ft, at the site's grade
  (`gradeEl`: El 307 west of x -300 rising to El 323 east of x 800), 0.02 ft under the terrain; the fill's scan in world space with
  the macro variation, lit by the sun and the open sky's irradiance (`MaterialLib.farGround`). Not traced. Camera far 260,000 ft
  (was 6,000; the shadow cascades keep their own 1,600 ft).
- **Haze (aerial perspective):** `scene.fogNode`: light falls off as exp(-d / 41,700 ft) and the horizon sky in that direction
  makes up the rest: a visual range of about 30 miles, ASSUMED for the "severe clear" morning (the record's visibility is 10+ miles,
  its upper limit). A few percent within the site; the far ground fades into the horizon. The sky dome draws first, without depth.
- **Slurry wall** (the user: a little more tan, with dirty spots): the scan keeps its warm colour whole, nudged toward tan (x 1.04 / 1 / 0.9; v2.0.37 halved it toward grey), mean albedo 0.28;
  dirt spots in world space (`MatDef.dirt`, two blotch fields in the macro texture's b / a channels, blotches over tens of feet and
  spots of a foot or two) so they do not repeat with the 2 m texture; the light engine's mean albedo takes them into account.

### 6ab. Tower A's structural foundations (v2.1.1)

The user's v2.1 decisions (read back and confirmed; readings in `docs/readings/foundations.md`):
- **Scope:** inside the two towers' footprints only, for now.
- **Layers:** structural = the load-bearing concrete and steel (footings, strip footing, grout, grillages, base plates, anchor bolts);
  **architectural = the final encasements** (base plate / grillage encasements, the perimeter grade beam round the H struts, the
  column casings) **and the 6" B6 slab**, so turning Architectural off shows the foundations. The filter stone stays with the ground.
- **R-72's footing outlines are the pits** dug in the rock, filled with concrete; the ( ) elevation is the pit's bottom (the highest
  allowed), SA-1's elevation the footing's top. Joined footings share one pit: each column's SA-1 rectangle rises to its own top, the
  rest stops at the lower top.
- **Tower B:** assume a lot from Tower A (not "just concrete", not waiting on FOIL); keep Book 3's own Tower B base tops.
- 6-20I95 (the revised section) for 702 / 707 / 802 / 806; 807's plate 7½"; 908's H 3'-9"; Foundations.xlsx typos: follow SA-152.

Built (`tools/plans/foundations.py` → `data/tower_a/foundations.json` → `src/building/foundations.ts`, tags `fdn:`):
- **Rock:** top ASSUMED El 243 (was 252; the user: 241 – 245); cut to the general excavation grade El 239'-0" inside the strip's outer
  edge (R-72), the strip and the 59 pits (71 footings) cut to their bottoms; the NW, SW, SE outer corners chamfered (NE square).
- **Strip footing** under the exterior walls: 9'-8" wide about the reference line, 22 stretches with R-72's bottoms, tops 239'-8" /
  239'-10" (walls 100 / 300 vs 200 / 400 and corners, R-73).
- **Footings:** concrete filling each pit, SA-1 tops snapped to whole inches; 1008 deepened to SA-1's 1'-0" minimum.
- **Grillages (28, SA-151 / 152):** lower tier along z, upper along x, true sections (American Standard I flanges sloped 1:6, fillets in
  8 strips), base plate on top (El 241), ½" stiffeners for the 501 group, grout under the lower tier.
- **Base plates (127):** exterior (A across the wall), core (plate X under 703 / 704 / 803 in the elevator pit, columns from El 227 now
  shown), intermediate with their L8 × 4 × ⅝ clip angles and shims; grout to the footing / strip.
- **Anchor bolts:** 1" rods (16-gon) above the plate with a heavy hex nut, the embedded part hidden (RULES 58); corners (SA-151.2
  missing) ASSUMED.
- **Filter stone** (scan: Gravel Floor 02, Poly Haven) El 239 – 241'-6" inside the strip's inner edge, round the pits; the pits round
  the base plates stay open until the encasements (architectural) are built.
- **Conflict for the user:** grillage 801's H (3'-11¾") vs its beams (4'-3¾"): built from the beams.

### 6ac. Tower A wrapped up: grillage bolts, pits, trenches, the architectural concrete (v2.1.2)

The user on v2.1.1: the grillages "have the idea" but miss their bolts and other parts, some spacing off; the concrete wants more
detail; is the filter stone really feet thick (some could be backfill); wrap up Tower A with the B6 slab architectural; Tower B next.
- **Grillage spacing:** the sections give the lower tier out to out but the upper tier centre to centre of its outer beams (checked by
  the pipe spacers' lengths); v2.1.1 took both out to out (and the 502 group's L4, the lower bolts' length, as the upper spread).
- **Grillage bolts:** every tier's 1" A307 through-bolts with their 1¼" pipe spacers (8-gon), washers, hex heads and nuts, the bolt
  end past the nut; the shank hidden. Rows and positions per group (readings file). Re-read: 501's upper bolts 8'-8½", 702's upper
  spacers 8 9/16".
- **Concrete:** two new 2k scans (Poly Haven, CC0): Rough Concrete (footings, strip, grout, encasements, grade beam, pits, trenches,
  piers) and Brushed Concrete (the B6 slab, power-trowelled), both greyed by half and set to albedo 0.30. The build is now 19.5 MB.
- **Under the slab:** no sheet dimensions the filter stone: 6" of stone (ASSUMED) over compacted backfill (the fill scan) to the rock
  (El 239), the strip, or the footings in their pits.
- **Structural additions:** the elevator pit (8-AB4-4.1: floor El 227 cast round 703 / 704 / 803's base plates, 8" walls to the slab);
  the two condensate pits (8-AB4-3.1: 12'-9" x 8'-10", floor El 236'-5") and four trench runs (2'-2" x 2'-1", 6" concrete) scaled
  from SCA-1; the 12 pipe posts' 14 x 14 piers, grout, 1'-2" plates at the slab's top and ⅝" bolts (posts with the framing); the
  26 rock anchors of R-73 (hidden, in the rock).
- **Architectural (`arch:fdn:`, built by `buildFoundationsArch` after the steel):** base plate encasements (3" beyond the plate) and
  grillage encasements (6" beyond the beams), from the footing to El 242 with the 1½" seat; the casings of 501 / 508 / 1001 / 1008
  to El 245'-2" (8-AB4-2.2); the grade beam (4'-3" each side of the column line, on the strip, round the plates; chamfered with the
  strip's corners); the 6" B6 slab, steel trowel, round all of it. Steel inside them stays (embedded joints in the checks).
- **Layers now take their solids out of the level:** a hidden layer is not built (not drawn, not traced, not collided with); showing or
  hiding a layer reloads the level in place (`World.skip`, `buildSite({ hide })`; `?hide=architectural` for QA). Before, a hidden
  layer was only not drawn, so the foundations under a hidden slab stayed dark.
- Site: about 136,000 solids, light atlas 4096 x 4480 at 1 ft; load in headless QA about 66 s.

### 6ad. Tower B's structural foundations, part 1; Tower A's sumps (v2.1.3)

The user on v2.1.2: add the elevator pit's sump and the condensate pits' small sumps; begin Tower B, in two parts if needed. Tower B's
east half sits higher over the PATH tube, its floor was ballast and the plans are not always right: build everything except the
backfill, filter stone and final slab east of the core's mini retaining wall. The FE50 pit and the condensate pit differ from Tower
A's ("be vigilant"). Done in two rounds: v2.1.3 structure, v2.1.4 the pits, trenches, east footings, piers and the architectural layer.
- **Tower A sumps:** the elevator pit's sump (8-AB4-4.1: 1'-6" round, bottom El 225'-10", at H 108'-5¾" V 103'-9½"); the pit's
  walls re-read per side (N 1'-2", S 1'-0", W / E 8", the notch round 704 to V 106'-4"); each condensate pit's 2'-2" square sump,
  1'-2" deep with a 6" floor, at the west wall (8-AB4-3.1).
- **The quarter turn (`src/world/frame.ts`):** Tower B is built in Tower A's frame and turned a quarter: world = (CX + zA, y, CZ − xA)
  (`quarterTurn`, `framedWorld`, `framedTerrain`). Axis-aligned boxes stay boxes (faces remapped); the rest get rotated axes. The
  same `buildFoundations(w, ter, 'B')` builds both towers from `data/tower_b/foundations.json` (`tools/plans/foundations_b.py`).
- **R-74 read by registration** (about 25 px / ft on 7 columns): every footing outline and bottom, the core trusses' post pits; Tower
  A's footings, grillages, plates and anchors reused by column id (the user: assume Tower A for Tower 2), re-centred. Where R-74's
  pit is too shallow for the footing it is deepened (notes in the build). 70 pits (84 footings), 24 grillages, 131 plates, 119 anchor
  groups. The 11 truss-carried perimeter columns have no footing; the 507 / 707 / 806 / 1007 posts stand on 6" plates (ASSUMED size:
  the post + 8" all round, 3" grout).
- **Strip footing:** R-74's bottom elevations by stretch (26 pieces; gaps at the truss-carried columns), the four corners chamfered.
- **The east half (PATH):** the rock is kept at El 243 east of the wall (`terrain.keep`; R-74 shows 241 / 242'-8" / 243 there; 243
  used). **The mini retaining wall** (8-AB4-6.1 A-A, the pilaster wall): 8" to El 246'-6" on a 3'-0" x 8" footing (top El 241'-6"),
  its east face 3'-3" east of the 800 row (R-74) and angled out to the perimeter (A-B-8, scaled). Backfill and filter stone only west
  of it.
- **Not built yet (v2.1.4):** the FE50 pit (8-AB4-4.2 / 4.3: floor El 242, walls to El 253, no sump shown), the condensate pit (R-74,
  NW: 14'-9" x 10'-10", bottom El 235'-5"), the trench network, the east wall footings (R-74's hatched bands), the pipe-post piers, the
  encasements (east to El 245), casings, grade beam (8-AB4-2.4 F-F: El 243'-6" with an upstand to 246 on the east) and the west slab.
  Tower B's rock anchors wait for R-75 (not in hand). 1308's footing is drawn turned 18°30' (built square).

### 6ae. Tower B's foundations, part 2 (v2.1.4)

The user on v2.1.3: Tower B's rock anchors mimic Tower A's ("just bolts", no sheet); move on with the rest of Tower B.
- **FE 50 pit (8-AB4-4.2 detail B, 4.3):** not sunk like Tower A's: a 1'-0" slab at El 242 on the stone (cast round 703 / 704 /
  803, whose plates' tops are its bottom), walls on it to El 253 (N 1'-2" stepped round 704, S 1'-0", W 8" between the casings, E
  8"; beam pockets 7½" x 5'-6" x 2'-6" high (height scaled off F-F)); 703 / 803's casings to El 253 (architectural). No sump drawn.
  The plates' encasements inside it stop under the slab (`Enc.capTop`).
- **Condensate pit:** R-74 (outside 14'-9" x 10'-10", bottom El 235'-5") and A-B-8 (its long side east-west, the trench out of its
  south face): Tower A's detail A turned with the pit; its trench (A-B-8: 2'-0" x 2'-0" deep, bottom El 240) east toward 508 (scaled,
  A-B-8 registered on 6 columns, `work/b2`); the sump at the far face, the trench's end (ASSUMED as detail A). The builder now takes
  a pit's trench on any face and its sump in any corner.
- **Pipe posts:** R-74's 19 P.P. squares (template match), piers as Tower A's; the PATH side's one (El 240'-11") with its plate at
  El 245 (ASSUMED).
- **Rock anchors:** Tower A's R-73 columns at Tower B's positions (the user).
- **PATH side wall footings:** R-74's hatched rock trenches (12 pieces, 2'-6" wide, bottoms El 240'-8" / 241'-0"), concrete to El 242
  (8-AB4-6.2 D-D's footing); the 8" walls above (to El 250, SCB-2) come with the B6 level. R-74's 241'-8" stretch taken at 240'-8".
- **Architectural (`buildFoundationsArch(w, 'B')`):** encasements as Tower A's; east of the pilaster wall they rise to El 245
  (8-AB4-2.7 Q-Q, R-R), under the wall they stop at its bottom (A-A); casings of 501 / 508 (Tower A's 8-AB4-2.2, ASSUMED; 1001 / 1008
  stand in the El 245 encasements); the grade beam: D-D (El 242) on the 100 wall and the west parts of 200 / 400, F-F on the PATH side
  (the strip's trench filled to El 243'-6", a 3'-2" upstand to El 246), K's slope over 10'-0" (ASSUMED) between; the B6 slab west of
  the wall only. Nothing east of the wall but concrete round steel (the user: no backfill, stone or slab there).
- Not built: R-74's rock trenches for plumbing (stippled; Tower A's R-72 drainage trenches were left out too), its "Future Sump Pit",
  the PATH tube's caissons, the walls and the El 245 / 250 slabs on the PATH side.

### 6af. Tower B polished (v2.1.5)

The user on v2.1.4: the bracing at the columns Tower B carries on the PATH trusses (no column at B6) is still encased: keep the strip
and grade beam going; no wall footings on the PATH side; check the PATH side's B6 corners; follow the pilaster wall's exact angle
points; polish everything (missing geometry, openings, texture seams, steel); grillage 801: make it work.
- **Strip and grade beam continuous** under 142 / 145, 230 / 233, 245 / 251, 315 / 318, 409, 427 / 430 (R-74's gaps filled, the
  shallower neighbour's bottom); the bracing's feet and struts are in the grade beam.
- **PATH-side wall footings removed** (R-74's hatched bands).
- **Corners (A-B-8):** the F-F upstand wraps the world's SE corner (the vestibule at El 245) and stops short of the NE one (at 259 / 301,
  the corner open); within the column-line square (the v2.1.4 cross-shaped corner left a notch at the chamfer).
- **Pilaster wall traced on A-B-8** (`tools/plans/foundations_b.py`): its west face on the 800 row's east flanges (world x 223.97),
  straight from 801's south face (the vertex line N 4398.7) to 6'-0" north of 807 (N 4537.5), bending again at N 4379.2 south; the
  angled runs fitted to the drawn band; it runs to the grade beam's inside face; the FE 50 pit's south wall and 803's casing take its
  place along the pit (8-AB4-4.3 H-H). PA to world: x = 217.0037 + (9848.50 - W), z = 337.0067 + (4465.50 - N). The v2.1.3 line
  (R-74's boundary 3'-3" east of the 800 row) was 1.2 ft too far east.
- **PATH side encasements** go up whole to El 245 (no slab seat where no slab is built; 8-AB4-2.7 note 1).
- **Grillage 801:** the schedule's 24I90 lower beam taken as a 20I85 (its H, bolts and spacers are a 20" beam's, as 708's).
- **Terrain:** kept ground whose outline runs along a cell's side (within 1/1000 ft) no longer becomes an edge piece with only its top
  (the black hole under the rock by the 200 wall); edge pieces now have their sides.
- **Textures:** a face square to the world takes the world's texture frame (horizontal u east / v north, upright v up), so a surface
  built of boxes and turned or cut prisms carries one continuous texture (the seams between slab, grade beam and encasement pieces).

### 6ag. Tower B's stepped pits; a terrain hole (v2.1.6)

The user on v2.1.5 (a view of 906 / 907 / 1006 on the PATH side): "this grouping of footings in tower 2 are a bit messed up".
- **R-74's stepped pits:** N607 + 607, 606 + S607 and 906 + S907 are each one pit on R-74 (joined in the data now); a post's pit and
  its column's are built as their parts (`union`: excavated and filled part by part, R-74's stepped outline) instead of their
  bounding rectangle (508 / N507 and 506 / S507 too).
- **The white hole by 907:** two cut lines 4/1000 ft apart made a hairline terrain cell, which is not built; its neighbour took it for
  rock and left its side out, so the pit's wall was missing (the sky showed through). Neighbours now look through hairline cells.
  A missing-face scan of the site (`/tmp/holes.ts` this round: unbuilt faces with open air outside) is clean but for Tower A's strip
  corners (rock slivers in the 7" slot outside the grade beam at the chamfers, below the slab level).
- 607 / 907 keep R-74's pits and footings though Tower B's 607B / 907B stop at the TT trusses' apex (El 310): asked the user.

### 6ah. Tower A's elevator pit: its foundation wall, the space round it (v2.1.8; v2.1.7 replaced)

v2.1.7 filled the whole box solid; the user: wrong, the space round the pit is open (seen with arch off). Read again on 8-AB4-4.1 / 4.2
detail A and the arch sheet's "Plan below 242'-0"" with sections A / B (all in `ELEVPIT` in foundations.py):
- **The foundation wall:** 12" (user), inside faces 121'-4 1/2" / 105'-3 1/2"+- and 112'-4"+- / 93'-6" (agrees with the arch
  clearances 2'-7" S, 1'-3 1/2" E), from El 225'-5" to the slab (`fdn:elevpit:fdnwall`); under it and the space, outside the joined
  703/704/803 pit, the end slab El 224'-5" to 225'-5".
- **The space round the pit:** open to the B6 slab (the slab spans it). Its floor El 225'-5" (the footings' tops); raised to El 227'-0"
  in three zones (detail A): west of 114'-5 1/2" (703 / 803), round 704, and the east strip (`fdn:elevpit:floor`), cast round the
  three plates. 703 / 704 / 803 get no encasement there (their steel stands free in the space; their casings in the wall line are arch).
- **The pit:** walls rebuilt as pieces: N from 703's casing, stepped round 704, E, S from 803's casing, W between the casings (8"). Beam
  pockets in N and S, 115'-3" to 109'-9", 7 1/2" deep, 1'-6" high (El 227 to 228'-6"). Inside NW corner chamfered 4" x 4". Access
  opening in the W wall, centred between the casings, 4'-0" high (arch section A), 2'-0" wide ASSUMED (not dimensioned), sill El 227.
- 703 / 803's casings (arch) El 227 to 242 from `casings`.
Open with the user: K2's slope length (8-AB4-2.6 "see plan", SCB-1 not in hand: 10'-0" ASSUMED); the 7" step where F-F meets K;
607 / 907's footings (R-74) with no column at B6; the access opening's width.

### 6ai. Tower B's PATH side floor; crouching (v2.1.9)

The user on v2.1.8: build the architectural floor east of Tower B's mini retaining wall (walls later), inside the footprint (about 5 ft
out where needed), from A-B-8, A-B-9, A-B-11, A-P-87 and photos of A-K-21 / A-K-23 (subgrade architectural sheets, Archives of
Michigan); answers: Area #4 dustproof concrete El 245'-0"; the crawl space under the El 250 platform slab (Unoccupied Area #6) a slab at
El 245; between the tracks dustproof gravel fill (ballast) El 244'-11" on 6" of filter stone over the rock (El 243); the tracks on
concrete slabs, top of rail El 246'-6", slab top El 245'-10" for now; tracks 5 and 3 / 4 (one track at the west, splitting inside the
footprint); rails, ties, third rail as the photos; the piers round the columns between the tracks to "around El 249' and some change";
the vestibule and Stair K-7 floor slab only; nothing from A-B-11's core yet. And: a 2' x 4' opening passable only crouched.
- **Data:** `tools/plans/path_b.py` -> `data/tower_b/path_floor.json`. A-P-87 rev. 14 registered on 11 columns (affine, 12.4 px / ft,
  residual 0.5 ft; its printed N / W points agree). The three centrelines followed pixel by pixel on the scan
  (`tools/plans/path_b_traces.json`), smoothed, every foot; track 4 from where it leaves track 3 (about x -50, Tower A's frame);
  ends carried to the strip's outer edge (R + 4'-10"). Areas by wall centrelines: Area #4 (900 row, its west wall 4'-8" west of 902,
  1200 row, to the 200 row), the crawl space (the El 250 area's block wall corner by 1301 -> 1405 -> 1406 -> 1407 -> the 200 row),
  Stair K-7 / vestibule.
- **Builder:** `buildPathFloor` in `src/building/foundations.ts` (Tower B's frame). The ground cut into trapezoids (strips at every
  vertex and crossing, at most two slanted sides each): filter stone 243 - 243.5 (`fdn:filter`, underside drawn over the posts' open
  pits), ballast to 244'-11" (`arch:path:ballast`), or gravel to 244.5 and 6" concrete to 245 (`arch:path:floor`); round every
  encasement, the PATH pipe post, the FE 50 box. Tracks (`arch:path:*`): slab 8'-0" (9'-6" with the third rail), ties 7" x 9" x 7'-6"
  every 2'-0" set in it (embedded joint), 115 RE rails as three stacked strips, mitred 4-ft pieces; at the switch track 3's slab and
  ties widen under track 4 until 4's own begin (8.6 ft apart), 4's rails start where they clear 3's, open at the frog; restraining
  rails inside curves under 250 ft; third rail 4'-3" off centre (5 north, 3 and 4 south) on insulators every 10 ft, cover board on
  brackets every 5 ft. The grade beam's upstand is left out where the tracks (and 248's pier) cross the 200 / 400 rows; the ballast
  runs over the beam there to the strip's edge. Piers (`arch:fdn:pier`) round 1301, 1308, 248 to El 249'-6" (ASSUMED).
- **Materials:** ballast (the filter stone scan, 3 ft, lighter, dusty), rail (mill scale, rust tint), timber (ties, boards),
  porcelain.
- **Crouching (`src/engine/player.ts`):** the body is 3'-10" tall crouched (5'-11" standing, radius 0.9); under anything lower than
  standing height it stays crouched. Tower A's pit access opening (2'-0" x 4'-0") passes crouched only.
- **Tower A:** the B6 slab over the open space round the elevator pit now has its underside (split at the foundation wall's box).
- ASSUMED / open: slab top 245'-10" (unconfirmed outside the station); slab and tie sizes, third rail side and height, pier height;
  the NE corner (upstand open) the fill stops at the upstand
  line; the 7" band where F-F meets K (west of the wall) still open.

### 6aj. Tower B's PATH side walls (v2.1.10)

The user on v2.1.9: keep going; no trench by track 3 (A-P-87's "Trench" left out for good); the rest fine.
- **Construction** (A-P-87 "Conc. core & block pilaster (typical), see AK-21"; A-B-8 plan @ concrete pilaster and its section,
  8-AB4-6.2 / 6.5): 8" walls; concrete from the filter stone (El 243'-6") to El 249'-6" (the user: "around 249' and some change"),
  8" block to El 260'-5 3/8" (A-B-8's coursing), a concrete cap to the slab's underside El 262'-9" (the slab, El 264, not built).
  Piers (pilasters) 1'-4" x 8" on the track side of the 900 and 1200 rows' walls, equally spaced between the columns, at most
  10'-6" apart (A-P-87's "EQ." 10'-0"; A-K-21's note). The wall's columns: a concrete base 6" round the steel from the floor to El
  249'-6", 3" block fireproofing to El 260'-5 3/8", concrete round it to just under the top (A-B-8 base details A / B / C, ASSUMED for
  the wall columns).
- **Walls** (`walls` in `data/tower_b/path_floor.json`, centrelines): the 900 row (902 .. 908, angled to 236), the 1200 row (1202 ..
  1208 to 242), Area #4's west wall (a 3'-0" x 7'-0" door, its swing on A-P-87), the El 250 area's block wall (from the corner by 1301
  through 1405 .. 1407 to the 200 row), its west wall by 348 (A-P-87 "Access door below": 2'-0" x 4'-0", crouched only, ASSUMED).
  They stop at the upstand's inside face; above El 246 they run over it to the column line. The floor is laid round them (they stand
  on the stone). Embedded joints: the encasements, the posts' base angles and shims, the perimeter girders at the top.
- Not built: the core columns' bases and fireproofing in Area #4 (A-B-8: 1001 "top of conc. base (4'-0")", 1008 "(13'-6")"), the 800
  row's ledge at El 253 and its block wall (N.I.C.), Stair K-7's walls, the El 250 slab and the track level's ceiling slab (El 264).

### 6ak. Tower B's PATH side finished (v2.1.11)

The user on v2.1.10: finish everything up; then (mid-round, with two pictures): fix the concrete column bases (248's pier off its
column, holes in the ballast beside it) and the tracks 3 / 4 split (a step and a gap between the slabs).
- **Column cases:** every column east of the pilaster wall not in a wall: 3" block fireproofing to just under El 262'-9", on
  concrete bases where A-B-8 gives them (1001 to El 249, 1008 to 258'-6", "in relation to the finish floor"), over the piers from
  their tops. 907 is on the PATH truss (its posts in the 900 row's wall, not cased).
- **The 800 row:** 8" block on the pilaster wall from El 246'-6" to 252'-6" and a 6" concrete ledge to El 253 projecting 1'-2" toward
  track 5 (A-P-87 "Conc. ledge at El 253'-0"", "Conc. bl. wall (N.I.C.)"); not along the FE 50 pit (its wall reaches 253).
- **Stair K-7:** its north, west (vestibule door 3'-0" x 7'-0") and east walls, as the other walls; square to the tower (the scan is
  skewed there); the stair itself waits for A-B-19.
- **The El 250 slab:** 8" (ASSUMED), top El 250, over the crawl space out to the perimeter column lines, borne on its walls.
- **Piers** centred on their columns (`pierPoly`); the corridor ballast cut round the perimeter columns' steel only (the plates'
  rectangles had left holes by 248).
- **The switch:** track 3's slab widened under track 4 up to one vertex (K, 8.6 ft apart); track 4's first piece runs from that
  cross line (track 3's widened edge) to its own slab; ties change over on the same line.
- CHANGES.md: the v2.1 section written.

### 6al. The 800 row's wall as the others; wall textures (v2.1.12)

The user on v2.1.11 (a picture along track 5): the 800 row's wall is concrete up to the other walls' concrete, block above, like
the other walls; the walls' textures need drastic improvement.
- **The 800 row:** on the pilaster wall (El 246'-6") concrete to El 249'-6", block to 260'-5 3/8", the concrete cap to 262'-9";
  over the FE 50 pit block from its walls' top (El 253) and the cap. The ledge at El 253 is gone (A-P-87's "Conc. ledge at El
  253'-0"" left for the user to place if it is wanted).
- **Textures:** two new scans (`tools/materials/scan_import.py --only cmu,concrete_formed`, CC0 Poly Haven): `cmu` =
  concrete_block_wall (2.0 m: 8 x 16 blocks, running bond, taken to grey, mean albedo 0.32); `concrete_formed` = concrete_wall_009
  (1.805 m: form joints and tie holes, grey, 0.33). MatDef `cmu` and `concrete` now use them (every block and formed concrete wall
  in the model, Tower A's B6 / B5 included). The mesher gives every upright face the world's frame (v up, u along the face), so
  block coursing stays level on angled walls (it ran vertical on the 800 row's angled runs).

### 6am. Two concretes, matte (v2.1.13)

The user on v2.1.12: far too many concrete textures; the floors are smoothed concrete and the walls the same; only sidewalks, raw
concrete, encasements and the like rough: one or two textures in all; and they look flat, and shine: brick and concrete don't
reflect. Pay close attention to these things.
- **Two concrete surfaces:** smooth = the `slab_trowel` scan (MatDefs `concrete`, `slab`, `slab_trowel`: every slab, floor and cast
  wall, the elevator pits' and the pilaster wall's walls included, `WALLC` in foundations.ts); rough = `concrete_rough` (footings,
  encasements, grade beam, casings, piers, track slabs, column bases). The slurry wall keeps its own tan, aged scan (concrete_wall_006, the user: it was made
  that way deliberately), matte. v2.1.12's formed concrete dropped from the build. Block stays its own (`cmu`).
- **Matte:** MatDef `rough: [lo, hi]` remaps the scan's roughness (concrete, block, stone, ballast, rock, fill: 0.9 - 1.0), `spec`
  scales the specular (the lightmap's directional highlight and the sky reflection; 0.15 for the matte set), `bump` scales the
  normal map's relief (block 2.2, rough concrete 1.8, smooth 1.4, stone 1.6 - 1.8). The sky reflection at grazing angles was the
  sheen on the walls.

### 6an. Light as one surface; the foundations' last fixes (v2.1.15)

The user's twelve points on v2.1.14 (the lighting "TIP TOP, as in games, not too costly"; floors cohesive "as if real life in a
computer"; bracing meeting its columns; bare columns, ballast tone, black spots, the access openings, block to the slab, footings
only under columns; stairs held; R-75 / SCB-1 not in hand).
- **Plane groups (the light engine, `src/light/prepare.ts`):** every built box face whose normal is on a world axis is keyed by
  axis, side, plane and texel size; faces of one key that touch are joined, and a group of two or more (fitting a chart, a third
  covered) shares **one chart** on a virtual box (ids after the world's solids; identity basis; not an occluder) whose face is the
  group's rectangle. Members keep a face record that points at the group's chart (`F.z` bit 31 | group record): bounce rays read
  the group's texel under the hit by world position (both kernels), the mesher maps members' lightmap uv by world position. The
  resolve filter and bilinear sampling therefore run across piece borders: a floor of 400 pieces lights as one surface (before,
  each piece had its own chart, its own noise and texel grid: the patchwork the user saw). 62,900 faces in 8,200 groups at
  Medium; the atlas is 3% smaller than before (narrow pieces share texels); load +2.5 s (the grouping).
- **Invalid texels** (inside what they meet) take their light from every valid texel in a 7 x 7 window, nearest most (both
  kernels). Before, one with no valid direct neighbour stayed black and the face's edge filtered toward it: the black spots by the
  track slabs (item 5). The PATH side's floor scanned for holes and pockets: none (the spots were light, not geometry).
- **Hidden faces culled on the PATH side too** (`site.ts`: `arch:path:` joins the foundations' cull): the pieces' touching sides
  had been built, rounding each piece's edges (the arris shading) and wasting lightmap.
- **Bracing to the columns (item 2):** every web, stem and PL2 flange of the exterior wall (both towers: braces, struts D / E / H,
  F stems, spandrel flanges, Tower B's PATH truss webs) runs full depth to the column; the plans' 3" short + 9 1/4" taper (1-A2 /
  1-B2 typical plans, 56 / 57) read as not meeting (the user's call over the drawing). A sloping web's square end is set back
  (t/2) tan(slope) + 5/8" (Tower B 3/4") so its nearer corner lands on the column's side plate (which stand up to 1/2" proud of
  the nominal widths): nothing overlaps or z-fights.
- **Item 12, footings only under columns:** 607 / 907 (truss-carried, steel from El 310) lose their footings; N607 stands alone
  (R-74's joined pit was from the time the N/S posts were to be temporary; they stayed). The posts' footings stay; their steel
  comes with the framing (they carry the core trusses: 3-B3).
- **Item 8:** the PATH walls, the wall columns' cases and the 800 row: concrete to El 249'-6", then block to the slab's underside
  (no concrete cap); over the FE 50 pit block from its wall's top.
- **Item 3:** perimeter column 248 on its pier between the tracks was bare above the pier: cased like 1301 / 1308 (3" block from the
  pier's top). Every other PATH-side column has its case; the perimeter columns stand bare above the grade beam's upstand as in
  B6 everywhere (none were cased in either tower).
- **Item 4:** ballast tint [0.80, 0.80, 0.82] (was [1.08, 1.06, 1.02]), dirt lighter: a little darker and greyer than the filter stone.
- **Item 7, the 2' x 4' access openings:** the body's spheres reached R above the head (a crouched 3'-10" body touched 4'-9"), and
  were 1'-9.6" wide: the body is now a capsule (top sphere R under the head) and narrows to R 0.75 crouched (1'-6"). Walked in the
  offline harness: Tower A's pit access and Tower B's crawl-space access pass crouched (11.7 / 14.7 ft), stop standing.
- **Held (the user):** stairs and other architecture until the user says; R-75 (rock anchors) and SCB-1 are not in hand.

### 6ao. Members meet the cover plates; Track 5's ends; no light through walls; Stair K-7 from A-B-19; layers in place (v2.1.16)

The user's review of v2.1.15 (with A-B-19 rev. 12, Stairs K-6 & K-7).
- **The floating bracing (item 1):** it was Tower B's columns carrying cover plates PL3 (types 3000 / 4000 below the trusses' nodes:
  139 / 148 either side of the 30 ft truss bay on wall 100, and the others with PL3): the generator stopped every member at the
  column's side (half width + PL4) per details 60, 61, 69 - 72, 74, 99, 100 ("cover plates run on, weld 3 interrupted"), but PL3 is
  narrower (28 - 29" on a 32" column) and stands 5" proud, so the face plates ended 3.7" short of it, 2.3" off the column. Now they
  stop on PL3's edge, over the column's face (`tools/plans/towerb_extwall.py`, `pl3zones`, `colinfo`). The webs' set-back to the
  column faces (v2.1.15) stays. Sheets for the user's own review: 1-B2-25 / 26 (the column types' PL3 / PL4), 1-B2-60, 61, 69 - 72,
  74, 99, 100 (the joints at PL3), 1-B2-58 .. 68 typical plans (web ends), Tower A's 1-A2-56 / 57 (`docs/readings/book1_A2_exterior_wall.md`).
- **Track 5's ends (item 2):** the pilaster wall's end runs carried on across the grade beam to the foundation's edge (`wallEnd`,
  an 8" wall `arch:fdn:gradebeam:wall` from the strip's fill to El 246'-6"); the slope K from where it was to the wall's west face
  (its end now follows the angled wall), F-F from its east face; track 5's corridor and its ballast run to the wall (the upstand
  stub and the hole beside it gone).
- **Curbs (item 4):** between two track corridors the upstand runs unbroken from the first column to the last of the set, ending at the end
  columns' base plates + 3" (v2.1.17: the user meant only how far it runs past the end ones; v2.1.16 had also cut it between the
  columns, from no plan), the rest
  ballast over the grade beam (`pathCurbs`); the braces' feet sit in that ballast (EMBED). The SE corner (Stair K-7's) no longer
  wraps: `corners.SE = 'open'`; its strip's fill to El 243'-6" kept.
- **Stair K-7 (A-B-19 rev. 12, plan at El 245'-0"; registered on 354 / 357 / 359 and 403 / 401):** the 6" west wall (inner face
  94.03, 11'-0 3/4" clear) from the north end wall (-79.6) to the 400 wall; the 6" north end wall; the A-P-87 "west wall with a door"
  removed (A-B-19 has none); the vestibule in the corner past 359 / 401 with 4" walls off 401's face, on the 400 wall's outer line
  and the 300 side (open from "207'-4"" to 359); its floor at El 245 over the grade beam (`vest` in path_floor.json). Walls take a
  thickness each (`t`). The stair itself held (architecture, the user).
- **Light through walls (item 3):** v2.1.15's plane groups put both sides of a wall in one texel grid, and the wider invalid-texel
  fill averaged both sides. Now (both kernels): validation casts four short rays along each texel's surface and stores how far it
  reaches unobstructed each way (`texNb`, 0 - 4 texels); the bounce filter takes only neighbours within that reach; an invalid
  texel (under a wall) takes the darker side's light, so light never crosses a wall (the lit side gets a slight crease at its foot).
- **View bobbing (item 5):** Options > Graphics "View bobbing", 0 - 100% (default 50%): the head rises 0.08 ft once a step and sways
  0.04 ft once a stride at 100%, with the speed over the ground; none in god mode.
- **Layers in place (the user: no full restart):** every layer is built; hiding one hides its meshes, the body passes its solids
  (`Player.setSkip`) and the light engine stops counting them as occluders (their flags in the packed scene, `setHidden`: every texel
  re-validated, the light starts over); no preparation, no shader compile. The cull now hides a face only behind structural solids
  or its own layer's (a footing's top under an encasement stays built). The z-fight check's in-plane tolerance 0.006" (float slivers
  where faces meet along a line).

### 6ap. Walking speed; the Floor 9 band corrected; Area #4's west wall from its strings; covered texels never show (v2.1.17 – 2.1.20)

- **Curbs (v2.1.17):** between two track corridors the upstand is one block from the set's first column's base plate − 3" to the
  last's + 3" (the user meant only how far it runs past the end columns). **Walking speed:** Options > Gameplay "Walking speed",
  2.3 – 8.8 ft/s (50% of the old walk to 80% of the run), default 5.3 (+15%); `walkSpeed` in settings, read by `Player`.
- **The Floor 9 band (v2.1.18 – 19, the user and his friend, 2-AB2-4 / 6, detail weld #10 with the user's photo):**
  - the sides B1 stand proud of the face B2 from the band's bottom, by the stub's 2 1/2" − B2 (so past the Level C face below,
    to 7" out at the top); B2 slopes from the Level C face (7 7/8"; corner columns 7") to the stub's line (4 1/2" + B2). v2.0.23 –
    2.1.17 had the sides flush with B2 at the bottom (a wedge fading up from the Floor 7/8 band); v2.1.18 had them flush with the face
    below (wrong: "it extends PAST the front plate").
  - B4 (1 3/8", inside face) is one plate from Level C to 3" under Level B, then a 3" strip: square between the stubs, bevelled
    under each stub at 3" rise to 1" run, to the stub's B3 3/8" (B3 had been taken as B2: ASSUMED, wrong). v2.1.18 cut B4 into pieces
    whose ends read as splices (RULES 92). The cull covers `:B4` (`site.ts`).
  - The user will confirm the bevel and the proud sides repeat above Floor 9 (v2.2 onwards, when the bands above are built).
  - Code: `src/building/upper_wall.ts` (`pB`, `pBc`, `B3T`, `BR`); readings `docs/readings/upper_to_floor9.md` (v2.1.18 / 19).
- **Tower B's PATH side (v2.1.19 – 20, A-P-87):**
  - **Area #4's west wall** from the sheet's strings (RULES 94): 8" thick, its east face 4'-8" west of 902's centreline (its centre
    xA −51.167; 2" west of v2.1.9 – 2.1.19); pilasters 1'-4" x 8" on its **west (outer) face** at 8'-0", 9'-0", 8'-0", 9'-0", 8'-0"
    from the 900 row's centreline to the 1200 row's (42'-0"), taken as the pilasters' centres (ASSUMED: the extension lines run to
    their middles); the two middle ones are the opening's jambs. Pilasters now stand on their own wall's face (`tw`, not the default).
  - **The opening** 5'-0" x 7'-0" (the user), centred between the jamb pilasters. v2.1.19 hung a pair of 1 3/4" leaves in it; the
    user had them removed with all their code (v2.1.20). The door system itself (`src/gen/door.ts`) stays: the lab uses it.
  - **The buffer at 1202:** a concrete wall base 1'-4" thick on the 1200 row's line, from the Area #4 wall's west face to xA −53.75
    (its west end scaled), to El 249'-6" (ASSUMED: the walls' concrete top); its top face built (a wall stopping at the concrete's
    top keeps its top: `capped` in the wall loop).
  - **1008's base** to El 248'-6" (3'-6"); the "13'-6"" built in v2.1.10 was a misreading. 1001's stays El 249'-0".
  - Walls take `top` (a wall stopping below the block) and `pier_at` (pilaster stations, in the wall's own coordinate along it).
- **Covered texels never show (v2.1.20, RULES 93):** the dark blotches between the ties were the slab's texels under the ties
  (invalid: inside the tie) filled with the darkest light within 3 texels (v2.1.16's rule against leaks under walls), which the
  hardware bilinear filter spread half a texel into each gap. The material now filters the lightmap by hand over valid texels only
  (`src/render/materials.ts`: four `textureLoad`s weighted by the texel's alpha = valid; all four covered → the plain filter; the
  direction texture takes the same weights). It helps wherever a surface meets something standing on it (wall feet, plates, ties).
  A wall thinner than a texel still blends its two sides' valid texels (both are valid): keep texels finer than the thinnest wall.

### 6aq. Tower A's B5 framing (SA-3), the posts (v2.2.1)

The user's v2.2 work load: Tower A's structural framing (steel pipe posts and all floor / opening framing), level by level: a level's
framing, then its encasements and slab (the SCA sheets; concrete in the architectural layer), then the next level, to the 9th floor's
slab; then Tower B (most of its framing and concrete sheets missing: its own sheets, construction photos, Tower A where none).  Rules
96 – 100.  Answers (v2.2): B5 = all of SA-3 (the NE stair framing too); TOS +13'-2" and the 4 1/2" slab overlap 1/2" (stability); two
offsets on one beam = it slopes; connections built now (Book 6 details; standard ones by reaction); studs where they could be seen
(arch off); the post bases to 550A.

`tools/plans/b5_framing.py <TowerA_Structural_Modernized.pdf>` -> `data/tower_a/b5_framing.json` -> `src/building/framing.ts`
(`buildFraming(w, 'B5')`, tags `str:b5:`).  **Readings: `docs/readings/b5_framing.md`.**
- **Members (166):** the core and its wings from the user's Revit S-A-3 lines (positions), each matched to its SA-3 number on the
  registered scan and to Book 5 (5-AB1-160, 161, 175 – 178: shape, type, Fy, supports); offsets off the scan (the Revit's labels carry
  few). The west strip (not in the Revit) from SA-3 and its strings: the 14WF30 / post line at "194'-8"", 8B13s from the wall-400
  columns at +8'-2" / +7'-2", 5908 (+7'-2") and 5909 (+13'-2") both between the posts, 18WF50s on the posts, 16WF45s at +9'-2".
  The NE stair (+10'-8", 5355 – 5359), the part plan by 803 (+8'-10", after 19-A-908), the east wings (+12'-2", the north one on to
  +10'-2", the south one +8'-2").
- **Ends:** carried to what they frame into: a column as built (core box: on PL1 1 1/2" inside the outline between the PL2s; 704 and
  the interior 14WFs: on the flange, or the web between the flanges), a girder's web (flanges cut back to its flange edge and the web
  coped where they would meet its flanges), a post (the beam that sits on it runs over its cap; the others to the pipe), a girder's
  underside (5863 / 5917 under the 12WF27s), or butting a neighbour on a column's centre line where the line runs beside the column
  (1100 / 500: 5911 / 5912 / 5910; 707 / 806: 5861).  Ends on a perimeter column stop off a brace / strut plate crossing its face.
- **Generators** (`src/gen/steel.ts`): `wideFlange` rewritten: each flange and the web cut separately at each end, the web coped
  where a flange is cut back, fillets (radius k - tf, 8 strips) where the web runs full depth; `pipe` (96 exact annulus sectors).
  `src/world/overlap.ts`: the separating-axis depth moved out of `qa/checks.ts` (the builders test what stands).
- **Posts (15):** ten 3 1/2" std pipe posts (SA-2 550A) to cap plates (detail 552, PL 3/4 x 12") under the beams they carry; five 3"
  posts of 20-A-73 at "199'-4"" under the +7'-2" 8B13s (cap PL 5 x 1/2 x 5). Bases (`foundations.ts`, `foundations.py`): 550A PL 10 x
  1 x 0'-10" on 2" grout over the 14 x 14 piers (top El 242), 4 - 3/4" A307 anchor bolts at 6"; 20-A-73 PL 10 x 1/2 x 0'-10" on 2'-0"
  x 2'-0" piers to the rock. The B6 slab and the filter stone are cut round each pier's own size. Tower B's posts follow (Tower A's).
  20-A-2's 6" x-strong post (x -16.5, z 40.4) runs to B3: with B3.
- **The 10C15.3 outside walls 300 / 200** (SA-3 +11'-0"; 6-AB2-25: by others, plaza side, top El 253'-0", web 3" off the columns, toes out (turned round v2.2.4)): one
  chain of 20-ft pieces, mitred across the SE chamfer between the corner columns' outer corners, on L8 x 4 x 7/16 angles top and bottom
  at every column (P02B L7 x 4 x 3/8 at 301 / 259); an angle stands on a brace's face plate where one crosses the column there.
- **Not yet:** the 19-A-926 seats and 18C on the south wall (asked); 20-A-73's soffit clips (with the encasement).
- **Checks (v2.2.1):** offline 19 of 20 (5861 floated until the 350 connections, v2.2.2).

### 6ar. B5's connections, the NE stair's hangers, 20-A-2's post (v2.2.2)

The user (v2.2.2): build the four things not yet built — the connections, 5861's detail-350 seats, the NE stair's hangers, 20-A-2's post —
then the framing questions.  **Readings: `docs/readings/b5_framing.md` "Connections".**
- **`tools/plans/connections.py`** (called by `b5_framing.py`): at every beam end the detail its Book 5 row names (Book 6 sheets read
  off the scans: 111A / H, 213B, 217A, 238A / B, 260A / B / C, 283I / J, 350A / B, 353A, 457A, 503A / B, 504, 507, 508, 513A, 524A – 529A,
  753, 755, 756A, 170G), or the standard framed connection for a kip reaction (2L4 x 3 1/2 x 5/16, 3/4" A325 @ 3", Book 20 note 5).
  Recipes: seat angle + top angle, stiffened seat (stiffener / tee under a seat plate) + top angle, web angles (two, or one for 503),
  shear plate (on a girder's web, a column, a pipe), the side angle and web splice for a beam beside a column (350), stiffener pairs
  (457A), bearing bolts through a post's cap, the hanger's plate (508).  Output: axis-aligned parts and bolts in
  `data/tower_a/b5_framing.json` (`conn_parts`, `bolts`, `hangers`); `framing.ts` builds them (tags `str:b5:conn:<no><end>:…`,
  `str:b5:bolt:head|nut|end`, `str:b5:hanger:…`), moving an end's hardware with its beam where the beam stopped on a brace's plate.
  Bolts: heavy hex head and nut (A325 sizes, 1966 Manual), 1/4" of shank past the nut; a bolt passing a second plate or web on its
  line runs through it (a girder taking ends from both sides); bolts on one line within 1" are one; a bolt whose head or nut would
  stand in something beside it is left out (17, listed in the notes).  Seats on a face narrower than the seat slide along it.
  Not found / ASSUMED from their families: 105H, 106C, 343A, 283H, 220A, 6-AB1-1's top clip (asked).
- **5861 / 350:** 5859 and 5862 (12WF27) now run on beside 806 / 707 to the columns' centre lines (their flange on the column's side
  cut 1/4" off its face: `BeamEnd.cut` in `wideFlange`), spliced to 5861 (PL P 3/8); each beam's L7 x 4 x 1/2 welded to the column.
- **Ends resolved anew:** a column's detail on an end the lines take to a girder goes to the column (5891 / 5887 onto 704 / 705 /
  605); a girder whose drawn end stops short no longer takes an end that has a column face just beyond (5834 / 5835, 5856); 'under'
  ends (457A) run on to the girder's far flange edge.
- **Hangers:** at SA-3 / SA-4's dimensions (x 70.917 / 90.167 / 63.750; 2" off v2.2.1's), 3 1/2" std pipe from 508's PL 3/4 on 5359 /
  5355 to detail 551's PL 3/4 under SA-4's 12B16.5 5161 / 18WF55 5168 (El 264 - 15"); their bolts up top with B4.
- **20-A-2** (Book 20 p5): the 6" x-strong post on PL 10 x 3/4 x 0'-10" (anchor bolts 3 1/2" each way; `foundations.py` PP2,
  `foundations.ts` per-post `bolt_off`) to PL 7 x 3/4 x 0'-7" under the S-2 member (taken 8" deep at (-5), asked).
- **Checks:** offline 20 / 20 (no overlaps, no z-fights, no floating steel).
- **v2.2.3 (the user's answers):** 1939 (the two short 12B16.5s by 601 / 901; 26.5K / 26.5K); 433's 8B13 = 5905; 421's = 5906;
  5927 kept +8'-10" (the inset reads +8'-0", but at that height it has no web to frame into); 20-A-2 continuous 242 -> 274 (sleeve it
  in the B5 / B4 slabs); 105H, 106C, 343A, 283H, 220A and 6-AB1-1 read off the books (no longer ASSUMED); 19-A-926 runs the whole
  south wall, its stack asked before building (readings "Open").
- **v2.2.4 (side track, the user):** a friend's model of the 501 / 508 / 1001 / 1008 grillages agrees with SA-151 as built (9 x
  36WF182 under 8 x 36WF194, tie rods 3 rows x 4, 11" plate, 601A wings); ours stay encased (8-AB4 B-B). Core column splices: the user
  sent Book 3's 3-AB2-2 .. 22; El 277's details (301C - L, 401B, 501A) are welded butt splices (no plates / bolts): the weld's face
  built (`tower_a_columns.ts` SPLICE_WELD; readings columns_below_floor1.md). Perimeter splices (1-A2-21, El 287 / 318): with their
  levels.

---

### 6as. B4's connections, every one from its Book 6 detail (v2.2.20)

- **Where:** `tools/plans/conn7.py` (tables D7 / H7 / P733 / SP / WEB / KIP / INTO / ROW / AA / FORCE / BESIDE, `place()` moves each
  end to where its detail puts it, `build()` makes the plates / angles / bolts, `row()` the splices beside the box columns,
  `merge_bolts()` one bolt where two connections share a hole); called from `tools/plans/b4_framing.py`; readings in
  `docs/readings/b6_7xx.md` (701 – 740, 487A, and what was settled from the sheets in v2.2.20).
- **Rules learned:** the section a sheet draws for a beam is taken from the side the beam comes from where the A values alone pick
  wrong (726, 727: `FORCE` / `AA`); beams from both sides of a girder a few inches apart share bolt lines and a 3" row grid (3983 /
  3968 by 3992); an odd bolt count puts its last bolt on one gage line, never in a web; a row's splice bolts step clear of a beam
  framing into the row; a lone row end beside a corner box starts its plates clear of the corner beam's seat (701 / 702).
- **704 (727):** 3948 on the column's east flange by section a-a (seat PL 6 1/2 x 1/2 on PL 10 x 1/2, clip L 4 x 4 x 3/8, web angles
  L 3 x 3 x 5/16 welded); 3943 runs its web (flanges coped) to 3948's web on one clip, as the plan draws it ("3943 connects to 3948");
  3947 Y-Y; 3934 Y1-Y1 with Q / R run in between the flanges to the web.  **705 (726):** 3948 section a-a; 3944 Z-Z; 3949 Z1-Z1; 3936
  beside on X-X.  **503 (707):** the 30WF108 3915, its web 2 1/2" past the box's wall, hangs from PL 1 1/4 on its top flange (8 - 1 1/8"
  A490), the plate's tab welded to the box's side wall.
- **Checks:** every B4 end has plates and bolts; offline 19 / 19 (no overlaps, no z-fights, nothing floating).  Contact sheets of all
  299 B4 joints and 180 B5 joints (top, below, section) were looked at; B5's 5931 north end sits on the block wall by design (19-A-908).

### 6at. B4 checked again; its core connections physically possible; its concrete (v2.2.21)

- **Strings:** SCA-3 (the core at 1/4") registered and read tile by tile with the built lines over it; every beam string agrees
  (docs/readings/b4_b5_strings.md, v2.2.21).  Found: SA-4's section X-X pair west of 508, unsized (ASKED, not built).
- **Connections:** a beam whose line runs past a column to a girder is framed into that girder's web (flanges coped, the detail's own
  web angles, `BWEB` in conn7.py), never left on a seat short of it: 3936 (both ends), 3950, 3951, 3982, 3954 (into 3934).  Its clip
  goes on the side away from the column.  `clear_webs()` moves a seat's bolt out of a web framing in beside it.  Check script:
  every end's connection must touch its column or another member (`/home/claude/work/phys/ends.py` style, documented in RULES 116).
- **Concrete:** `tools/plans/b4_concrete.py` -> `data/tower_a/b4_concrete.json`: the 15" slab (top El 264'-0"), 47 openings from SCA-3
  / SCA-4, the 13" slab 2" down in the south core, A-A-10's ramp (6" over 12'-0" in the corridor north of the core).  The slab is cut
  round what passes through it, read off the built site (`tools/plans/dump_solids.ts`).  docs/readings/b4_concrete.md.

## 7. Queue — conversation v2.2: Tower A's framing, level by level (then Tower B)

**Order (the user, v2.2):** a level's framing -> its encasements and slab (SCA; concrete in the architectural layer) -> the next level's
framing -> its concrete … to the 9th floor's slab; then Tower B. Every beam's shape checked in Book 5 and the 1966 Manual; elevations and
numbers read with care; ask where a beam's type, purpose or elevation is uncertain.

1. ~~B5 concrete~~ done v2.2.13, corrected v2.2.14 – v2.2.16 after the user's reviews (docs/readings/b5_concrete.md).  **ASKED, open:** the part
   plan's slab thickness (2 1/2" built: +9'-0" over +8'-10" steel) and its two pieces on block walls; 5355's line (SA-3's z -95.9 built,
   the "201'-3"" string says -97.67); the step walls' thickness (8"); the iron stairs' widths and make.
2. **B4 done v2.2.21** (all three rounds; the user to review).  **Order from here (the user's question, v2.2.21; our answer):** each
   level's architecture and MEP one level behind its structure (after the level above is framed and slabbed): B4 steel + slab ->
   B5's architecture / MEP -> B3 steel + slab -> B4's architecture / MEP ...  **B4 (history):** ~~1. steel in place~~ v2.2.17 (docs/readings/b4_framing.md); **2. the connections**
   (v2.2.18): Book 6 details 7xx named in each row (701 – 740, 705A, 711A, 713A, 719A, 733A/B, 734A/B, 735A/B; 487A under 3988), the
   kip reactions as standard framed connections (44.2K, 35.3K, 30.0K, 26.5K, 17.4K), 19-AB-912's added angles on 3915 / 3977 / 3988,
   19-A-900 (3990's end supports), type 700's PL 1 bolts (3/4" A325, 1.75 x the studs, 5-AB2-24), the hangers' top bolts (detail 551)
   under 5161 / 5168; 3984 and 3911 at 1006 (both 719A); **3. the concrete** (v2.2.19): SCA-3 / SCA-4, Book 8, 15" slab unless noted,
   the studs on the plates.  Then B3 (S-A-5; 20-A-2's post), B2, B1, Floor 1, Floors 2 – 9.
   ~~go over every beam connection, B4 and B5~~ done v2.2.20 (§6as; docs/readings/b6_7xx.md): every B4 end built from its Book 6
   detail (tools/plans/conn7.py), 704 / 705 / 503 drawn from the sheets themselves, every joint looked at (top, below, section).
   **To flag to the user (v2.2.20):** 727's 3943 clip (3 - 3/4" assumed, the plan too small to count); 3934 stopped 1/2" off 704's
   flange tips (its 7" flange, 3 1/2" off centre, can't pass the fillets) with Q / R run in to the web; 707's PL 1 1/4 outline scaled
   from the plan; the BESIDE seats' A values; 1/2" end gaps; shear plates 6" off.  **ASKED (v2.2.17):** "(+4)" by the heavy core members (built El 264.333, 4" over the floor line); the NE stair's west hanger
   (SA-4: z -97.67, SA-3: z -95.9); 3916 at "284'-0"" on 19-AB-912; the readings left with a doubt (b4_framing.md).
3. **Open:** 20-A-2's S-2 member (with B3); the erection lugs' size.  513A, 19-A-926 and 5910 / 5911 were settled by our reading in
   v2.2.6 (the user didn't know; docs/readings/b5_framing.md "Settled by our own reading"): change them if a photo or sheet says otherwise.
4. **The light, toward "instant" (the user, v2.2.11: no baking):** after v2.2.11 take the user's benchmark (B) at the six stops and
   time-to-settle; then, in order of what B shows: (a) blocks in the view's frustum before those behind (not only nearest); (b) the
   sky / bounce term denoised edge-aware with its measured variance (a-trous in chart space) so the first sweeps read smooth;
   (c) settle on measured variance, not a sweep count; (d) if switching fixtures must be exact in the very frame: the fixtures' direct
   light drawn by the renderer (analytic, with cached shadow maps per fixture) and the tracer left with the bounce only.
5. **Standing items carried from v2.1:** rendering plan (settle by variance, a-trous pass, cached light prep, contact shadows); the
   user's benchmark on the current build; browser QA (`python3 qa/run.py`, ~85 min; last 23/23 on v2.1.11: run it this conversation);
   the build size (20.9 MB); the slurry wall's raised parts; the cover photo.

## 8. Log

- **000 (2026-11-17):** The user decided to restart on fresh foundations with TypeScript + three.js WebGPU. Created the repo; `legacy/` holds the round-074b project, text only (code, data, docs, tools; no images or builds).
- **v2.0.1 (2026-11-17):** The user set the new working process (`PROCESS.md`): build bottom-up from B6 (El 242), one floor at a time, by zone (Sub-thru-7, I, II, III), disciplines in order Structural → Architectural & Elevator → Mechanical & Plumbing → Electrical; conversations are major versions, rounds minor versions. The old "round ###" numbering and the floor-82-first build order are retired. Session v2.0 covers North Tower B6 and B5.
- **v2.0.1 (2026-11-18), infrastructure:** The user's answers recorded in `PROCESS.md` (zones I 7–40, II 41–74, III 75–110; B6 + B5 built together; the user approves each floor; lights stay on until Electrical). Built the new project: TypeScript + three.js r187 WebGPU (WebGL2 fallback), one-HTML build; our own **traced light engine** (GPU compute + CPU workers, same algorithm; lightmaps with direction; fixtures, sun and sky only; portals for glass; live switching and moving doors); procedural textures at true scale (concrete, CMU, steel, schist, fill, …); the world model (solids + emitters with sources), terrain with excavations, sun and sky of 8:00 AM 9/11/2001; player (walk, god mode, touch); the site and an engine test lab; QA (12 offline checks, 7 browser checks, reference views). Headless WebGPU can't present a canvas on Claude's machine: QA renders offscreen.
- **v2.0.2 (2026-11-18), Tower A B6 + B5 Structural:** The user's answers: Vesey N / West W / Church E / Liberty S; B5 has no full slab in the tower, main part +13'-6" (4½") with lower roofs over the fresh-air plenums (+12'-6", +10'-6", +8'-6", +7'-6", marked up on SCA-2); Revit columns are true size; bracing details in Book 1; grillages SA-151/152; outside the footprint is Subgrade (slurry wall optional); use the foundation drawings' coordinates; PATH tubes removed; Structural = Framing, Concrete, Foundations; originals govern. Built: engine solids now take any 3D orientation (leaning braces), steel generators, the B6/B5 structure (§6a), the excavation in the site terrain. Default scene is now the site (`?scene=lab` for the test lab).
- **v2.0.3 (2026-11-18), B6 + B5 Structural, review fixes:** The user's review of v2.0.2: elevations not given take the standard from the notes; slab edge, exposed framing and the step at the NW corner (markup); framing lies a slab thickness under the slab top; a beam line drawn short of a column / girder means connected; the excavation walls are not the slurry wall (drawing to come); read dimensions and notes before tracing; WTCI-1064-L has the pits, foundations, grillages; framing members (not columns unless specified) are encased in concrete. Built: connections, casings (B5 framing, base plates, grillages, grade beam), pits and trenches, NW corner, the W / NW roofs through the wall; plan-layer generator; hidden (cast-in) solids.
- **v2.0.4 (2026-11-18), Tower A B4 + B3 floors:** The user's answers: slab 4½" unless noted (SCA notes); the diagonals are not encased (CMU walls round them, architectural); the SE trench as built. New rule: cover the area being worked on (B4 → B3's floor too), include every slab opening. The user sent the El 264–294 set (A-A-10, 12–18; SA-4..8; SCA-4..10). Built B4 and B3 floors with the shared framed-floor generator, openings in B5/B4/B3, columns to El 274; scan registration tools.
- **v2.0.5 (2026-11-18), Tower A to the ceiling of the Service Level:** the user's set SA-8..10, SCA-9, SCA-12..15. Built B2, B1 and Floor 1 floors (framing off the original scans, sizes ASSUMED), stairs B (El 264–294) and J-4 (El 242–294) with their wells, columns to El 310; scan tools register_auto, raster_framing, xboxes.
- **v2.0.6 (2026-11-18), review fixes + detail pass:** the user: beam tops meet the slab's underside (casings were in the slab and z-fighting); vertical members meet start to stop with no gaps; the scan tracing took annotations for members and missed others: repeat from the sheets above/below in doubt; level of detail ~25%, wanted 50–60% now and 80% at the zone's final structural pass. Done: beam / casing levels, unbroken built-up columns, a z-fighting check, repetition re-read of B2 / B1 / Floor 1, pan stairs, curbs, richer concrete.
- **v2.0.7 (2026-11-19), B6 + B5 Architectural: walls:** the user sent A-A-8 (their Revit layout, PDF + DXF). Walls and column encasement read off the vectors (registration exact: same grid as the structural model), built CMU / concrete from the B6 slab to the structure over each piece; stair J-4 fitted to its enclosure.
- **2026-11-19, delivery:** the published artifact stopped loading as the project grew (the user). The playable build is now committed as `release/WTC1.html` (written by `tools/build.mjs`, one file overwritten each round), downloaded from GitHub and opened from disk in Chrome / Edge (checked: loads from file:// with the WebGPU engine). No more artifact publishing.
- **2026-11-19, workers blocked:** opened in the chat's file preview the build failed ("Failed to construct 'Worker' ... blob-request://"): sandboxed previews block blob: workers. `src/core/worker.ts` `startWorker()` now falls back to running the worker code on the page thread (same messages, asynchronous) — checked with Worker blocked: the lab (GPU and CPU light) and the site both load. Downloaded and opened from disk, real workers are used.
- **v2.0.8 (2026-11-19), B5 .. B1 Architectural: walls:** the user: "for B1 through B6, implement the architectural layouts; elevators will be the next thing; a-a-8.dxf has dimension lines on various walls". Wall thicknesses on A-A-8 (3", 6", 1'-0", 1'-4" …) taken as the snapping set; walls read off the original floor plans A-A-9 / 10 / 12 / 14 / 16 (§6f), the B6 Revit walls repeated where inked; built in CMU from each floor to the structure over it.
- **v2.0.9 (2026-12-07), slurry wall and tower footprints:** the user sent `242.dxf` (site plan at the B6 level) and asked for the wall (El 241 to 305 generally, parts to be raised later) and the towers' footprints, Tower 2 as perimeter columns only. Built the slurry wall from the drawing, the bathtub dug to its inside (polygonal terrain cut), and Tower B's 73 perimeter columns.
- **v2.0.10 (2026-12-08), Tower A exterior wall below the trees:** the user sent SA-125 – 128 and Drawing Books 1 – 3 and asked for the cross bracing, the core columns revised and the steel trees, one release each, starting with the perimeter columns and bracing; plans supersede photos. Built the 84 perimeter columns (El 240.67 – 318), the struts at H / F / E / D, 104 type-G braces, the corner channels and the Floor 1 spandrels (§6h).
- **v2.0.11 (2026-12-08), exterior wall fixes:** the user: the bracing flanges (PL1, 1½") sit outside the columns, one unit across them, the web only in the gaps; the spandrels had no webs or top / bottom plates. The spandrel flanges and F-strut stems had been built with width and thickness swapped (now right). Struts, spandrels and braces rebuilt with their face plates outside the columns.
- **v2.0.12 (2026-12-08), exterior wall from a close reading of 1-A2-42..67:** the user: the El 264 strut still lacks a web unless the plans say so; the Floor 1 spandrel is not accurate; analyse every sheet intently and keep every detail. 1-A2-53 section b-b does show the F strut as two tees with no web (kept; its stems now stop 3" short with a 4" taper). Spandrel corrected: top El 309'-3", flanges 3" in from the edges and 3" short of the columns, no web, the 18" pipe sleeves of types C411 – C414 per 1-A2-67, face plates in the schedule's pieces. D / E / H and brace webs now lapped halves with 3" / 9¼" tapered ends; corner members moved to the inner corners (1-A2-42 / 43) and the Floor 1 corner plate added. Readings kept in `docs/readings/book1_A2_exterior_wall.md`.
- **v2.0.13 (2026-12-08), cut joints, no economizing:** the user: don't cut back on triangles ("I care more about how it looks than performance"); the corners aren't right (square brace ends past the corner columns, stepped tapers, a 16-sided sleeve, the slurry wall's offset tops). New engine feature: **cut solids** (a box with up to 4 cut planes, traced and lit exactly on the GPU and CPU; `cuts` on `SolidDef`, `polyPlate` in `src/gen/plate.ts`); QA's overlap and z-fight checks now handle any convex polyhedron. The exterior wall's braces and struts rebuilt in one plane with their ends cut to details 4 – 23 (1-A2-60 .. 66); exact tapers; 96-sector sleeves with the plate round each hole in 96 matching sectors; the slurry wall mitred at its corners and cut at the T's; the soil cut to the wall's outside face exactly (no 2-ft steps over its top). The brace, strut, column, slurry, terrain and pipe EMBEDs are gone: nothing overlaps.
- **v2.0.14 (2026-12-08), Floor 1 spandrel at the corners:** the user: the concourse-level spandrel (between the concourse and El 294) is still not right (a render of the NW corner beside a construction photo). Re-read the four elevations' ends at Floor 1: the chamfer piece (1-A2-42 B-B, "see elev. for depth") is the spandrel's full 5'-0" at the NW, SE and SW corners and 1'-0" only at the NE (SA-125 right / SA-126 left, revision cloud). All four had been built at 1'-0".
- **v2.0.15 (2026-12-08), columns plate by plate:** the user: update the perimeter and core columns to their dimensions and shapes; make each plate, then occlude faces that will never be visible. They sent the Revit B6 plan and transcriptions of Books 1, 3 and 6, the foundations and the AISC 1966 shapes.
  - Read every core column's lower rows off Book 3's scans, and checked every plate of the 84 perimeter and 47 core columns against the B6 plan (all match).
  - Built them, and the 24 interior columns to Floor 1 (Book 6), plate by plate.
  - New culling pass for hidden faces; per-solid lightmap texels may now be finer than the default (the pipe sleeves' 1" from v2.0.13 now takes effect).
- **v2.0.16 (2026-12-09), Tower B perimeter columns and PATH trusses:** the user: do the same for Tower B, perimeter and core, paying close attention to the trusses, struts and bracing the old and new PATH tunnels cause (Tower 2 only). Sent A-B-13/15/17/21, SB-125..128, screenshots and photos; later 3-B3-1..16 and Book 6 (WTCI-000020..23-L); no Revit plan or foundations for Tower 2; the core follows Tower A's placement except where moved for the tube; don't model the tubes. Built the 84 perimeter columns from 1-B2-2..5 (types 1000/2000/3000/4000/8000), 11 of them on bearing plates on 7 trusses (33 members, 1-B2-18 / 68 / 92..99), plate by plate and culled; the old generic Tower B boxes removed. Offline checks 14/14 (nothing overlaps, no z-fights); browser QA 12/13: the GPU 'no light without a source' check left 3.6e-7 (the known in-flight batch, §7 item 4).
- **v2.0.17 (2026-12-09), Tower B exterior wall:** the user: the truss flanges are not outside the perimeter columns like Tower 1's; go through every drawing-book page in depth; add Tower B's other perimeter bracing. Read 1-B2-9..17 and 51..102; built the struts, braces, spandrels and corners of all four walls with the trusses as part of the same system, face plates outside the columns, every joint cut by the details' rules; nothing overlaps or z-fights. Offline 14/14, browser QA 13/13.
- **v2.0.18 (2026-12-09), Tower B core and interior columns:** the user: start on the core columns and the intermediate columns within Tower 2's footprint; ask for any centre-point dimensions that can't be read. Read 3-B1-2..49, 3-B3-1..16, Book 6's Tower B interior schedule and A-B-13; built the 47 core columns, the six core trusses with their posts and ties, and 22 interior columns; Tower A's column builders refactored to take Tower B's frame. Offline 14/14, browser QA 13/13.
- **v2.0.19 (2026-12-09):** the user confirmed core dimensions on A-B-13 (all agree with the build; 506 kept at 3-B3-2's 78'-10"), noted Tower 1 had no 1300 / 1400 rows, and on the TT607 / TT907 "temporary column" posts (3-B3-3 / 6) said first no, then, shown the sheet, that he isn't convinced they were removed: kept; Book 6 p. 152 (1308B, 1405B..1408B) transcribed, positions asked. Offline 14/14, browser QA 13/13.
- **v2.0.20 (2026-12-09):** the user: stray geometry round the trusses and columns; the core trusses stayed (the architectural sheets still show them), so TT607 / TT907's permanent column under the apex was never added; Tower B's intermediate columns follow their own pattern: sent A-B-12 and A-B-10 (four identical copies) to read every column's ordinate strings. The stray geometry was a renderer bug (uncut box faces drawn where the cuts leave none), fixed for every cut solid with a new offline check; 607B / 907B start on the apex; 29 interior columns placed off A-B-12 / A-B-10 with rows 1300 / 1400 built. Offline 16/16.
- **v2.0.21 (2026-12-09):** the user: add Drawing Book 2, the steel trees for both towers (El 363 to the Floor 9 level: bow ties, columns, tridents, the Floor 7 / 8 MER band, up to the Floor 9 spandrel) and raise the core columns to Floor 9 to match. Read Book 2 (schedules 2-A1 / 2-B1-2 .. 13, details 2-AB2-2 .. 22), Book 1's El 318 – 363 pieces and spandrels (1-A2 / 1-B2 -7, 8, 23 .. 41, 58, 59; the trees stand on them) and the 94 core sheets' rows "3 1" .. "9 7". Built §6m. Fixed the El 313 core cap (1 ft thick, meant 1"). Offline 16/16, browser QA 13/13 (the site sweep timeout raised for the bigger scene).
- **v2.0.22 (2026-12-09):** the user: a main menu, a panorama revolving round the site with the buttons on the left (title over Explore, Experience, Options, Exit); options with graphics, audio (master, player, environment, building, experience), gameplay (layers with Visible / Working: architectural incl. elevators' visibility, mechanical, plumbing, electrical; MEP and elevators functional; structural always on). Built §6n, with a pause menu and a controls tab; a menu check in the QA. Offline 16/16, browser QA 17/17.
- **v2.0.23 (2026-12-09):** the user: Tab-style key to free the mouse without pausing; tridents flipped (the spandrels are on the interior face); the upper bow ties and spandrels per their own sheets, no generalizing; x01 – x03 a plain spandrel; corner column 2 over-done and too wide; explain the lab. Re-read Book 1 1-A2-24 .. 43, 58, 59 and Book 2 2-AB2-4, 9, 16 .. 20: B4 inside, El 350 per sheet with plain corner spandrels, PL6 between the PL5s, stiffeners, splice plates, mitred chamfers, corner columns per level, column 2 6" deep / 1'-10" → 1'-4" (§6o). Offline 16/16, browser QA 17/17.
- **v2.0.24 (2026-12-10):** the user: quality and texturing — High and Ultra read as low-to-medium, light and shadows lacking, textures far from the real ones, geometry cartoonish; Apply should reload the level, not the page; the page should only start the engines, the level loading when chosen. Built §6p: the sun drawn with cascaded shadow maps (the lightmap without the direct sun, bounce kept), physically based surfaces (roughness, cavity, GGX, sky reflection), richer textures, rounded arrises, presets re-tiered, Apply in place, levels on demand. Offline 16/16, browser QA 18/18.
- **v2.0.25 (2026-12-10):** the user: the world flickered white about once a second (120 fps, laptop); the menu should be a still shot. The exposure meter changed the sun light for its own render and three kept that for the frame: fixed (§6q). The main menu is a still render; soil sparser. Offline 16/16, browser QA 18/18.
- **v2.0.26 (2026-12-10):** the user: keep or raise the quality while cutting heat and hardware needs, all before the structure grows; then their rendering standard (PDF). Light engine rests when settled, frame cap, draw only on change, blocks + small-plate distance, cached shadow cascades, TAAU, texture cache, Battery preset; diagnostics + benchmark; the standard and the plan in docs/ (§6r). Offline 16/16, browser QA 21/21.
- **v2.0.27 (2026-12-10):** the user's baseline benchmark (kept, read, corrected); GPU / calls / triangles measured right; light batches larger when nothing is drawn; credits link; Pages workflow ready for the user to turn on (§6s). Offline 16/16, browser QA 21/21.
- **v2.0.28 (2026-12-10):** the second baseline read: cold load's hidden-face pass 4x faster (cavity grid), benchmark stops aimed at points and timed by the clock, shaders compiled at once after a shadow change (§6t). Offline 16/16, browser QA 21/21.
- **v2.0.29 (2026-12-10):** the user: the last structure fixes to Floor 9. The corner B band mitred at 2-AB2-18's work point; the corner posts per 2-AB2-17 / 22 (and their alternation above Floor 9 noted); Book 2 gone through: spandrel splice plates, column splice butt plates and hand holes added, seats queued with the floors; the primer's hammered normals calmed (§6u). Offline 16/16, browser QA 21/21.
- **v2.0.30 (2026-12-10):** the user: make sure every steel shape is right (the stubs, 2-AB2-5 b-b). Every Book 2 section re-read for which plates run through: stubs and band (B2 between the sides, recessed; B3 wider), Level C (sides full depth), D / E diaphragm and flange positions, E3 in the outer prongs; typical stubs' splice 102 / 103 with hand holes (§6v). Offline 16/16, browser QA 21/21.
- **v2.0.31 (2026-12-11):** the user: anything left to wrap up before the next conversation, and an additions & changes list. Wrote `CHANGES.md` (v2.0: what was added, corrected, decided, handed on, the open assumptions, every round); the queue rewritten as the hand-on to v2.1; `PROCESS.md` §3: each conversation ends with its section in `CHANGES.md`. No code changes: offline 16/16; browser QA not re-run (v2.0.30's 21/21 stands).
- **v2.0.32 (2026-12-11):** the user: the final pass over all the steel, the light's shifting blotches and white specks, dark seams. A floating-steel check added (found the TT trusses); the core trusses' joints built from details A1 / A2 / A3 and section 2-2; every column type's plate arrangement re-read; El 350 PL6 1" in; light: dominant-direction residue removed, early wide filter, covered texel centres resampled (§6w). Offline 17/17, browser QA 21/21.
- **v2.0.33 (2026-12-11):** the user confirmed Tower B's six uncertain interior column readings from the sheets: 509, 1000, 1206, 1308, 1408 as built; 1405 at 9'-8" from the east reference line (was 9'-6": moved 2"). No longer ASSUMED (tools/plans/towerb_core.py, data/tower_b/core.json). Offline 17/17, browser QA 21/21.
- **v2.0.34 (2026-12-11):** the user renamed the repository to MrSquishyMan/ExperienceWTC: the remote, HANDOFF, package.json and README now name it (GitHub forwards the old name). No code changes: offline 17/17; browser QA not re-run (v2.0.33's 21/21 stands).
- **v2.0.35 (2026-12-11):** the user turned GitHub Pages on: the Pages workflow deployed v2.0.33 and v2.0.34 (success), the build is live at https://mrsquishyman.github.io/ExperienceWTC/. Docs only: offline 17/17.
- **v2.0.36 (2026-12-11):** the user's v2.0.35 benchmark (Battery, High; 2560 x 1351 @1, a 165 Hz display) read and kept: the frame cap now keeps its beat on any refresh rate (55 -> 60 fps); every pipeline the TAA targets and shadow cascades need is built while loading by one hidden frame of the whole site (the 3.5 s stall); the light validation's extra sample points only on narrow faces (its start had grown 10x). Offline 17/17, browser QA 21/21.
- **v2.0.37 (2026-12-11):** scanned materials (rendering plan step 5, first part): the steel primer, the slurry wall (now its own
  material `slurry`), the bedrock and the fill from Poly Haven scans (CC0), at real size, calibrated albedo, the steel recoloured to
  the primer and the wall's tie holes filled (§6x); `tools/materials/scan_import.py`, `assets/scans/`, `src/render/scans.ts`; the
  credits name the scans and their authors. Build 7.0 MB. Offline 17/17, browser QA 21/21.
- **v2.0.38 (2026-12-11):** the raw screenshot, key P (§6y): the view alone, 4K, 32 sub-pixel samples with MSAA, after the light
  settles, saved as a PNG; for the new cover the user will take on his desktop. In the help and the Controls tab. Offline 17/17,
  browser QA 22/22 (a new check: the photo).
- **v2.0.39 (2026-12-11):** the cover: the user's own photo (P, taken on his desktop on v2.0.38), 3840 x 2026 as WebP q80
  (`assets/cover/cover.webp`, imported by `src/ui/menu_still.ts`; 0.75 MB, the build 7.75 MB); the menu's tagline moved to the
  bottom left (it ran under the Credits link); the title stacked World / Trade / Center (the user). Offline 17/17, browser QA 22/22.
- **v2.0.40 (2026-12-11):** the user's six fixes (§6z): Esc unpauses; menu hover / click sounds (Interface volume); collision on every
  solid (oriented and cut, the slurry wall's top, struts, braces); Tower B's north Floor 1 corner plates 1'-0" (SB-125 / 126); the core
  trusses' diagonals and posts on the tie's plate, channels stopped short (3-B3-12); bow tie arcs in 12 chords, no rounded hidden
  joints. Offline 19/19, browser QA 23/23.
- **v2.0.41 (2026-12-11):** the ground carried to the horizon with haze (aerial perspective), the slurry wall more tan with dirt
  spots (§6aa); the user keeps the steel's colour. Offline 19/19, browser QA 23/23.
- **v2.1.1 (2026-12-11):** Tower A's structural foundations (§6ab): the rock (top El 243 ASSUMED) cut to El 239 with R-72's strip
  and 59 pits, the footings, the strip footing, 28 grillages, 127 base plates with grout, anchor bolts and clip angles, the filter stone
  (new scan); the elevator-pit columns 703 / 704 / 803 shown from El 227. Readings `docs/readings/foundations.md`.
- **v2.1.2 (2026-12-12):** Tower A wrapped up (§6ac): grillage spacing corrected and their bolts / spacers / washers / nuts; scanned
  concrete; backfill under 6" of filter stone; elevator pit, condensate pits, trenches, pipe-post piers, rock anchors; the encasements,
  casings, grade beam and B6 slab as architectural; hidden layers left out of the level (light and collision).
- **v2.1.3 (2026-12-12):** Tower A's elevator-pit sump and the condensate pits' sumps; the elevator pit's walls per side. Tower B's
  structural foundations, part 1 (§6ad): built in Tower A's frame turned a quarter (`src/world/frame.ts`); R-74's pits and strip, Tower
  A's footings / grillages / plates / anchors by column id, post plates; the east half's rock kept at El 243 behind the mini retaining
  wall (8-AB4-6.1 A-A), fill and filter stone only west of it. Offline 19/19, browser QA 23/23.
- **v2.1.4 (2026-12-12):** Tower B's foundations finished (§6ae): the FE 50 pit (slab at El 242, walls to 253), the condensate pit
  and its trench (turned, A-B-8), 19 pipe posts, the rock anchors as Tower A's, the PATH side's wall footings; architectural:
  encasements (to El 245 on the PATH side), casings, the grade beam (D-D / K / F-F), the B6 slab west of the pilaster wall. Offline
  19/19, browser QA 23/23.
- **v2.1.5 (2026-12-12):** Tower B polished (§6af): the strip and grade beam continuous under the PATH trusses' columns, the PATH
  side's wall footings removed, the upstand at the corners per A-B-8, the pilaster wall traced on A-B-8 (its knees and runs), the PATH
  side's encasements whole to El 245, grillage 801's lower beam a 20I85; terrain edge holes; one texture frame for square faces.
  Offline 19/19, browser QA 23/23.
- **v2.1.6 (2026-12-12):** R-74's stepped pits (N607 / 607, 606 / S607, 906 / S907 joined; post-and-column pits built as their
  parts); the terrain's hairline cells looked through (the white hole by 907). Offline 19/19; browser QA not rerun (v2.1.5's 23/23
  an hour before; this round geometry only).
- **v2.1.7 (2026-12-12):** Tower A's elevator pit's foundation wall (8-AB4-4.1 detail A / C-C). Offline 19/19.
- **v2.1.8 (2026-12-12):** Tower A's elevator pit redone: 12" foundation wall, open space round the pit with its El 225'-5" / 227'-0" floors, beam pockets, NW chamfer, access opening, 703/803 casings (§6ah). Offline 19/19; browser QA not run.
- **v2.1.9 (2026-12-13):** Tower B's PATH side floor: filter stone, ballast El 244'-11", Area #4 / crawl space / K-7 concrete El 245, tracks 5 / 3 / 4 with the switch (slabs, ties, rails, restraining and third rails), piers; the upstand open at the crossings; crouching 3'-10" (§6ai). Offline 20/20; browser QA not run.
- **v2.1.10 (2026-12-13):** Tower B's PATH side walls: 900 / 1200 rows, Area #4 west (door), the El 250 area's walls (access door); concrete to 249'-6", block with pilasters to 260'-5 3/8", cap to 262'-9"; the wall columns cased (§6aj). Offline 20/20; browser QA not run.
- **v2.1.11 (2026-12-13):** The PATH side finished (§6ak): column cases, the 800 row's block wall and ledge, Stair K-7's walls, the El 250 slab; piers centred on their columns, ballast round 248; the 3 / 4 split's slabs on one line. CHANGES.md v2.1. Offline 20/20, browser QA 23/23 (84 min).
- **v2.1.12 (2026-12-13):** The 800 row's wall as the others (concrete, block, cap; over the FE 50 pit); scanned concrete block and formed concrete; level coursing on every upright face (§6al). Offline 20/20.
- **v2.1.13 (2026-12-13):** Two concretes (smooth for slabs and walls, rough for raw concrete and encasements), the extra scans dropped; matte masonry and concrete (roughness 0.9 - 1, specular 0.15) with stronger relief (§6am). Offline 20/20.
- **v2.1.14 (2026-12-13):** The slurry wall's own tan, aged scan restored (the user: deliberately made that way); the materials credits corrected. Offline 20/20.
- **v2.1.15 (2026-12-13):** the user's twelve points (§6an): light as one surface across pieces (plane groups share a chart; invalid texels filled; the PATH side's hidden faces culled): the floors' patchwork and the black spots by the track slabs gone; the exterior wall's webs, stems and PL2 flanges run to the columns (both towers); the PATH walls block to the slab (no cap); column 248 cased above its pier; ballast darker grey; the access openings passable crouched (capsule body, narrower crouched); 607 / 907's footings removed; HANDOFF, RULES (77 – 88) and CHANGES written for v2.2 (the framing to Floor 9). Offline 20/20, missing-face scan 24 (the known rock slivers); browser QA not run (v2.1.11's 23/23).
- **v2.1.16 (2026-12-13):** the user's review of v2.1.15 (§6ao): Tower B's face plates stop on the cover plates' (PL3) edges, not the columns' sides (the floating bracing); the pilaster wall carried across the grade beam at Track 5's ends, the slope ending on it, the ballast to it; curbs between the tracks cut back to the columns; the SE corner open; Stair K-7 and its vestibule from A-B-19; no light through walls (reach masks, darker-side fill); view bobbing; layers switched in place (no reload). Offline 20/20, missing-face scan 24.
- **v2.1.17 (2026-12-13):** the curbs between the tracks unbroken from the first column of each set to the last (cut back only past the end columns: the user); Options > Gameplay 'Walking speed' 2.3 - 8.8 ft/s (half the old walk to 80% of the run), default 5.3 (the old 4.6 + 15%). Offline 20/20.
- **v2.1.18 (2026-12-13):** the Floor 9 band (the user's friend; 2-AB2-4, 2-AB2-6 weld details #10 / #11): B2 at the stub's line from the band's bottom (the sides proud at once, no fading wedge), typical and corner tree columns; B4's inside face bevelled 1 : 3 to the stub's B3 under each stub (weld #10). `docs/readings/upper_to_floor9.md`. Whether the bevel repeats above Floor 9: the user will confirm. Offline 20/20.
- **v2.1.19 (2026-12-13):** the user's review of v2.1.16 - 2.1.18. Floor 9 band: the sides B1 stand proud of B2 by the stub's 2 1/2" - B2 from the band's bottom, so past the Level C face below (v2.1.18 had them flush with it); B2 slopes back as before; B4's bevel is 3" rise to 1" run, to the stub's B3 now 3/8" (was taken as B2); B4 one plate up to the bevel's foot (v2.1.18 cut it into pieces that read as splices). PATH (A-B-19): Area #4's west wall carries pilasters at the drawn stations and a pair of hollow metal doors 5'-0" x 7'-0", 1 3/4" leaves (they open); the concrete buffer wall at column 1202 (to El 249'-6"); 1008's base to El 248'-6" (3'-6"; 13'-6" was misread). Offline 20/20.
- **v2.1.20 (2026-12-13):** the user's review of v2.1.19. The lightmap's filter by hand over its valid texels only (the dark blotches between the ties: the texels under the ties took the darkest light within 3 texels and the hardware filter spread it into the gaps; every surface beside what covers it benefits). The Area #4 doors and their code removed (the opening kept, 5'-0" x 7'-0", now centred between the jamb pilasters). Area #4's west wall from A-P-87's strings: 8", its east face 4'-8" west of 902's centreline (2" west of before); the pilasters on its west (outer) face at 8'-0", 9'-0", 8'-0", 9'-0", 8'-0" from the 900 row's centreline; pilasters sit on their wall's own face (its thickness). Offline 20/20.
- **v2.2.1 (2026-12-14):** conversation v2.2 opened: Tower A's framing level by level (the user's order and answers, §6aq; RULES
  96 – 100). B5 (SA-3): 166 members off the Revit lines and the scan (numbers, offsets) with Book 5's rows, the west strip, NE stair,
  part plan (19-A-908), 19-A-909; ends carried to what they frame into (columns as built, girders' webs with copes, posts); 15 posts
  (550A, 20-A-73) and their bases updated; the 10C15.3 chain outside walls 300 / 200. `wideFlange` rewritten (per-flange ends,
  copes, fillets), `pipe`, `src/world/overlap.ts`. Offline 19/20 (5861 floats until its detail-350 seats, v2.2.2).
- **v2.2.2 (2026-12-14):** B5's connections (`tools/plans/connections.py`): every Book 5 support from its Book 6 sheet (read off the
  WTCI-20 / 21 / 22 scans) or the standard framed connection by reaction: 1,133 plates / angle legs, ~1,500 bolts; 350's side angles
  and splices beside 806 / 707 (5859 / 5862 run on, flange cut at the column); the NE stair's three hangers at SA-3 / SA-4's
  dimensions up to SA-4's 5161 / 5168; 20-A-2's 6" x-strong post and its base. Offline 20 / 20.
- **v2.2.3 (2026-12-14):** the user's answers: 1939 (the two short beams), 5905 at 433, 5906 at 421, 5927 kept +8'-10" (reason in the
  readings), 20-A-2 confirmed continuous; 105H, 106C, 343A, 283H, 220A (side seat), 6-AB1-1's top clip read off the books and built to
  their schedules; 19-A-926 read (whole south wall), its stack asked. Offline 20 / 20.
- **v2.2.4 (2026-12-14):** core column splice welds at El 277 from Book 3 (3-AB2-10 / 15 / 19: weld #1 sizes; 301's D >= 28" rule);
  grillages checked against the user's friend's model (they agree); the 10C15.3 turned round (6-AB2-25: web 3" off the columns, toes
  out; the user caught it) and its angles' 2 - 3/4" bolts each flange built. Offline 20 / 20.
- **v2.2.5 (the audit before the concrete):** `tools/plans/audit_b5.py` (members vs Book 5, ends vs what they meet, details vs
  supports, hardware per end, bolt grips) and an overlay of every member on the SA-3 scan.  Found and fixed: 5913 on the wrong line
  (now "146'-0"", into 5911); 5929's fixed end had no connection; seats on flush faces lost their bolts; 170G read (4 - 3/4"); 528A's
  plate at 1000.  Erection lug stubs at the core splices (ASSUMED size).  Readings b5_framing.md "The audit".  **Run the audit and
  the overlay before each level's concrete.**
- **v2.2.5 (2026-12-14):** the audit of B5's steel before the concrete (tools/plans/audit_b5.py + the SA-3 overlay): 5913 moved to its
  drawn line, 5929 / 283J connected, seats on flush faces keep their bolts, 170G and 528A from their sheets; erection lug stubs at El
  277. Offline 20 / 20.
- **v2.2.6 (2026-12-14):** the three open B5 junctions settled by our best reading (the user didn't know): 513A is column 509 (5842 runs
  past it on a 5/8" plate welded to 509, 5883 into 5842's web); 19-A-926 built along wall 300 (20I on 2 1/4" field-cut seats, 3/8" PL,
  MC18 to El 256'-5"); 5910 runs 6" past 500 to take 5903, 5911 coped clear of it. Audit clean of them. Offline all ok.
- **v2.2.7 (2026-12-14):** 19-A-926 corrected (the user): 20I tees off columns 342 / 330 / 318 / 312 / 301 (SA-3's tags), on the P02 top
  angles, cut 2'-0" out (outside the tower: no specs); the 18C along the wall over them, bolted to each; plates and bolts only at the
  tees. Offline all ok.
- **v2.2.8 (2026-12-14):** P02 angles only at the columns SA-3's tags point to (the user: "ONLY AT THE POINTS SHOWN"), plus the
  "Exist. L" under 19-A-926's tees.  Struts and braces, both towers (the user: the typical plans' angled PL2 corners were removed and
  the plate run to the column): every web / stem now meets the column faces, sloping ones cut plumb on the face (Tower A's braces were
  1/8" - 5/8" short, square; Tower B's struts 3/4" short, its braces 1/4" - 3/4").  Measured by a new check (tools/plans/strut_ends.ts):
  Tower A 2,720 ends all on a face; Tower B all but 18 ends at the transfer truss's node cuts (wall 100, D105B / D106B / E104B / E105B /
  F104B / F105B / H106B, 2" - 3 3/4" where the face plates stop at the node details).  Offline all ok.
- **v2.2.9 (2026-12-14):** the struts' angled corners restored (the user: v2.2.8 got it backwards).  Every strut / brace web half,
  F stem and spandrel PL2 flange in both towers as the typical plans draw it (Book 1, 1-A2-46 / 48 / 50 / 53 / 55 / 57; 1-B2-58 .. 68):
  3" off the column face at its face plate, the corner cut back 9 1/4" (webs, to the lap), 4" (F stems), 5" (spandrel flanges); braces
  square-ended, nearest corner 3" off.  strut_ends.ts (OFF=3): Tower A 1,920 strut / spandrel ends at 3" exactly, 800 brace ends
  2.7" - 3.3" (the square end's corners); Tower B the same but for the transfer-truss node ends on wall 100.  Offline all ok.
- **v2.2.10 (2026-12-14):** the struts' and braces' lap bolts (the user: forgotten): 3/4" A325 through both web halves on the centre
  line, the first 1'-3 1/4" from each column face (3" + 9 1/4" + 3"), struts D / E / H 5 equal spaces (10'-0" columns) or 3 (6'-8"),
  braces G 8 or 6; both towers (Tower B 2,818; not on F's tees, the spandrels or Tower B's T members).  New src/gen/bolt.ts (a bolt
  along any axis).  Offline all ok.
- **v2.2.11 (2026-12-14), the light made to answer at once (the user: "instantly responsive, no baking"):** fixtures' direct light
  exact (only shadows sampled: a lit or shadowed texel is right from its first sample; the lab's speckle gone); sweeps coarse to fine
  (16 steps, tiles filled from their traced texel) and nearest-first by 48 ft block; a change clears the sums and restarts coarse.
  Offline 19 / 19 (the closed room now 5,000 lm of 5,000 exactly); browser GPU checks (SwiftShader) green; the "no light without a
  source" GPU check now measures the bounced light dying away (< 0.002 fc after 24 sweeps; "exactly 0" stays the offline check).
  Not measured on a real GPU here: the user's benchmark (B) before / after decides the next steps (HANDOFF §7 light queue).
- **v2.2.12 (2026-12-14):** v2.2.11's sweep order reverted (the user: "you made it worse": the coarse steps left a lattice of
  single-sample texels on the columns through the first sweep, longer than the rows it replaced, and each 48 ft block was one dispatch
  a frame).  Kept: the fixtures' exact direct light (only the shadows sampled).  Lesson (RULES 105): a light-engine change is judged
  on the user's GPU and in the site, not only in the lab on SwiftShader.
- **v2.2.13 (2026-12-15), B5's concrete (SCA-2, the user's sheets):** SCA-2 registered on 83 columns (rms 2"); the plan drawn into a
  1" raster of casing strips and columns, its bays read one by one off a contact sheet of the scan: 88 slab bays at six tops
  (+13'-6" main, +12'-6", +11'-0", +10'-6", +8'-6", +7'-6": each its beams' top + 4"), 11 crossed bays open, every beam cased (2",
  1'-0" min.) to the slab's underside or 2" over its steel; 20-A-73's soffit clips; sleeves round the hangers and 20-A-2's post.
  `tools/plans/b5_concrete.py`, `src/building/concrete.ts`, docs/readings/b5_concrete.md.  Offline 19 / 19.
- **v2.2.14 (2026-12-15), B5's concrete corrected (the user's review of v2.2.13; A-A-9 rev. 9 read):** the stair-stepped slab edges
  and slits gone: the raster's lines now run through every true face (columns, sleeves, casing strips' sides and ends, the step walls'
  faces), and the strips are read along their axis (the bays either side, what the beams in it carry) instead of grown diagonally into;
  138 slab pieces, 317 casings (were 694 / 1406).  Bay levels by the beams along most of their edge: the two main-floor bays by
  707 / 907 back to +13'-6", the two wing bays by 508 / 908 up to +12'-6"; A-A-9 keeps the wings' bays by 5840 at +12'-6" (its
  roof outline, west wall 64'-3" from the east reference).  No slab in the NW corner by 101.  5355 and its hanger on SA-3's line
  (z -95.9; b5_framing.py, the NE stair slab reaches it).  New: 8" block step walls on the 14WF30 line (z -20 .. 20, to 5909's and
  5914 / 5915's casings), on 5924 (508 – 608) and 5925 (908 – 1008); A-A-9's three iron stairs (by 445, 608, 908) and the two
  "STEP UP" steps at 5840; the part plan's slab at +9'-0" over the +8'-10" steel by 803 (2 1/2", ASKED), the part framing's casings
  up to it.  Checked: no two concrete pieces overlap, none enters a column, no uncovered sliver in plan (1/4" grid), no steel through
  a slab beyond 1/2", every stair lands on its roof.  Offline 19 / 19.
- **v2.2.15 (2026-12-15), the user's review of v2.2.14:** (1) the iron stairs made up as fabricated after the user's reference photo,
  painted safety yellow (`src/building/iron_stair.ts`, material `safety_yellow`): C8 stringers, bar-grating treads with nosings,
  1 1/2" pipe handrails both sides, clip angles with bolts and anchors at foot and top; the NE stair turned square to its wall.
  (2) Casings end 2" past their steel, flush with a strip they land on (they ran w/2 past, so beams looked lengthened, 5914 / 5915
  stood out of the 14WF30 wall), and a shallower casing runs on under a deeper one with a higher soffit (bare steel under 5840 / 5913
  closed); a bare-steel audit added to the checks run.  (3) The slab's edge filled out across the columns' fronts (row 500 / 1000 and
  a few notches) down to the edge casing's soffit, ready for the wall below.  RULES 106 – 108.  Offline 19 / 19.
- **v2.2.16 (2026-12-15), the user's last B5 notes before B4:** 5909's casing on the 14WF30 line widened 2" west (flush its whole
  length) over 5914 / 5915's ends and the 550A cap plates, which stood in its face (the rule: a casing another beam ends at is
  widened by the cover on that side); the NE iron stair regenerated rising east-west, 3'-0" wide (v2.2.15's data had not been
  regenerated); the "STEP UP" steps removed (the note is the step itself); the concrete cast tight round 20-A-2's post and the
  hangers (square cut to the O.D., 96-facet collars) instead of 1'-0" sleeves; the step walls flush with the casings' faces on
  the lower side (one plane from the roof up to the floor over it); the stairs' yellow matte.  Offline 19 / 19.
- **v2.2.17 (2026-12-15), B4 round 1 of 3, steel in place (SA-4 rev 6):** `tools/plans/b4_framing.py` → `data/tower_a/b4_framing.json`,
  254 members: the 240 lines of the user's Revit S-A-4 with the number read off SA-4 at each (SA-4 registered on 111 columns by a
  quadratic fit, rms 1.3"), every number with its Book 5 row (5-AB1-118 .. 121, 153 .. 161: type, Fy, shape, PL 1, supports, studs);
  the 14 members the Revit leaves out placed from SA-4's dimension strings (the core's 30WF108s / 24WF68 / 18WF50 at "(+4)", the two
  built-ups 3911 16 x 6 and 3983 18 x 4, four 12B16.5 5161s at the NE stair).  Top of steel El 262.75 (note 1); Book 5 type 700's
  PL 1 laid on the top flange with its top there (233 beams; 5-AB2-24), stopped at a girder's plate, a column face and another
  plate; copes cut across a girder's plate as well as its flanges.  `framing.ts` builds 'B4' and the type-300 built-ups (no fillets);
  B5's hangers end under 5161 / 5168's bottom flanges (the plates' thickness lower).  Book 19's 19-AB-912 read.  Offline 19 / 19.
- **v2.2.18 (2026-12-15), every dimension string on SA-4 and SA-3 read beam by beam (the user: "follow the dimension lines and EXACT
  specs"):** v2.2.1 – v2.2.17 took the plan positions from the user's Revit lines.  Both scans read string by string (registered,
  zoomed, rotated crops; logs in docs/readings/b4_strings_log.txt / b5_strings_log.txt; summary docs/readings/b4_b5_strings.md).
  B4: 33 lines moved to their strings (3990 3'-6 1/2", 3989 1'-10", 3950 / 3951 1'-2", 3998 10", 3974 / 3945 7", 3954 / 3991 / 3992
  6 1/2", 3936 / 3981 5 1/2", the 16WF36 rows by the 500 / 1000 columns 4", ...); the joints follow (verticals onto the rows, rows
  beside the columns, plates notched round them).  B5: all strings agree but the north 5919 (1"), moved with its casing.  Offline 19 / 19.
- **v2.2.19 (2026-12-15), the user's review of v2.2.18:** the four corner joints at 1100 / 1109 / 1200 / 1209: the girders from the
  core (5264 x2, 5274, 5287) ran to the perimeter beam teeing in 2'-7" short of the column instead of to the column; now to the
  column, the perimeter beam into the girder's web (RULES 112).  The "two strings" beams settled (one is a column's centre-line
  string; the Revit place kept), the 20-A-2 post per its drawing book.  Offline 19 / 19.
- **v2.2.20 (2026-12-15), the user's review of v2.2.19 ("a 90deg turn on an i-beam ... 3948 reaches col 704 and 3943 connects to
  3948"; check every connection B4 and B5 against the books):** B4's connections built from Book 6 (conn7.py, §6as); 704 / 705 / 503
  redrawn from sheets 6-AB1-233 / 232 / 213 at 200 dpi; offset joints share bolts; no bolt in a web; 3915's end on 707's hanger plate.
  All 299 B4 and 180 B5 joints looked at in contact sheets.  Offline 19 / 19.
- **v2.2.21 (2026-12-15), the user's review of v2.2.20 ("the core areas are ... your weakest link"):** B4's strings read again on SCA-3
  (all agree; SA-4's section X-X pair found, unsized); the core's beams beside columns framed into their girders' webs (3936, 3950,
  3951, 3982, 3954 into 3934) instead of seats short of them; every end checked to touch its support; B4's concrete: the 15" slab,
  47 openings, the 13" slab, A-A-10's ramp.  Offline 19 / 19.
