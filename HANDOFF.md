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
| Site world | terrain sloping El 307 → 323 west to east, the bathtub dug to ~El 241 (outline APPROXIMATE), Tower A dug to the slab, rock top ASSUMED El 252; sun + sky of 8:00 AM | — |
| Engine test lab | built (not part of the building) | — |
| Terrain | blocks split where their sides are hidden (no lightmap below the neighbours' surface); charts at least 2 texels across | — |
| B6 + B5 (El 242 / 253) | **Structural** v2.0.2–2.0.6 (§6a–6d); **Architectural: walls** v2.0.7 (§6e) | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |

### 6a. Tower A B6 + B5 Structural (v2.0.2, revised v2.0.3) — what is built and from what

`src/building/tower_a_b6b5.ts` (builder), `src/gen/steel.ts` (WF/B beams with coped ends, built-up H sections; steel cast in concrete is built hidden), `src/gen/plan.ts` (plan layers → non-overlapping boxes). Data: `data/tower_a/b6b5_rvt.json` (the user's Revit S-A-1/2/3, read by `tools/plans/extract_b6b5.py`), `data/tower_a/b5_sca2.ts` (B5 slab areas, framing only SCA-2 shows, the user's NW-corner markup), `data/tower_a/b6_sca1.ts` (B6 pits, trenches, grade beam: SCA-1 dimensions + Drawing Book WTCI-1064-L, 8-AB4).

- **Reading the plans (the user, v2.0.3):** a beam line stopping short of a column or girder is the drafting sign of a connection — the end is carried to the column face / girder (2'-0" at most; 250 ends this way). A line running past, or meeting another against a face, is not connected. Where no elevation is given, the note's / title's standard applies. Prefer dimension lines and notes to tracing.
- **SCA-1 / 8-AB4 dimensions** are measured from the exterior column reference lines: east–west figures west from the EAST line, north–south figures north from the SOUTH line (x = 103.583 − dE, z = 103.583 − dS).
- **Columns** (84 perimeter, 47 core, 24 intermediate) at true size from the Revit plans, to El 264, cut where slabs pass through; below the floor they are cast in concrete (built hidden). Columns 703 / 704 / 803 stand on their footings at the elevator pit (El 225.42); 704 rises out of the pit's corner. 12 pipe posts (3½" std) to the casing of the highest beam they carry.
- **Foundations:** 155 footings (tops S-A-1, bottoms ASSUMED top − 3'-0"), base plates (T ASSUMED), grillages (two tiers 14WF43, count ASSUMED) — all cast in: casings per 8-AB4-2.1 (A-A base plate 3" around; B-B grillage 6" inside the footing's edge) up to the concrete above.
- **B6 (El 242):** 6" slab on grade (SCA-1 note 1); grade beam at the foot of the exterior columns 8'-0" wide, El 240'-8"–242'-0" (8-AB4-2.3 D-D) with struts H cast in; two condensate pits (12'-9" × 8'-10" × 5'-7", sump) and their trench systems (2'-2" × 2'-1"), 8-AB4-3.1/3.2; the elevator pit by 703/704/803 (floor El 227'-0", 8-AB4-4.1 detail A). Sides of slab cells built only where they look onto something lower.
- **B5 framing:** 136 S-A-3 beams (4 outside the walls left out) + SCA-2 framing (west plenum roofs, west bays, A.C. shaft edges 16WF45 +9'-2") + the NW corner's exposed framing (the user's markup; sizes ASSUMED). All **encased** (the user, v2.0.3; 8-AB4-8.1/8.2: 2" round the steel, 1'-0" min. wide): casing up to the slab over it, rising to the higher slab at a step or edge, rising to its own level where a beam passes through a lower roof (cutting that roof); 2" over the steel where nothing is above. Steel inside is built hidden.
- **B5 slabs** (4½"): core +13'-6"; west bays +13'-6"; plenum roofs N and S +12'-6", NE +10'-6", SE +8'-6", NW +8'-6" (step to +7'-6" at col 442, z −40, the user's markup), W +7'-6"; NE corner +11'-0". The W / NW roofs run through the exterior wall between the columns to its outer face, 11" thick there (8-AB4-8.4 P-P), cut round the diagonals. Open: NW corner (exposed framing), the two west A.C. shafts, the bay between the east plenum roofs.
- **Exterior wall below grade:** struts H (in the grade beam) and F (El 264); type G diagonals (1-A2-57), bare (8-AB4-8.4: bars "interrupted by structural steel diagonals"), on all four walls (SA-125..128).

### 6b. Tower A B4 + B3 floors (v2.0.4) — the B6/B5 level's ceiling and the B4 level covered

`src/building/framed_floor.ts` (any framed level: connections, encasement, slabs cut by columns / casings / openings, merged into few boxes), `src/building/tower_a_b4b3.ts`, data `data/tower_a/b4b3_rvt.json` (`tools/plans/extract_framing.py` off the user's S-A-4 / S-A-5; B3 core off the SA-5 scan with `tools/plans/raster_lines.py`), `data/tower_a/b4b3_openings.ts`. Scans are registered with `tools/plans/register_ring.py` (perimeter ring, 1/8" plans) and `register_core.py` (core columns, 1/4" core plans); originals filed in the session as `refs/v204/` (the user's set for El 264–294: A-A-10, 12–18, SA-4..8, SCA-4..10).

- **Working rule (the user, v2.0.4):** structural work covers the area worked on: with B4 go B4's floor and B3's floor (the ceiling of B4). Slabs carry their openings (stairs, elevators, plenums, shafts, slots).
- **B4 (El 264):** 246 beams (S-A-4; 30WF108 transfer girders "(+4)" = +4" per SA-4, the Revit sheet reads +4'-0"), 15" slab (SCA-3/4 note 1), beams 15" below the floor line; openings: core (SCA-3, checked on the registered scan), A.C. shafts, hoistway over the pit, the slots along the walls (SCA-4: N 8, S 10, E 10; the west wall's were not confirmed).
- **B3 (El 274):** 251 beams (S-A-5 outside the core; core from the SA-5 scan, positions ±3", sizes read where legible, else ASSUMED: girder rows 12WF79 / 12WF27 / 12WF58, infill 12WF31 / 8B13); slab 4½" (SCA-6), core 5" (SCA-5); beams 4" below the floor line; 43 openings (SCA-5 / SCA-6). The hoistway is carried up through B3 (ASSUMED; not marked on SCA-5).
- **B5 core openings** (SCA-2): the shafts by 501/601 and 901/1001, the hoistway, one by 804/805 (approximate).
- Columns now run to El 274 (cut by every slab they pass through).

### 6c. Tower A B2 + B1 floors, Floor 1, stairs B and J-4 (v2.0.5) — structure to the ceiling of the Service Level

`src/building/tower_a_b2b1f1.ts`, `src/gen/stair.ts` (switchback steel stair: concrete-filled pan treads, C12 stringers, 4" landing), `clipToWells` in `src/gen/plan.ts`, data `data/tower_a/b2b1f1_scan.json` and `b2b1f1_openings.ts`. New scan tools: `register_auto.py` (no hand-picked points), `raster_framing.py` (beam lines off a framing scan: merged, kept when supported or long), `xboxes.py` (box-X openings; too noisy on these scans to use unattended).

- **The user, v2.0.5:** structure up to the ceiling of El 294 (= Floor 1, El 310), stairs B and J in this run; the extra architectural references can't be sent yet. Sent: SA-8, SA-9, SA-10, SCA-9, SCA-12..15 (filed `refs/v205/`).
- **Framing:** the user's Revit S-A-6 / S-A-7 / S-A-8 have only the column grid and a few girders, so B2 (El 284, SA-6), B1 (El 294, SA-7) and Floor 1 (El 310, SA-8) are read off the original scans (registration ~3"). Sizes are **ASSUMED** by class and span (labels not read): to be replaced from the labels. Notes: beams −4" (B2, B1), −4½" (Floor 1).
- **Slabs:** B1 4½" (SCA-9 note 1); Floor 1 5" (SCA-12 note 1); B2 4½" / 5" core ASSUMED (SCA-7/8 notes illegible). Openings APPROXIMATE (core hoistways, corner shafts, the B2 corner openings).
- **Stair B** (core, A-A-13 "Cellar Stair B", by 605/606): El 264 → 294, 16 risers a storey. **Stair J-4** (NE corner, A-A-18): El 242 → 294, 17 risers below El 264, 16 above. Wells cut through every slab they pass (B5 NE corner, B4, B3, B2, B1); beams across the wells cut back to them. The runs from El 294 to Floor 1 (J-4's landing El 300'-5") come with the Floor 1 work.
- Columns now run to El 310.

### 6d. Review fixes and the first detail pass (v2.0.6)

- **Beam tops meet the slab's underside** (the user, v2.0.6) on every level: B5 labels drop ½" (the sheets put tops 4" under a 4½" slab), B3 / B2 / B1 / Floor 1 tops = slab top − slab thickness (floor or core), B4 already at −15" under its 15" slab. Casings stop at the slab's underside; a beam set up into a slab ("(+4)") is cast flush with the slab's top; a beam passing through a lower roof rises to its own slab.
- **Columns are one unbroken member** from the floor (or the pit) to El 310 (`src/gen/column.ts`): every slab, casing and curb is cut round them. Box columns are built from their plates (flanges overhang the webs ¾", plates 2" ASSUMED), 14WF intermediates as H shapes (flanges across x, ASSUMED), a cap plate where they stop for now.
- **No z-fighting check** (`qa/checks.ts`): no two built faces coplanar, facing the same way and overlapping. `planCells` absorbs sliver cells (< 1/16") into the later layer (cuts only grow, solids never), no hairline solids; terrain skips hairline cells.
- **B2 / B1 / Floor 1 framing by repetition** (the user: "a level of repetition you can apply from other sheets ... when you have any doubt"): `tools/plans/read_b2b1f1.py` repeats B3 (S-A-5) and the core framing (S-A-4 B4, SA-5 B3) where each scan confirms them in ink (≥ 35% of the span: `ink_verify.py`, `framing_by_repetition.py`), repeats them anyway where the scan gives nothing nearby, then each level read is a template for the next (B2 takes B1's too); members only a scan draws are taken when inked their whole span, ≥ 10 ft, not the wall line, not a second drawing of a kept member. Annotation lines no longer pass. Floor 1 sizes stay ASSUMED (deeper members, SA-8) except the 24WF68 girders matched on S-A-8.
- **Detail pass:** stairs with steel pans (10 ga riser plate, tread pan, 1½" concrete fill), C12 stringers as channels (flanges out), landing edge channel; 6" × 8" curbs round the B4 A.C. shafts and wall slots (SCA-4); cast concrete with per-panel plywood tone, face-grain imprint and curing streaks; slabs with stronger cure blotching and hairline cracking.
- **Level of detail (the user's scale):** ~25% at v2.0.5; target 50–60% through this zone's passes, 80% at its final structural pass. Next steps toward it: casing chamfers and form tie cones in geometry, column splices / erection plates where the column schedules show them, slab edges with edge forms and nosings at openings, fireproofing where specified, higher lightmap density on what one walks past, and real fixtures (architectural phase) so interiors are lit by their own light.

### 6e. Tower A B6 + B5 Architectural: walls (v2.0.7)

`src/building/tower_a_b6b5_arch.ts`, data `data/tower_a/b6_walls.json`, tools `tools/plans/rvt_plan.py` (registers a Revit sheet on its steel columns: 155 of 155, rms 0.002") and `tools/plans/rvt_walls.py` (regions bounded by the cut outlines, 1.296 pt, rasterised at 3 px an inch; filled with the dark hatch = CMU wall, the mid-grey hatch = concrete encasement; unhatched enclosed spaces are voids / chases).

- **Source:** the user's Revit A-A-8 "Sub-Level No.5 Floor Plan" (TowerA_Architectural.rvt), sent as PDF + DXF (the DXF is the PDF's geometry in sheet inches: same content). Filed in `refs/v207/`.
- **Built:** CMU walls (the thin exterior wall outside the perimeter columns, the CMU boxing every column, the two 6" west walls with the 1'-9" chase between them, the long walls round the core and plenums, the rooms by the elevator pit, stair J-4's enclosure); concrete encasement of the core columns. Each wall rises from the B6 slab (El 242) to the structure over it: cut into pieces under each B5 roof / beam casing / the B4 slab; where nothing is over it (the exterior band outside the B4 slab's edge) it rises to El 264, where B4's own wall will carry on. The diagonals and struts are built round with CMU (the user, v2.0.4): their overlap with the walls is listed in `EMBED`.
- **Stair J-4** now sits inside its enclosure's inner faces from A-A-8 (77.03 / 89.33, −101.89 / −94.08); its slab wells follow.
- **Not on A-A-8 yet:** doors (openings left open), louvers, pads, MEP rough-ins; the subgrade rooms outside the tower's footprint (west, south-west) are left for the subgrade work. B5 (A-A-9) is not drawn: the B6 walls run the full double height.

Open items (to read or confirm): strut H / F sections and the corner channels (Book 1, 1-A2-45..55); the grade beam's corners (8-AB4-2.6 K1–K5, top El 243'-6"); base plate and grillage schedules (SA-151/152); footing bottoms (R-72); concrete fireproofing of columns 501 / 508 / 1001 / 1008 (8-AB4-2.2 C-C) and of WF columns at beam joints (8-AB4-22); small B5 openings in the core; the SE trench head's line (taken as the SW one's, "48'-0""); the excavation / slurry wall (the user is drawing it); whether beam tops should sit a slab thickness under the slab (the user) where the sheets label them 4" under (+13'-2" under +13'-6").

### 6f. Tower A B5 .. B1 Architectural: walls (v2.0.8)

`src/building/tower_a_arch.ts`, data `data/tower_a/arch_walls.json`, tools `tools/plans/scan_walls.py` + `tools/plans/arch_levels.py` (rerun: `python3 tools/plans/arch_levels.py <refs dir> [overlay dir]`; A-A-9 is read from a half-size copy, `/tmp/aa9_half.png`, made from the TIF).

- **Sources (originals, registered on the perimeter ring with `register_auto.py ... ring 4 9`):** B5 A-A-9 (Upper Mech. Equip. Room, El 253), B4 A-A-10 (El 264), B3 A-A-12 (El 274), B2 A-A-14 (El 284), B1 A-A-16 (Service Level, El 294). Fits are in `arch_levels.py`.
- **Reading:** walls are the heavy strokes. Ink is closed across a double line (~2"), opened with a ~5" square (thin lines, lettering, hatching and shaft X's drop out), and the columns are cleared. What is left is cut into rectangles: pieces ≥ 3 ft become walls, and their thickness snaps to the A-A-8 set (3", 4", 6", 8", 12", 16"). At 1/16" a pixel is about 2", so finer thicknesses can't be read. A B6 wall from the user's Revit A-A-8 is repeated exactly wherever a sheet inks it ("rep"). Collinear walls are joined where the sheet inks the gap, and an un-inked gap (a door) stays open. Ends stopping within 1'-3" of a wall or column are carried to it.
- **Built:** CMU walls from each floor (or a curb) to the underside of the structure over them (the floor above's slab or a casing). With nothing over them (a shaft, an opening) they rise to the floor above's top, where that level's walls carry on. They are cut round the columns, posts and stair rooms B / J-4. B5 is a mezzanine in B6's double-height room: its walls are only those standing ≥ 90% on a B5 slab. B6's full-height walls pass through it and cut any B5 wall that duplicates them.
- **Known limits (to fix in review):**
  - The core is read at 1/16" off the floor plans. The 1/4" core plans (A-A-11 B4/B5/B6, A-A-13 B3, A-A-15 B2, A-A-17 B1) are not registered yet: `register_core.py`'s box sizes are too small at that scale.
  - A few short pieces around the core's elevator pits and intermediate columns may be pit outlines or column fireproofing, not walls.
  - Wall lines along a sheet's long thin strokes (slab edges, B5's guard line) can pass the reading if heavily drawn.
  - All walls are CMU: concrete walls are not told apart yet.
  - Doors, louvers, pads and rough-ins are not built: door gaps are left open.

---

## 7. Queue

1. **The user reviews v2.0.8** (B5..B1 walls off the original floor plans, §6f; B6/B5 walls off A-A-8, §6e). **Next: elevators** (the user, v2.0.8): hoistways, pits, cars, machine rooms, B6..B1. Then doors and wall refinement off the 1/4" core plans; doors, louvers, pads, rough-ins as the user's Revit model gains them (A-A-8 / A-A-9); the open items in §6a–6c; the excavation / slurry wall from the user's drawing; beam sizes of §6c from the scan labels.
2. **B6 / B5 Architectural & Elevator** (the user, v2.0.4: begin after B4): walls (CMU round the diagonals — the user), doors, pads, stairs, elevator pit / hoistway, louvers; wall thicknesses from the user's Revit layout of B6 if it can be exported (IFC / DWG / PDF), else A-A-8 / A-A-9 / A-A-18.
2. B6 / B5: Architectural & Elevator → Mechanical & Plumbing → Electrical; then B4 … 7th (Zone Sub-thru-7), then Zones I, II, III.
3. Engine: once in a full QA run (v2.0.3) the GPU 'no light without a source' check left 6.5e-7 fc after switching every circuit off (a batch in flight when the circuits switch, most likely); passes on re-run — to find. The GPU engine runs 6–9% above the CPU engine on the lab partition face over 80 sweeps although the kernels agree texel for texel (a batching / cap-schedule bias to find; the QA tolerance is 10% until then). QA views are taken with SwiftShader at a 1-ft texel; check the slab's texture at grazing angles on real hardware (moiré in the offscreen shots).
4. Engine, as floors need it: plan registration tool; generators (wall with openings, stair, elevator, …); per-cell weighted light sampling; merged lens meshes per circuit; glass tint; site plan north (ASSUMED N 29° E) and grade / rock elevations (ASSUMED) from the sheets.

---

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
