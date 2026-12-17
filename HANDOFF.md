# WTC 1 REBUILD — HANDOFF

**Repo:** github.com/MrSquishyMan/ExperienceWTC (private; renamed from wtc82_prototype on 2026-12-11)  ·  **Branch:** main
**Last version:** v2.5.12 (2026-12-17; conversation v2.5 — B3's steel (v2.5.1, fixed v2.5.3 / v2.5.5); B5's column wraps, block walls (v2.5.2), channel casings and column-lip concrete (v2.5.3) taken out; B3's connections (v2.5.4, v2.5.6 – v2.5.8); B3's concrete (v2.5.9, v2.5.10); the webless skewed beams fixed, the concrete off the floor-top steel (v2.5.11); **the B3 review, steel (v2.5.12)**)  ·  **Next:** **the B3 review's connections, then its concrete** (the user, v2.5.11: every beam, connection and concrete section looked at on its own, as B4's v2.3; `docs/readings/b3_review_v2.5.md`); B4's (+6") rooms once SCA-4 / A-A-10 are attached again; then B2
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
| Tower A | (**v2.4: B6 and B5 checked again and finished, not yet reviewed:** B5's steel and connections, B5's concrete (v2.5.2 / v2.5.3: its column wraps, the part plan's block walls, the channels' casing and the concrete in the columns' lips taken out, RULES 122), openings on their strings, cavity walls, bands and channel casing, B6's footings against SA-1, 706 / 805 on "89'-0 1/2"", the grillage encasements filled) the foundations from the rock up, the elevator pit, pits and trenches, the B6 slab (v2.1, archive §6ab – §6ah); the exterior wall below the trees and every column below Floor 1 (§6h, §6i); **B5**: framing (SA-3), posts, hangers, connections, slab, casings, step walls, iron stairs (v2.2.1 – v2.2.16, reviewed by the user); **B4**: framing (SA-4), every connection from Book 6, the 15" slab and the ramp (v2.2.17 – v2.2.21); v2.3: checked again sheet by sheet (`docs/readings/b4_review_v2.3.md`), connections corrected in v2.3.1, the concrete in v2.3.2 / v2.3.3 (the band over the wall, square at the corners, H-H, curbs, the corridor at 264'-6", every opening read again), 715 at 605 and SA-4 Z-Z's anchors in v2.3.4, 719 / 719A at 1006 in v2.3.6, Book 5's studs (11,630) in v2.3.7; X-X's two beams skipped (the user); **finished, not yet reviewed**; **B3 (v2.5)**: framing in place from SA-5's strings and Book 5 (v2.5.1, 335 members, 20-A-1 / 20-A-2 / Y-Y; `docs/readings/b3_framing.md`), every connection (v2.5.4 – v2.5.8), no studs (Book 5), the concrete (v2.5.9: slab by SCA-5 / SCA-6's marks, casings, the band, 70 openings, the corridor's ramps; `docs/readings/b3_concrete.md`); **finished, not yet reviewed** | not built (FE 50 / J1–J3 serve it; ERPC-SL5A named) |
| Tower B | the foundations (v2.1, archive §6ad – §6ag); the PATH side: filter stone, ballast, tracks 3 / 4 / 5, piers, walls, Stair K-7 (v2.1.9 – v2.1.15); the 84 perimeter columns below Floor 1 and the whole exterior wall below the trees (struts, bracing, PATH trusses, Floor 1 spandrels, corners), plate by plate (§6j, §6k); core, its trusses over the tube and the interior columns (§6l) | — |
| Structure (110 floors) | — | shell + facade |
| Floors 77–83 | — | 82/78 hero, others core + tenant layouts |
| Base, carport, B1, crown | — | built |
| Systems | — | power, light, elevators, escalators, doors, alarm, sound, multiplayer |


The round-by-round sections §6a – §6at (v2.0.2 – v2.2.21) are in **`docs/history/handoff_v2.0-v2.2.md`**, word for word under the same letters; `CHANGES.md` is the user's summary of each conversation (not startup reading).

---

## 7. Queue (the user, 2026-12-15; v2.3's answers 2026-12-16)

1. **B4 is finished (v2.3)** pending the user's review of the v2.3 builds.  Skipped by the user: SA-4 section X-X's two small beams
   by 508 (no size found; `docs/readings/b4_review_v2.3.md`).
2. **v2.4 — B6 and B5 checked again, together (done, v2.4.1 – v2.4.7; finished, for the user's review)** (the user, 2026-12-16: as B4 was in v2.3; one double-height level, PROCESS §1):
   - **B6 (a lighter pass: foundations, little framing):** grillages and base plates under every column, piers and footings, the
     elevator pit, pits and trenches, the B6 slab (edges, openings, thickness) against its sheets to well under 1" (RULES 118); the
     posts' base plates on their piers.
   - **B5 (the full pass):** connections sheet by sheet (`connections.py`, built from transcriptions in v2.2: each end's section from
     the plan's marks at 200 dpi, every end touching its support, contact sheets of every joint, RULES 113 – 116, 119); every string
     again; Book 5's studs and any special members; the concrete (slab, casings, step walls) against Book 8's sublevel-4 sheets
     (8-AB4-8.x, never used; 8-AB4-8.4 = Book 8 FULL p338), openings to well under 1", cut round each solid's own footprint (117).
   - The posts and hangers between B6 and B5; the browser QA; the conversation's handoff.
   **v2.4's rounds (the user, 2026-12-16: "OK" to this order):** v2.4.1 B5 steel (done) -> v2.4.2 the user's two fixes from its review (done)
   -> v2.4.3 the iron stairs (done) -> v2.4.4 B5 concrete (done) -> v2.4.5 B6 foundations (done) -> v2.4.6 706 / 805 and B6 concrete (done) -> v2.4.7 posts / hangers (done),
   QA, handoff.
   **Read for v2.4.4 (built in v2.4.4), Book 8 FULL pp335 - 338:** 8-AB4-8.1 A-A (casing standing 1'-0" over a lower slab), B-B (the upper slab's
   edge over a 12" cavity wall, "optional bot. of conc."); 8.2 C-C / D-D (main +13'-6" to wing +12'-6": the casing is the step), E-E (the west
   strip's +8'-6" / +7'-6" slab against a casing standing 4" over it), F-F (the 14WF30 line: the +13'-6" edge casing 1'-0" wide over the
   +7'-6" slab's edge casing, 6'-0" apart, nothing drawn between), G-G (+7'-6" to +8'-6" step, #3 each face: concrete), H-H (the part slab
   4 1/2" at +9'-0", thickened edge 1'-0" x 1'-5 1/2" on 97'-1", 4" off 803); 8.3 K-K / L-L (the 10C15.3's casing 7 1/2" x 1'-2", top
   El 253'-2", 1'-1 1/2" + 7 1/2" from the reference line), M-M (the slab over wall 400 to 1'-3" past the reference line, SCA-2 at 433), N-N
   (a 1'-2" x 1'-6" trough: not located on SCA-2); 8.4 P-P / R-R (an 11" band across wall 100 at the NE stair, R at 151 with the slab, P at
   157), Q-Q (not located).  SCA-2 also cites 8-AB3-2 ("J", the NE stair's opening): find it in Book 8.
   **The user's answers for v2.4 (2026-12-16):**
   - The part plan's slab by 803: **4 1/2" at +9'-0"** as 8-AB4-8.2 H-H draws it (the +8'-10" steel's tops 2 1/2" up into it, the sheet's
     numbers kept), with H-H's thickened edge (1'-0" deep, 1'-5 1/2" wide, on 97'-1", 4" off 803).  Its two pieces on block walls: **built**.
   - **The step walls (8-AB4-8.1 B-B "12" cavity wall"): 12" thick, 4" CMU, 2" rigid insulation, 6" CMU** (the part plan's block walls
     the same family; ASK which way round the 4" and 6" face if a sheet does not say).
   - **The band across the exterior wall** (8-AB4-8.3 M-M at wall 400, 8.4 P-P / R-R at the NE stair) and the **10C15.3 channels' casings**
     (8.3 K-K / L-L, walls 200 / 300 and the SE corner, 7 1/2" x 1'-2", top El 253'-2"): built; corners as B4's band (square, "no weird
     micro gaps").
   - **No new sheets** since v2.3 (SA-151.2, F-K-28 / F-L-29 / F-X-30 - 32 still missing): the assumptions stay, labelled.
   - **B6's rock drainage trenches: not wanted** (no purpose to the user); **equipment pads wait for the architecture.**
   - **The user's notice:** "janky encasements, not matching the concrete plan ... protruding beams after encased, some of it should fully
     wrap columns to make smooth openings": a full review of B5's concrete with v2.3's tools (band_dump, joint sheets with ARCH=1, the
     openings over the scan, RULES 117 / 118).
   - **v2.4.4's questions, answered (the user, 2026-12-16):** the 6" CMU is the interior face (as built); "all columns are wrapped
     in CMU - that's architectural" (the architecture pass; v2.5.2: no concrete wraps either, RULES 122); P-P's band at
     El 253'-0" right; 111H's / 350A's top angles short leg up: fine.  "Don't forget B5 studs": Book 5 read again (5-AB1-160, 161,
     175 - 178 and 1939's row on WTCI-16 p64): not one of B5's 100 members carries studs (the only stud entries on those pages, 5899,
     5921, 5933, 5800 - 5833, are not SA-3's): none to build.
   - **The iron stairs (yellow), the user:** (1) the rails enclosed: weld / cover the joints of the rails and their posts; (2) the steps
     even: the top step is cut off at different places on the three stairs.
3. **v2.5 — B3 (SA-5 rev 5), the user's order (2026-12-16, "order looks good"):** v2.5.1 steel from the strings and Book 5,
   20-A-1 and 20-A-2 (**done**) -> **connections v2.5.4 / v2.5.6 – v2.5.8 (every end); studs: none (Book 5); concrete v2.5.9 (done)** -> v2.5.2 the user's review fixes (**first: B5's column wraps and block walls out, done**; B3's steel review pending) -> v2.5.3 every connection from Book 6 (index WTCI-20 pp9 – 12) and
   20-AB-16 Det. A / B -> v2.5.4 concrete (SCA-5's 5" core, SCA-6's 4 1/2" floor and its 8" / 12" / 18" / 11" bays, Book 8 8-AB4-11.1 –
   11.5, the core pits' slabs 8-AB3-8, **no concrete round any column and no walls but the step walls** (RULES 122, v2.5.2), **the corridor's ramp again at its north end** (as B4's
   A-A-10), the curbs / sills SCA-6 sends to A-A-12) -> v2.5.5 studs (Book 5: none on SA-5's members so far), checks, handoff.
   **The user's answers (2026-12-16):** (1) members with no detail by the pipe shafts: best guess, read whichever copy is clearer;
   (2) a channel's flat side goes against what it is mounted to, trust the Manual; (3) "(+4)" = top of steel at El 274 (the typical
   -4" plus 4"); (4) 20-A-1 / Y-Y: other pipe shafts, do what we can; (5) **no concrete wraps the columns**: CMU on all columns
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


- **B5:** settled in v2.4 (above); still open: the iron stairs' widths and make (A-A-9's notes illegible).
- **B4 framing:** settled in v2.3: the NE stair's west hanger on "201'-3""; X-X's beams skipped; Book 5's studs built;
  "(+4)" is the top of steel 4" over the floor line (SA-4 section Z-Z); 3916 is at El 264 (Book 5 remark 7, SA-4's 19-AB-912 bubble).
- **B4 connections:** 3915's two
  19-AB-912 supports (nothing to weld to on 3954; 707 draws no schedule angles).  727's 3943 clip and 707's PL 1 1/4 outline as v2.2.20.
- **B4 concrete:** settled in v2.3.3 (the band square round the corners; the elevator lobby beyond the wall is subgrade, not the Tower A
  contract: skipped).
- **B3 concrete (answered v2.5.10):** the south band as drawn; B4's south face stops on the plates east of half way between 345 and 342
  (the refrigeration plant, M-R-3); the (+6") rooms built at B3; the SE bays 8".  **Open:** B4's (+6") rooms ("same for b4"): SCA-4 /
  A-A-10 are not in this workspace (v2.2's refs/v22 gone): attach them to place the rooms; the shafts by 601 / 901 to 2617 / 2719's
  centre line as drawn (not yet confirmed).
- **B3 connections (v2.5.8, answered):** 310A / 436A built after the user's reading (the 900 row: 2721 / 2707 / 2722 on one line,
  `docs/readings/b3_framing.md` §v2.5.8).  Still assumed: 2661 / 2667 (220A, too wide to pass beside 505 / 1005) built with 220's plates
  on the face; the two splices' places (8" past the north-south lines).  The other assumptions of v2.5.6 / v2.5.7 are listed in
  `docs/readings/b3_framing.md` §v2.5.6 / §v2.5.7.
- **B3 review (v2.5.12):** 2693 on its string "126'-11"" or the "124'-11"" witness about 1'-1" away (built on the string).
- **B3 (v2.5.1, for the user's review):** 2629's number (not written); "118'-4""'s number (read "3084", no such row: built 2690); 2609 on
  "81'-7 1/2"" (no string); three pit members placed by symmetry and 2690's two unlabelled lines; Y-Y's 3" leg up; 3121's back north;
  5343's cover plate centred (no A).  `docs/readings/b3_framing.md` §Assumed.
- **Others:** the erection lugs' size.  513A, 19-A-926 and 5910 / 5911 were settled by our own reading
  in v2.2.6 (docs/readings/b5_framing.md): change them if a photo or sheet says otherwise.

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

Entries 000 – v2.2.21 are in `docs/history/handoff_v2.0-v2.2.md` §8; v2.3.1 – v2.3.8 in `docs/history/handoff_v2.3.md`.

- **v2.5.12 (2026-12-17): the B3 review, steel** (`docs/readings/b3_review_v2.5.md`).  Every member measured on SA-5 with a new local
  registration (each column's drawn box matched to its centre, residuals spread over the four nearest): 333 of 335 found, 297 within
  2", none beyond 6 1/2"; each one past 4" checked against its strings and neighbours (kept, table in the review).  Three members were
  not where the sheets put them: **5696 at the NE stair** on "24'-3"" (8" west of 154's centre line, the stair's west side; the header
  5332 with it), **2689 on 904's centre line** (SA-5's line, SCA-5's casing and Book 6's 310A all put it there; the "106'-7"" witness
  is 2696's) and **2703 on 906's centre line** (SA-5, SCA-5).  **310A rebuilt to its plan** (6-AB1-117): with 2689 on the centre
  line its plate R had landed on 2721's plate P; now P covers the column side to 2721's web and R is the plan's trapezoid beyond it,
  M 4 - 7/8" @ 3" in one row on 2721's gauge line, N 4 - 7/8" in 2689's flange.  Book 5's shapes all match.  Checks: steel_check
  `:b3:` 0 overlaps / 0 floating; offline 19/19.  Asked: 2693's line.

- **v2.5.11 (2026-12-17): the user's review notes** ("between columns 902 and 1002 / 907 and 1007 the beams have no web"; "at col.905
  the beam on the NE corner has poor connection to the tower").  Both were one bug in `wideFlange` (src/gen/steel.ts): the web's cut
  list rounded the beam's length to 1e-6 and then dropped any cut past L, so a skewed beam whose length rounded up lost its whole web.
  Three B3 members had it: 2615 (x2, 902 – 1002, 907 – 1007) and 2655 (the beam onto 2722 at 905's NE corner, whose 307A angles had
  nothing to bolt to).  No B4 / B5 member was affected (checked).  Also from the user's view down the pit: the (+4) members' top flanges
  and the 101B / 102B clips' legs that stand up to the floor's top shared the slab's top face (flicker); the slab and the band now stop on
  their undersides round them (`tools/plans/b3_concrete.py` TOPC / FOOT).  New tools: `tools/plans/joint_render.py` (joint views with a
  real depth buffer, labels per member: the review's eyes), `tools/plans/zfight_scan.ts` (steel faces lying in concrete faces, which
  the site check's EMBED skips).

- **v2.5.10 (2026-12-17): the user's answers on B3's concrete** (with M-R-3 rev 1 and an SCA-6 crop).  (1) The south band "whatever you
  see drawn": kept, 40" x 18".  (2) **B4's south face**: "half way between 345 and 342 is where the slab stops. everything east is the ref.
  plant" — east of x -45 B4's slab stops on the wall columns' outer plates (104.812), west of it the 1'-9" band stays (the RP switchgear
  level, Power Centers 4 – 7 at El 264 on M-R-3).  (3) The "(+6")" rooms north of B3's passage built ("10'-5 1/2" (+6")", "10'-6" (+6")",
  between the shafts, to the band); B4's asked for again (sheets not in hand).  (4) The SE bays at z 50 – 70: 8" (their marks the same
  two-loop 8 as the 8" by the east wall; the "6"" marks belong to the F shaft's edges).  B4 regenerated identical before the change.

- **v2.5.9 (2026-12-17): B3's concrete** (the user: "you may continue. remember the southern face of the tower doesn't have a slab
  extend out ... It does go in between the columns but i don't know how far past, if at all. 264 is similar though the RP switchgear
  level is on 264 for part of the width").  Read: SCA-5 / SCA-6 bay by bay over gridded, framed crops; Book 8 8-AB3-8.1 – 8.3 (the
  pit sections: 8" round the (+4) members), 8-AB4-11.1 – 11.3 (the band), 8-AB1-5.1.  Built (`tools/plans/b3_concrete.py`, `docs/readings/b3_concrete.md`):
  the slab at El 274'-0" (5" core / 4 1/2" floor unless marked; 8" round the (+4) members and in the core's corridor; SCA-6's 5" / 6" /
  8" / 12" / 16" / 18" zones on the beam lines), every beam cased (2", 3" under it in the core) to the slab's underside, the band 11"
  (18" along the south wall, SCA-6's "40" x 18"") from 1'-7" inside to 1'-9" outside the line, 70 openings on their strings or the
  casing face, the corridor's ramp and "(+6")" floor, the passage and its ramp (SCA-6 "Ramp up", "73'-9"").  No concrete round any
  column, no walls (RULES 122).  Questions in §7 (the south band's last 6 1/4", B4's south face, the (+6") rooms).  steel_check ':b3:'
  0 / 0; offline 19 / 19 (B3's EMBED added to qa/checks.ts and steel_check).

- **v2.5.8 (2026-12-17): the 900 row re-read** (the user: "the drawing books ARE the visual of that connection ... replicate that";
  "it has 2721 and 2722 at each end ... their ends hold up 2707").  2721, 2707 and 2722 moved onto SA-5's one line "80'-2 1/2"" (v2.5.1
  had 2707 on 905's centre-line witness "78'-7"" and 2722 on 906's centre line); 2721 passes 904 on 310A, 2722 passes 905 on 307A and
  906 on 220B, 2707 hangs between their ends on two 436A web splices; 2689 frames into 2721 (310A's angles and PL R), 2699 / 2706 end on
  the line seated on 904 / 905 (235A / B) with the minimum angle, 2655 comes down onto 2722 over 905 (307A's angles); 2703, 2727, 2731
  shorten to it.  Every scheduled end built.  B5 identical; steel_check ':b3:' 0 / 0.

- **v2.5.7 (2026-12-17): B3's connections, third part; studs** (the user: "continue. does this level have studs?").  **No studs on B3:**
  Book 5's studs column is "-" on all 163 of SA-5's numbered members (read again on the page images; most of the core's rows clouded,
  still "-"); the six stud entries in the 2600 – 2766 range are members not on SA-5.  Read and built: 338C (the outer lines at the
  corner columns), 334A / B (the corner columns: the north-south beams' seats, top plates and angles, the inner beams' flange plates),
  364A / B (the 14WF61 piece on 504 / 505 / 1004 / 1005's faces, the beams' ends held 1/2" off its web), 370A / C (2683 / 2684 / 2699 /
  2706 seated on the column they pass), 235A / B, 170A, 220A / B on a column's face (2661 / 2667 / 2722).  654 of 658 ends (2,563 plates
  and angle legs, 3,606 bolts); 310A / 436A asked (§7 open questions).  Angle legs on skewed webs now stand clear over their length and on
  the column's face.  B5 regenerated: identical to v2.5.5.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.6 (2026-12-17): B3's connections, second part** (the user: "did good: continue with 5.6").  Read and built (sheets and pages
  in `docs/readings/b3_framing.md` §v2.5.6): 111B / C / D, 283A – F, 353B – G, 348A / B and 349A (seats for the beams into the box columns,
  web angles for the beams along their faces), 329A, 445A (read again: 3" plates top and bottom on each gauge line), 472A – G, 450 (the box
  beams' angles reach past their ends to the girder's web), 287A – D, 222A / B, 208A, 307A; 220A at 504 / 1004 (2660 / 2666 now pass the
  column's face to its centre line, as 220A draws, 1/32" off the plate) and where 2619 passes 604.  623 of 658 ends built (2,432 plates and
  angle legs, 3,357 bolts); 35 ends of 14 details left bare for v2.5.7 (338C, 334A / B, 364A / B, 370A / C, 170A, 310A, 436A, 220B,
  235A / B, 220A on a face).  `connections.py`: seats with 5 + bolts a flange, twin stiffeners, top plates (also wide, across the beams
  beside), seats hung from the lowest flange where beams frame in over them and their bolt rows clear of those beams; framed angles with
  two bolt lines; one angle where a member runs alongside; a back-to-back neighbour's bolts (another detail) staggered or shared on its
  line beside a 472; angle legs off a skewed web.  B5 regenerated with it: identical to v2.5.5.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.5 (2026-12-17): the user's two answers.**  (1) The 12WF50 (+4) between 703 and 704 (SA-5 "2893(+4)"; the user: "try
  2695, 2893, 2895 — if none match, then just use what the sheet with the more updated revisions say"): Book 5's 2893 is a 16 x 8 BU,
  2895 a 16WF58, **2695 the 12WF50** (p86, 111A / 357A): built as 2695 from 703's east face (111A) to 704's west face (357A, read on
  6-AB1-164 / 164.1, WTCI-21 p93 / 94, added to `connections.py`).  Its string read again: **"108'-2 1/4""**, not "106'-2 1/4"" (the
  scan's 8 / 6; 106'-2 1/4" put it off both its columns, 108'-2 1/4" is where SA-5 draws it).  (2) **20-A-2's member over the post:
  8I23.0 (-5)** (the user's read of 20-A-2), 8.00 x 4.171 (Manual), 3/8 stiffeners over the post; B5's post top set back to the 8"
  member (`b5_framing.py` S2_BOT) and B5 regenerated: it now carries v2.5.4's `connections.py` (13 of its 26.5K ends re-planned back
  to back, the same details everywhere; 1,626 bolts).  steel_check ':b[35]:' 0 / 0; offline 19 / 19.

- **v2.5.4 (2026-12-16): B3's connections, first part** (the user: "next up is connections").  `b3_framing.py` now calls
  `connections.build` (as B5) with Book 5's left / right ends (members turned so 'a' is the left end: west, or south).  Read and built:
  the kip reactions (the 1966 Manual's Table I: rows / bolt size per kips, `KIPN`), 101B / 101D / 102B (6-AB2-2.1 / 3.1: stiffened
  seats by the beam's size), 750A / B, 751A / B (6-AB1-248 / 249), 752A / B (6-AB1-250), 761B (6-AB1-257); 111A, 111H, 220A, 260C,
  283I, 353A, 753 as before.  About 490 of 658 ends built (1,824 plates and angle legs, 2,293 bolts); the other 40 detail families (about 170 ends) are listed in
  `docs/readings/b3_framing.md` §v2.5.4 and left bare until read (no stand-ins: v2.2's 220A fallback for an unread beside-the-column
  detail removed).  `connections.py` changes (they reach B5 only when it is regenerated: check it then): back-to-back framed
  connections on one girder web share one row plan (their bolts merge; B5 regenerated with it in v2.5.5); bolts through a skewed web take its skew; channels take one
  angle on their back and are coped like beams (framing.ts); the clash check sees the beams' flanges; seats shorter than two rows put
  them @ 3" centred; an angle leg crowding another connection's angle is cut short.  2609 put on 2687's line "81'-8"" (no string: ASSUMED).  No bolt left out.  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.3 (2026-12-16): B3 review fixes; B5's channel casings and the concrete in the columns' lips taken out.**  The user, on v2.5.2:
  screenshots of the core (Y-Y, 20-A-2, the pit band), "double check your dim strings and locations"; then "you've encased the [
  channels around the outside of the tower. this was NOT on the SCA plans ... random bits of concrete on columns between 242 and 253".
  (1) SA-5's core read again tile by tile at full resolution against the built members (overlay `/home/claude/work/tiles.py`); 20-A-2
  read again on Book 20 p4 (its strings 64'-10" / 63'-2 1/4" / 61'-7" from the south line: as built; the N-S member's size still not
  legible).  Fixed: **Y-Y** (the user's section): L 5 x 3 x 3/8 with the 3" leg flat across both top flanges and the 5" leg down between
  the beams, cut short of the flanges (v2.5.1 had the 5" leg flat and the 3" up); **2690's pair at 702 / 802**: SA-5 draws the two
  lines on the column's two faces, so the unlabelled west line is the mirror of "142'-8"" about 702's centre line (145'-2"), not 2'-0"
  from it.  (2) **K-K / L-L's channel casing removed** (B5, outside walls 200 / 300 and the SE corner, with its thickenings round the
  P02 angles): SCA-2 draws none.  (3) **No concrete inside an interior column's outline**: v2.4.4 cut the slab and casings round each
  column's own plates, so concrete filled the boxes' lips and the wide flanges' sides (the "bits" at El 248 – 253); now each column's
  whole outline is kept clear.  Left at the columns: 8-AB4-2.2's base casings at 501 / 508 / 1001 / 1008 (El 242'-0" – 245'-2").
  steel_check ':b3:' 0 / 0; offline 19 / 19.

- **v2.5.2 (2026-12-16): B5's column wraps and the part plan's block walls taken out** (the user, on v2.5.1's build: "I told you
  this was not a thing ... take all of these encased column things out and fix what you broke by adding it ... I told you no walls.
  you were only supposed to do that at the little short walls in the slab changes"; unless a drawing and note say so).  No sheet draws
  them: v2.4.4 had read 8-AB3-2.4 detail Q ("conc. cover over steel members and conns 2" min.") as wrapping the columns, and SCA-2's
  "For block wall see Arch. Dwgs." as walls to build.  `b5_concrete.py`: the 76 wraps (874 pieces) and their opening rule gone, the
  part plan's six block walls (25 pieces, El 242'-0" up to the +9'-0" pieces) gone; the 48 step-wall pieces (8-AB4-8.1 B-B) kept; the
  slab and casings regenerated without the wraps' grid lines (no gaps left where wraps stood: they were only ever added in free space;
  the openings' sides unchanged).  The two part-plan slab pieces stay (SCA-2 draws them) with nothing under them until the
  architecture's walls.  Kept, because a sheet draws each: 8-AB4-2.2's casings round 501 / 508 / 1001 / 1008 at the base (El 242'-0" –
  245'-2"), 8-AB4-4.1 / 8-AB1-6's casings round 703 / 803 in the elevator pit's wall, 8-AB4-2.1's base plate / grillage encasements,
  8-AB4-10.4 H-H's down-stand under 3915.  RULES 122 rewritten.  `b5_concrete.py` runs without the SCA-2 scan (it only logged each
  bay's X; the last run's reading kept).  Offline suite 19 / 19.

- **v2.5.1 (2026-12-16): B3's steel in place (SA-5 rev 5, Book 5, Book 20).**  `tools/plans/b3_framing.py` (new) places 335 members
  (162 numbers, 20 at "(+4)" = El 274) on their strings: SA-5 registered on 108 columns (quadratic fit + local correction) only to tie
  each string to its line.  Two-string members built skewed centre to centre.  New kinds in `framing.ts`: type 200 boxes 91 / 93 with
  their top plates, channels (20-A-1's three 8[8.5 at (-6), 3121 9[13.4), type 400's cover plate (5343), type 467's web holes (5335,
  5339 at 245, 5705 at 239: `wideFlange` takes `holes`), web stiffeners (20-A-2), Y-Y's two angles.  Ends: girders' flanges held back
  clear of rolled columns' fillets (37 ends); a box / channel stops at a girder's flange tip.  20-A-2: the member over the post 8WF20
  (ASSUMED), the post moved 1/4" north to "63'-2 1/4"" (`b5_framing.py`, `foundations.py`).  Shapes added: 12WF40, 10WF45, 8WF20.
  steel_check ':b3:' 0 overlaps / 0 floating; offline suite 19 / 19; browser QA (quick) all 18 ok.  Readings: `docs/readings/b3_framing.md`; sources
  `docs/readings/b3_sources.md`.

- **v2.4.8 (2026-12-16): the conversation's work checked again (the user: "run an extensive check on everything from this
  conversation").**  Re-run on the current data: B5's audit (`audit_b5.py`), steel_check ':b5:' / ':b4:', the bare-steel audits (B5,
  B6), every opening edge against its SCA-2 string (15, all to 1/1000 ft), 706 / 805 in every file (columns, Revit corrections,
  footing, plate, anchors, beams), every footing over SA-1 (centred, sized to its strings; 807 1" south so it meets 708 on SA-1's
  shared line, the strings' 1/2"), the iron stairs' rises and goings, a new **bolt grip check** (`tools/plans/bolt_grip.ts`: each bolt's
  head and nut on steel, its grip through two pieces, the build's moves off the braces' plates applied).  Found and fixed:
  (1) **5867 at 1009 (529A)** had its seat slid back onto the column's face, the beam's bolts lost: 6-AB2-174's plan draws the 8B's seat
  centred on the beam past the flange's tip (the beam's centre line 0.7" past it), now so, 2 + 2 bolts.  (2) **Seats cut short** where a
  beam sits at a face's end (5880, 5881, 5882, 5920, 5864, 5852: a 6" 260C seat built 3 3/4", half its bolts): 6-AB1-65.3's plan draws
  the seat whole, centred, past the corner; a seat with half or more on the face now keeps its length (`connections.seat_angle`), 56
  bolts restored.  (3) **B4's 3929 at 605 (715 b-b)** stopped 2 1/4" off the face on an assumed A 9 1/4" (Z-Z's), its outer clip bolt off
  the beam's end: the plan draws it to the face; no A, the end 1/2" off (asked: the clip's bolt dimension, §7).  B5 / B4 concrete
  regenerated (17 wraps follow the seats).  Results: steel_check ':b5:' / ':b4:' 0 / 0; bolt grip B5 1,614 and B4 4,090 bolts all clamp
  steel; B5 bare samples 23 (v2.4.4 37: the NE stair's ends at 5359), 19-A-926's outside; B6 Tower A 0.53 M (the flange-zone wedges by the
  fillets and the stiffeners' edges, enclosed); the audit's remaining items the documented ones (5909's back-to-back angles share their
  bolts).  Offline suite 19/19 ok; browser QA (`qa/run.py --quick`) all ok (18 in the browser, 828 s).

- **v2.4.7 (2026-12-16): the posts and hangers; QA; the conversation's handoff.**  The 17 posts between B6 and B5 drawn over SA-1 at
  their (PP) marks: every one on its strings (194'-8" x 5; 14'-10" / 131'-0"; 37'-2" / 120'-8" and 86'-0"; 23'-1" / 76'-2 1/2";
  117'-11 1/2" and 107'-10" / 85'-7 1/2"; 20-A-2's 120'-1" / 63'-2 1/2"); the five 20-A-73 posts on 199'-4" (Book 20, after SA-1: no
  mark); each on its pipe-post plate and pier (6-AB2-197 550A), each touching its beam (steel_check 0 floating); the three hangers to B4
  unchanged.  No change to the model.  Browser QA (`qa/run.py --quick`): all ok (19 offline, 18 in the browser, 734 s).  CHANGES.md's v2.4 section; v2.3.4 – v2.3.8's log moved to `docs/history/handoff_v2.3.md`.

- **v2.4.6 (2026-12-16): columns 706 / 805 moved; B6's concrete.**  The user: "triple verify that center and then move if necessary".
  Four SHCR sheets string their centre line "89'-0 1/2"" (x 14.5416): SA-1 rev 5, SA-3 rev 7, SA-4 rev 6 (each read at 3x on its own
  registration, the leader on the column's centre line) and SCA-1 rev 2; only the user's Revit redraft writes "89'-2"" (x 14.4164).
  Moved, 1 1/2" east (b6b5_rvt.json 'corrections', columns.json; the columns run unchanged to Floor 9): their footings, base plates,
  anchors and encasements with them; the beams the Revit drew on their old centre line go with them (B5 5857, B4 3968: SA-3 / SA-4
  draw them on it); the beams framing into their faces re-end on the new faces (B5 5892, 5893, 5895, 5896; B4 3949, 3951, 3960, 3974)
  and their connections re-seat; B5 / B4 concrete regenerated.  steel_check ':b5:' and ':b4:' 0 overlaps / 0 floating.
  **B6's concrete:** the grillage encasements (8-AB4-2.1 B-B, "all round the beams") now fill between each tier's beams, cut round each
  beam's own section; v2.1.2 - v2.4.5 stopped at each tier's outline, every beam's inner faces bare in a void (B6 bare-steel samples in
  Tower A 1.71 M -> 0.52 M, the rest the hairline wedges under the I-beams' sloped flanges, enclosed).  The B6 slab, its encasement
  outlines, the elevator pit and the condensate pits drawn over SCA-1 (registered on 49 columns, rms 1.7"): as built.  The condensate
  pits' concrete trenches (SCA-1, 8-AB4-3.2) stay; R-72's rock drainage trenches were never built (the user: not wanted).

- **v2.4.5 (2026-12-16): B6's footings checked against SA-1; v2.4.4's answers; B5's studs.**  SA-1 registered on 66 columns
  (rms 1.4"), every core and interior footing read at 3x with the built outline over it: the 39 core footings' sizes agree with their
  strings but 607 (SA-1 "7'-4"" x "8'-9"", the Revit 7'-2" wide: widened, `SA1_SIZE` in foundations.py); each centred on its column
  (the drawn columns and footings move together where the scan sits off); the columns on their strings to the inch (501 "169'-4"",
  502 "149'-3"", 503 "128'-3"", 601 "169'-8"" / "129'-5 1/2"", 703 "117'-6 1/2"" ...), except 706 and 805's "89'-0 1/2"" (1 1/2" east;
  also on SA-3 / SA-4: asked); 908 8'-0" x 8'-0" (its drawn outline is not to scale; 608's "9'-8"" the same).  The interior footings
  (500 / 509 / 1000 / 1009 2'-11" x 3'-2", 1100 / 1109 / 1200 / 1209 3'-4" x 3'-6") agree; 1101 - 1108, 1201 - 1208 3'-6" wide, their
  depth unreadable at the scan's resolution (the Revit's 3'-8" kept).  The user's answers to v2.4.4 recorded (§7); B5's studs: none in
  Book 5 for any of its 100 members.

- **v2.4.4 (2026-12-16): B5's concrete, the full review (the user: "janky encasements, not matching the concrete plan ... some of it
  should fully wrap columns to make smooth openings").**  Read this round: Book 8 8-AB3-2.1 – 2.4 ("Concrete fireproofing", pp205 – 208:
  the bottom cover b = 3" in Tower A's cores floor 9 and below; detail Q "conc. cover over steel members and conns 2" min.") and
  8-AB4-8.1 – 8.4 again in all their views, SCA-2's openings at 3x with their strings and the part plan.  Built
  (`tools/plans/b5_concrete.py`, now fed by `band_dump.ts`; `docs/readings/b5_concrete.md` v2.4.4):
  (1) the concrete cut round each column's own section (box columns' lips, wide flanges between the flanges), read off the built site,
  and run to the wall columns' inner faces (the braces' plates cast in, EMBED); (2) every casing's bottom cover 3" in the core;
  (3) **each column wrapped at its connections** (76 wraps, one per height: 2" round the column and every part and bolt, from 2" under the
  lowest part to the slab), the wall columns' beam ends too; (4) **every opening's edges from SCA-2's strings** (601, 901, 501, 1000,
  the stair by 704 / 705, 803: 15 strings) or 2" past the flange it is drawn on (RULES 118), the bay outside them cast as the casing on
  that side, the cut only at the opening's own level; a wrap along most of a side moves it, one in a corner notches the opening (the
  wrap up to the slab's top); (5) the part plan: 4 1/2" at +9'-0", H-H's thickened edge, its middle piece and the L on 12" cavity walls
  (El 242'-0" up); (6) the step walls 12" cavity walls (4" CMU, 2" rigid insulation, 6" CMU; new material `rigid_insul`); (7) M-M across
  wall 400 between 430 / 433, P-P between 154 / 157 (round G126A), R-R between 148 / 151 and 1'-7" in under the NE stair's slab;
  (8) K-K / L-L: the 10C15.3's casing outside walls 300 / 200 and across the SE chamfer, thickened round the P02 angles.  Framing:
  111H's and 350A's top angles turned short leg up (their 5" leg stood 1" out of the slab).  Bare-steel audit (new
  `tools/plans/bare_check.ts`): 12,016 bare samples on B5's beams and connections -> 37 (the NE stair's 5358 / 5356 ends at 5359, and
  19-A-926's 20Is outside the tower, not counted); steel_check ':b5:' 0 overlaps / 0 floating.  New tools: `bare_check.ts`,
  `region_dump.ts` (faces in a box, for renders).  (v2.4.8: `bolt_grip.ts`, every bolt clamping steel.)

- **v2.4.3 (2026-12-16): the iron stairs (the user's two notes).**  (1) The top rail turns into each post by a mitred, welded corner (both
  pipes trimmed on the plane bisecting the bend: no open pipe end), the mid rail welded into the posts.  (2) Every tread the full going,
  the top one too; v2.2.15 had cut the top tread short of the top clip angles by a different amount on each stair (to under 2" on the
  west strip's).  The top clip angles moved to the outside of each stringer's web, between its flanges, their other leg on the wall's
  face.  steel_check ('stair') 0 / 0.

- **v2.4.2 (2026-12-16): the user's review of v2.4.1, two spots.**  (1) 20-A-73's soffit clips (the five 3" posts on the west strip)
  hung 1/2" off the cap plate under the casing's soffit, touching nothing with the concrete hidden: each now stands against the plate's
  side and under the bottom flange (up leg the 2" cover, flat leg out along the soffit, inside the casing).  (2) 804 (and 803): 5894
  (16B26, 238A) runs 1" past 804's corner, and the 238 tee (ST5WF27) had been centred on the beam, its flange 6" out in the air past the
  column: now everything welded to a face stays on the face (`wface`, the column's outline): the tee's whole flange slides along the face,
  its stem under Q; Q reaches 238's B (0'-6 1/2") from the beam's centre line toward the column, out past the far flange; seat and top
  angles (111H, 283, 753 ...) slide onto their face likewise.  steel_check (':b5:') 0 / 0.

- **v2.4.1 (2026-12-16): B5's steel checked again (strings, Book 5, every connection sheet).**  Every member on its string or its
  columns' centre line (`STRINGS`, largest move 0.25"; three of v2.2.18's logged strings were misreads, the built places right); Book 5's
  rows read again (all agree; no studs on SA-3); Book 6 read sheet by sheet at 200 dpi: 111A's Q 7" out and edge-distance wide, 111H's
  14B seat L8 x 6 x 1 x 0'-5", 260A / B's tapered Q (`poly`), 220A rebuilt (Q and R the column's width, two stiffeners, S), 350A's seat N /
  O, angle S and PL M on 5862, 755's bolt lines, the posts' caps from 503A / B / 504A / 507 (PL 1/2 / 5/8, 2 bolts) instead of 552's.  No
  bolt left out: back-to-back framed connections share a bolt, a clashing bolt slides along its plate.  B5's concrete regenerated on the
  moved steel (its review is v2.4.2).  steel_check (':b5:') 0 overlaps / 0 floating; contact sheets of all 268 joints.  Readings:
  `docs/readings/b5_framing.md` §v2.4.1.
